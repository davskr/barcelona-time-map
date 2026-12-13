// Barcelona 2D ↔ 3D Illustrative Cartography Engine (Gallery-Grade Clarity + Apple Maps 3D Diorama)
// Key clarity features:
// - Screen-space label collision avoidance so text NEVER overlaps
// - Smart progressive pin decluttering (key anchors at overview, all 37 spots on zoom or filter)
// - Always-legible neighborhood & boulevard orientation labels
// - Rich sculpted multi-tier Collserola & Montjuïc relief with soft contour shading (no noisy stripes!)
// - Detailed hero 3D architectural landmarks (Sagrada Família, Torre Glòries, Hotel W, Port Olímpic Twins,
//   Tibidabo Basilica + Ferris Wheel, MNAC + Magic Fountain, Castell de Montjuïc, Calatrava, Cathedral, Fòrum)

import {
  ZONES,
  SPOTS,
  AREA_TYPES,
  AREA_DISTRICTS,
  LANDMARKS_3D,
  HOME_LOCATION,
  GEO_BASEMAP,
  CADENCE_ARCS
} from './data.js?v=26';
import { getTransitFromLaPau } from './concierge.js?v=22';
import { VETTED_SPOTS, VETTED_CATEGORIES, ACTIVITY_TO_VETTED } from './vetted-spots.js?v=22';

const ORIGIN_LAT = 41.392;
const ORIGIN_LNG = 2.168;
const COS_LAT = Math.cos((ORIGIN_LAT * Math.PI) / 180);
const ROT_RAD = (-52 * Math.PI) / 180;
const COS_R = Math.cos(ROT_RAD);
const SIN_R = Math.sin(ROT_RAD);
const WORLD_SCALE = 8200;

// Spacious, well-separated anchor pins shown at overview zoom so the city breathes cleanly
const OVERVIEW_PRIMARY_SPOTS = new Set([
  'barceloneta-w',
  'mar-bella-forum',
  'el-born',
  'sagrada-familia',
  'gracia-plazas',
  'poblenou-rambla',
  'sarria-village',
  'carretera-aigues',
  'montjuic-gardens'
]);

export function latLngToWorld([lat, lng]) {
  const dx = (lng - ORIGIN_LNG) * COS_LAT;
  const dy = lat - ORIGIN_LAT;
  const rx = dx * COS_R - dy * SIN_R;
  const ry = dx * SIN_R + dy * COS_R;
  return [rx * WORLD_SCALE, -ry * WORLD_SCALE];
}

function degToRad(d) { return (d * Math.PI) / 180; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function normalizeAngle(rad) {
  let a = rad % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a < -Math.PI) a += Math.PI * 2;
  return a;
}
function shortestAngleDiff(from, to) {
  return normalizeAngle(to - from);
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pointInPoly(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function boxesOverlap(a, b, pad = 4) {
  return !(a.x + a.w + pad < b.x || b.x + b.w + pad < a.x || a.y + a.h + pad < b.y || b.y + b.h + pad < a.y);
}

function buildIllustrativeCityFabric() {
  const rand = seededRand(413922168);
  const blocks = [];

  // Exclusion zones so buildings hug parks & landmarks cleanly without overlapping them
  const urbanParkPolys = (GEO_BASEMAP.urbanParks || []).map(p => p.polygon.map(latLngToWorld));
  const montjuicPoly = GEO_BASEMAP.terrainTiers.find(t => t.name === 'Montjuïc Base')?.polygon.map(latLngToWorld) || [];
  const bunkersPoly = GEO_BASEMAP.terrainTiers.find(t => t.name === 'Bunkers Base')?.polygon.map(latLngToWorld) || [];
  const creuetaPoly = GEO_BASEMAP.terrainTiers.find(t => t.name === 'Creueta Hill')?.polygon.map(latLngToWorld) || [];
  const collserolaMidPoly = GEO_BASEMAP.terrainTiers[1]?.polygon.map(latLngToWorld) || [];
  const parkGuellPoly = ZONES.find(z => z.id === 'E').polygons[2].map(latLngToWorld);
  const exclusionPolys = [...urbanParkPolys, montjuicPoly, bunkersPoly, creuetaPoly, collserolaMidPoly, parkGuellPoly].filter(p => p.length >= 3);

  const landmarkExclusions = LANDMARKS_3D.map(lm => {
    const [wx, wy] = latLngToWorld([lm.lat, lm.lng]);
    const r = lm.type === 'sagrada' || lm.type === 'stadium' || lm.type === 'plCatalunya' ? 22
      : lm.type === 'santpau' || lm.type === 'arenas' || lm.type === 'encants' || lm.type === 'cathedral' ? 17
      : 13;
    return { wx, wy, r };
  });

  const isClearForBuilding = (gx, gy, extraPad = 0) => {
    for (let i = 0; i < exclusionPolys.length; i++) {
      if (pointInPoly(gx, gy, exclusionPolys[i])) return false;
    }
    for (let i = 0; i < landmarkExclusions.length; i++) {
      const lm = landmarkExclusions[i];
      if (Math.hypot(gx - lm.wx, gy - lm.wy) < lm.r + extraPad) return false;
    }
    return true;
  };

  // Architectural district footprints
  const eixampleArea = [
    [41.3740, 2.1485], [41.3858, 2.1640], [41.3915, 2.1825],
    [41.4040, 2.1920], [41.4105, 2.1820], [41.4095, 2.1640],
    [41.3995, 2.1465], [41.3860, 2.1425]
  ].map(latLngToWorld);

  const ciutatVellaPoly = [
    [41.3745, 2.1665], [41.3868, 2.1675], [41.3910, 2.1825],
    [41.3842, 2.1862], [41.3755, 2.1815]
  ].map(latLngToWorld);

  const barcelonetaPoly = [
    [41.3752, 2.1862], [41.3822, 2.1865], [41.3834, 2.1922], [41.3758, 2.1912]
  ].map(latLngToWorld);

  const modern22AtPoly = [
    [41.3870, 2.1925], [41.3965, 2.1875], [41.4085, 2.1925],
    [41.4160, 2.2125], [41.4110, 2.2235], [41.3935, 2.2035]
  ].map(latLngToWorld);

  // Full continuous Barcelona urban basin (Collserola foothills -> Sea, Llobregat/Pedralbes -> Besòs/La Pau)
  const barcelonaBasinPoly = [
    [41.3700, 2.1220], [41.3830, 2.1080], [41.3970, 2.1095],
    [41.4085, 2.1210], [41.4180, 2.1375], [41.4345, 2.1560],
    [41.4395, 2.1780], [41.4360, 2.1990], [41.4255, 2.2155],
    [41.4130, 2.2240], [41.3985, 2.2085], [41.3865, 2.1965],
    [41.3750, 2.1840], [41.3720, 2.1660], [41.3695, 2.1440]
  ].map(latLngToWorld);

  // 1. Crisp Cerdà Eixample Chamfered Octagonal Blocks (tight, high-resolution geometric rhythm)
  for (let gx = -245; gx <= 260; gx += 19.5) {
    for (let gy = -92; gy <= 165; gy += 19.5) {
      if (!pointInPoly(gx, gy, eixampleArea)) continue;
      if (pointInPoly(gx, gy, ciutatVellaPoly)) continue;
      if (!isClearForBuilding(gx, gy, 2)) continue;
      if (rand() < 0.04) continue;

      blocks.push({
        kind: 'eixample',
        wx: gx,
        wy: gy,
        size: 13.4 + rand() * 1.5,
        baseZ: gy < -20 ? 4.2 : 2.0,
        height: 4.4 + rand() * 3.0,
        warmth: rand(),
        hasWindows: rand() > 0.14
      });
    }
  }

  // 2. Dense Historic Ciutat Vella (Gòtic, El Born & El Raval) Terracotta Roofs
  let cvMinX = Infinity, cvMaxX = -Infinity, cvMinY = Infinity, cvMaxY = -Infinity;
  ciutatVellaPoly.forEach(([x, y]) => {
    if (x < cvMinX) cvMinX = x; if (x > cvMaxX) cvMaxX = x;
    if (y < cvMinY) cvMinY = y; if (y > cvMaxY) cvMaxY = y;
  });
  for (let gx = cvMinX + 4; gx < cvMaxX - 4; gx += 12.5) {
    for (let gy = cvMinY + 4; gy < cvMaxY - 4; gy += 12.5) {
      if (!pointInPoly(gx, gy, ciutatVellaPoly)) continue;
      if (!isClearForBuilding(gx, gy, 0)) continue;
      if (rand() < 0.10) continue;
      blocks.push({
        kind: 'oldtown',
        wx: gx + (rand() - 0.5) * 3.2,
        wy: gy + (rand() - 0.5) * 3.2,
        size: 8.2 + rand() * 2.6,
        baseZ: 1.8,
        height: 3.8 + rand() * 2.6,
        warmth: 0.72 + rand() * 0.28,
        hasWindows: rand() > 0.22
      });
    }
  }

  // 3. Barceloneta Narrow Parallel Fisherman Blocks
  let bMinX = Infinity, bMaxX = -Infinity, bMinY = Infinity, bMaxY = -Infinity;
  barcelonetaPoly.forEach(([x, y]) => {
    if (x < bMinX) bMinX = x; if (x > bMaxX) bMaxX = x;
    if (y < bMinY) bMinY = y; if (y > bMaxY) bMaxY = y;
  });
  for (let gx = bMinX + 4; gx < bMaxX - 4; gx += 10.5) {
    for (let gy = bMinY + 4; gy < bMaxY - 4; gy += 16) {
      if (!pointInPoly(gx, gy, barcelonetaPoly)) continue;
      if (!isClearForBuilding(gx, gy, 0)) continue;
      blocks.push({
        kind: 'barceloneta',
        wx: gx,
        wy: gy,
        size: 7.4,
        aspectY: 1.75,
        baseZ: 1.6,
        height: 3.8 + rand() * 1.4,
        warmth: 0.65 + rand() * 0.3,
        hasWindows: true
      });
    }
  }

  // 4. 22@ Innovation District, Poblenou, Vila Olímpica & Diagonal Mar (Modern Glass Slabs + Lofts)
  let mMinX = Infinity, mMaxX = -Infinity, mMinY = Infinity, mMaxY = -Infinity;
  modern22AtPoly.forEach(([x, y]) => {
    if (x < mMinX) mMinX = x; if (x > mMaxX) mMaxX = x;
    if (y < mMinY) mMinY = y; if (y > mMaxY) mMaxY = y;
  });
  for (let gx = mMinX + 6; gx < mMaxX - 6; gx += 18.5) {
    for (let gy = mMinY + 6; gy < mMaxY - 6; gy += 18.5) {
      if (!pointInPoly(gx, gy, modern22AtPoly)) continue;
      if (pointInPoly(gx, gy, eixampleArea)) continue;
      if (!isClearForBuilding(gx, gy, 1)) continue;
      if (rand() < 0.09) continue;
      const isTower = rand() > 0.72;
      blocks.push({
        kind: rand() > 0.36 ? 'modern' : 'village',
        wx: gx + (rand() - 0.5) * 2.4,
        wy: gy + (rand() - 0.5) * 2.4,
        size: isTower ? 10.2 + rand() * 2.4 : 11.8 + rand() * 2.6,
        baseZ: 1.8,
        height: isTower ? 8.5 + rand() * 5.8 : 4.2 + rand() * 2.6,
        warmth: rand(),
        hasWindows: true
      });
    }
  }

  // 5. Full Continuous Barcelona Basin (Gràcia, Sarrià, Sant Gervasi, Les Corts, Sants, Poble-sec, El Clot, Sant Martí/La Pau, Horta)
  let uMinX = Infinity, uMaxX = -Infinity, uMinY = Infinity, uMaxY = -Infinity;
  barcelonaBasinPoly.forEach(([x, y]) => {
    if (x < uMinX) uMinX = x; if (x > uMaxX) uMaxX = x;
    if (y < uMinY) uMinY = y; if (y > uMaxY) uMaxY = y;
  });
  for (let gx = uMinX + 6; gx < uMaxX - 6; gx += 18.5) {
    for (let gy = uMinY + 6; gy < uMaxY - 6; gy += 18.5) {
      if (!pointInPoly(gx, gy, barcelonaBasinPoly)) continue;
      if (pointInPoly(gx, gy, eixampleArea)) continue;
      if (pointInPoly(gx, gy, ciutatVellaPoly)) continue;
      if (pointInPoly(gx, gy, barcelonetaPoly)) continue;
      if (pointInPoly(gx, gy, modern22AtPoly)) continue;
      if (!isClearForBuilding(gx, gy, 1)) continue;
      if (rand() < 0.11) continue;

      // Gentle foothills slope rise toward Collserola (negative wy)
      const hillSlope = gy < -65 ? clamp((-65 - gy) * 0.085, 0, 12) : 0;
      const isHighRiseEdge = gx > 205 && rand() > 0.72; // Sant Martí / La Pau / Besòs apartment towers
      blocks.push({
        kind: isHighRiseEdge ? 'modern' : 'village',
        wx: gx + (rand() - 0.5) * 3.8,
        wy: gy + (rand() - 0.5) * 3.8,
        size: 10.4 + rand() * 3.0,
        baseZ: 2.2 + hillSlope,
        height: isHighRiseEdge ? 6.8 + rand() * 3.8 : 3.6 + rand() * 2.8,
        warmth: 0.42 + rand() * 0.58,
        hasWindows: rand() > 0.2
      });
    }
  }

  // 6. Lush Mediterranean Woodlands, Urban Park Canopies & Tree-Lined Boulevards (460+ trees!)
  const trees = [];
  const treeRegions = [
    { poly: GEO_BASEMAP.terrainTiers[0].polygon, zBase: 18, zVar: 36, count: 96, style: 'pine' },
    { poly: GEO_BASEMAP.terrainTiers[2].polygon, zBase: 48, zVar: 24, count: 44, style: 'pine' },
    { poly: GEO_BASEMAP.terrainTiers[3].polygon, zBase: 76, zVar: 14, count: 32, style: 'pine' },
    { poly: GEO_BASEMAP.terrainTiers[8].polygon, zBase: 20, zVar: 34, count: 48, style: 'cypress' },
    { poly: ZONES.find(z => z.id === 'E').polygons[2], zBase: 22, zVar: 16, count: 30, style: 'pine' },
    { poly: ZONES.find(z => z.id === 'E').polygons[5], zBase: 34, zVar: 6, count: 16, style: 'cypress' },
    { poly: ZONES.find(z => z.id === 'E').polygons[6], zBase: 18, zVar: 6, count: 16, style: 'pine' },
    ...(GEO_BASEMAP.urbanParks || []).map(pk => ({
      poly: pk.polygon,
      zBase: 2.5,
      zVar: 1.5,
      count: pk.name.includes('Ciutadella') ? 28 : pk.name.includes('Diagonal') || pk.name.includes('Pedralbes') ? 16 : 10,
      style: pk.name.includes('Ciutadella') || pk.name.includes('Diagonal') ? 'palm' : 'round'
    }))
  ];

  treeRegions.forEach(reg => {
    const wPoly = reg.poly.map(latLngToWorld);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    wPoly.forEach(([x, y]) => {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    });
    let added = 0, guard = 0;
    while (added < reg.count && guard < reg.count * 8) {
      guard++;
      const tx = minX + rand() * (maxX - minX);
      const ty = minY + rand() * (maxY - minY);
      if (pointInPoly(tx, ty, wPoly)) {
        trees.push({
          wx: tx, wy: ty,
          baseZ: reg.zBase + rand() * reg.zVar,
          size: 4.4 + rand() * 3.8,
          style: reg.style,
          shade: rand()
        });
        added++;
      }
    }
  });

  // Tree-lined boulevards (La Rambla, Passeig de Gràcia, Diagonal, Rambla Poblenou, Guipúscoa, Passeig Marítim palms!)
  (GEO_BASEMAP.arteries || []).filter(a => a.trees).forEach(art => {
    const wPts = art.points.map(latLngToWorld);
    const isBeach = art.name.includes('Marítim');
    const step = isBeach ? 20 : 24;
    for (let i = 0; i < wPts.length - 1; i++) {
      const [x1, y1] = wPts[i];
      const [x2, y2] = wPts[i + 1];
      const segLen = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.max(1, Math.floor(segLen / step));
      const nx = -(y2 - y1) / Math.max(1, segLen);
      const ny = (x2 - x1) / Math.max(1, segLen);
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const side = (s % 2 === 0 ? 1 : -1) * (isBeach ? 4.2 : 5.2);
        trees.push({
          wx: x1 + (x2 - x1) * t + nx * side,
          wy: y1 + (y2 - y1) * t + ny * side,
          baseZ: 2.2,
          size: isBeach ? 4.2 : 3.4,
          style: isBeach ? 'palm' : 'round',
          shade: rand(),
          isBoulevard: true
        });
      }
    }
  });

  // Coastal beach umbrellas along Barceloneta, Bogatell & Mar Bella (revealed smoothly as you zoom!)
  const umbrellas = [];
  const umbrellaColors = ['#ef4444', '#f59e0b', '#0ea5e9', '#10b981', '#ec4899', '#f8fafc'];
  const beachSegments = [
    [[41.3748, 2.1905], [41.3832, 2.1965]],
    [[41.3905, 2.2035], [41.4025, 2.2155]],
    [[41.4038, 2.2165], [41.4092, 2.2225]]
  ];
  beachSegments.forEach(([a, b]) => {
    const [x1, y1] = latLngToWorld(a);
    const [x2, y2] = latLngToWorld(b);
    for (let i = 0; i < 12; i++) {
      const t = (i + 0.35 + rand() * 0.3) / 12;
      umbrellas.push({
        wx: x1 + (x2 - x1) * t + (rand() - 0.5) * 4,
        wy: y1 + (y2 - y1) * t + 3 + rand() * 5,
        color: umbrellaColors[Math.floor(rand() * umbrellaColors.length)]
      });
    }
  });

  const boats = [
    { lat: 41.366, lng: 2.208, scale: 1.0 },
    { lat: 41.379, lng: 2.216, scale: 0.85 },
    { lat: 41.394, lng: 2.230, scale: 0.95 },
    { lat: 41.358, lng: 2.192, scale: 0.8 },
    { lat: 41.409, lng: 2.244, scale: 0.9 },
    { lat: 41.372, lng: 2.225, scale: 0.75 },
    { lat: 41.388, lng: 2.238, scale: 0.82 }
  ].map(b => {
    const [wx, wy] = latLngToWorld([b.lat, b.lng]);
    return { wx, wy, scale: b.scale };
  });

  // Docked marina yachts inside Port Vell, Port Olímpic & Port Fòrum
  const marinaYachts = [
    [41.3765, 2.1825], [41.3755, 2.1835], [41.3745, 2.1842], [41.3782, 2.1832],
    [41.3852, 2.2015], [41.3860, 2.2028], [41.3868, 2.2012], [41.3845, 2.2005],
    [41.4105, 2.2278], [41.4114, 2.2292], [41.4096, 2.2288]
  ].map(([lat, lng]) => {
    const [wx, wy] = latLngToWorld([lat, lng]);
    return { wx, wy, angle: -0.6 + rand() * 0.4 };
  });

  return { blocks, trees, boats, umbrellas, marinaYachts };
}

// Bespoke Mediterranean Editorial Palettes (Sunlit Day · Rose Dawn · Golden Dusk · Sapphire Night)
const PALETTES = {
  day: {
    skyTop: '#e3ecf2',
    landTop: '#f8f4eb',
    land: '#efe8da',
    urbanWash: 'rgba(218, 198, 172, 0.28)',
    sand: '#f1d9a7',
    seaBathymetry: 'rgba(116, 214, 224, 0.42)',
    seaShallow: '#77cde0',
    sea: '#4aa5c4',
    seaDeep: '#2b7ba3',
    seaFoam: 'rgba(255, 255, 255, 0.86)',
    seaWave: 'rgba(255, 255, 255, 0.36)',
    coastline: '#1f7490',
    roadMajor: 'rgba(136, 118, 96, 0.42)',
    roadMinor: 'rgba(154, 138, 118, 0.22)',
    mountainTop: '#bfd7ac',
    mountainTopLit: '#d5e6c3',
    mountainSide: '#8ea97d',
    ridgeTop: '#a4c48e',
    ridgeTopLit: '#bcd8a7',
    ridgeSide: '#708f62',
    peakTop: '#8db378',
    parkHillTop: '#9cd09d',
    parkHillTopLit: '#b6e2b6',
    parkHillSide: '#6ca373',
    blockRoofA: '#f5e8d6',
    blockRoofB: '#ecc7a6',
    blockRoofOld: '#e0a282',
    blockWallL: '#d6bfa8',
    blockWallR: '#b89b82',
    shadow: 'rgba(30, 46, 66, 0.13)',
    treeLight: '#3d9960',
    treeDark: '#236640',
    label: 'rgba(34, 48, 66, 0.68)',
    neighborhoodLabel: 'rgba(34, 44, 58, 0.78)',
    neighborhoodHalo: 'rgba(248, 244, 235, 0.90)',
    seaLabel: 'rgba(255, 255, 255, 0.72)',
    badgeBg: 'rgba(255, 254, 251, 0.96)',
    badgeText: '#14191f',
    badgeBorder: 'rgba(15, 23, 42, 0.12)',
    landmarkLabelBg: 'rgba(255, 253, 249, 0.94)',
    cadenceArc: '#0f172a',
    windowGlow: null
  },
  dawn: {
    skyTop: '#ead8d2',
    landTop: '#f5ece3',
    land: '#ede1d4',
    urbanWash: 'rgba(216, 188, 168, 0.26)',
    sand: '#eed0ab',
    seaBathymetry: 'rgba(176, 214, 232, 0.38)',
    seaShallow: '#9ecfe2',
    sea: '#70aec9',
    seaDeep: '#4a85a8',
    seaFoam: 'rgba(255, 248, 240, 0.80)',
    seaWave: 'rgba(255, 242, 228, 0.36)',
    coastline: '#2e7291',
    roadMajor: 'rgba(134, 108, 96, 0.40)',
    roadMinor: 'rgba(146, 122, 110, 0.20)',
    mountainTop: '#bfd1b4',
    mountainTopLit: '#d5e0ca',
    mountainSide: '#90a689',
    ridgeTop: '#a3ba98',
    ridgeTopLit: '#bad0ae',
    ridgeSide: '#738c6f',
    peakTop: '#90ac86',
    parkHillTop: '#9fcba2',
    parkHillTopLit: '#b7dfb9',
    parkHillSide: '#709e78',
    blockRoofA: '#f4e6d8',
    blockRoofB: '#ecc6ac',
    blockRoofOld: '#e2a78c',
    blockWallL: '#d4b8a6',
    blockWallR: '#b89a88',
    shadow: 'rgba(56, 42, 62, 0.14)',
    treeLight: '#409162',
    treeDark: '#266141',
    label: 'rgba(54, 46, 58, 0.68)',
    neighborhoodLabel: 'rgba(48, 40, 52, 0.78)',
    neighborhoodHalo: 'rgba(245, 236, 227, 0.88)',
    seaLabel: 'rgba(255, 248, 240, 0.70)',
    badgeBg: 'rgba(255, 252, 248, 0.96)',
    badgeText: '#1b1920',
    badgeBorder: 'rgba(28, 22, 34, 0.13)',
    landmarkLabelBg: 'rgba(255, 251, 247, 0.93)',
    cadenceArc: '#1e293b',
    windowGlow: null
  },
  dusk: {
    skyTop: '#241a2e',
    landTop: '#312638',
    land: '#261e2e',
    urbanWash: 'rgba(244, 162, 97, 0.08)',
    sand: '#5b4740',
    seaBathymetry: 'rgba(244, 162, 97, 0.14)',
    seaShallow: '#283f58',
    sea: '#1b2f46',
    seaDeep: '#111f32',
    seaFoam: 'rgba(252, 192, 138, 0.42)',
    seaWave: 'rgba(249, 172, 108, 0.22)',
    coastline: '#f0a272',
    roadMajor: 'rgba(253, 206, 152, 0.36)',
    roadMinor: 'rgba(235, 196, 168, 0.16)',
    mountainTop: '#324046',
    mountainTopLit: '#425157',
    mountainSide: '#202930',
    ridgeTop: '#29373f',
    ridgeTopLit: '#374850',
    ridgeSide: '#182028',
    peakTop: '#24313a',
    parkHillTop: '#2a4740',
    parkHillTopLit: '#385c52',
    parkHillSide: '#1b312d',
    blockRoofA: '#584858',
    blockRoofB: '#6d5156',
    blockRoofOld: '#785452',
    blockWallL: '#413545',
    blockWallR: '#2e2533',
    shadow: 'rgba(5, 3, 12, 0.38)',
    treeLight: '#387459',
    treeDark: '#1f4938',
    label: 'rgba(250, 228, 210, 0.64)',
    neighborhoodLabel: 'rgba(250, 232, 218, 0.78)',
    neighborhoodHalo: 'rgba(34, 27, 41, 0.86)',
    seaLabel: 'rgba(176, 214, 236, 0.56)',
    badgeBg: 'rgba(32, 26, 40, 0.94)',
    badgeText: '#faf3ec',
    badgeBorder: 'rgba(255, 224, 200, 0.22)',
    landmarkLabelBg: 'rgba(34, 28, 44, 0.92)',
    cadenceArc: '#fbbf24',
    windowGlow: 'rgba(251, 191, 36, 0.76)'
  },
  night: {
    skyTop: '#070e1c',
    landTop: '#131f33',
    land: '#0d1626',
    urbanWash: 'rgba(251, 191, 36, 0.05)',
    sand: '#252f42',
    seaBathymetry: 'rgba(56, 189, 248, 0.14)',
    seaShallow: '#112a46',
    sea: '#0a1c34',
    seaDeep: '#050f20',
    seaFoam: 'rgba(56, 189, 248, 0.34)',
    seaWave: 'rgba(56, 189, 248, 0.16)',
    coastline: '#38bdf8',
    roadMajor: 'rgba(251, 191, 36, 0.36)',
    roadMinor: 'rgba(148, 175, 214, 0.15)',
    mountainTop: '#1a293c',
    mountainTopLit: '#23364d',
    mountainSide: '#0e1726',
    ridgeTop: '#162436',
    ridgeTopLit: '#1f3249',
    ridgeSide: '#0a121f',
    peakTop: '#132030',
    parkHillTop: '#183834',
    parkHillTopLit: '#214b45',
    parkHillSide: '#0e2423',
    blockRoofA: '#283852',
    blockRoofB: '#32425e',
    blockRoofOld: '#3e455f',
    blockWallL: '#1c283e',
    blockWallR: '#111a2b',
    shadow: 'rgba(2, 5, 14, 0.52)',
    treeLight: '#23634d',
    treeDark: '#133c2f',
    label: 'rgba(216, 228, 244, 0.56)',
    neighborhoodLabel: 'rgba(226, 236, 249, 0.78)',
    neighborhoodHalo: 'rgba(10, 17, 32, 0.88)',
    seaLabel: 'rgba(125, 211, 252, 0.46)',
    badgeBg: 'rgba(14, 22, 36, 0.94)',
    badgeText: '#f1f5f9',
    badgeBorder: 'rgba(148, 173, 209, 0.24)',
    landmarkLabelBg: 'rgba(14, 22, 36, 0.92)',
    cadenceArc: '#38bdf8',
    windowGlow: 'rgba(253, 224, 71, 0.76)'
  }
};

export class IllustratedMap {
  constructor(container, callbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.camera = { panX: 18, panY: 16, zoom: 1.0, pitch: 0, bearing: 0 };
    this.targetCamera = { ...this.camera };
    this.is3D = false;
    this.lastState = null;

    this.hitSpots = [];
    this.hitVetted = [];
    this.hitZoneBadges = [];
    this.hitHome = null;
    this.hoveredSpotId = null;
    this.hoveredVettedId = null;
    this.hoveredZoneId = null;

    this.pointer = {
      down: false, moved: false, mode: 'pan',
      startX: 0, startY: 0, startPanX: 0, startPanY: 0, startBearing: 0, startPitch: 0
    };
    this.touchPinch = null;

    this.fabric = buildIllustrativeCityFabric();
    this.seaWorld = GEO_BASEMAP.seaPolygon.map(latLngToWorld);
    this.coastWorld = GEO_BASEMAP.coastline.map(latLngToWorld);
    this.besosWorld = GEO_BASEMAP.besos.map(latLngToWorld);
    this.arteriesWorld = GEO_BASEMAP.arteries.map(a => ({ ...a, pts: a.points.map(latLngToWorld) }));
    this.tiersWorld = GEO_BASEMAP.terrainTiers.map(t => ({ ...t, pts: t.polygon.map(latLngToWorld) }));
    this.zonesWorld = ZONES.map(z => ({
      ...z,
      wPolys: z.polygons.map(p => p.map(latLngToWorld)),
      wLabel: latLngToWorld(z.labelAnchor)
    }));
    this.districtsWorld = AREA_DISTRICTS.map(d => ({
      ...d,
      wPoly: d.polygon.map(latLngToWorld),
      wLabel: latLngToWorld(d.labelPos)
    }));
    this.landmarksWorld = LANDMARKS_3D.map(l => {
      const [wx, wy] = latLngToWorld([l.lat, l.lng]);
      return { ...l, wx, wy };
    });
    this.spotsWorld = SPOTS.map(s => {
      const [wx, wy] = latLngToWorld([s.lat, s.lng]);
      return { ...s, wx, wy };
    });
    this.urbanParksWorld = (GEO_BASEMAP.urbanParks || []).map(pk => ({
      ...pk,
      pts: pk.polygon.map(latLngToWorld)
    }));
    this.harborsWorld = {
      barcelonetaPeninsula: GEO_BASEMAP.harbors.barcelonetaPeninsula.map(latLngToWorld),
      portBarcelonaWharf: GEO_BASEMAP.harbors.portBarcelonaWharf.map(latLngToWorld),
      portVellPier: GEO_BASEMAP.harbors.portVellPier.map(latLngToWorld),
      portOlimpicMarina: GEO_BASEMAP.harbors.portOlimpicMarina.map(latLngToWorld),
      portForumMarina: GEO_BASEMAP.harbors.portForumMarina.map(latLngToWorld),
      ciutadellaLake: GEO_BASEMAP.harbors.ciutadellaLake.map(latLngToWorld),
      espigons: GEO_BASEMAP.harbors.espigons.map(pair => pair.map(latLngToWorld))
    };
    this.plazasWorld = GEO_BASEMAP.plazas.map(pl => {
      const [wx, wy] = latLngToWorld([pl.lat, pl.lng]);
      return { ...pl, wx, wy };
    });
    this.clouds = [
      { wx: -310, wy: -290, z: 112, r: 54, speed: 0.0046 },
      { wx: 90, wy: -340, z: 122, r: 64, speed: 0.0038 },
      { wx: 240, wy: -185, z: 106, r: 38, speed: 0.0048 }
    ];
    this.stars = Array.from({ length: 36 }, (_, i) => ({
      xFrac: ((i * 73 + 19) % 100) / 100,
      yFrac: ((i * 41 + 7) % 30) / 100,
      phase: i * 1.1,
      size: i % 3 === 0 ? 1.6 : 1.0
    }));
    this.homeWorld = latLngToWorld([HOME_LOCATION.lat, HOME_LOCATION.lng]);
    this.vettedWorld = VETTED_SPOTS.map(v => {
      const [wx, wy] = latLngToWorld([v.lat, v.lng]);
      const cat = VETTED_CATEGORIES.find(c => c.id === v.category) || VETTED_CATEGORIES[0];
      return { ...v, wx, wy, color: cat.color, emoji: cat.emoji, catLabel: cat.label };
    });

    this._initCanvas();
    this._bindEvents();
    this._startLoop();
  }

  _initCanvas() {
    this.container.innerHTML = '';
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'illustrated-canvas';
    this.canvas.setAttribute('aria-label', 'Interactive 2D and 3D illustrated map of Barcelona');
    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    this._resize();
    this.resizeObserver = new ResizeObserver(() => this._resize());
    this.resizeObserver.observe(this.container);
  }

  _resize() {
    const rect = this.container.getBoundingClientRect();
    this.width = Math.max(300, rect.width);
    this.height = Math.max(300, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.dpr = dpr;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.needsRender = true;
  }

  set3D(enable) {
    this.is3D = Boolean(enable);
    if (this.is3D) {
      this.targetCamera.pitch = degToRad(52);
      if (this.targetCamera.zoom < 1.08) this.targetCamera.zoom = 1.15;
    } else {
      this.targetCamera.pitch = 0;
      this.targetCamera.bearing = 0;
      if (this.targetCamera.zoom > 1.05 && this.targetCamera.zoom < 1.25) {
        this.targetCamera.zoom = 1.0;
      }
    }
    this.needsRender = true;
  }

  orbitBy(deltaDeg) {
    if (!this.is3D) this.set3D(true);
    this.targetCamera.bearing = normalizeAngle(this.targetCamera.bearing + degToRad(deltaDeg));
    this.needsRender = true;
  }

  resetCompass() {
    this.targetCamera.bearing = 0;
    this.needsRender = true;
  }

  screenToWorld(sx, sy, cam = this.targetCamera) {
    const isNarrow = this.width < 600;
    const baseScale = Math.min(this.width / (isNarrow ? 760 : 960), this.height / (isNarrow ? 760 : 735)) * cam.zoom;
    const cx = this.width * 0.5;
    const cy = this.height * (isNarrow ? 0.48 : 0.455 + (cam.pitch / degToRad(52)) * 0.03);
    const cosP = Math.max(0.45, Math.cos(cam.pitch));
    const rx = (sx - cx) / baseScale;
    const ry = (sy - cy) / (baseScale * cosP);
    const cosB = Math.cos(cam.bearing);
    const sinB = Math.sin(cam.bearing);
    const dx = rx * cosB + ry * sinB;
    const dy = -rx * sinB + ry * cosB;
    return [cam.panX + dx, cam.panY + dy];
  }

  setZoom(nextZoom, anchorX = null, anchorY = null) {
    const clamped = clamp(nextZoom, 0.70, 16.0);
    if (anchorX != null && anchorY != null && Math.abs(clamped - this.targetCamera.zoom) > 0.0005) {
      const before = this.screenToWorld(anchorX, anchorY, this.targetCamera);
      this.targetCamera.zoom = clamped;
      const after = this.screenToWorld(anchorX, anchorY, this.targetCamera);
      this.targetCamera.panX = clamp(this.targetCamera.panX + (before[0] - after[0]), -680, 680);
      this.targetCamera.panY = clamp(this.targetCamera.panY + (before[1] - after[1]), -580, 580);
    } else {
      this.targetCamera.zoom = clamped;
    }
    this.needsRender = true;
  }

  resetView() {
    this.targetCamera.panX = 18;
    this.targetCamera.panY = 16;
    this.targetCamera.zoom = this.is3D ? 1.08 : 1.0;
    this.targetCamera.bearing = 0;
    this.targetCamera.pitch = this.is3D ? degToRad(52) : 0;
    this.needsRender = true;
  }

  focusPoint(lat, lng, zoomLevel = 1.65) {
    const [wx, wy] = latLngToWorld([lat, lng]);
    this.targetCamera.panX = wx;
    this.targetCamera.panY = wy + (this.is3D ? 14 : 18);
    this.targetCamera.zoom = clamp(zoomLevel, 0.9, 14.0);
    this.needsRender = true;
  }

  focusPoints(latLngList, fallbackZoom = 1.48) {
    if (!latLngList || !latLngList.length) return;
    if (latLngList.length === 1) {
      this.focusPoint(latLngList[0][0], latLngList[0][1], Math.max(fallbackZoom, 1.55));
      return;
    }
    const pts = latLngList.map(ll => latLngToWorld(ll));
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(([x, y]) => {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    });
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const span = Math.max(maxX - minX, maxY - minY, 95);
    const fitZoom = clamp(440 / span, 1.12, 2.35);
    this.targetCamera.panX = cx;
    this.targetCamera.panY = cy + (this.is3D ? 14 : 16);
    this.targetCamera.zoom = Math.max(fallbackZoom * 0.92, fitZoom);
    this.needsRender = true;
  }

  update(nextState) {
    this.lastState = nextState;
    this.needsRender = true;
  }

  project(wx, wy, wz = 0) {
    const c = this.camera;
    const isNarrow = this.width < 600;
    const baseScale = Math.min(this.width / (isNarrow ? 760 : 960), this.height / (isNarrow ? 760 : 735)) * c.zoom;
    const cx = this.width * 0.5;
    const cy = this.height * (isNarrow ? 0.48 : 0.455 + (c.pitch / degToRad(52)) * 0.03);

    const dx = wx - c.panX;
    const dy = wy - c.panY;

    const cosB = Math.cos(c.bearing);
    const sinB = Math.sin(c.bearing);
    const rx = dx * cosB - dy * sinB;
    const ry = dx * sinB + dy * cosB;

    const cosP = Math.cos(c.pitch);
    const sinP = Math.sin(c.pitch);

    const yTilt = ry * cosP - wz * sinP;
    const depthAlongView = ry * sinP + wz * cosP;

    const camDist = 1480;
    const persp = c.pitch > 0.002 ? camDist / Math.max(320, camDist - depthAlongView * 0.95) : 1.0;
    const s = baseScale * persp;

    return { sx: cx + rx * s, sy: cy + yTilt * s, scale: s, depth: ry };
  }

  _bindEvents() {
    const cv = this.canvas;
    cv.addEventListener('contextmenu', (e) => e.preventDefault());

    // Two-finger iPhone pinch-to-zoom & twist-orbit with wrap-safe angle delta & no finger-lift jump
    cv.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        this.pointer.down = false;
        this.pointer.moved = true;
        const [t1, t2] = e.touches;
        this.touchPinch = {
          dist: Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY),
          angle: Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX),
          startZoom: this.targetCamera.zoom,
          startBearing: this.targetCamera.bearing
        };
      }
    }, { passive: false });

    cv.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && this.touchPinch) {
        e.preventDefault();
        const [t1, t2] = e.touches;
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        const angle = Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX);
        this.setZoom(this.touchPinch.startZoom * (dist / Math.max(10, this.touchPinch.dist)));
        if (this.is3D) {
          const dAngle = shortestAngleDiff(this.touchPinch.angle, angle);
          // Small deadzone (4°) prevents accidental spin while pure pinching
          if (Math.abs(dAngle) > 0.07) {
            this.targetCamera.bearing = normalizeAngle(this.touchPinch.startBearing + dAngle);
          }
        }
        this.needsRender = true;
      }
    }, { passive: false });

    cv.addEventListener('touchend', (e) => {
      if (e.touches.length < 2) {
        this.touchPinch = null;
        this.pointer.down = false;
      }
    });

    cv.addEventListener('pointerdown', (e) => {
      if (this.touchPinch) return;
      if (e.button !== 0 && e.button !== 2) return;
      this.pointer.down = true;
      this.pointer.moved = false;
      this.pointer.mode = e.button === 2 || e.shiftKey ? 'orbit' : 'pan';
      this.pointer.startX = e.clientX;
      this.pointer.startY = e.clientY;
      this.pointer.startPanX = this.targetCamera.panX;
      this.pointer.startPanY = this.targetCamera.panY;
      this.pointer.startBearing = this.targetCamera.bearing;
      this.pointer.startPitch = this.targetCamera.pitch;
      cv.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (this.touchPinch) return;
      if (!this.pointer.down) {
        this._handleHover(e);
        return;
      }
      const dx = e.clientX - this.pointer.startX;
      const dy = e.clientY - this.pointer.startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) this.pointer.moved = true;

      if (this.pointer.mode === 'orbit') {
        this.targetCamera.bearing = normalizeAngle(this.pointer.startBearing - dx * 0.0075);
        const nextPitch = clamp(this.pointer.startPitch + dy * 0.006, 0, degToRad(58));
        this.targetCamera.pitch = nextPitch;
        this.is3D = nextPitch > degToRad(8);
        if (this.callbacks.onCameraChange) {
          this.callbacks.onCameraChange({ is3D: this.is3D, bearing: this.targetCamera.bearing, zoom: this.camera.zoom });
        }
      } else {
        const isNarrow = this.width < 600;
        const baseScale = Math.min(this.width / (isNarrow ? 820 : 1080), this.height / (isNarrow ? 820 : 810)) * this.camera.zoom;
        const cosP = Math.max(0.42, Math.cos(this.camera.pitch));
        const u = -dx / baseScale;
        const v = -dy / (baseScale * cosP);
        // Exact inverse of current bearing rotation so panning ALWAYS matches finger/mouse direction at any angle
        const cosB = Math.cos(this.camera.bearing);
        const sinB = Math.sin(this.camera.bearing);
        const dPanX = u * cosB + v * sinB;
        const dPanY = -u * sinB + v * cosB;

        this.targetCamera.panX = clamp(this.pointer.startPanX + dPanX, -680, 680);
        this.targetCamera.panY = clamp(this.pointer.startPanY + dPanY, -580, 580);
      }
      this.needsRender = true;
    });

    window.addEventListener('pointerup', () => {
      if (!this.pointer.down) return;
      this.pointer.down = false;
      cv.classList.remove('is-dragging');
      setTimeout(() => { this.pointer.moved = false; }, 20);
    });

    cv.addEventListener('click', (e) => {
      if (this.pointer.moved) return;
      const rect = cv.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (this.hitHome && Math.hypot(mx - this.hitHome.sx, my - this.hitHome.sy) <= 22) {
        if (this.callbacks.onSelectHome) this.callbacks.onSelectHome();
        return;
      }

      for (let i = this.hitVetted.length - 1; i >= 0; i--) {
        const hv = this.hitVetted[i];
        if (Math.hypot(mx - hv.sx, my - hv.sy) <= hv.r + 7) {
          if (this.callbacks.onSelectVetted) this.callbacks.onSelectVetted(hv.id);
          return;
        }
      }

      for (let i = this.hitSpots.length - 1; i >= 0; i--) {
        const h = this.hitSpots[i];
        if (Math.hypot(mx - h.sx, my - h.sy) <= h.r + 7) {
          this.callbacks.onSelectSpot(h.id);
          return;
        }
      }

      for (let i = this.hitZoneBadges.length - 1; i >= 0; i--) {
        const b = this.hitZoneBadges[i];
        if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
          this.callbacks.onSelectZone(b.id);
          return;
        }
      }

      const order = ['A', 'D', 'E', 'C', 'B'];
      const is3DNow = clamp(this.camera.pitch / degToRad(52), 0, 1);
      for (const zId of order) {
        const z = this.zonesWorld.find(zw => zw.id === zId);
        const zElev = z.elevation * is3DNow * 0.72 + 1;
        for (const wPoly of z.wPolys) {
          const sPoly = wPoly.map(([wx, wy]) => {
            const p = this.project(wx, wy, zElev);
            return [p.sx, p.sy];
          });
          if (pointInPoly(mx, my, sPoly)) {
            this.callbacks.onSelectZone(zId);
            return;
          }
        }
      }

      this.callbacks.onClearSelection();
    });

    cv.addEventListener('dblclick', (e) => {
      const rect = cv.getBoundingClientRect();
      this.setZoom(this.targetCamera.zoom * 1.75, e.clientX - rect.left, e.clientY - rect.top);
    });

    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = cv.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const speed = e.ctrlKey ? 0.0085 : 0.0022;
      const factor = Math.exp(-clamp(e.deltaY, -120, 120) * speed);
      this.setZoom(this.targetCamera.zoom * factor, mx, my);
    }, { passive: false });
  }

  _handleHover(e) {
    const rect = this.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    if (mx < 0 || my < 0 || mx > rect.width || my > rect.height) {
      if (this.hoveredSpotId || this.hoveredVettedId || this.hoveredZoneId) {
        this.hoveredSpotId = null;
        this.hoveredVettedId = null;
        this.hoveredZoneId = null;
        this.needsRender = true;
      }
      return;
    }

    let nextVetted = null;
    for (let i = this.hitVetted.length - 1; i >= 0; i--) {
      const hv = this.hitVetted[i];
      if (Math.hypot(mx - hv.sx, my - hv.sy) <= hv.r + 6) {
        nextVetted = hv.id;
        break;
      }
    }

    let nextSpot = null;
    if (!nextVetted) {
      for (let i = this.hitSpots.length - 1; i >= 0; i--) {
        const h = this.hitSpots[i];
        if (Math.hypot(mx - h.sx, my - h.sy) <= h.r + 6) {
          nextSpot = h.id;
          break;
        }
      }
    }

    let nextZone = null;
    if (!nextSpot && !nextVetted) {
      for (let i = this.hitZoneBadges.length - 1; i >= 0; i--) {
        const b = this.hitZoneBadges[i];
        if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
          nextZone = b.id;
          break;
        }
      }
    }

    const overHome = this.hitHome && Math.hypot(mx - this.hitHome.sx, my - this.hitHome.sy) <= 22;
    if (nextSpot !== this.hoveredSpotId || nextVetted !== this.hoveredVettedId || nextZone !== this.hoveredZoneId) {
      this.hoveredSpotId = nextSpot;
      this.hoveredVettedId = nextVetted;
      this.hoveredZoneId = nextZone;
      this.canvas.style.cursor = nextSpot || nextVetted || nextZone || overHome ? 'pointer' : 'grab';
      this.needsRender = true;
    } else if (overHome) {
      this.canvas.style.cursor = 'pointer';
    }
  }

  _startLoop() {
    const tick = (ts) => {
      const c = this.camera;
      const t = this.targetCamera;
      const ease = 0.22;
      let moving = false;

      for (const k of ['panX', 'panY', 'zoom', 'pitch']) {
        const diff = t[k] - c[k];
        if (Math.abs(diff) > 0.0006) {
          c[k] += diff * ease;
          moving = true;
        } else {
          c[k] = t[k];
        }
      }

      // Shortest-arc bearing interpolation so rotating across ±180° never whips backward
      const bDiff = shortestAngleDiff(c.bearing, t.bearing);
      if (Math.abs(bDiff) > 0.0006) {
        c.bearing = normalizeAngle(c.bearing + bDiff * ease);
        moving = true;
      } else {
        c.bearing = normalizeAngle(t.bearing);
      }

      if (moving && this.callbacks.onCameraChange) {
        this.callbacks.onCameraChange({ is3D: c.pitch > degToRad(12), bearing: c.bearing, zoom: c.zoom });
      }

      if (this.lastState) {
        this._render(ts || 0);
        this.needsRender = false;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ================= DRAWING HELPERS =================
  _tracePoly(ctx, pts2D, close = true) {
    if (!pts2D.length) return;
    ctx.beginPath();
    ctx.moveTo(pts2D[0].sx, pts2D[0].sy);
    for (let i = 1; i < pts2D.length; i++) ctx.lineTo(pts2D[i].sx, pts2D[i].sy);
    if (close) ctx.closePath();
  }

  _traceSmoothPoly(ctx, pts) {
    const n = pts.length;
    if (n < 3) return this._tracePoly(ctx, pts, true);
    ctx.beginPath();
    const firstMidX = (pts[n - 1].sx + pts[0].sx) / 2;
    const firstMidY = (pts[n - 1].sy + pts[0].sy) / 2;
    ctx.moveTo(firstMidX, firstMidY);
    for (let i = 0; i < n; i++) {
      const curr = pts[i];
      const next = pts[(i + 1) % n];
      ctx.quadraticCurveTo(curr.sx, curr.sy, (curr.sx + next.sx) / 2, (curr.sy + next.sy) / 2);
    }
    ctx.closePath();
  }

  _traceSmoothLine(ctx, pts) {
    const n = pts.length;
    if (n < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].sx, pts[0].sy);
    for (let i = 1; i < n - 1; i++) {
      ctx.quadraticCurveTo(pts[i].sx, pts[i].sy, (pts[i].sx + pts[i + 1].sx) / 2, (pts[i].sy + pts[i + 1].sy) / 2);
    }
    ctx.lineTo(pts[n - 1].sx, pts[n - 1].sy);
  }

  _sampleSmoothPoints(worldPts, stepsPerEdge = 4) {
    const n = worldPts.length;
    const out = [];
    for (let i = 0; i < n; i++) {
      const p0 = worldPts[(i - 1 + n) % n];
      const p1 = worldPts[i];
      const p2 = worldPts[(i + 1) % n];
      const m1 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
      const m2 = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
      for (let s = 0; s < stepsPerEdge; s++) {
        const t = s / stepsPerEdge;
        const u = 1 - t;
        out.push([
          u * u * m1[0] + 2 * u * t * p1[0] + t * t * m2[0],
          u * u * m1[1] + 2 * u * t * p1[1] + t * t * m2[1]
        ]);
      }
    }
    return out;
  }

  // Draws extruded side walls sorted strictly back-to-front by camera depth at ANY 360° bearing!
  _drawSortedSideWalls(ctx, botPts, topPts, sideColor, sunDirX = -0.6, useDirectional = true) {
    const [sr, sg, sb] = hexToRgb(sideColor);
    const quads = [];
    const n = topPts.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const b0 = botPts[i], b1 = botPts[j];
      const t0 = topPts[i], t1 = topPts[j];
      const avgDepth = (b0.depth + b1.depth) * 0.5;
      quads.push({ b0, b1, t0, t1, avgDepth });
    }
    // Painter's algorithm: farthest side quads first, closest side quads last!
    quads.sort((a, b) => a.avgDepth - b.avgDepth);

    for (const q of quads) {
      const edgeX = q.t1.sx - q.t0.sx;
      const edgeY = q.t1.sy - q.t0.sy;
      const len = Math.hypot(edgeX, edgeY) || 1;
      const nx = edgeY / len;
      const ny = -edgeX / len;
      const light = useDirectional
        ? clamp(0.84 + (nx * -sunDirX + ny * 0.42) * 0.28, 0.56, 1.18)
        : clamp(0.88 + (nx * 0.16), 0.72, 1.10);
      ctx.fillStyle = `rgb(${Math.min(255, Math.round(sr * light))},${Math.min(255, Math.round(sg * light))},${Math.min(255, Math.round(sb * light))})`;
      ctx.beginPath();
      ctx.moveTo(q.b0.sx, q.b0.sy);
      ctx.lineTo(q.b1.sx, q.b1.sy);
      ctx.lineTo(q.t1.sx, q.t1.sy);
      ctx.lineTo(q.t0.sx, q.t0.sy);
      ctx.closePath();
      ctx.fill();
    }
  }

  _drawSmoothTerrainTier(ctx, worldPts, zBottom, zTop, topColor, sideColor, sunDirX = -0.6, topLitColor = null) {
    const smoothWorld = this._sampleSmoothPoints(worldPts, 4);
    const topPts = smoothWorld.map(([wx, wy]) => this.project(wx, wy, zTop));

    if (this.camera.pitch > 0.02 && zTop > zBottom) {
      const botPts = smoothWorld.map(([wx, wy]) => this.project(wx, wy, zBottom));
      this._drawSortedSideWalls(ctx, botPts, topPts, sideColor, sunDirX, true);
    }

    this._tracePoly(ctx, topPts, true);
    if (topLitColor && topPts.length > 2) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const pt of topPts) {
        if (pt.sx < minX) minX = pt.sx;
        if (pt.sx > maxX) maxX = pt.sx;
        if (pt.sy < minY) minY = pt.sy;
        if (pt.sy > maxY) maxY = pt.sy;
      }
      const g = ctx.createLinearGradient(minX, minY, maxX, maxY);
      g.addColorStop(0, topLitColor);
      g.addColorStop(1, topColor);
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = topColor;
    }
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }

  _drawExtrudedPolygon(ctx, worldPts, zBottom, zTop, topColor, sideColor, strokeColor = null, lineWidth = 1) {
    const topPts = worldPts.map(([wx, wy]) => this.project(wx, wy, zTop));
    if (this.camera.pitch > 0.02 && zTop > zBottom) {
      const botPts = worldPts.map(([wx, wy]) => this.project(wx, wy, zBottom));
      this._drawSortedSideWalls(ctx, botPts, topPts, sideColor, -0.6, false);
    }
    this._tracePoly(ctx, topPts, true);
    ctx.fillStyle = topColor;
    ctx.fill();
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  _drawBlock(ctx, b, pal, sunDirX, sunDirY, is3DAmount) {
    const centerCheck = this.project(b.wx, b.wy, b.baseZ);
    if (centerCheck.sx < -65 || centerCheck.sx > this.width + 65 || centerCheck.sy < -65 || centerCheck.sy > this.height + 65) return;

    const halfX = b.size * 0.5;
    const halfY = b.size * 0.5 * (b.aspectY || 1);
    const ch = b.kind === 'eixample' ? b.size * 0.22 : b.kind === 'modern' ? b.size * 0.04 : b.size * 0.08;
    const oct = [
      [b.wx - halfX + ch, b.wy - halfY], [b.wx + halfX - ch, b.wy - halfY],
      [b.wx + halfX, b.wy - halfY + ch], [b.wx + halfX, b.wy + halfY - ch],
      [b.wx + halfX - ch, b.wy + halfY], [b.wx - halfX + ch, b.wy + halfY],
      [b.wx - halfX, b.wy + halfY - ch], [b.wx - halfX, b.wy - halfY + ch]
    ];

    const h = b.height * is3DAmount;
    if (is3DAmount > 0.08) {
      const shPts = oct.map(([x, y]) => this.project(x + sunDirX * h * 0.58, y + sunDirY * h * 0.58, b.baseZ));
      this._tracePoly(ctx, shPts, true);
      ctx.fillStyle = pal.shadow;
      ctx.fill();
    }

    const isNight = Boolean(pal.windowGlow);
    let roofColor = b.kind === 'oldtown' ? pal.blockRoofOld
      : b.kind === 'barceloneta' ? (isNight ? '#334155' : '#e8be96')
      : b.kind === 'modern' ? (isNight ? '#2c3d52' : (b.warmth > 0.5 ? '#d8e3ec' : '#cbd9e6'))
      : (b.warmth > 0.5 ? pal.blockRoofB : pal.blockRoofA);
    let wallColor = b.kind === 'modern'
      ? (isNight ? '#1e2c3e' : '#9fb4c7')
      : (b.warmth > 0.5 ? pal.blockWallR : pal.blockWallL);
    const edgeStroke = isNight ? 'rgba(255, 255, 255, 0.09)' : (b.kind === 'modern' ? 'rgba(71, 85, 105, 0.22)' : 'rgba(120, 88, 62, 0.19)');
    this._drawExtrudedPolygon(ctx, oct, b.baseZ, b.baseZ + h, roofColor, wallColor, edgeStroke, 0.65);

    if (b.kind === 'eixample') {
      // Crisp chamfered parapet inset & recessed courtyard garden (Illa de l'Eixample)
      const inner = halfX * 0.42;
      const cPts = [
        [b.wx - inner, b.wy - inner], [b.wx + inner, b.wy - inner],
        [b.wx + inner, b.wy + inner], [b.wx - inner, b.wy + inner]
      ].map(([x, y]) => this.project(x, y, b.baseZ + h));
      this._tracePoly(ctx, cPts, true);
      ctx.fillStyle = isNight ? 'rgba(15, 23, 42, 0.68)' : 'rgba(92, 148, 84, 0.44)';
      ctx.fill();
      ctx.strokeStyle = isNight ? 'rgba(251, 191, 36, 0.22)' : 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      // Subtle rooftop penthouse/terrace volume on select blocks for richer skyline texture
      if (b.warmth > 0.62 && this.camera.zoom >= 0.95) {
        const pW = halfX * 0.30;
        const pPts = [
          [b.wx - halfX * 0.72, b.wy - pW], [b.wx - halfX * 0.38, b.wy - pW],
          [b.wx - halfX * 0.38, b.wy + pW], [b.wx - halfX * 0.72, b.wy + pW]
        ];
        this._drawExtrudedPolygon(ctx, pPts, b.baseZ + h, b.baseZ + h + 1.3 * is3DAmount, roofColor, wallColor);
      }
    } else if (b.kind === 'modern') {
      // Sleek architectural skylight / rooftop mechanical penthouse & glass highlight line
      const g1 = this.project(b.wx - halfX * 0.65, b.wy - halfY * 0.45, b.baseZ + h);
      const g2 = this.project(b.wx + halfX * 0.65, b.wy - halfY * 0.45, b.baseZ + h);
      ctx.strokeStyle = isNight ? 'rgba(125, 211, 252, 0.28)' : 'rgba(255, 255, 255, 0.62)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(g1.sx, g1.sy);
      ctx.lineTo(g2.sx, g2.sy);
      ctx.stroke();
      if (b.height > 7.5 && is3DAmount > 0.1) {
        const cap = [
          [b.wx - halfX * 0.42, b.wy - halfY * 0.42], [b.wx + halfX * 0.42, b.wy - halfY * 0.42],
          [b.wx + halfX * 0.42, b.wy + halfY * 0.42], [b.wx - halfX * 0.42, b.wy + halfY * 0.42]
        ];
        this._drawExtrudedPolygon(ctx, cap, b.baseZ + h, b.baseZ + h + 1.8 * is3DAmount, isNight ? '#38bdf8' : '#e2edf5', wallColor);
      }
    } else if ((b.kind === 'oldtown' || b.kind === 'village') && b.warmth > 0.52) {
      // Warm pitched terracotta ridge line on medieval Old Town & Village roofs
      const r1 = this.project(b.wx - halfX * 0.55, b.wy, b.baseZ + h + 0.8 * is3DAmount);
      const r2 = this.project(b.wx + halfX * 0.55, b.wy, b.baseZ + h + 0.8 * is3DAmount);
      ctx.strokeStyle = isNight ? 'rgba(253, 224, 71, 0.14)' : 'rgba(255, 244, 224, 0.42)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(r1.sx, r1.sy);
      ctx.lineTo(r2.sx, r2.sy);
      ctx.stroke();
    }

    // Fine zoomed-in window detail for high-resolution street feeling (zoom >= 2.0x)
    if (!isNight && this.camera.zoom >= 2.0 && is3DAmount > 0.15 && b.hasWindows) {
      const w1 = this.project(b.wx - halfX * 0.45, b.wy + halfY * 0.92, b.baseZ + h * 0.55);
      const w2 = this.project(b.wx, b.wy + halfY * 0.92, b.baseZ + h * 0.55);
      const w3 = this.project(b.wx + halfX * 0.45, b.wy + halfY * 0.92, b.baseZ + h * 0.55);
      ctx.fillStyle = b.kind === 'modern' ? 'rgba(56, 189, 248, 0.45)' : 'rgba(84, 66, 52, 0.34)';
      ctx.fillRect(w1.sx - 1.2, w1.sy - 1.0, 2.2, 2.0);
      ctx.fillRect(w2.sx - 1.2, w2.sy - 1.0, 2.2, 2.0);
      ctx.fillRect(w3.sx - 1.2, w3.sy - 1.0, 2.2, 2.0);
    }

    if (isNight && b.hasWindows) {
      const wp1 = this.project(b.wx - halfX * 0.35, b.wy + halfY * 0.35, b.baseZ + h * 0.55);
      const wp2 = this.project(b.wx + halfX * 0.3, b.wy - halfY * 0.3, b.baseZ + h * 0.72);
      ctx.fillStyle = b.kind === 'modern' ? 'rgba(125, 211, 252, 0.55)' : pal.windowGlow;
      ctx.fillRect(wp1.sx - 1.1, wp1.sy - 0.9, 2.0, 1.4);
      ctx.fillRect(wp2.sx - 1.0, wp2.sy - 0.8, 1.8, 1.3);
    }
  }

  _drawTree(ctx, t, pal, is3DAmount) {
    const base = this.project(t.wx, t.wy, t.baseZ);
    if (base.sx < -40 || base.sx > this.width + 40 || base.sy < -40 || base.sy > this.height + 40) return;
    const r = t.size * base.scale * 0.64;
    const h = (t.style === 'cypress' ? 13 : t.style === 'palm' ? 12 : 9) * is3DAmount * base.scale;

    ctx.fillStyle = pal.shadow;
    ctx.beginPath();
    ctx.ellipse(base.sx + r * 0.35, base.sy + r * 0.25, r * 0.95, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    const color = t.shade > 0.45 ? pal.treeLight : pal.treeDark;
    if (t.style === 'palm' && is3DAmount > 0.1) {
      // Sculpted Mediterranean Beach & Ciutadella Palm Tree (curved trunk + 5 frond rays)
      ctx.strokeStyle = 'rgba(120, 88, 56, 0.72)';
      ctx.lineWidth = Math.max(1.0, r * 0.26);
      ctx.beginPath();
      ctx.moveTo(base.sx, base.sy);
      ctx.quadraticCurveTo(base.sx + r * 0.25, base.sy - h * 0.55, base.sx, base.sy - h);
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.1, r * 0.34);
      ctx.lineCap = 'round';
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2 + 0.3;
        ctx.beginPath();
        ctx.moveTo(base.sx, base.sy - h);
        ctx.lineTo(base.sx + Math.cos(ang) * r * 1.35, base.sy - h + Math.sin(ang) * r * 0.85);
        ctx.stroke();
      }
    } else if (t.style === 'cypress' && is3DAmount > 0.12) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy - h * 0.65, r * 0.62, r * 1.2 + h * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.style === 'pine' && is3DAmount > 0.12) {
      ctx.strokeStyle = 'rgba(92, 68, 52, 0.55)';
      ctx.lineWidth = Math.max(1, r * 0.24);
      ctx.beginPath();
      ctx.moveTo(base.sx, base.sy);
      ctx.lineTo(base.sx, base.sy - h);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy - h, r * 1.18, r * 0.74, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(base.sx, base.sy - h * 0.35, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Hero 3D Architectural Landmarks (true sculptural multi-part miniature models!)
  _drawLandmark(ctx, lm, pal, is3DAmount, isNight, labelQueue, ts = 0) {
    const base = this.project(lm.wx, lm.wy, lm.baseZ);
    const sc = clamp(base.scale, 0.65, 2.4);
    const lift = lm.height * (0.42 + 0.58 * is3DAmount);
    const top = this.project(lm.wx, lm.wy, lm.baseZ + lift);

    ctx.save();
    // Soft grounded ambient occlusion shadow
    ctx.fillStyle = pal.shadow;
    ctx.beginPath();
    ctx.ellipse(base.sx + 5 * sc, base.sy + 3 * sc, 15 * sc, 8 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    if (lm.type === 'sagrada') {
      // Sagrada Família Basilica: cruciform nave + stepped clerestory + 8 facade towers + 4 Evangelists + central Jesus Spire & Star of Mary
      const navePts = [
        [lm.wx - 14.5, lm.wy - 8.5], [lm.wx - 5.5, lm.wy - 8.5], [lm.wx - 5.5, lm.wy - 12.5],
        [lm.wx + 5.5, lm.wy - 12.5], [lm.wx + 5.5, lm.wy - 8.5], [lm.wx + 14.5, lm.wy - 8.5],
        [lm.wx + 14.5, lm.wy + 8.5], [lm.wx + 5.5, lm.wy + 8.5], [lm.wx + 5.5, lm.wy + 12.5],
        [lm.wx - 5.5, lm.wy + 12.5], [lm.wx - 5.5, lm.wy + 8.5], [lm.wx - 14.5, lm.wy + 8.5]
      ];
      this._drawExtrudedPolygon(ctx, navePts, lm.baseZ, lm.baseZ + lift * 0.34, '#eed3aa', '#b8834d', 'rgba(110,72,34,0.34)', 0.85);
      // Raised central clerestory roof
      const clerePts = [
        [lm.wx - 9.5, lm.wy - 5.2], [lm.wx + 9.5, lm.wy - 5.2],
        [lm.wx + 9.5, lm.wy + 5.2], [lm.wx - 9.5, lm.wy + 5.2]
      ];
      this._drawExtrudedPolygon(ctx, clerePts, lm.baseZ + lift * 0.34, lm.baseZ + lift * 0.48, '#f5dfba', '#c8945e', 'rgba(120,76,34,0.28)', 0.7);

      const spires = [
        // Nativity Facade (4 towers)
        { ox: -10.5, oy: -6.2, h: 0.80, w: 2.3, kind: 'facade' }, { ox: -5.2, oy: -7.5, h: 0.88, w: 2.4, kind: 'facade' },
        { ox: 5.2, oy: -7.5, h: 0.88, w: 2.4, kind: 'facade' }, { ox: 10.5, oy: -6.2, h: 0.80, w: 2.3, kind: 'facade' },
        // Passion Facade (4 towers)
        { ox: -10.5, oy: 6.2, h: 0.78, w: 2.3, kind: 'facade' }, { ox: -5.2, oy: 7.5, h: 0.86, w: 2.4, kind: 'facade' },
        { ox: 5.2, oy: 7.5, h: 0.86, w: 2.4, kind: 'facade' }, { ox: 10.5, oy: 6.2, h: 0.78, w: 2.3, kind: 'facade' },
        // 4 Evangelists around central crossing
        { ox: -3.8, oy: -3.2, h: 1.04, w: 2.8, kind: 'evang' }, { ox: 3.8, oy: -3.2, h: 1.04, w: 2.8, kind: 'evang' },
        { ox: -3.8, oy: 3.2, h: 1.02, w: 2.8, kind: 'evang' }, { ox: 3.8, oy: 3.2, h: 1.02, w: 2.8, kind: 'evang' },
        // Central Tower of Jesus Christ
        { ox: 0, oy: 0, h: 1.36, w: 4.8, kind: 'central' }
      ].map(sp => ({
        ...sp,
        sb: this.project(lm.wx + sp.ox, lm.wy + sp.oy, lm.baseZ + lift * 0.42),
        st: this.project(lm.wx + sp.ox, lm.wy + sp.oy, lm.baseZ + lift * sp.h)
      })).sort((a, b) => a.sb.depth - b.sb.depth);

      spires.forEach(sp => {
        const w = sp.w * sc;
        const grad = ctx.createLinearGradient(sp.sb.sx - w, sp.sb.sy, sp.sb.sx + w, sp.st.sy);
        if (sp.kind === 'central') {
          grad.addColorStop(0, isNight ? '#d69754' : '#c68d53');
          grad.addColorStop(0.55, isNight ? '#fbcf89' : '#eed0a2');
          grad.addColorStop(1, '#fff2d6');
        } else {
          grad.addColorStop(0, isNight ? '#b57b42' : '#bc8650');
          grad.addColorStop(1, isNight ? '#efc07c' : '#e4be8b');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(sp.sb.sx - w, sp.sb.sy);
        ctx.quadraticCurveTo(sp.sb.sx - w * 0.48, (sp.sb.sy + sp.st.sy) * 0.5, sp.st.sx, sp.st.sy);
        ctx.quadraticCurveTo(sp.sb.sx + w * 0.48, (sp.sb.sy + sp.st.sy) * 0.5, sp.sb.sx + w, sp.sb.sy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(110, 66, 24, 0.34)';
        ctx.lineWidth = 0.55;
        ctx.stroke();

        // Colored ceramic pinnacle dot on tower tip
        ctx.fillStyle = sp.kind === 'central' ? '#fde047' : (sp.kind === 'evang' ? '#f8fafc' : '#f59e0b');
        ctx.beginPath();
        ctx.arc(sp.st.sx, sp.st.sy, (sp.kind === 'central' ? 2.6 : 1.1) * Math.min(1.4, sc), 0, Math.PI * 2);
        ctx.fill();
      });

      // Radiant Star of Mary / Golden Cross glow at night
      const crown = this.project(lm.wx, lm.wy, lm.baseZ + lift * 1.38);
      if (isNight) {
        const g = ctx.createRadialGradient(crown.sx, crown.sy + 10 * sc, 2, crown.sx, crown.sy + 10 * sc, 34 * sc);
        g.addColorStop(0, 'rgba(253, 224, 71, 0.62)');
        g.addColorStop(0.45, 'rgba(245, 158, 11, 0.24)');
        g.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(crown.sx, crown.sy + 10 * sc, 34 * sc, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (lm.type === 'glories') {
      // Torre Glòries (Jean Nouvel): sculpted bullet glass silhouette + animated LED louver bands + glossy specular rib
      const w = 7.8 * sc;
      const h = Math.max(20 * sc, base.sy - top.sy);
      const shimmer = 0.5 + 0.5 * Math.sin(ts * 0.0022);
      const grad = ctx.createLinearGradient(base.sx - w, base.sy, base.sx + w, base.sy - h);
      if (isNight) {
        grad.addColorStop(0, '#be185d');
        grad.addColorStop(0.32, '#ec4899');
        grad.addColorStop(0.62, '#4f46e5');
        grad.addColorStop(0.86, '#0ea5e9');
        grad.addColorStop(1, '#bae6fd');
      } else {
        grad.addColorStop(0, '#9d435f');
        grad.addColorStop(0.42, '#476ea8');
        grad.addColorStop(0.78, '#7db3df');
        grad.addColorStop(1, '#e6f5ff');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(base.sx - w, base.sy);
      ctx.lineTo(base.sx - w * 0.94, base.sy - h * 0.58);
      ctx.bezierCurveTo(base.sx - w * 0.85, base.sy - h * 0.98, base.sx + w * 0.85, base.sy - h * 0.98, base.sx + w * 0.94, base.sy - h * 0.58);
      ctx.lineTo(base.sx + w, base.sy);
      ctx.closePath();
      ctx.fill();

      // Horizontal glass louver rings + pixel LED shimmer at night
      for (let f = 0.14; f <= 0.82; f += 0.11) {
        const halfSpan = w * (f > 0.62 ? Math.cos(((f - 0.62) / 0.38) * Math.PI * 0.45) * 0.9 : 0.92);
        ctx.strokeStyle = isNight
          ? (f < 0.45 ? `rgba(244, 114, 182, ${0.42 + shimmer * 0.28})` : `rgba(125, 211, 252, ${0.48 + (1 - shimmer) * 0.28})`)
          : 'rgba(255, 255, 255, 0.48)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(base.sx - halfSpan, base.sy - h * f);
        ctx.lineTo(base.sx + halfSpan, base.sy - h * f);
        ctx.stroke();
      }
      // Curved vertical glass specular highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(base.sx - w * 0.34, base.sy - h * 0.08);
      ctx.quadraticCurveTo(base.sx - w * 0.38, base.sy - h * 0.56, base.sx - w * 0.12, base.sy - h * 0.90);
      ctx.stroke();
      if (isNight) {
        const g = ctx.createRadialGradient(base.sx, base.sy - h * 0.5, 2, base.sx, base.sy - h * 0.5, 26 * sc);
        g.addColorStop(0, 'rgba(99, 102, 241, 0.38)');
        g.addColorStop(1, 'rgba(99, 102, 241, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(base.sx, base.sy - h * 0.5, 26 * sc, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (lm.type === 'hotelW') {
      // Hotel W (Ricardo Bofill): 3D waterfront podium + sweeping silver-blue glass sail with horizontal floorplates
      const podium = [
        [lm.wx - 9, lm.wy - 4], [lm.wx + 9, lm.wy - 4],
        [lm.wx + 9, lm.wy + 4], [lm.wx - 9, lm.wy + 4]
      ];
      this._drawExtrudedPolygon(ctx, podium, lm.baseZ, lm.baseZ + lift * 0.18, isNight ? '#1e3a5f' : '#e2e8f0', isNight ? '#0f172a' : '#94a3b8');

      const h = Math.max(20 * sc, base.sy - top.sy);
      const grad = ctx.createLinearGradient(base.sx - 9 * sc, base.sy, base.sx + 9 * sc, base.sy - h);
      grad.addColorStop(0, isNight ? '#0369a1' : '#7dd3fc');
      grad.addColorStop(0.45, isNight ? '#38bdf8' : '#e0f2fe');
      grad.addColorStop(1, '#ffffff');
      ctx.fillStyle = grad;
      ctx.strokeStyle = isNight ? '#bae6fd' : '#0284c7';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(base.sx - 7.5 * sc, base.sy - 2 * sc);
      ctx.quadraticCurveTo(base.sx - 11.5 * sc, base.sy - h * 0.58, base.sx + 2.5 * sc, base.sy - h);
      ctx.quadraticCurveTo(base.sx + 10.5 * sc, base.sy - h * 0.44, base.sx + 7.2 * sc, base.sy - 2 * sc);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Floorplate glass mullions across the sail
      ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.42)' : 'rgba(2, 132, 199, 0.28)';
      ctx.lineWidth = 0.7;
      for (let f = 0.22; f <= 0.80; f += 0.14) {
        const yF = base.sy - h * f;
        ctx.beginPath();
        ctx.moveTo(base.sx - (7.2 - f * 4.5) * sc, yF);
        ctx.lineTo(base.sx + (7.0 - f * 3.2) * sc, yF);
        ctx.stroke();
      }
      // Illuminated 26th-floor NOXE crown bar
      if (isNight) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(base.sx + 1.8 * sc, base.sy - h * 0.88, 2.0 * sc, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (lm.type === 'tibidabo') {
      // Tibidabo Summit: Neo-Gothic Crypt + Upper Basilica + 4 corner turrets + golden statue + rotating Ferris Wheel + Collserola Tower
      const cryptPts = [
        [lm.wx - 11, lm.wy - 7], [lm.wx + 11, lm.wy - 7],
        [lm.wx + 11, lm.wy + 7], [lm.wx - 11, lm.wy + 7]
      ];
      this._drawExtrudedPolygon(ctx, cryptPts, lm.baseZ, lm.baseZ + lift * 0.24, '#e7decb', '#b5a890', 'rgba(90,78,60,0.3)', 0.7);
      const upperPts = [
        [lm.wx - 7.5, lm.wy - 4.8], [lm.wx + 7.5, lm.wy - 4.8],
        [lm.wx + 7.5, lm.wy + 4.8], [lm.wx - 7.5, lm.wy + 4.8]
      ];
      this._drawExtrudedPolygon(ctx, upperPts, lm.baseZ + lift * 0.24, lm.baseZ + lift * 0.46, '#f8f3ea', '#cdc3ae', 'rgba(90,78,60,0.28)', 0.7);

      // 4 Corner Turrets + Central Gothic Spire
      const turrets = [
        { ox: -6.5, oy: -4, h: 0.64, w: 1.6 }, { ox: 6.5, oy: -4, h: 0.64, w: 1.6 },
        { ox: -6.5, oy: 4, h: 0.64, w: 1.6 }, { ox: 6.5, oy: 4, h: 0.64, w: 1.6 },
        { ox: 0, oy: 0, h: 0.98, w: 4.2 }
      ].map(t => ({
        ...t,
        b: this.project(lm.wx + t.ox, lm.wy + t.oy, lm.baseZ + lift * 0.44),
        p: this.project(lm.wx + t.ox, lm.wy + t.oy, lm.baseZ + lift * t.h)
      })).sort((a, b) => a.b.depth - b.b.depth);
      turrets.forEach(t => {
        ctx.fillStyle = '#f2eadc';
        ctx.beginPath();
        ctx.moveTo(t.b.sx - t.w * sc, t.b.sy);
        ctx.lineTo(t.p.sx, t.p.sy);
        ctx.lineTo(t.b.sx + t.w * sc, t.b.sy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(100,88,72,0.35)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      });
      const statue = this.project(lm.wx, lm.wy, lm.baseZ + lift * 1.01);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(statue.sx, statue.sy, 2.0 * sc, 0, Math.PI * 2);
      ctx.fill();

      // Rotating Tibidabo Giradabo Ferris Wheel (spokes + glowing cabins!)
      const fw = this.project(lm.wx + 14, lm.wy + 2, lm.baseZ + lift * 0.34);
      const fwBase = this.project(lm.wx + 14, lm.wy + 2, lm.baseZ);
      const fwR = 5.6 * sc;
      ctx.strokeStyle = isNight ? '#cbd5e1' : '#64748b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(fwBase.sx - 3 * sc, fwBase.sy);
      ctx.lineTo(fw.sx, fw.sy);
      ctx.lineTo(fwBase.sx + 3 * sc, fwBase.sy);
      ctx.stroke();

      ctx.strokeStyle = isNight ? '#fbbf24' : '#e11d48';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(fw.sx, fw.sy, fwR, 0, Math.PI * 2);
      ctx.stroke();
      const rot = ts * 0.00055;
      for (let i = 0; i < 6; i++) {
        const ang = rot + (i * Math.PI) / 3;
        const cx = fw.sx + Math.cos(ang) * fwR;
        const cy = fw.sy + Math.sin(ang) * fwR;
        ctx.strokeStyle = isNight ? 'rgba(251,191,36,0.45)' : 'rgba(225,29,72,0.38)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(fw.sx, fw.sy);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        ctx.fillStyle = isNight ? '#fef08a' : '#f43f5e';
        ctx.beginPath();
        ctx.arc(cx, cy, 1.15 * sc, 0, Math.PI * 2);
        ctx.fill();
      }

      // Norman Foster's Torre de Collserola (white needle + triangular mid-pod + blinking red strobe)
      const nB = this.project(lm.wx - 17, lm.wy - 4, lm.baseZ);
      const nMid = this.project(lm.wx - 17, lm.wy - 4, lm.baseZ + lift * 0.68);
      const nT = this.project(lm.wx - 17, lm.wy - 4, lm.baseZ + lift * 1.32);
      ctx.strokeStyle = isNight ? 'rgba(241, 245, 249, 0.92)' : '#64748b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(nB.sx, nB.sy);
      ctx.lineTo(nT.sx, nT.sy);
      ctx.stroke();
      // Tri-lobe observation pod
      ctx.fillStyle = isNight ? '#e2e8f0' : '#f8fafc';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(nMid.sx, nMid.sy, 4.6 * sc, 2.2 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Blinking aviation beacon
      const blink = 0.45 + 0.55 * Math.sin(ts * 0.005);
      ctx.fillStyle = `rgba(239, 68, 68, ${blink})`;
      ctx.beginPath();
      ctx.arc(nT.sx, nT.sy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (lm.type === 'mnac') {
      // Grand MNAC Palace: stepped neoclassical wings + central ribbed dome + 4 corner towers + animated Magic Fountain
      const leftWing = [
        [lm.wx - 15, lm.wy - 5.5], [lm.wx - 4, lm.wy - 5.5],
        [lm.wx - 4, lm.wy + 6], [lm.wx - 15, lm.wy + 6]
      ];
      const rightWing = [
        [lm.wx + 4, lm.wy - 5.5], [lm.wx + 15, lm.wy - 5.5],
        [lm.wx + 15, lm.wy + 6], [lm.wx + 4, lm.wy + 6]
      ];
      const centerHall = [
        [lm.wx - 6.5, lm.wy - 7], [lm.wx + 6.5, lm.wy - 7],
        [lm.wx + 6.5, lm.wy + 7], [lm.wx - 6.5, lm.wy + 7]
      ];
      this._drawExtrudedPolygon(ctx, leftWing, lm.baseZ, lm.baseZ + lift * 0.55, '#ece2d0', '#b5a287', 'rgba(110,92,68,0.28)', 0.7);
      this._drawExtrudedPolygon(ctx, rightWing, lm.baseZ, lm.baseZ + lift * 0.55, '#ece2d0', '#b5a287', 'rgba(110,92,68,0.28)', 0.7);
      this._drawExtrudedPolygon(ctx, centerHall, lm.baseZ, lm.baseZ + lift * 0.72, '#f5eee0', '#c4b196', 'rgba(110,92,68,0.3)', 0.8);

      // Grand central ribbed dome
      const dome = this.project(lm.wx, lm.wy, lm.baseZ + lift * 0.72);
      ctx.fillStyle = isNight ? '#e8d7bc' : '#d8c5a8';
      ctx.strokeStyle = 'rgba(110, 92, 68, 0.45)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(dome.sx, dome.sy, 6.8 * sc, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Magic Fountain animated turquoise/violet glow rings down the grand axis
      const fnt = this.project(lm.wx - 5, lm.wy - 14, lm.baseZ * 0.42);
      const fPulse = 0.5 + 0.5 * Math.sin(ts * 0.004);
      ctx.fillStyle = isNight ? `rgba(56, 189, 248, ${0.55 + fPulse * 0.35})` : 'rgba(56, 189, 248, 0.7)';
      ctx.beginPath();
      ctx.ellipse(fnt.sx, fnt.sy, 6.4 * sc, 3.6 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      if (isNight) {
        ctx.strokeStyle = `rgba(192, 132, 252, ${0.4 + fPulse * 0.45})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(fnt.sx, fnt.sy, (6.4 + fPulse * 3.2) * sc, (3.6 + fPulse * 1.8) * sc, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (lm.type === 'castle') {
      // Authentic 4-pointed Star-Fortress Bastion of Castell de Montjuïc + central courtyard & watchtower
      const star = [
        [lm.wx - 12, lm.wy - 8.5], [lm.wx - 3.5, lm.wy - 5.5], [lm.wx, lm.wy - 10], [lm.wx + 3.5, lm.wy - 5.5],
        [lm.wx + 12, lm.wy - 8.5], [lm.wx + 7.5, lm.wy], [lm.wx + 12, lm.wy + 8.5], [lm.wx + 3.5, lm.wy + 5.5],
        [lm.wx, lm.wy + 10], [lm.wx - 3.5, lm.wy + 5.5], [lm.wx - 12, lm.wy + 8.5], [lm.wx - 7.5, lm.wy]
      ];
      this._drawExtrudedPolygon(ctx, star, lm.baseZ, lm.baseZ + lift * 0.62, '#d8c5a6', '#9a8467', 'rgba(80,66,48,0.4)', 0.8);
      const court = [
        [lm.wx - 4.5, lm.wy - 3.5], [lm.wx + 4.5, lm.wy - 3.5],
        [lm.wx + 4.5, lm.wy + 3.5], [lm.wx - 4.5, lm.wy + 3.5]
      ].map(([x, y]) => this.project(x, y, lm.baseZ + lift * 0.63));
      this._tracePoly(ctx, court, true);
      ctx.fillStyle = isNight ? '#334155' : '#a8967d';
      ctx.fill();
      // Watchtower turret
      const wt = [
        [lm.wx - 2.2, lm.wy - 2.2], [lm.wx + 2.2, lm.wy - 2.2],
        [lm.wx + 2.2, lm.wy + 2.2], [lm.wx - 2.2, lm.wy + 2.2]
      ];
      this._drawExtrudedPolygon(ctx, wt, lm.baseZ + lift * 0.62, lm.baseZ + lift * 0.98, '#eadcc4', '#b09a7c');
    } else if (lm.type === 'twins') {
      // Port Olímpic Twin Towers (Hotel Arts steel diagrid + Torre Mapfre dark glass + Frank Gehry's golden Peix sculpture!)
      const tA = [
        [lm.wx - 11, lm.wy - 3.8], [lm.wx - 3.2, lm.wy - 3.8],
        [lm.wx - 3.2, lm.wy + 3.8], [lm.wx - 11, lm.wy + 3.8]
      ];
      const tB = [
        [lm.wx + 3.2, lm.wy - 3.8], [lm.wx + 11, lm.wy - 3.8],
        [lm.wx + 11, lm.wy + 3.8], [lm.wx + 3.2, lm.wy + 3.8]
      ];
      const towers = [
        { id: 'arts', pts: tA, cx: lm.wx - 7.1, depth: this.project(lm.wx - 7.1, lm.wy, lm.baseZ).depth, topC: isNight ? '#38bdf8' : '#e2e8f0', sideC: isNight ? '#0369a1' : '#94a3b8', h: lift },
        { id: 'mapfre', pts: tB, cx: lm.wx + 7.1, depth: this.project(lm.wx + 7.1, lm.wy, lm.baseZ).depth, topC: isNight ? '#6366f1' : '#64748b', sideC: isNight ? '#312e81' : '#334155', h: lift * 0.96 }
      ].sort((a, b) => a.depth - b.depth);
      towers.forEach(tw => {
        this._drawExtrudedPolygon(ctx, tw.pts, lm.baseZ, lm.baseZ + tw.h, tw.topC, tw.sideC, 'rgba(255,255,255,0.42)', 0.9);
        // Hotel Arts white exoskeleton truss ribs
        if (tw.id === 'arts' && is3DAmount > 0.1) {
          const bL = this.project(lm.wx - 11, lm.wy + 3.8, lm.baseZ);
          const bR = this.project(lm.wx - 3.2, lm.wy + 3.8, lm.baseZ);
          const tL = this.project(lm.wx - 11, lm.wy + 3.8, lm.baseZ + tw.h);
          const tR = this.project(lm.wx - 3.2, lm.wy + 3.8, lm.baseZ + tw.h);
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(bL.sx, bL.sy); ctx.lineTo(tR.sx, tR.sy);
          ctx.moveTo(bR.sx, bR.sy); ctx.lineTo(tL.sx, tL.sy);
          ctx.stroke();
        }
      });
      // Frank Gehry's shimmering Golden Fish (Peix Olímpic) beside Hotel Arts
      const peix = this.project(lm.wx - 16, lm.wy + 4, lm.baseZ + 5 * is3DAmount);
      const gleam = 0.72 + 0.28 * Math.sin(ts * 0.003);
      ctx.fillStyle = `rgba(245, 158, 11, ${gleam})`;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(peix.sx, peix.sy, 6.2 * sc, 2.7 * sc, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (lm.type === 'calatrava') {
      // Torre Calatrava: circular stepped plinth + angled white communication needle + crescent dish
      const h = Math.max(18 * sc, base.sy - top.sy);
      ctx.fillStyle = isNight ? '#334155' : '#e2e8f0';
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy, 6.5 * sc, 3.6 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.8 * Math.min(1.4, sc);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(base.sx - 1 * sc, base.sy);
      ctx.lineTo(base.sx + 8.5 * sc, base.sy - h);
      ctx.stroke();
      ctx.lineWidth = 2.0 * Math.min(1.4, sc);
      ctx.beginPath();
      ctx.arc(base.sx + 2.8 * sc, base.sy - h * 0.44, 5.4 * sc, -0.45, 2.25);
      ctx.stroke();
    } else if (lm.type === 'cathedral') {
      // Barcelona Cathedral: 3D extruded Gothic nave + cloister courtyard + twin front spires + central cimbori
      const nave = [
        [lm.wx - 9.5, lm.wy - 5.5], [lm.wx + 9.5, lm.wy - 5.5],
        [lm.wx + 9.5, lm.wy + 5.5], [lm.wx - 9.5, lm.wy + 5.5]
      ];
      this._drawExtrudedPolygon(ctx, nave, lm.baseZ, lm.baseZ + lift * 0.48, '#e3d2b5', '#b59d7a', 'rgba(90,72,48,0.34)', 0.75);
      const spires = [
        { ox: -6, oy: -3, h: 0.92, w: 2.2 },
        { ox: -6, oy: 3, h: 0.92, w: 2.2 },
        { ox: 1, oy: 0, h: 1.12, w: 3.1 }
      ].map(s => ({
        ...s,
        b: this.project(lm.wx + s.ox, lm.wy + s.oy, lm.baseZ + lift * 0.46),
        t: this.project(lm.wx + s.ox, lm.wy + s.oy, lm.baseZ + lift * s.h)
      })).sort((a, b) => a.b.depth - b.b.depth);
      spires.forEach(s => {
        ctx.fillStyle = '#eadcc4';
        ctx.beginPath();
        ctx.moveTo(s.b.sx - s.w * sc, s.b.sy);
        ctx.lineTo(s.t.sx, s.t.sy);
        ctx.lineTo(s.b.sx + s.w * sc, s.b.sy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(100,80,52,0.35)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      });
    } else if (lm.type === 'arc') {
      // Arc de Triomf: 3D Neo-Mudéjar red-brick pillars + upper stone frieze + horseshoe arch cutout
      const leftP = [
        [lm.wx - 7.5, lm.wy - 2.5], [lm.wx - 2.4, lm.wy - 2.5],
        [lm.wx - 2.4, lm.wy + 2.5], [lm.wx - 7.5, lm.wy + 2.5]
      ];
      const rightP = [
        [lm.wx + 2.4, lm.wy - 2.5], [lm.wx + 7.5, lm.wy - 2.5],
        [lm.wx + 7.5, lm.wy + 2.5], [lm.wx + 2.4, lm.wy + 2.5]
      ];
      const lintel = [
        [lm.wx - 8, lm.wy - 2.8], [lm.wx + 8, lm.wy - 2.8],
        [lm.wx + 8, lm.wy + 2.8], [lm.wx - 8, lm.wy + 2.8]
      ];
      this._drawExtrudedPolygon(ctx, leftP, lm.baseZ, lm.baseZ + lift * 0.72, '#cf6d4f', '#9c4b34');
      this._drawExtrudedPolygon(ctx, rightP, lm.baseZ, lm.baseZ + lift * 0.72, '#cf6d4f', '#9c4b34');
      this._drawExtrudedPolygon(ctx, lintel, lm.baseZ + lift * 0.68, lm.baseZ + lift, '#df8262', '#a8523a', 'rgba(255,240,220,0.35)', 0.75);
    } else if (lm.type === 'forum') {
      // Fòrum Photovoltaic Solar Pergola: 4 concrete piers supporting tilted blue solar grid deck
      const pillars = [
        [-8, -5], [8, -5], [-8, 5], [8, 5]
      ];
      ctx.strokeStyle = isNight ? '#94a3b8' : '#64748b';
      ctx.lineWidth = 1.6;
      pillars.forEach(([ox, oy]) => {
        const pb = this.project(lm.wx + ox, lm.wy + oy, lm.baseZ);
        const pt = this.project(lm.wx + ox, lm.wy + oy, lm.baseZ + lift * (oy < 0 ? 0.95 : 0.45));
        ctx.beginPath();
        ctx.moveTo(pb.sx, pb.sy);
        ctx.lineTo(pt.sx, pt.sy);
        ctx.stroke();
      });
      const deckPts = [
        this.project(lm.wx - 11, lm.wy - 7, lm.baseZ + lift * 1.05),
        this.project(lm.wx + 11, lm.wy - 7, lm.baseZ + lift * 1.05),
        this.project(lm.wx + 11, lm.wy + 7, lm.baseZ + lift * 0.42),
        this.project(lm.wx - 11, lm.wy + 7, lm.baseZ + lift * 0.42)
      ];
      this._tracePoly(ctx, deckPts, true);
      ctx.fillStyle = isNight ? '#0284c7' : '#38bdf8';
      ctx.fill();
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    } else if (lm.type === 'espanya') {
      // Plaça Espanya Venetian Towers: 3D twin terracotta campaniles + pyramid roofs + roundabout fountain
      const t1 = [
        [lm.wx - 9.5, lm.wy - 2.4], [lm.wx - 4.8, lm.wy - 2.4],
        [lm.wx - 4.8, lm.wy + 2.4], [lm.wx - 9.5, lm.wy + 2.4]
      ];
      const t2 = [
        [lm.wx + 4.8, lm.wy - 2.4], [lm.wx + 9.5, lm.wy - 2.4],
        [lm.wx + 9.5, lm.wy + 2.4], [lm.wx + 4.8, lm.wy + 2.4]
      ];
      this._drawExtrudedPolygon(ctx, t1, lm.baseZ, lm.baseZ + lift * 0.85, '#e08b6a', '#a85a3e');
      this._drawExtrudedPolygon(ctx, t2, lm.baseZ, lm.baseZ + lift * 0.85, '#e08b6a', '#a85a3e');
      [-7.15, 7.15].forEach(ox => {
        const tb = this.project(lm.wx + ox, lm.wy, lm.baseZ + lift * 0.85);
        const tt = this.project(lm.wx + ox, lm.wy, lm.baseZ + lift * 1.12);
        ctx.fillStyle = '#c86a4a';
        ctx.beginPath();
        ctx.moveTo(tb.sx - 3 * sc, tb.sy);
        ctx.lineTo(tt.sx, tt.sy);
        ctx.lineTo(tb.sx + 3 * sc, tb.sy);
        ctx.closePath();
        ctx.fill();
      });
    } else if (lm.type === 'stadium' || lm.type === 'olympic') {
      // 3D Multi-Tiered Stadium Bowl (Spotify Camp Nou & Estadi Olímpic) with floodlight rim & marked pitch
      const rx = lm.type === 'olympic' ? 11.5 * sc : 15 * sc;
      const ry = lm.type === 'olympic' ? 6.8 * sc : 9.2 * sc;
      const elev = 5.5 * sc * is3DAmount;
      // Outer extruded bowl wall
      ctx.fillStyle = lm.type === 'olympic' ? '#b8a890' : (isNight ? '#1e293b' : '#94a3b8');
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy, rx, ry, -0.28, 0, Math.PI * 2);
      ctx.fill();
      // Upper roof canopy ring
      ctx.fillStyle = lm.type === 'olympic' ? '#e6dac6' : (isNight ? '#334155' : '#e2e8f0');
      ctx.strokeStyle = isNight ? '#38bdf8' : '#64748b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy - elev, rx, ry, -0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Inner tiered seating bowl
      ctx.fillStyle = lm.type === 'olympic' ? '#c7b8a0' : '#1e3a8a';
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy - elev * 0.82, rx * 0.78, ry * 0.75, -0.28, 0, Math.PI * 2);
      ctx.fill();
      // Emerald football pitch + center circle
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy - elev * 0.55, rx * 0.52, ry * 0.48, -0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.arc(base.sx, base.sy - elev * 0.55, rx * 0.11, 0, Math.PI * 2);
      ctx.stroke();
    } else if (lm.type === 'casabatllo') {
      // Casa Batlló: pastel modernist facade + undulating iridescent rainbow dragon-back roof
      const body = [
        [lm.wx - 6.5, lm.wy - 4.2], [lm.wx + 6.5, lm.wy - 4.2],
        [lm.wx + 6.5, lm.wy + 4.2], [lm.wx - 6.5, lm.wy + 4.2]
      ];
      this._drawExtrudedPolygon(ctx, body, lm.baseZ, lm.baseZ + lift * 0.78, '#bae6fd', '#7dd3fc', 'rgba(255,255,255,0.45)', 0.8);
      const rL = this.project(lm.wx - 6.5, lm.wy, lm.baseZ + lift * 0.85);
      const rC = this.project(lm.wx, lm.wy, lm.baseZ + lift * 1.15);
      const rR = this.project(lm.wx + 6.5, lm.wy, lm.baseZ + lift * 0.85);
      const rGrad = ctx.createLinearGradient(rL.sx, rL.sy, rR.sx, rR.sy);
      rGrad.addColorStop(0, '#38bdf8');
      rGrad.addColorStop(0.5, '#34d399');
      rGrad.addColorStop(1, '#f59e0b');
      ctx.strokeStyle = rGrad;
      ctx.lineWidth = 3.2 * Math.min(1.4, sc);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rL.sx, rL.sy);
      ctx.quadraticCurveTo(rC.sx, rC.sy, rR.sx, rR.sy);
      ctx.stroke();
    } else if (lm.type === 'pedrera') {
      // La Pedrera (Casa Milà): sculpted wavy limestone block + twin courtyards + warrior chimneys
      const wave = [
        [lm.wx - 7.5, lm.wy - 5], [lm.wx, lm.wy - 6.8], [lm.wx + 7.5, lm.wy - 5],
        [lm.wx + 8.5, lm.wy], [lm.wx + 7.5, lm.wy + 5], [lm.wx, lm.wy + 6.8],
        [lm.wx - 7.5, lm.wy + 5], [lm.wx - 8.5, lm.wy]
      ];
      this._drawExtrudedPolygon(ctx, wave, lm.baseZ, lm.baseZ + lift * 0.85, '#f2eadc', '#cbbfaa', 'rgba(120,108,90,0.35)', 0.8);
      const c1 = this.project(lm.wx - 2.6, lm.wy, lm.baseZ + lift * 0.87);
      const c2 = this.project(lm.wx + 2.6, lm.wy, lm.baseZ + lift * 0.87);
      ctx.fillStyle = isNight ? '#1e293b' : '#94a3b8';
      ctx.beginPath();
      ctx.arc(c1.sx, c1.sy, 2.2 * sc, 0, Math.PI * 2);
      ctx.arc(c2.sx, c2.sy, 2.2 * sc, 0, Math.PI * 2);
      ctx.fill();
    } else if (lm.type === 'santantoni') {
      // Mercat de Sant Antoni: iconic Greek-cross 19th-century iron market roof + octagonal central dome
      const armH = [
        [lm.wx - 10, lm.wy - 3.2], [lm.wx + 10, lm.wy - 3.2],
        [lm.wx + 10, lm.wy + 3.2], [lm.wx - 10, lm.wy + 3.2]
      ];
      const armV = [
        [lm.wx - 3.2, lm.wy - 10], [lm.wx + 3.2, lm.wy - 10],
        [lm.wx + 3.2, lm.wy + 10], [lm.wx - 3.2, lm.wy + 10]
      ];
      this._drawExtrudedPolygon(ctx, armH, lm.baseZ, lm.baseZ + lift * 0.65, '#d98664', '#9e583e');
      this._drawExtrudedPolygon(ctx, armV, lm.baseZ, lm.baseZ + lift * 0.65, '#d98664', '#9e583e');
      const lantern = this.project(lm.wx, lm.wy, lm.baseZ + lift * 0.95);
      ctx.fillStyle = '#f5d0a9';
      ctx.beginPath();
      ctx.arc(lantern.sx, lantern.sy, 3.6 * sc, 0, Math.PI * 2);
      ctx.fill();
    } else if (lm.type === 'santpau') {
      // Recinte Modernista de Sant Pau: terracotta brick administration pavilion + turquoise tiled clock tower
      const mainPav = [
        [lm.wx - 11, lm.wy - 5.5], [lm.wx + 11, lm.wy - 5.5],
        [lm.wx + 11, lm.wy + 5.5], [lm.wx - 11, lm.wy + 5.5]
      ];
      this._drawExtrudedPolygon(ctx, mainPav, lm.baseZ, lm.baseZ + lift * 0.56, '#df8262', '#a8533b', 'rgba(255,240,220,0.3)', 0.75);
      const clock = [
        [lm.wx - 2.6, lm.wy - 2.6], [lm.wx + 2.6, lm.wy - 2.6],
        [lm.wx + 2.6, lm.wy + 2.6], [lm.wx - 2.6, lm.wy + 2.6]
      ];
      this._drawExtrudedPolygon(ctx, clock, lm.baseZ + lift * 0.56, lm.baseZ + lift * 0.92, '#14b8a6', '#b86246');
      const spireT = this.project(lm.wx, lm.wy, lm.baseZ + lift * 1.18);
      const spireB = this.project(lm.wx, lm.wy, lm.baseZ + lift * 0.92);
      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath();
      ctx.moveTo(spireB.sx - 2.6 * sc, spireB.sy);
      ctx.lineTo(spireT.sx, spireT.sy);
      ctx.lineTo(spireB.sx + 2.6 * sc, spireB.sy);
      ctx.closePath();
      ctx.fill();
    } else if (lm.type === 'column') {
      // Mirador de Colom: stepped plinth + fluted dark bronze column + golden dome
      const plinth = [
        [lm.wx - 4.2, lm.wy - 4.2], [lm.wx + 4.2, lm.wy - 4.2],
        [lm.wx + 4.2, lm.wy + 4.2], [lm.wx - 4.2, lm.wy + 4.2]
      ];
      this._drawExtrudedPolygon(ctx, plinth, lm.baseZ, lm.baseZ + lift * 0.25, '#c9b497', '#8c775c');
      const colB = this.project(lm.wx, lm.wy, lm.baseZ + lift * 0.25);
      ctx.strokeStyle = isNight ? '#cbd5e1' : '#475569';
      ctx.lineWidth = 3.2 * Math.min(1.4, sc);
      ctx.beginPath();
      ctx.moveTo(colB.sx, colB.sy);
      ctx.lineTo(top.sx, top.sy);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(top.sx, top.sy, 3.2 * sc, 0, Math.PI * 2);
      ctx.fill();
    } else if (lm.type === 'bunkers') {
      // Bunkers del Carmel: layered semicircular concrete anti-aircraft battery terraces
      const deck1 = [
        [lm.wx - 8, lm.wy - 5], [lm.wx + 8, lm.wy - 5],
        [lm.wx + 6, lm.wy + 6], [lm.wx - 6, lm.wy + 6]
      ];
      this._drawExtrudedPolygon(ctx, deck1, lm.baseZ, lm.baseZ + lift * 0.55, '#cbd5e1', '#64748b');
      const deck2 = [
        [lm.wx - 4.5, lm.wy - 3], [lm.wx + 4.5, lm.wy - 3],
        [lm.wx + 3.5, lm.wy + 3.5], [lm.wx - 3.5, lm.wy + 3.5]
      ];
      this._drawExtrudedPolygon(ctx, deck2, lm.baseZ + lift * 0.55, lm.baseZ + lift * 0.92, '#e2e8f0', '#94a3b8');
    } else if (lm.type === 'collserolaTower') {
      // Torre de Collserola (Norman Foster): ultra-slender silver telecommunications needle + triangular observation pods + guy wires
      const podMid = this.project(lm.wx, lm.wy, lm.baseZ + lift * 0.48);
      const wireL = this.project(lm.wx - 11, lm.wy + 4, lm.baseZ);
      const wireR = this.project(lm.wx + 11, lm.wy + 4, lm.baseZ);
      ctx.strokeStyle = isNight ? 'rgba(203, 213, 225, 0.35)' : 'rgba(100, 116, 139, 0.42)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(wireL.sx, wireL.sy); ctx.lineTo(podMid.sx, podMid.sy);
      ctx.moveTo(wireR.sx, wireR.sy); ctx.lineTo(podMid.sx, podMid.sy);
      ctx.stroke();
      ctx.strokeStyle = isNight ? '#e2e8f0' : '#cbd5e1';
      ctx.lineWidth = 2.0 * Math.min(1.4, sc);
      ctx.beginPath();
      ctx.moveTo(base.sx, base.sy); ctx.lineTo(top.sx, top.sy);
      ctx.stroke();
      // 3 stacked triangular observation pods
      [0.38, 0.48, 0.58].forEach((f, idx) => {
        const pp = this.project(lm.wx, lm.wy, lm.baseZ + lift * f);
        const w = (5.8 - idx * 0.6) * sc;
        ctx.fillStyle = isNight ? '#f1f5f9' : '#ffffff';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(pp.sx, pp.sy, w, w * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Blinking red aviation beacon
      const blink = Math.sin(ts * 0.005) > 0 ? 1 : 0.35;
      ctx.fillStyle = `rgba(239, 68, 68, ${blink})`;
      ctx.beginPath();
      ctx.arc(top.sx, top.sy, 2.2 * sc, 0, Math.PI * 2);
      ctx.fill();
    } else if (lm.type === 'plCatalunya') {
      // Plaça de Catalunya: sculpted grand stone compass plaza + twin turquoise fountains
      ctx.fillStyle = isNight ? '#334155' : '#f2ece0';
      ctx.strokeStyle = isNight ? 'rgba(148,163,184,0.45)' : 'rgba(148, 128, 102, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy, 14 * sc, 9.5 * sc, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Compass rose star inlay
      ctx.strokeStyle = isNight ? 'rgba(251, 191, 36, 0.42)' : 'rgba(180, 148, 104, 0.48)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy, 7.5 * sc, 5.0 * sc, -0.15, 0, Math.PI * 2);
      ctx.stroke();
      // Twin turquoise fountains
      [-5.2, 5.2].forEach(ox => {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(base.sx + ox * sc, base.sy - 1.5 * sc, 2.4 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      });
    } else if (lm.type === 'santamaria') {
      // Santa Maria del Mar (El Born): Catalan Gothic nave + twin octagonal bell towers
      const nave = [
        [lm.wx - 8.5, lm.wy - 4.8], [lm.wx + 8.5, lm.wy - 4.8],
        [lm.wx + 8.5, lm.wy + 4.8], [lm.wx - 8.5, lm.wy + 4.8]
      ];
      this._drawExtrudedPolygon(ctx, nave, lm.baseZ, lm.baseZ + lift * 0.55, '#dfd0b8', '#b59c7c', 'rgba(92,70,46,0.32)', 0.75);
      [-5.8, 5.8].forEach(ox => {
        const tw = [
          [lm.wx + ox - 2.0, lm.wy - 2.0], [lm.wx + ox + 2.0, lm.wy - 2.0],
          [lm.wx + ox + 2.0, lm.wy + 2.0], [lm.wx + ox - 2.0, lm.wy + 2.0]
        ];
        this._drawExtrudedPolygon(ctx, tw, lm.baseZ + lift * 0.55, lm.baseZ + lift * 0.98, '#eadcc6', '#a88f6e');
      });
    } else if (lm.type === 'palauMusica') {
      // Palau de la Música Catalana: ornate crimson brick hall + glowing stained-glass skylight dome
      const hall = [
        [lm.wx - 6.8, lm.wy - 5.2], [lm.wx + 6.8, lm.wy - 5.2],
        [lm.wx + 6.8, lm.wy + 5.2], [lm.wx - 6.8, lm.wy + 5.2]
      ];
      this._drawExtrudedPolygon(ctx, hall, lm.baseZ, lm.baseZ + lift * 0.72, '#c85b48', '#8f3b2e', 'rgba(255,228,196,0.35)', 0.75);
      const dome = this.project(lm.wx, lm.wy, lm.baseZ + lift * 0.88);
      const dg = ctx.createRadialGradient(dome.sx, dome.sy, 0.8, dome.sx, dome.sy, 4.5 * sc);
      dg.addColorStop(0, '#fde047');
      dg.addColorStop(0.55, '#38bdf8');
      dg.addColorStop(1, '#f43f5e');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(dome.sx, dome.sy, 4.2 * sc, 0, Math.PI * 2);
      ctx.fill();
    } else if (lm.type === 'macba') {
      // MACBA (Richard Meier): crisp white modernist glass prism + curved atrium cylinder
      const prism = [
        [lm.wx - 9.5, lm.wy - 4.2], [lm.wx + 9.5, lm.wy - 4.2],
        [lm.wx + 9.5, lm.wy + 4.2], [lm.wx - 9.5, lm.wy + 4.2]
      ];
      this._drawExtrudedPolygon(ctx, prism, lm.baseZ, lm.baseZ + lift * 0.82, '#ffffff', '#cbd5e1', 'rgba(148,163,184,0.45)', 0.8);
      const cyl = this.project(lm.wx - 2.5, lm.wy + 3.0, lm.baseZ + lift * 0.86);
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(cyl.sx, cyl.sy, 3.2 * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (lm.type === 'boqueria') {
      // Mercat de la Boqueria: vaulted modernist turquoise iron & glass market roof bays
      const hall = [
        [lm.wx - 7.5, lm.wy - 5.2], [lm.wx + 7.5, lm.wy - 5.2],
        [lm.wx + 7.5, lm.wy + 5.2], [lm.wx - 7.5, lm.wy + 5.2]
      ];
      this._drawExtrudedPolygon(ctx, hall, lm.baseZ, lm.baseZ + lift * 0.68, '#7dd3fc', '#3b82f6', 'rgba(255,255,255,0.55)', 0.8);
      [-3.5, 0, 3.5].forEach(oy => {
        const a = this.project(lm.wx - 7.0, lm.wy + oy, lm.baseZ + lift * 0.72);
        const b = this.project(lm.wx + 7.0, lm.wy + oy, lm.baseZ + lift * 0.72);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      });
    } else if (lm.type === 'arenas') {
      // Las Arenas (Plaça Espanya): circular Moorish terracotta bullring + floating white rooftop ring & central dome
      const rx = 10.2 * sc, ry = 6.6 * sc;
      const elev = 6.0 * sc * is3DAmount;
      ctx.fillStyle = '#b95c41';
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e78767';
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy - elev * 0.65, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isNight ? '#e2e8f0' : '#f8fafc';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy - elev, rx * 0.92, ry * 0.90, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#93c5fd';
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy - elev * 1.12, rx * 0.42, ry * 0.40, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (lm.type === 'encants') {
      // Mercat dels Encants (Glòries): iconic folded shimmering gold-mirror canopy
      const canopy = [
        [lm.wx - 9.5, lm.wy - 5.5], [lm.wx + 9.5, lm.wy - 4.2],
        [lm.wx + 8.5, lm.wy + 6.2], [lm.wx - 8.5, lm.wy + 4.8]
      ];
      const topPts = canopy.map(([x, y]) => this.project(x, y, lm.baseZ + lift * 0.85));
      const botPts = canopy.map(([x, y]) => this.project(x, y, lm.baseZ));
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.72)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(botPts[i].sx, botPts[i].sy);
        ctx.lineTo(topPts[i].sx, topPts[i].sy);
        ctx.stroke();
      }
      this._tracePoly(ctx, topPts, true);
      const g = ctx.createLinearGradient(topPts[0].sx, topPts[0].sy, topPts[2].sx, topPts[2].sy);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.5, '#f59e0b');
      g.addColorStop(1, '#fde68a');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.0;
      ctx.stroke();
    } else if (lm.type === 'cascada') {
      // Parc de la Ciutadella Cascada Monumental: triumphal golden arch + emerald water basin
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy + 3 * sc, 9.5 * sc, 5.2 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      const arch = [
        [lm.wx - 6.8, lm.wy - 3.0], [lm.wx + 6.8, lm.wy - 3.0],
        [lm.wx + 6.8, lm.wy + 2.5], [lm.wx - 6.8, lm.wy + 2.5]
      ];
      this._drawExtrudedPolygon(ctx, arch, lm.baseZ, lm.baseZ + lift * 0.75, '#f3d49b', '#c69955');
      const quad = this.project(lm.wx, lm.wy, lm.baseZ + lift * 0.95);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(quad.sx, quad.sy, 3.0 * sc, 0, Math.PI * 2);
      ctx.fill();
    } else if (lm.type === 'peix') {
      // Peix Olímpic (Frank Gehry): gleaming golden woven fish sculpture at Port Olímpic
      const head = this.project(lm.wx - 7.5, lm.wy, lm.baseZ + lift * 0.45);
      const crest = this.project(lm.wx, lm.wy, lm.baseZ + lift * 0.98);
      const tail = this.project(lm.wx + 8.5, lm.wy, lm.baseZ + lift * 0.40);
      const g = ctx.createLinearGradient(head.sx, head.sy, tail.sx, tail.sy);
      g.addColorStop(0, '#f59e0b');
      g.addColorStop(0.5, '#fef08a');
      g.addColorStop(1, '#d97706');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(head.sx, head.sy);
      ctx.quadraticCurveTo(crest.sx, crest.sy - 4 * sc, tail.sx, tail.sy);
      ctx.quadraticCurveTo(crest.sx, base.sy + 2 * sc, head.sx, head.sy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    } else if (lm.type === 'teleferic') {
      // Iconic Red Port Vell Telefèric (Torre Sant Sebastià -> Torre Jaume I -> Miramar Montjuïc + Animated Red Cabin!)
      const [jaumeWx, jaumeWy] = latLngToWorld([41.3712, 2.1802]);
      const [miraWx, miraWy] = latLngToWorld([41.3705, 2.1715]);
      const t1B = base;
      const t1T = this.project(lm.wx, lm.wy, lm.baseZ + lift);
      const t2B = this.project(jaumeWx, jaumeWy, 2);
      const t2T = this.project(jaumeWx, jaumeWy, 2 + lift * 1.05);
      const t3T = this.project(miraWx, miraWy, 32 * is3DAmount + 12);

      // Two crimson lattice steel towers
      [[t1B, t1T], [t2B, t2T]].forEach(([bP, tP]) => {
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2.2 * Math.min(1.4, sc);
        ctx.beginPath();
        ctx.moveTo(bP.sx - 2.8 * sc, bP.sy); ctx.lineTo(tP.sx, tP.sy);
        ctx.moveTo(bP.sx + 2.8 * sc, bP.sy); ctx.lineTo(tP.sx, tP.sy);
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(tP.sx - 3.2 * sc, tP.sy - 1.5 * sc, 6.4 * sc, 2.6 * sc);
      });

      // Taut aerial steel cable spanning Barceloneta -> Port Vell -> Montjuïc
      ctx.strokeStyle = isNight ? 'rgba(226, 232, 240, 0.55)' : 'rgba(51, 65, 85, 0.62)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(t1T.sx, t1T.sy);
      ctx.lineTo(t2T.sx, t2T.sy);
      ctx.lineTo(t3T.sx, t3T.sy);
      ctx.stroke();

      // Gliding Red Cable Car Cabin
      const cyc = (ts * 0.00012) % 2;
      const u = cyc <= 1 ? cyc : 2 - cyc;
      const cx = u < 0.5
        ? t1T.sx + (t2T.sx - t1T.sx) * (u * 2)
        : t2T.sx + (t3T.sx - t2T.sx) * ((u - 0.5) * 2);
      const cy = u < 0.5
        ? t1T.sy + (t2T.sy - t1T.sy) * (u * 2)
        : t2T.sy + (t3T.sy - t2T.sy) * ((u - 0.5) * 2);
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.9;
      ctx.fillRect(cx - 3.2, cy + 1.2, 6.4, 4.4);
      ctx.strokeRect(cx - 3.2, cy + 1.2, 6.4, 4.4);
    } else {
      ctx.strokeStyle = lm.color;
      ctx.lineWidth = 3 * sc;
      ctx.beginPath();
      ctx.moveTo(base.sx, base.sy);
      ctx.lineTo(top.sx, top.sy);
      ctx.stroke();
      ctx.fillStyle = lm.color;
      ctx.beginPath();
      ctx.arc(top.sx, top.sy, 3.5 * sc, 0, Math.PI * 2);
      ctx.fill();
    }

    // Queue hero landmark label for collision-free placement!
    const KEY_LABELS = {
      sagrada: 'Sagrada Família',
      glories: 'Torre Glòries',
      hotelW: 'Hotel W',
      tibidabo: 'Tibidabo · 512m',
      mnac: 'MNAC · Montjuïc',
      ...(this.camera.zoom >= 1.38 ? {
        twins: 'Port Olímpic',
        calatrava: 'Torre Calatrava',
        cathedral: 'Cathedral',
        forum: 'Fòrum Pergola',
        espanya: 'Pl. Espanya',
        stadium: 'Camp Nou',
        casabatllo: 'Casa Batlló',
        pedrera: 'La Pedrera',
        santpau: 'Hosp. Sant Pau',
        santantoni: 'Mercat Sant Antoni',
        collserolaTower: 'Torre Collserola',
        plCatalunya: 'Pl. Catalunya',
        santamaria: 'Santa Maria del Mar',
        palauMusica: 'Palau de la Música',
        macba: 'MACBA',
        boqueria: 'La Boqueria',
        arenas: 'Las Arenas',
        encants: 'Mercat Encants',
        peix: 'Peix Olímpic'
      } : {})
    };
    if (KEY_LABELS[lm.type] && labelQueue) {
      labelQueue.push({
        text: KEY_LABELS[lm.type],
        sx: top.sx,
        sy: lm.type === 'sagrada' ? top.sy - 18 : top.sy - 10,
        priority: lm.type === 'sagrada' || lm.type === 'tibidabo' || lm.type === 'hotelW' ? 1 : 3
      });
    }

    ctx.restore();
  }

  _drawHomeBeacon(ctx, pal, is3DAmount, ts, placedBoxes) {
    const [hx, hy] = this.homeWorld;
    const base = this.project(hx, hy, 4 * is3DAmount);
    const head = this.project(hx, hy, 4 * is3DAmount + 16 * is3DAmount);
    const pulse = 0.5 + 0.5 * Math.sin(ts * 0.004);

    ctx.save();
    ctx.strokeStyle = `rgba(244, 63, 94, ${0.22 + pulse * 0.3})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(base.sx, base.sy, 14 + pulse * 9, 0, Math.PI * 2);
    ctx.stroke();

    if (is3DAmount > 0.08) {
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(base.sx, base.sy);
      ctx.lineTo(head.sx, head.sy);
      ctx.stroke();
    }

    ctx.shadowColor = 'rgba(244, 63, 94, 0.45)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(head.sx, head.sy, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(head.sx, head.sy - 5.5);
    ctx.lineTo(head.sx + 5.5, head.sy - 0.5);
    ctx.lineTo(head.sx + 3.8, head.sy - 0.5);
    ctx.lineTo(head.sx + 3.8, head.sy + 4.8);
    ctx.lineTo(head.sx - 3.8, head.sy + 4.8);
    ctx.lineTo(head.sx - 3.8, head.sy - 0.5);
    ctx.lineTo(head.sx - 5.5, head.sy - 0.5);
    ctx.closePath();
    ctx.fill();

    const lbl = this.width < 520 ? 'Home · La Pau' : 'Home · La Pau (L2/L4)';
    ctx.font = '700 10.5px "Outfit", sans-serif';
    const tw = ctx.measureText(lbl).width + 14;
    const lx = head.sx - tw / 2;
    const ly = head.sy - 31;
    this._drawRoundRect(ctx, lx, ly, tw, 20, 10);
    ctx.fillStyle = '#f43f5e';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, head.sx, ly + 10);
    ctx.restore();

    placedBoxes.push({ x: lx, y: ly, w: tw, h: 20 });
    this.hitHome = { sx: head.sx, sy: head.sy };
  }

  _drawAreaIcon(ctx, iconType, x, y, r) {
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 1.45;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const s = r * 0.56;

    if (iconType === 'park') {
      ctx.beginPath();
      ctx.moveTo(x, y - s * 1.05);
      ctx.lineTo(x + s * 0.85, y + s * 0.35);
      ctx.lineTo(x - s * 0.85, y + s * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.35);
      ctx.lineTo(x, y + s * 0.95);
      ctx.stroke();
    } else if (iconType === 'dining') {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.45, y - s * 0.85);
      ctx.lineTo(x - s * 0.45, y + s * 0.85);
      ctx.moveTo(x - s * 0.72, y - s * 0.85);
      ctx.lineTo(x - s * 0.72, y - s * 0.15);
      ctx.lineTo(x - s * 0.18, y - s * 0.15);
      ctx.lineTo(x - s * 0.18, y - s * 0.85);
      ctx.moveTo(x + s * 0.48, y - s * 0.85);
      ctx.lineTo(x + s * 0.48, y + s * 0.85);
      ctx.stroke();
    } else if (iconType === 'shopping') {
      ctx.strokeRect(x - s * 0.65, y - s * 0.25, s * 1.3, s * 1.1);
      ctx.beginPath();
      ctx.arc(x, y - s * 0.28, s * 0.38, Math.PI, 0);
      ctx.stroke();
    } else if (iconType === 'tourist') {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? s * 1.0 : s * 0.42;
        const ang = (i * Math.PI) / 4 - Math.PI / 2;
        const px = x + Math.cos(ang) * rad;
        const py = y + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (iconType === 'culture') {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.85, y - s * 0.2);
      ctx.lineTo(x, y - s * 0.9);
      ctx.lineTo(x + s * 0.85, y - s * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.55, y - s * 0.15);
      ctx.lineTo(x - s * 0.55, y + s * 0.72);
      ctx.moveTo(x, y - s * 0.15);
      ctx.lineTo(x, y + s * 0.72);
      ctx.moveTo(x + s * 0.55, y - s * 0.15);
      ctx.lineTo(x + s * 0.55, y + s * 0.72);
      ctx.moveTo(x - s * 0.85, y + s * 0.78);
      ctx.lineTo(x + s * 0.85, y + s * 0.78);
      ctx.stroke();
    } else if (iconType === 'coffee') {
      // Crisp miniature espresso cup + handle + subtle steam curl
      ctx.beginPath();
      ctx.moveTo(x - s * 0.65, y - s * 0.25);
      ctx.lineTo(x + s * 0.42, y - s * 0.25);
      ctx.lineTo(x + s * 0.30, y + s * 0.62);
      ctx.lineTo(x - s * 0.52, y + s * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + s * 0.48, y + s * 0.14, s * 0.28, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.35, y - s * 0.55);
      ctx.lineTo(x - s * 0.22, y - s * 0.92);
      ctx.moveTo(x + s * 0.10, y - s * 0.55);
      ctx.lineTo(x + s * 0.22, y - s * 0.92);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.85, y + s * 0.15);
      ctx.quadraticCurveTo(x - s * 0.35, y - s * 0.65, x, y + s * 0.05);
      ctx.quadraticCurveTo(x + s * 0.35, y + s * 0.7, x + s * 0.85, y - s * 0.15);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // ================= MAIN FRAME RENDER =================
  _render(ts) {
    const ctx = this.ctx;
    const st = this.lastState;
    if (!st) return;

    const pal = PALETTES[st.theme] || PALETTES.day;
    const isNight = st.theme === 'night' || st.theme === 'dusk';
    const is3DAmount = clamp(this.camera.pitch / degToRad(52), 0, 1);
    const placedBoxes = []; // Collision-free screen-space label registry!
    const landmarkLabelQueue = [];

    const sunAngle = ((st.hour - 6) / 14) * Math.PI;
    const sunDirX = -Math.cos(sunAngle) * 1.1;
    const sunDirY = 0.75;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Sunlit Mediterranean Sky-to-Land Atmospheric Gradient + Celestial Sun/Moon Glow
    const bgGrad = ctx.createLinearGradient(0, 0, 0, this.height);
    bgGrad.addColorStop(0, pal.skyTop);
    bgGrad.addColorStop(0.24, pal.landTop || pal.land);
    bgGrad.addColorStop(1, pal.land);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Living Celestial Sun / Moon Atmospheric Bloom along the upper horizon
    const celT = clamp((st.hour - 6.5) / 14.5, 0, 1);
    const celX = this.width * (0.82 - celT * 0.64);
    const celY = this.height * (0.09 + Math.pow(celT - 0.5, 2) * 0.22);
    if (!isNight) {
      const sunRad = Math.min(this.width, this.height) * 0.34;
      const sunGlow = ctx.createRadialGradient(celX, celY, 4, celX, celY, sunRad);
      if (st.theme === 'dawn') {
        sunGlow.addColorStop(0, 'rgba(255, 214, 165, 0.52)');
        sunGlow.addColorStop(0.45, 'rgba(253, 186, 116, 0.16)');
        sunGlow.addColorStop(1, 'rgba(253, 186, 116, 0)');
      } else {
        sunGlow.addColorStop(0, 'rgba(255, 250, 226, 0.55)');
        sunGlow.addColorStop(0.42, 'rgba(254, 240, 180, 0.14)');
        sunGlow.addColorStop(1, 'rgba(254, 240, 180, 0)');
      }
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(celX, celY, sunRad, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const moonX = this.width * 0.78;
      const moonY = this.height * 0.14;
      const moonRad = Math.min(this.width, this.height) * 0.28;
      const moonGlow = ctx.createRadialGradient(moonX, moonY, 3, moonX, moonY, moonRad);
      if (st.theme === 'dusk') {
        moonGlow.addColorStop(0, 'rgba(251, 146, 60, 0.34)');
        moonGlow.addColorStop(0.5, 'rgba(192, 132, 252, 0.10)');
        moonGlow.addColorStop(1, 'rgba(192, 132, 252, 0)');
      } else {
        moonGlow.addColorStop(0, 'rgba(186, 230, 253, 0.22)');
        moonGlow.addColorStop(0.5, 'rgba(56, 189, 248, 0.06)');
        moonGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      }
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonRad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft urban ground fabric wash (or warm metropolitan night-light pools after dusk!)
    if (pal.urbanWash) {
      const centerP = this.project(0, 28, 0);
      const uRad = 250 * centerP.scale;
      const uGrad = ctx.createRadialGradient(centerP.sx, centerP.sy, uRad * 0.12, centerP.sx, centerP.sy, uRad);
      uGrad.addColorStop(0, pal.urbanWash);
      uGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = uGrad;
      ctx.beginPath();
      ctx.ellipse(centerP.sx, centerP.sy, uRad * 1.15, uRad * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (isNight) {
      // Warm ambient city light pools radiating from Eixample, Born, Gràcia & Port Olímpic
      const lightPools = [
        { lat: 41.391, lng: 2.165, r: 95, col: 'rgba(251, 191, 36, 0.09)' },
        { lat: 41.384, lng: 2.181, r: 72, col: 'rgba(245, 158, 11, 0.10)' },
        { lat: 41.403, lng: 2.157, r: 65, col: 'rgba(251, 191, 36, 0.07)' },
        { lat: 41.387, lng: 2.196, r: 58, col: 'rgba(56, 189, 248, 0.09)' }
      ];
      lightPools.forEach(lp => {
        const [wx, wy] = latLngToWorld([lp.lat, lp.lng]);
        const p = this.project(wx, wy, 0);
        const rad = lp.r * p.scale;
        const g = ctx.createRadialGradient(p.sx, p.sy, 4, p.sx, p.sy, rad);
        g.addColorStop(0, lp.col);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy, rad, rad * Math.max(0.45, Math.cos(this.camera.pitch)), 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (isNight) {
      ctx.save();
      this.stars.forEach(s => {
        const tw = 0.22 + 0.52 * (0.5 + 0.5 * Math.sin(ts * 0.0022 + s.phase));
        ctx.fillStyle = `rgba(226, 238, 255, ${tw.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.xFrac * this.width, s.yFrac * this.height, s.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // 2. Mediterranean Sea + Golden Sandy Beaches + Turquoise Shallows + Boats
    const seaPts = this.seaWorld.map(([wx, wy]) => this.project(wx, wy, 0));
    const coastPts = this.coastWorld.map(([wx, wy]) => this.project(wx, wy, 0));

    // Wide golden sandy beach strip hugging Barceloneta -> Bogatell -> Mar Bella -> Fòrum
    ctx.save();
    this._traceSmoothLine(ctx, coastPts);
    ctx.strokeStyle = pal.sand;
    ctx.lineWidth = 22 * Math.min(1.6, this.camera.zoom);
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    this._tracePoly(ctx, seaPts, true);
    const seaGrad = ctx.createLinearGradient(0, this.height * 0.44, 0, this.height);
    seaGrad.addColorStop(0, pal.seaShallow);
    seaGrad.addColorStop(0.28, pal.sea);
    seaGrad.addColorStop(1, pal.seaDeep);
    ctx.fillStyle = seaGrad;
    ctx.fill();

    // Soft coastal turquoise bathymetry shelf + gentle curved wave ripples
    ctx.save();
    this._tracePoly(ctx, seaPts, true);
    ctx.clip();
    if (pal.seaBathymetry) {
      this._traceSmoothLine(ctx, coastPts);
      ctx.strokeStyle = pal.seaBathymetry;
      ctx.lineWidth = 34 * Math.min(1.5, this.camera.zoom);
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    // Shimmering Mediterranean sun-path / moonlight specular glint column across the waves
    const glintX = isNight ? this.width * 0.72 : celX;
    const glintGrad = ctx.createRadialGradient(glintX, this.height * 0.72, 8, glintX, this.height * 0.78, this.width * 0.24);
    if (st.theme === 'dusk') {
      glintGrad.addColorStop(0, 'rgba(251, 146, 60, 0.24)');
      glintGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
    } else if (isNight) {
      glintGrad.addColorStop(0, 'rgba(186, 230, 253, 0.16)');
      glintGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
    } else {
      glintGrad.addColorStop(0, 'rgba(255, 253, 236, 0.28)');
      glintGrad.addColorStop(1, 'rgba(255, 253, 236, 0)');
    }
    ctx.fillStyle = glintGrad;
    ctx.fillRect(0, this.height * 0.45, this.width, this.height * 0.55);

    ctx.strokeStyle = pal.seaWave;
    ctx.lineWidth = 1.15;
    ctx.lineCap = 'round';
    const waveOffset = (ts * 0.012) % 58;
    for (let wy = 185; wy <= 430; wy += 30) {
      ctx.beginPath();
      for (let wx = -560; wx <= 620; wx += 74) {
        const x0 = wx + waveOffset + ((wy % 60) * 0.6);
        const p1 = this.project(x0, wy, 0);
        const pm = this.project(x0 + 14, wy - 3.0, 0);
        const p2 = this.project(x0 + 28, wy, 0);
        ctx.moveTo(p1.sx, p1.sy);
        ctx.quadraticCurveTo(pm.sx, pm.sy, p2.sx, p2.sy);
      }
      ctx.stroke();
    }
    if (!isNight) {
      this.fabric.boats.forEach((b, idx) => {
        const driftX = Math.sin(ts * 0.00045 + idx * 1.7) * 14;
        const bobY = Math.cos(ts * 0.0016 + idx * 2.1) * 1.1;
        const p = this.project(b.wx + driftX, b.wy, 1);
        const s = b.scale * p.scale * 5.2;
        ctx.strokeStyle = 'rgba(255,255,255,0.42)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.sx - s * 1.4, p.sy + bobY + s * 0.2);
        ctx.lineTo(p.sx - s * 0.4, p.sy + bobY + s * 0.15);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.moveTo(p.sx, p.sy + bobY - s * 1.45);
        ctx.lineTo(p.sx + s * 0.9, p.sy + bobY);
        ctx.lineTo(p.sx - s * 0.25, p.sy + bobY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(42, 92, 114, 0.55)';
        ctx.fillRect(p.sx - s * 0.55, p.sy + bobY, s * 1.5, s * 0.28);
      });
    }
    ctx.restore();

    ctx.save();
    this._traceSmoothLine(ctx, coastPts);
    ctx.strokeStyle = pal.seaFoam;
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = pal.coastline;
    ctx.lineWidth = 2.0;
    ctx.stroke();
    ctx.restore();

    // Real Harbors, Marinas, Barceloneta Peninsula, Ciutadella Lake & Stone Espigons
    ctx.save();
    const drawPier = (wPts, fillC, strokeC) => {
      const pts = wPts.map(([wx, wy]) => this.project(wx, wy, 1.8 * is3DAmount));
      this._tracePoly(ctx, pts, true);
      ctx.fillStyle = fillC;
      ctx.fill();
      ctx.strokeStyle = strokeC;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    };
    drawPier(this.harborsWorld.barcelonetaPeninsula, pal.sand, pal.coastline);
    drawPier(this.harborsWorld.portBarcelonaWharf, pal.land, pal.coastline);
    drawPier(this.harborsWorld.portVellPier, pal.land, pal.coastline);
    drawPier(this.harborsWorld.portOlimpicMarina, rgba('#94a3b8', isNight ? 0.45 : 0.65), pal.coastline);
    drawPier(this.harborsWorld.portForumMarina, rgba('#94a3b8', isNight ? 0.45 : 0.65), pal.coastline);
    const lakePts = this.harborsWorld.ciutadellaLake.map(([wx, wy]) => this.project(wx, wy, 2.5 * is3DAmount));
    this._traceSmoothPoly(ctx, lakePts);
    ctx.fillStyle = pal.seaShallow;
    ctx.fill();
    ctx.strokeStyle = pal.coastline;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = isNight ? 'rgba(148, 163, 184, 0.55)' : 'rgba(130, 122, 108, 0.72)';
    ctx.lineWidth = 3.2 * Math.min(1.5, this.camera.zoom);
    ctx.lineCap = 'round';
    this.harborsWorld.espigons.forEach(pair => {
      const p1 = this.project(pair[0][0], pair[0][1], 1);
      const p2 = this.project(pair[1][0], pair[1][1], 1);
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.stroke();
    });

    // Docked Marina Yachts in Port Vell, Port Olímpic & Port Fòrum
    (this.fabric.marinaYachts || []).forEach(y => {
      const p = this.project(y.wx, y.wy, 1.4);
      const len = 3.2 * Math.min(1.8, p.scale);
      ctx.save();
      ctx.translate(p.sx, p.sy);
      ctx.rotate(y.angle);
      ctx.fillStyle = isNight ? 'rgba(226, 232, 240, 0.65)' : '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 0, len, len * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Colorful Mediterranean Beach Umbrellas (emerge cleanly at zoom >= 1.35x!)
    if (!isNight && this.camera.zoom >= 1.35) {
      const uAlpha = clamp((this.camera.zoom - 1.25) * 1.4, 0, 0.92);
      ctx.globalAlpha = uAlpha;
      (this.fabric.umbrellas || []).forEach(u => {
        const p = this.project(u.wx, u.wy, 1.5);
        const r = 2.0 * Math.min(2.0, p.scale);
        ctx.fillStyle = u.color;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // Riu Besòs Lush Green River Park Corridor + Sparkling Stream + Footbridges
    const besosPts = this.besosWorld.map(([wx, wy]) => this.project(wx, wy, 0));
    ctx.save();
    this._traceSmoothLine(ctx, besosPts);
    ctx.strokeStyle = isNight ? 'rgba(34, 68, 52, 0.72)' : 'rgba(154, 206, 140, 0.85)';
    ctx.lineWidth = 14 * Math.min(1.6, this.camera.zoom);
    ctx.lineCap = 'round';
    ctx.stroke();
    this._traceSmoothLine(ctx, besosPts);
    ctx.strokeStyle = isNight ? 'rgba(56, 189, 248, 0.45)' : '#5bb5d5';
    ctx.lineWidth = 4.2 * Math.min(1.5, this.camera.zoom);
    ctx.stroke();
    ctx.restore();

    // 2b. Lush Urban Parks & Gardens (Ciutadella, Parc del Clot, Sant Martí, Diagonal Mar, Joan Miró, Pedralbes...)
    ctx.save();
    (this.urbanParksWorld || []).forEach(pk => {
      const sPts = pk.pts.map(([wx, wy]) => this.project(wx, wy, 1.4 * is3DAmount));
      this._traceSmoothPoly(ctx, sPts);
      ctx.fillStyle = isNight ? 'rgba(30, 62, 48, 0.88)' : '#b4dba2';
      ctx.fill();
      ctx.strokeStyle = isNight ? 'rgba(74, 222, 128, 0.25)' : 'rgba(62, 134, 78, 0.45)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Crisp curved park promenade path across each park
      if (sPts.length >= 4) {
        ctx.strokeStyle = isNight ? 'rgba(226, 232, 240, 0.16)' : 'rgba(247, 240, 224, 0.78)';
        ctx.lineWidth = 1.2 * Math.min(1.5, this.camera.zoom);
        ctx.beginPath();
        ctx.moveTo((sPts[0].sx + sPts[1].sx) / 2, (sPts[0].sy + sPts[1].sy) / 2);
        ctx.lineTo((sPts[2].sx + sPts[3].sx) / 2, (sPts[2].sy + sPts[3].sy) / 2);
        ctx.stroke();
      }
      if (pk.hasPond && !pk.name.includes('Ciutadella')) {
        const cx = sPts.reduce((a, p) => a + p.sx, 0) / sPts.length;
        const cy = sPts.reduce((a, p) => a + p.sy, 0) / sPts.length;
        ctx.fillStyle = pal.seaShallow;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 4.5 * Math.min(1.8, this.camera.zoom), 2.8 * Math.min(1.8, this.camera.zoom), -0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();

    // 3. Sculpted Multi-Tier 3D Terrain Massifs (sorted by z elevation, then true rotated camera depth!)
    const sortedTiers = [...this.tiersWorld].sort((a, b) => {
      if ((a.zBottom || 0) !== (b.zBottom || 0)) return (a.zBottom || 0) - (b.zBottom || 0);
      const aDepth = a.pts.reduce((s, p) => s + this.project(p[0], p[1], a.z).depth, 0) / a.pts.length;
      const bDepth = b.pts.reduce((s, p) => s + this.project(p[0], p[1], b.z).depth, 0) / b.pts.length;
      return aDepth - bDepth;
    });
    sortedTiers.forEach(t => {
      const botZ = (t.zBottom || 0) * is3DAmount;
      const topZ = t.z * (0.08 + 0.92 * is3DAmount);
      let topC = pal.mountainTop, topLit = pal.mountainTopLit, sideC = pal.mountainSide;
      if (t.kind === 'peak') { topC = pal.peakTop || pal.ridgeTop; topLit = pal.ridgeTopLit; sideC = pal.ridgeSide; }
      else if (t.kind === 'ridge') { topC = pal.ridgeTop; topLit = pal.ridgeTopLit; sideC = pal.ridgeSide; }
      else if (t.kind === 'parkHill' || t.kind === 'parkCrest') { topC = pal.parkHillTop; topLit = pal.parkHillTopLit; sideC = pal.parkHillSide; }
      this._drawSmoothTerrainTier(ctx, t.pts, botZ, topZ, topC, sideC, sunDirX, topLit);
    });

    // 4. High-Resolution Double-Stroke Sunlit Avenues, Mountain Trails & Plazas (Metro Lines Removed!)
    const roadScale = Math.min(1.75, 0.88 + this.camera.zoom * 0.24);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Pass 4a: Subtle warm road casing (kerb border) for crisp Apple Maps-style avenue readability
    this.arteriesWorld.forEach(art => {
      if (art.trail) return;
      const pts = art.pts.map(([wx, wy]) => this.project(wx, wy, 1.5 * is3DAmount));
      this._traceSmoothLine(ctx, pts);
      ctx.strokeStyle = art.major
        ? (isNight ? 'rgba(15, 23, 42, 0.72)' : 'rgba(138, 118, 92, 0.44)')
        : (isNight ? 'rgba(15, 23, 42, 0.42)' : 'rgba(150, 132, 108, 0.26)');
      ctx.lineWidth = (art.major ? 4.4 : 2.1) * roadScale;
      ctx.stroke();
    });
    // Pass 4b: Crisp sunlit inner avenue surface + golden dashed Carretera de les Aigües mountain trail
    this.arteriesWorld.forEach(art => {
      const zLift = art.trail ? 42 * is3DAmount : 1.6 * is3DAmount;
      const pts = art.pts.map(([wx, wy]) => this.project(wx, wy, zLift));
      this._traceSmoothLine(ctx, pts);
      if (art.trail) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = isNight ? 'rgba(251, 191, 36, 0.28)' : '#d99b4e';
        ctx.lineWidth = 2.0 * roadScale;
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.strokeStyle = art.major
          ? (isNight ? 'rgba(71, 85, 105, 0.85)' : '#fffcf5')
          : (isNight ? 'rgba(51, 65, 85, 0.65)' : 'rgba(255, 251, 243, 0.82)');
        ctx.lineWidth = (art.major ? 2.8 : 1.25) * roadScale;
        ctx.stroke();
      }
    });
    ctx.restore();

    this.plazasWorld.forEach(pl => {
      const p = this.project(pl.wx, pl.wy, 2 * is3DAmount);
      ctx.save();
      ctx.fillStyle = isNight ? '#334155' : '#fbf6ec';
      ctx.strokeStyle = pal.roadMajor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, pl.r * Math.min(1.6, p.scale), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // 5. Five Time-Zones Envelopes (Clean Soft Tints — NO noisy diagonal stripes!)
    const zoneOrder = ['D', 'C', 'B', 'E', 'A'];
    const primePulse = 0.5 + 0.5 * Math.sin(ts * 0.0028);
    zoneOrder.forEach(zId => {
      const zw = this.zonesWorld.find(z => z.id === zId);
      const ev = st.evaluations[zId];
      const isSelected = st.selectedZoneId === zId;
      const isDimmed = st.selectedZoneId && !isSelected;
      const isHiddenByPrime = st.filterPrimeOnly && ev.status !== 'prime';
      const areaFocusFactor = st.activeAreaTypes.size > 0 && st.activeAreaTypes.size < AREA_TYPES.length ? 0.35 : 1.0;

      let fillAlpha = 0.16;
      let strokeAlpha = 0.68;
      let lineW = 1.8;
      let dash = [];

      if (ev.status === 'prime') {
        fillAlpha = 0.22 + primePulse * 0.04;
        strokeAlpha = 0.92;
        lineW = 2.4;
      } else if (ev.status === 'crowded') {
        fillAlpha = 0.10;
        strokeAlpha = 0.52;
        dash = [6, 5];
      } else if (ev.status === 'perimeter') {
        fillAlpha = 0.06;
        strokeAlpha = 0.78;
        lineW = 2.4;
        dash = [7, 5];
      } else if (ev.status === 'off-map') {
        // Calm shadowed tint instead of distracting diagonal hatch lines!
        fillAlpha = 0.22;
        strokeAlpha = 0.28;
        lineW = 1.3;
        dash = [4, 5];
      }

      if (isSelected) { fillAlpha = Math.min(0.42, fillAlpha + 0.15); lineW += 1.5; strokeAlpha = 1; }
      else if (isDimmed) { fillAlpha *= 0.32; strokeAlpha *= 0.35; }
      if (isHiddenByPrime) { fillAlpha *= 0.14; strokeAlpha *= 0.18; }

      fillAlpha *= areaFocusFactor;
      strokeAlpha *= areaFocusFactor;

      const zElev = zw.elevation * is3DAmount * 0.72 + 1;
      zw.wPolys.forEach(wPoly => {
        const sPts = wPoly.map(([wx, wy]) => this.project(wx, wy, zElev));
        ctx.save();
        this._traceSmoothPoly(ctx, sPts);
        ctx.fillStyle = ev.status === 'off-map' ? 'rgba(9, 14, 26, 0.36)' : rgba(zw.color, fillAlpha);
        ctx.fill();

        ctx.setLineDash(dash);
        ctx.strokeStyle = rgba(zw.colorBorder, strokeAlpha);
        ctx.lineWidth = lineW;
        ctx.stroke();
        ctx.restore();
      });
    });

    // 6. Optional Activity Cluster Overlays (clean when toggled ON or when filtering Area Types)
    const isolatingArea = st.activeAreaTypes.size > 0 && st.activeAreaTypes.size < AREA_TYPES.length;
    if ((st.showClusters || isolatingArea) && st.activeAreaTypes.size > 0) {
      this.districtsWorld.forEach(d => {
        if (!st.activeAreaTypes.has(d.type)) return;
        const typeMeta = AREA_TYPES.find(a => a.id === d.type);
        const zElev = d.elevation * is3DAmount * 0.75 + 2.4;
        const sPts = d.wPoly.map(([wx, wy]) => this.project(wx, wy, zElev));
        ctx.save();
        this._traceSmoothPoly(ctx, sPts);
        ctx.fillStyle = rgba(typeMeta.color, isolatingArea ? 0.32 : 0.14);
        ctx.fill();
        ctx.strokeStyle = rgba(typeMeta.color, isolatingArea ? 0.9 : 0.5);
        ctx.lineWidth = isolatingArea ? 2.2 : 1.25;
        ctx.stroke();
        ctx.restore();
      });
    }

    // 6b. Pulsing Social Vibrancy Heat Radar (Yellow -> Orange -> Red ranked across city!)
    if (st.showHeatRadar && Array.isArray(st.heatRankings)) {
      ctx.save();
      st.heatRankings.forEach((hub, idx) => {
        if (hub.score < 42) return;
        const [wx, wy] = latLngToWorld([hub.lat, hub.lng]);
        const p = this.project(wx, wy, (hub.elevation || 4) * is3DAmount + 2.5);
        const intensity = clamp((hub.score - 40) / 60, 0.15, 1.0);
        const baseR = hub.radius * p.scale * (0.72 + intensity * 0.46);
        const col = hub.heat.hex;

        // Soft glowing heat bloom gradient (foreshortened cleanly into an ellipse in 3D!)
        const rx = baseR;
        const ry = baseR * Math.max(0.42, Math.cos(this.camera.pitch));
        ctx.save();
        ctx.translate(p.sx, p.sy);
        ctx.scale(1, ry / Math.max(1, rx));
        const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
        grad.addColorStop(0, rgba(col, 0.34 + intensity * 0.22));
        grad.addColorStop(0.52, rgba(col, 0.16 + intensity * 0.12));
        grad.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();

        // Expanding animated radar pulse ring(s): faster & double-wave for hot Red hubs!
        const speed = hub.heat.tier === 'red' ? 0.00058 : hub.heat.tier === 'orange' ? 0.00044 : 0.00032;
        const waveCount = hub.heat.tier === 'red' ? 2 : 1;
        for (let w = 0; w < waveCount; w++) {
          const phase = ((ts * speed + idx * 0.27 + w * 0.5) % 1);
          const ringR = rx * (0.28 + phase * 0.85);
          const alpha = (1 - phase) * (hub.heat.tier === 'red' ? 0.78 : hub.heat.tier === 'orange' ? 0.62 : 0.45);
          ctx.strokeStyle = rgba(col, alpha);
          ctx.lineWidth = (hub.heat.tier === 'red' ? 2.4 : 1.7);
          ctx.beginPath();
          ctx.arc(0, 0, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      });
      ctx.restore();
    }

    // 7. Depth-Sorted 3D Buildings, Trees & Hero Landmarks
    const renderables = [];
    this.fabric.blocks.forEach(b => renderables.push({ depth: this.project(b.wx, b.wy, b.baseZ).depth, kind: 'block', data: b }));
    this.fabric.trees.forEach(t => renderables.push({ depth: this.project(t.wx, t.wy, t.baseZ).depth, kind: 'tree', data: t }));
    this.landmarksWorld.forEach(lm => renderables.push({ depth: this.project(lm.wx, lm.wy, lm.baseZ).depth + 2, kind: 'landmark', data: lm }));
    renderables.sort((a, b) => a.depth - b.depth);

    for (const item of renderables) {
      if (item.kind === 'block') this._drawBlock(ctx, item.data, pal, sunDirX, sunDirY, is3DAmount);
      else if (item.kind === 'tree') this._drawTree(ctx, item.data, pal, is3DAmount);
      else this._drawLandmark(ctx, item.data, pal, is3DAmount, isNight, landmarkLabelQueue, ts);
    }

    // 8. Optional Weekly Cadence Flow Arcs
    if (st.showCadence) {
      const arcs = CADENCE_ARCS[st.dayType] || [];
      arcs.forEach(arc => {
        const [x1, y1] = latLngToWorld(arc.from);
        const [x2, y2] = latLngToWorld(arc.to);
        const p1 = this.project(x1, y1, 18 * is3DAmount + 6);
        const p2 = this.project(x2, y2, 18 * is3DAmount + 6);
        const midX = (p1.sx + p2.sx) / 2;
        const midY = (p1.sy + p2.sy) / 2 - (36 + 22 * is3DAmount);
        ctx.save();
        ctx.strokeStyle = pal.cadenceArc;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -(ts * 0.025);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.quadraticCurveTo(midX, midY, p2.sx, p2.sy);
        ctx.stroke();
        ctx.restore();
      });
    }

    // 9. Transit Arc (Home -> Selected Spot) OR Multi-Stop Plan Route (Home -> 1 -> 2 -> 3)
    if (st.activePlan && st.activePlan.stops && st.activePlan.stops.length > 0) {
      const routePts = [
        { wx: this.homeWorld[0], wy: this.homeWorld[1], z: 14 * is3DAmount + 4, isHome: true },
        ...st.activePlan.stops.map((stop, idx) => {
          const sw = this.spotsWorld.find(s => s.id === stop.spot.id);
          return {
            wx: sw ? sw.wx : 0, wy: sw ? sw.wy : 0,
            z: (stop.spot.elevation || 4) * is3DAmount + 16 * is3DAmount,
            stepNum: idx + 1
          };
        })
      ];
      ctx.save();
      for (let i = 0; i < routePts.length - 1; i++) {
        const a = this.project(routePts[i].wx, routePts[i].wy, routePts[i].z);
        const b = this.project(routePts[i + 1].wx, routePts[i + 1].wy, routePts[i + 1].z);
        const mx = (a.sx + b.sx) / 2;
        const my = (a.sy + b.sy) / 2 - (32 + 20 * is3DAmount);
        ctx.strokeStyle = i === 0 ? '#f43f5e' : '#14b8a6';
        ctx.lineWidth = 2.8;
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -(ts * 0.032);
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.quadraticCurveTo(mx, my, b.sx, b.sy);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      routePts.slice(1).forEach(pt => {
        const p = this.project(pt.wx, pt.wy, pt.z + 8);
        ctx.shadowColor = 'rgba(20, 184, 166, 0.55)';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#0d9488';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy - 14, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(pt.stepNum), p.sx, p.sy - 13.5);
      });
      ctx.restore();
    } else if (st.selectedSpotId) {
      const selSpot = this.spotsWorld.find(s => s.id === st.selectedSpotId);
      if (selSpot) {
        const transit = getTransitFromLaPau(selSpot.id);
        const hP = this.project(this.homeWorld[0], this.homeWorld[1], 14 * is3DAmount + 4);
        const sP = this.project(selSpot.wx, selSpot.wy, selSpot.elevation * is3DAmount + 14 * is3DAmount);
        const mx = (hP.sx + sP.sx) / 2;
        const my = (hP.sy + sP.sy) / 2 - (38 + 24 * is3DAmount);
        ctx.save();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([6, 5]);
        ctx.lineDashOffset = -(ts * 0.03);
        ctx.beginPath();
        ctx.moveTo(hP.sx, hP.sy);
        ctx.quadraticCurveTo(mx, my, sP.sx, sP.sy);
        ctx.stroke();
        ctx.setLineDash([]);
        const lx = (hP.sx + 2 * mx + sP.sx) / 4;
        const ly = (hP.sy + 2 * my + sP.sy) / 4;
        const tag = `${transit.mins}m · ${transit.line} from La Pau`;
        ctx.font = '700 10px "JetBrains Mono", monospace';
        const tw = ctx.measureText(tag).width + 16;
        this._drawRoundRect(ctx, lx - tw / 2, ly - 10, tw, 20, 10);
        ctx.fillStyle = '#f43f5e';
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tag, lx, ly);
        placedBoxes.push({ x: lx - tw / 2, y: ly - 10, w: tw, h: 20 });
        ctx.restore();
      }
    }

    // 10. Priority #1: Home · La Pau Beacon (always visible & registered in collision box!)
    this._drawHomeBeacon(ctx, pal, is3DAmount, ts, placedBoxes);

    // 11. Priority #2: Floating Zone Badges (A–E) with subtle Dark/Closed indicator
    this.hitZoneBadges = [];
    this.zonesWorld.forEach(zw => {
      const ev = st.evaluations[zw.id];
      const isSelected = st.selectedZoneId === zw.id;
      const isHovered = this.hoveredZoneId === zw.id;
      const isHiddenByPrime = st.filterPrimeOnly && ev.status !== 'prime';
      const [wx, wy] = zw.wLabel;
      const p = this.project(wx, wy, (zw.elevation + 14) * is3DAmount + 2);

      const suffix = ev.status === 'off-map' ? ' · Dark' : '';
      const labelText = zw.name + suffix;
      ctx.font = '600 11px "Outfit", sans-serif';
      const pillW = Math.max(106, ctx.measureText(labelText).width + 50);
      const pillH = 26;
      const bx = p.sx - pillW / 2, by = p.sy - pillH / 2;

      ctx.save();
      ctx.globalAlpha = isHiddenByPrime ? 0.28 : ev.status === 'off-map' && !isSelected ? 0.72 : st.selectedZoneId && !isSelected ? 0.56 : 1;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.20)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 3;

      this._drawRoundRect(ctx, bx, by, pillW, pillH, 13);
      ctx.fillStyle = pal.badgeBg;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = isSelected || isHovered ? zw.color : pal.badgeBorder;
      ctx.lineWidth = isSelected || isHovered ? 2 : 1;
      ctx.stroke();

      ctx.fillStyle = zw.color;
      ctx.beginPath();
      ctx.arc(bx + 14, by + 13, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(zw.id, bx + 14, by + 13.5);

      ctx.fillStyle = pal.badgeText;
      ctx.font = '600 11px "Outfit", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(labelText, bx + 27, by + 13.5);

      // Live zone time-status indicator dot right on the map badge (green=Prime, amber=Crowded, violet=Perimeter, slate=Dark)
      const statusColor = ev.status === 'prime' ? '#10b981' : ev.status === 'crowded' ? '#f59e0b' : ev.status === 'perimeter' ? '#8b5cf6' : ev.status === 'off-map' ? '#64748b' : '#38bdf8';
      ctx.fillStyle = statusColor;
      ctx.beginPath();
      ctx.arc(bx + pillW - 11, by + 13, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      placedBoxes.push({ x: bx, y: by, w: pillW, h: pillH });
      this.hitZoneBadges.push({ id: zw.id, x: bx, y: by, w: pillW, h: pillH });
    });

    // 12. Priority #3: Always-Legible Neighborhood & Sea Orientation Labels (collision-free!)
    const alwaysLabels = [
      { text: 'SERRA DE COLLSEROLA · 512M', lat: 41.452, lng: 2.138, z: 96, kind: 'geo' },
      { text: 'MEDITERRANEAN SEA · MAR', lat: 41.364, lng: 2.214, z: 0, kind: 'sea' },
      { text: 'EIXAMPLE', lat: 41.392, lng: 2.163, z: 10, kind: 'barri' },
      { text: 'GRÀCIA', lat: 41.404, lng: 2.157, z: 12, kind: 'barri' },
      { text: 'POBLENOU', lat: 41.402, lng: 2.200, z: 8, kind: 'barri' },
      { text: 'EL BORN', lat: 41.385, lng: 2.182, z: 8, kind: 'barri' },
      { text: 'GÒTIC', lat: 41.381, lng: 2.176, z: 8, kind: 'barri' },
      { text: 'MONTJUÏC', lat: 41.363, lng: 2.160, z: 58, kind: 'barri' },
      { text: 'BARCELONETA', lat: 41.377, lng: 2.190, z: 5, kind: 'barri' },
      { text: 'SARRIÀ', lat: 41.399, lng: 2.122, z: 16, kind: 'barri' },
      { text: 'SANTS', lat: 41.376, lng: 2.136, z: 9, kind: 'barri' },
      { text: 'EL CLOT', lat: 41.410, lng: 2.188, z: 8, kind: 'barri' },
      ...(this.camera.zoom >= 1.45 ? [
        { text: 'SANT ANTONI', lat: 41.378, lng: 2.161, z: 8, kind: 'barri' },
        { text: 'POBLE-SEC', lat: 41.372, lng: 2.162, z: 8, kind: 'barri' },
        { text: 'EL RAVAL', lat: 41.381, lng: 2.167, z: 8, kind: 'barri' },
        { text: 'LES CORTS', lat: 41.388, lng: 2.132, z: 10, kind: 'barri' },
        { text: 'HORTA', lat: 41.430, lng: 2.160, z: 18, kind: 'barri' },
        { text: 'AV. DIAGONAL', lat: 41.397, lng: 2.166, z: 6, kind: 'geo' },
        { text: 'GRAN VIA', lat: 41.389, lng: 2.169, z: 6, kind: 'geo' }
      ] : []),
      ...(this.camera.zoom >= 2.2 ? [
        { text: 'PASSEIG DE GRÀCIA', lat: 41.3928, lng: 2.1636, z: 7, kind: 'geo' },
        { text: 'LA RAMBLA', lat: 41.3806, lng: 2.1742, z: 6, kind: 'geo' },
        { text: 'CARRER DE VERDI', lat: 41.4046, lng: 2.1566, z: 12, kind: 'geo' },
        { text: 'C/ DEL PARLAMENT', lat: 41.3773, lng: 2.1628, z: 6, kind: 'geo' },
        { text: 'PASSEIG DEL BORN', lat: 41.3847, lng: 2.1835, z: 6, kind: 'geo' },
        { text: 'ENRIC GRANADOS', lat: 41.3901, lng: 2.1586, z: 7, kind: 'geo' },
        { text: 'RAMBLA POBLENOU', lat: 41.4008, lng: 2.2022, z: 6, kind: 'geo' },
        { text: 'CARRER DE BLAI', lat: 41.3736, lng: 2.1642, z: 6, kind: 'geo' },
        { text: 'C/ DE MONTCADA', lat: 41.3849, lng: 2.1811, z: 6, kind: 'geo' },
        { text: 'C/ DE PUJADES', lat: 41.3983, lng: 2.1965, z: 5, kind: 'geo' }
      ] : [])
    ];

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    alwaysLabels.forEach(gl => {
      const [wx, wy] = latLngToWorld([gl.lat, gl.lng]);
      const p = this.project(wx, wy, gl.z * is3DAmount);
      // Offset neighborhood names cleanly below pins so spot icons never sit on top of letters
      const drawY = gl.kind === 'barri' ? p.sy + 15 : p.sy;
      ctx.font = gl.kind === 'barri' ? '700 9.5px "Outfit", sans-serif' : '600 9.5px "JetBrains Mono", monospace';
      const tw = ctx.measureText(gl.text).width + 8;
      const box = { x: p.sx - tw / 2, y: drawY - 7, w: tw, h: 14 };
      if (gl.kind === 'barri' && placedBoxes.some(b => boxesOverlap(b, box, 3))) return;

      if (gl.kind === 'barri') {
        ctx.lineWidth = 3.4;
        ctx.strokeStyle = pal.neighborhoodHalo;
        ctx.strokeText(gl.text, p.sx, drawY);
        ctx.fillStyle = pal.neighborhoodLabel;
        ctx.fillText(gl.text, p.sx, drawY);
        placedBoxes.push(box);
      } else {
        ctx.fillStyle = gl.kind === 'sea' ? pal.seaLabel : pal.label;
        ctx.fillText(gl.text, p.sx, drawY);
      }
    });
    ctx.restore();

    // 13. Priority #4: Hero 3D Landmark Labels (collision-free!)
    landmarkLabelQueue.sort((a, b) => a.priority - b.priority);
    ctx.save();
    ctx.font = '600 9.5px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    landmarkLabelQueue.forEach(lbl => {
      const tw = ctx.measureText(lbl.text).width + 12;
      const box = { x: lbl.sx - tw / 2, y: lbl.sy - 8, w: tw, h: 16 };
      if (placedBoxes.some(b => boxesOverlap(b, box, 2))) return;
      this._drawRoundRect(ctx, box.x, box.y, box.w, box.h, 6);
      ctx.fillStyle = pal.landmarkLabelBg;
      ctx.fill();
      ctx.strokeStyle = pal.badgeBorder;
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.fillStyle = pal.badgeText;
      ctx.fillText(lbl.text, lbl.sx, lbl.sy);
      placedBoxes.push(box);
    });
    ctx.restore();

    // 14. Top 3 City Social Heat Rank Micro-Badges (#1, #2, #3) when Heat Radar is active
    if (st.showHeatRadar && Array.isArray(st.heatRankings)) {
      ctx.save();
      st.heatRankings.slice(0, 3).forEach(hub => {
        if (hub.score < 50) return;
        const [wx, wy] = latLngToWorld([hub.lat, hub.lng]);
        const p = this.project(wx, wy, (hub.elevation || 4) * is3DAmount + 18 * is3DAmount);
        const tag = `#${hub.rank} · ${hub.score}`;
        ctx.font = '700 9px "JetBrains Mono", monospace';
        const tw = ctx.measureText(tag).width + 12;
        let box = { x: p.sx - tw / 2, y: p.sy - 30, w: tw, h: 16 };
        if (placedBoxes.some(b => boxesOverlap(b, box, 7))) {
          box = { x: p.sx - tw / 2, y: p.sy + 14, w: tw, h: 16 };
        }
        if (placedBoxes.some(b => boxesOverlap(b, box, 7))) return;

        this._drawRoundRect(ctx, box.x, box.y, box.w, box.h, 8);
        ctx.fillStyle = hub.heat.hex;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = hub.heat.tier === 'yellow' ? '#14191f' : '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tag, p.sx, box.y + 8);
        placedBoxes.push(box);
      });
      ctx.restore();
    }

    // 15. Spacious Decluttered Spot Pins (At overview: 9 airy anchors only; at street zoom >= 2.3x: yield to real vetted venue pins!)
    this.hitSpots = [];
    const focusedLabelBoxes = [];
    const placedSpotPins = [];
    const planSpotIds = new Set((st.activePlan?.stops || []).map(s => s.spot.id));
    const streetModeActive = this.camera.zoom >= 2.3;
    const showAllFullPins = (this.camera.zoom >= 1.55 && !streetModeActive) || isolatingArea || Boolean(st.selectedZoneId && !streetModeActive);

    const sortedSpots = [...this.spotsWorld].sort((a, b) => {
      return this.project(a.wx, a.wy, a.elevation).depth - this.project(b.wx, b.wy, b.elevation).depth;
    });

    sortedSpots.forEach(spot => {
      const ev = st.evaluations[spot.zone];
      const areaMeta = AREA_TYPES.find(a => a.id === spot.areaType) || AREA_TYPES[0];
      const isSelected = st.selectedSpotId === spot.id;
      const isHovered = this.hoveredSpotId === spot.id;
      const isPlanStop = planSpotIds.has(spot.id);
      const typeAllowed = st.activeAreaTypes.size === 0 || st.activeAreaTypes.has(spot.areaType);
      const zoneAllowed = !st.selectedZoneId || st.selectedZoneId === spot.zone;
      const primeAllowed = !st.filterPrimeOnly || ev.status === 'prime';

      if (!typeAllowed && !isSelected && !isPlanStop) return;
      // In deep street zoom, let the real vetted Google Maps venue pins own the canvas unless this hub is selected/planned
      if (streetModeActive && !isSelected && !isHovered && !isPlanStop) return;

      const isFullPin = showAllFullPins || OVERVIEW_PRIMARY_SPOTS.has(spot.id) || isSelected || isHovered || isPlanStop;
      // Keep overview calm & spacious: hide non-primary background dots until user zooms or filters!
      if (!isFullPin) return;

      const isFocusedMatch = Boolean(st.selectedZoneId && st.zoneActivityFilter && zoneAllowed && spot.areaType === st.zoneActivityFilter);

      const ground = this.project(spot.wx, spot.wy, spot.elevation * is3DAmount);
      const head = this.project(spot.wx, spot.wy, spot.elevation * is3DAmount + (isFullPin ? 14 : 5) * is3DAmount);

      // Minimum screen-space breathing distance so hub pins never pile on top of each other
      if (!isSelected && !isHovered && !isPlanStop && !isFocusedMatch) {
        if (placedSpotPins.some(pp => Math.hypot(pp.sx - head.sx, pp.sy - head.sy) < 28)) return;
      }
      placedSpotPins.push({ sx: head.sx, sy: head.sy });

      const radius = isSelected ? 11.2 : isHovered ? 9.6 : isFocusedMatch ? 9.2 : 7.4;

      let op = 1;
      if (!primeAllowed && !isPlanStop) op = 0.2;
      else if (!zoneAllowed && !isSelected && !isPlanStop) op = st.zoneActivityFilter ? 0.16 : 0.3;
      else if (ev.status === 'off-map' && !isSelected && !isPlanStop) op = 0.36;
      else if (!isFullPin) op = 0.78;

      ctx.save();
      ctx.globalAlpha = op;

      if (isFullPin && is3DAmount > 0.08) {
        ctx.strokeStyle = rgba(areaMeta.color, 0.72);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ground.sx, ground.sy);
        ctx.lineTo(head.sx, head.sy);
        ctx.stroke();

        ctx.fillStyle = rgba(areaMeta.color, 0.45);
        ctx.beginPath();
        ctx.ellipse(ground.sx, ground.sy, 3.5, 2.0, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isFocusedMatch && !isSelected) {
        const pulsePhase = ((ts * 0.00095) % 1);
        ctx.strokeStyle = rgba(areaMeta.color, (1 - pulsePhase) * 0.85);
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(head.sx, head.sy, radius + 3 + pulsePhase * 11, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (isSelected || isHovered || isFocusedMatch) {
        ctx.fillStyle = rgba(areaMeta.color, isFocusedMatch ? 0.24 : 0.3);
        ctx.beginPath();
        ctx.arc(head.sx, head.sy, radius + 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowColor = isFullPin ? 'rgba(0,0,0,0.28)' : 'transparent';
      ctx.shadowBlur = isFullPin ? 7 : 0;
      ctx.shadowOffsetY = isFullPin ? 2 : 0;
      ctx.fillStyle = areaMeta.color;
      ctx.beginPath();
      ctx.arc(head.sx, head.sy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = 'transparent';

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = isSelected ? 2.4 : isFocusedMatch ? 2.1 : isFullPin ? 1.7 : 1.1;
      ctx.stroke();

      if (isFullPin) {
        this._drawAreaIcon(ctx, areaMeta.icon, head.sx, head.sy, radius);
      }

      if (isSelected || isHovered || isFocusedMatch) {
        const showHoverSub = isHovered && !isSelected;
        const transit = showHoverSub ? getTransitFromLaPau(spot.id) : null;
        ctx.font = isSelected || isHovered ? '600 11px "Outfit", sans-serif' : '600 10px "Outfit", sans-serif';
        const labelText = spot.name;
        const subText = transit ? `${areaMeta.label} · ~${transit.mins}m ${transit.line} from La Pau` : '';
        const padH = isSelected || isHovered ? 20 : 14;
        const boxH = showHoverSub ? 35 : (isSelected || isHovered ? 23 : 19);
        const mainW = ctx.measureText(labelText).width;
        let subW = 0;
        if (showHoverSub) {
          ctx.font = '600 9px "JetBrains Mono", monospace';
          subW = ctx.measureText(subText).width;
        }
        const tw = Math.max(mainW, subW) + padH;
        const tx = head.sx - tw / 2;
        let ty = head.sy - radius - (boxH + 7);
        let box = { x: tx, y: ty, w: tw, h: boxH };
        // If two focused spot labels collide with each other, place the second cleanly below its pin
        if (isFocusedMatch && !isSelected && !isHovered && focusedLabelBoxes.some(b => boxesOverlap(b, box, 2))) {
          ty = head.sy + radius + 6;
          box = { x: tx, y: ty, w: tw, h: boxH };
        }
        if (isSelected || isHovered || !focusedLabelBoxes.some(b => boxesOverlap(b, box, 2))) {
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
          ctx.shadowBlur = 12;
          ctx.shadowOffsetY = 3;
          this._drawRoundRect(ctx, tx, ty, tw, boxH, 9);
          ctx.fillStyle = pal.badgeBg;
          ctx.fill();
          ctx.shadowColor = 'transparent';
          ctx.strokeStyle = areaMeta.color;
          ctx.lineWidth = isSelected || isHovered ? 1.5 : 1.3;
          ctx.stroke();
          ctx.fillStyle = pal.badgeText;
          ctx.font = isSelected || isHovered ? '600 11px "Outfit", sans-serif' : '600 10px "Outfit", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(labelText, head.sx, showHoverSub ? ty + 12 : ty + boxH / 2);
          if (showHoverSub) {
            ctx.font = '600 9px "JetBrains Mono", monospace';
            ctx.fillStyle = areaMeta.color;
            ctx.fillText(subText, head.sx, ty + 25.5);
          }
          ctx.restore();
          focusedLabelBoxes.push(box);
          placedBoxes.push(box);
        }
      }

      ctx.restore();
      this.hitSpots.push({ id: spot.id, sx: head.sx, sy: head.sy, r: Math.max(radius, 7) });
    });

    // 15a. Progressive Street-Level Vetted Google Maps Venue Pins (emerge at zoom >= 2.3x, or >= 1.65x when category filtered!)
    this.hitVetted = [];
    const showVettedPins = this.camera.zoom >= 2.3 || (isolatingArea && this.camera.zoom >= 1.65);
    if (showVettedPins) {
      const allowedVettedCats = new Set();
      if (isolatingArea) {
        st.activeAreaTypes.forEach(aId => {
          (ACTIVITY_TO_VETTED[aId] || []).forEach(c => allowedVettedCats.add(c));
        });
      }
      const pinFade = clamp((this.camera.zoom - (isolatingArea ? 1.55 : 2.15)) * 1.6, 0, 1);
      const showAllVettedLabels = this.camera.zoom >= 3.2;
      const placedVettedPins = [];

      this.vettedWorld.forEach(v => {
        if (st.selectedVettedVenue && st.selectedVettedVenue.id === v.id) return; // drawn as golden hero star in 15b
        if (isolatingArea && allowedVettedCats.size && !allowedVettedCats.has(v.category)) return;
        if (st.selectedZoneId && st.selectedZoneId !== v.zone && this.camera.zoom < 3.2) return;

        const p = this.project(v.wx, v.wy, 10 * is3DAmount + 4);
        if (p.sx < -30 || p.sx > this.width + 30 || p.sy < -30 || p.sy > this.height + 30) return;

        const isHov = this.hoveredVettedId === v.id;
        // Enforce crisp screen-space spacing between pins; zooming deeper smoothly reveals every neighbor!
        const minGap = this.camera.zoom >= 7.0 ? 24 : 34;
        if (!isHov && placedVettedPins.some(pp => Math.hypot(pp.sx - p.sx, pp.sy - p.sy) < minGap)) return;
        const r = isHov ? 10.5 : (this.camera.zoom >= 4.5 ? 8.8 : 7.4);
        const pinBox = { x: p.sx - r, y: p.sy - r, w: r * 2, h: r * 2 };
        if (!isHov && placedBoxes.some(b => boxesOverlap(b, pinBox, 3))) return;
        placedVettedPins.push({ sx: p.sx, sy: p.sy });
        placedBoxes.push(pinBox);

        ctx.save();
        ctx.globalAlpha = isHov ? 1 : pinFade * 0.94;
        if (isHov) {
          ctx.fillStyle = rgba(v.color, 0.28);
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r + 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowColor = 'rgba(0,0,0,0.28)';
        ctx.shadowBlur = 7;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = pal.badgeBg;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = v.color;
        ctx.lineWidth = isHov ? 2.4 : 1.8;
        ctx.stroke();

        ctx.font = `${Math.round(r * 1.08)}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(v.emoji, p.sx, p.sy + 0.5);

        if (isHov || showAllVettedLabels) {
          ctx.font = isHov ? '700 10.5px "Outfit", sans-serif' : '600 9.5px "Outfit", sans-serif';
          const lbl = v.name;
          const tw = ctx.measureText(lbl).width + 14;
          const bh = isHov ? 22 : 17;
          const bx = p.sx - tw / 2;
          let by = p.sy - r - bh - 5;
          let box = { x: bx, y: by, w: tw, h: bh };
          if (!isHov && placedBoxes.some(b => boxesOverlap(b, box, 6))) {
            by = p.sy + r + 5;
            box = { x: bx, y: by, w: tw, h: bh };
          }
          if (isHov || !placedBoxes.some(b => boxesOverlap(b, box, 6))) {
            this._drawRoundRect(ctx, bx, by, tw, bh, 7);
            ctx.fillStyle = pal.badgeBg;
            ctx.fill();
            ctx.strokeStyle = v.color;
            ctx.lineWidth = isHov ? 1.5 : 1.0;
            ctx.stroke();
            ctx.fillStyle = pal.badgeText;
            ctx.fillText(lbl, p.sx, by + bh / 2);
            placedBoxes.push(box);
          }
        }
        ctx.restore();
        this.hitVetted.push({ id: v.id, sx: p.sx, sy: p.sy, r: Math.max(r, 8) });
      });
    }

    // 15b. Selected Vetted Top Venue Golden Beacon (always crisp on top of spot pins!)
    if (st.selectedVettedVenue) {
      const v = st.selectedVettedVenue;
      const [vwx, vwy] = latLngToWorld([v.lat, v.lng]);
      const baseV = this.project(vwx, vwy, 4 * is3DAmount);
      const headV = this.project(vwx, vwy, 4 * is3DAmount + 20 * is3DAmount);
      const pulse = 0.5 + 0.5 * Math.sin(ts * 0.005);

      const hP = this.project(this.homeWorld[0], this.homeWorld[1], 14 * is3DAmount + 4);
      const mx = (hP.sx + headV.sx) / 2;
      const my = (hP.sy + headV.sy) / 2 - (36 + 22 * is3DAmount);
      ctx.save();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = -(ts * 0.032);
      ctx.beginPath();
      ctx.moveTo(hP.sx, hP.sy);
      ctx.quadraticCurveTo(mx, my, headV.sx, headV.sy);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = `rgba(245, 158, 11, ${0.32 + pulse * 0.52})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(headV.sx, headV.sy, 12 + pulse * 9, 0, Math.PI * 2);
      ctx.stroke();

      if (is3DAmount > 0.08) {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(baseV.sx, baseV.sy);
        ctx.lineTo(headV.sx, headV.sy);
        ctx.stroke();
      }

      ctx.shadowColor = 'rgba(245, 158, 11, 0.65)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(headV.sx, headV.sy, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11.5px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', headV.sx, headV.sy + 0.5);

      const lbl = `★ ${v.name}`;
      ctx.font = '700 10.5px "Outfit", sans-serif';
      const tw = ctx.measureText(lbl).width + 16;
      const lx = headV.sx - tw / 2;
      const ly = headV.sy - 34;
      this._drawRoundRect(ctx, lx, ly, tw, 22, 9);
      ctx.fillStyle = pal.badgeBg;
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = pal.badgeText;
      ctx.fillText(lbl, headV.sx, ly + 11);
      ctx.restore();
    }

    // 15c. Custom User Saved Itinerary Route (Home -> 1 -> 2 -> 3...) drawn live across Barcelona!
    if (Array.isArray(st.userRoute) && st.userRoute.length > 0) {
      const rPts = [
        { wx: this.homeWorld[0], wy: this.homeWorld[1], z: 14 * is3DAmount + 4, isHome: true },
        ...st.userRoute.map((v, idx) => {
          const [vwx, vwy] = latLngToWorld([v.lat, v.lng]);
          return { wx: vwx, wy: vwy, z: 16 * is3DAmount + 6, num: idx + 1, name: v.name };
        })
      ];
      ctx.save();
      for (let i = 0; i < rPts.length - 1; i++) {
        const a = this.project(rPts[i].wx, rPts[i].wy, rPts[i].z);
        const b = this.project(rPts[i + 1].wx, rPts[i + 1].wy, rPts[i + 1].z);
        const mx = (a.sx + b.sx) / 2;
        const my = (a.sy + b.sy) / 2 - (34 + 18 * is3DAmount);
        ctx.strokeStyle = i === 0 ? '#f43f5e' : '#f59e0b';
        ctx.lineWidth = 2.8;
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -(ts * 0.036);
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.quadraticCurveTo(mx, my, b.sx, b.sy);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      rPts.slice(1).forEach(pt => {
        const p = this.project(pt.wx, pt.wy, pt.z);
        ctx.shadowColor = 'rgba(245, 158, 11, 0.55)';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(pt.num), p.sx, p.sy + 0.5);
      });
      ctx.restore();
    }

    // 16. Soft Drifting Daytime Atmospheric Clouds in 3D
    if (!isNight && is3DAmount > 0.15) {
      ctx.save();
      this.clouds.forEach(cl => {
        const drift = ((cl.wx + ts * cl.speed + 420) % 840) - 420;
        const p = this.project(drift, cl.wy, cl.z * is3DAmount);
        const rad = cl.r * p.scale;
        const grad = ctx.createRadialGradient(p.sx, p.sy, 2, p.sx, p.sy, rad);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
        grad.addColorStop(0.6, 'rgba(255, 255, 255, 0.08)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy, rad * 1.4, rad * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    ctx.restore();
  }
}
