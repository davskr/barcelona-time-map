// Barcelona 2D ↔ 3D Illustrative Cartography Engine (Apple Maps-style smooth pitch/orbit + iOS Multi-Touch)
// Features: smooth organic Catmull-Rom/quadratic shapes, golden beach & coastal foam,
// sculpted Collserola & Montjuïc relief, chamfered Eixample blocks with dynamic shadows & night glow,
// labeled 3D Barcelona landmarks, Activity Cluster zones, and Home · La Pau (L2/L4) beacon & transit arc.

import {
  ZONES,
  SPOTS,
  AREA_TYPES,
  AREA_DISTRICTS,
  LANDMARKS_3D,
  METRO_STATIONS,
  HOME_LOCATION,
  GEO_BASEMAP,
  CADENCE_ARCS
} from './data.js';
import { getTransitFromLaPau } from './concierge.js';

const ORIGIN_LAT = 41.392;
const ORIGIN_LNG = 2.168;
const COS_LAT = Math.cos((ORIGIN_LAT * Math.PI) / 180);
const ROT_RAD = (-52 * Math.PI) / 180;
const COS_R = Math.cos(ROT_RAD);
const SIN_R = Math.sin(ROT_RAD);
const WORLD_SCALE = 5900;

export function latLngToWorld([lat, lng]) {
  const dx = (lng - ORIGIN_LNG) * COS_LAT;
  const dy = lat - ORIGIN_LAT;
  const rx = dx * COS_R - dy * SIN_R;
  const ry = dx * SIN_R + dy * COS_R;
  return [rx * WORLD_SCALE, -ry * WORLD_SCALE];
}

function degToRad(d) { return (d * Math.PI) / 180; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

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

function buildIllustrativeCityFabric() {
  const rand = seededRand(413922168);
  const blocks = [];

  // 1. Real Cerdà Eixample chamfered octagonal blocks (bounded strictly outside Ciutat Vella)
  const eixampleArea = [
    [41.3755, 2.1500], [41.3855, 2.1645], [41.3910, 2.1820],
    [41.4045, 2.1965], [41.4060, 2.1645], [41.3955, 2.1445]
  ].map(latLngToWorld);

  const ciutatVellaPoly = [
    [41.3755, 2.1670], [41.3870, 2.1685], [41.3905, 2.1820],
    [41.3840, 2.1860], [41.3760, 2.1815]
  ].map(latLngToWorld);

  const ciutadellaPoly = ZONES.find(z => z.id === 'E').polygons[1].map(latLngToWorld);

  for (let gx = -128; gx <= 165; gx += 21) {
    for (let gy = -44; gy <= 112; gy += 21) {
      if (!pointInPoly(gx, gy, eixampleArea)) continue;
      if (pointInPoly(gx, gy, ciutatVellaPoly)) continue;
      if (pointInPoly(gx, gy, ciutadellaPoly)) continue;
      if (rand() < 0.10) continue;

      blocks.push({
        kind: 'eixample',
        wx: gx,
        wy: gy,
        size: 14.5 + rand() * 2.0,
        baseZ: gy < -10 ? 6 : 2.5,
        height: 8.5 + rand() * 7.8,
        warmth: rand(),
        hasWindows: rand() > 0.22
      });
    }
  }

  // 1b. Dense historic Ciutat Vella (Gòtic / Raval / El Born) irregular narrow medieval rooftops
  let cvMinX = Infinity, cvMaxX = -Infinity, cvMinY = Infinity, cvMaxY = -Infinity;
  ciutatVellaPoly.forEach(([x, y]) => {
    if (x < cvMinX) cvMinX = x; if (x > cvMaxX) cvMaxX = x;
    if (y < cvMinY) cvMinY = y; if (y > cvMaxY) cvMaxY = y;
  });
  for (let gx = cvMinX + 4; gx < cvMaxX - 4; gx += 12) {
    for (let gy = cvMinY + 4; gy < cvMaxY - 4; gy += 12) {
      if (!pointInPoly(gx, gy, ciutatVellaPoly)) continue;
      if (rand() < 0.22) continue;
      blocks.push({
        kind: 'oldtown',
        wx: gx + (rand() - 0.5) * 4,
        wy: gy + (rand() - 0.5) * 4,
        size: 7.5 + rand() * 3.5,
        baseZ: 2,
        height: 6.5 + rand() * 5.2,
        warmth: 0.72 + rand() * 0.28,
        hasWindows: rand() > 0.3
      });
    }
  }

  const villageZone = ZONES.find(z => z.id === 'C');
  villageZone.polygons.forEach((poly, pIdx) => {
    const wPoly = poly.map(latLngToWorld);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    wPoly.forEach(([x, y]) => {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    });
    for (let gx = minX + 8; gx < maxX - 8; gx += 18) {
      for (let gy = minY + 8; gy < maxY - 8; gy += 18) {
        if (!pointInPoly(gx, gy, wPoly)) continue;
        if (rand() < 0.25) continue;
        blocks.push({
          kind: 'village',
          wx: gx + (rand() - 0.5) * 4,
          wy: gy + (rand() - 0.5) * 4,
          size: 10 + rand() * 3.5,
          baseZ: pIdx === 3 ? 12 : 4,
          height: 6.5 + rand() * 6.2,
          warmth: 0.55 + rand() * 0.45,
          hasWindows: rand() > 0.25
        });
      }
    }
  });

  // Sant Martí / La Pau neighborhood blocks around Home
  const [hx, hy] = latLngToWorld([HOME_LOCATION.lat, HOME_LOCATION.lng]);
  for (let i = 0; i < 10; i++) {
    const ox = (rand() - 0.5) * 48;
    const oy = (rand() - 0.5) * 38;
    if (Math.hypot(ox, oy) < 11) continue;
    blocks.push({
      kind: 'village',
      wx: hx + ox,
      wy: hy + oy,
      size: 10 + rand() * 3,
      baseZ: 3,
      height: 5 + rand() * 4,
      warmth: 0.4 + rand() * 0.4,
      hasWindows: rand() > 0.25
    });
  }

  const trees = [];
  const treeRegions = [
    { poly: GEO_BASEMAP.terrainTiers[0].polygon, zBase: 18, zVar: 36, count: 58, style: 'pine' },
    { poly: GEO_BASEMAP.terrainTiers[3].polygon, zBase: 74, zVar: 14, count: 24, style: 'pine' },
    { poly: GEO_BASEMAP.terrainTiers[8].polygon, zBase: 22, zVar: 30, count: 28, style: 'cypress' },
    { poly: ZONES.find(z => z.id === 'E').polygons[2], zBase: 22, zVar: 14, count: 18, style: 'pine' },
    { poly: ZONES.find(z => z.id === 'E').polygons[1], zBase: 3, zVar: 1, count: 14, style: 'round' },
    { poly: ZONES.find(z => z.id === 'E').polygons[4], zBase: 3, zVar: 1, count: 10, style: 'round' },
    { poly: ZONES.find(z => z.id === 'E').polygons[5], zBase: 34, zVar: 6, count: 12, style: 'cypress' },
    { poly: ZONES.find(z => z.id === 'E').polygons[6], zBase: 18, zVar: 6, count: 12, style: 'pine' }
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
          size: 4.5 + rand() * 4.2,
          style: reg.style,
          shade: rand()
        });
        added++;
      }
    }
  });

  const boats = [
    { lat: 41.366, lng: 2.208, scale: 1.0 },
    { lat: 41.379, lng: 2.216, scale: 0.85 },
    { lat: 41.394, lng: 2.230, scale: 0.95 },
    { lat: 41.358, lng: 2.192, scale: 0.8 },
    { lat: 41.409, lng: 2.244, scale: 0.9 }
  ].map(b => {
    const [wx, wy] = latLngToWorld([b.lat, b.lng]);
    return { wx, wy, scale: b.scale };
  });

  return { blocks, trees, boats };
}

const PALETTES = {
  day: {
    skyTop: '#ede7dc',
    land: '#f5f0e6',
    sand: '#ebd7b5',
    seaShallow: '#cbe8ee',
    sea: '#b3dce7',
    seaDeep: '#95cada',
    seaFoam: 'rgba(255, 255, 255, 0.72)',
    seaWave: 'rgba(255, 255, 255, 0.46)',
    coastline: '#2e8496',
    roadMajor: 'rgba(126, 116, 100, 0.36)',
    roadMinor: 'rgba(140, 130, 114, 0.20)',
    mountainTop: '#cddbc1',
    mountainSide: '#aabba0',
    ridgeTop: '#b7cca6',
    ridgeSide: '#8ea481',
    parkHillTop: '#b2d8b4',
    parkHillSide: '#84b289',
    blockRoofA: '#ecdcc8',
    blockRoofB: '#e4c1a5',
    blockWallL: '#d3bea8',
    blockWallR: '#bfa690',
    shadow: 'rgba(38, 52, 68, 0.14)',
    treeLight: '#499d6a',
    treeDark: '#2c6e49',
    label: 'rgba(54, 62, 72, 0.62)',
    seaLabel: 'rgba(26, 98, 116, 0.56)',
    badgeBg: 'rgba(255, 255, 255, 0.94)',
    badgeText: '#14191f',
    badgeBorder: 'rgba(15, 23, 42, 0.14)',
    landmarkLabelBg: 'rgba(255, 253, 248, 0.86)',
    cadenceArc: '#0f172a',
    windowGlow: null
  },
  dawn: {
    skyTop: '#ece1db',
    land: '#f2e9e2',
    sand: '#e8d0b4',
    seaShallow: '#c8dfe9',
    sea: '#b2d1e2',
    seaDeep: '#97bed6',
    seaFoam: 'rgba(255, 246, 236, 0.7)',
    seaWave: 'rgba(255, 240, 224, 0.45)',
    coastline: '#3a7c96',
    roadMajor: 'rgba(128, 108, 100, 0.34)',
    roadMinor: 'rgba(138, 120, 112, 0.18)',
    mountainTop: '#c9d4c2',
    mountainSide: '#a2b0a0',
    ridgeTop: '#b6c5b1',
    ridgeSide: '#8b9b89',
    parkHillTop: '#b0d1b5',
    parkHillSide: '#83a88a',
    blockRoofA: '#eee0d2',
    blockRoofB: '#e6c3ab',
    blockWallL: '#d2b8a8',
    blockWallR: '#bb9e8f',
    shadow: 'rgba(65, 50, 68, 0.15)',
    treeLight: '#4b9469',
    treeDark: '#2d6847',
    label: 'rgba(64, 56, 66, 0.60)',
    seaLabel: 'rgba(40, 92, 118, 0.54)',
    badgeBg: 'rgba(255, 252, 248, 0.94)',
    badgeText: '#1b1920',
    badgeBorder: 'rgba(28, 22, 34, 0.14)',
    landmarkLabelBg: 'rgba(255, 250, 246, 0.86)',
    cadenceArc: '#1e293b',
    windowGlow: null
  },
  dusk: {
    skyTop: '#241e2b',
    land: '#312836',
    sand: '#4f3f3c',
    seaShallow: '#24364a',
    sea: '#1b2b3e',
    seaDeep: '#131f30',
    seaFoam: 'rgba(244, 178, 122, 0.34)',
    seaWave: 'rgba(244, 162, 97, 0.22)',
    coastline: '#e89d6f',
    roadMajor: 'rgba(250, 198, 146, 0.30)',
    roadMinor: 'rgba(235, 196, 168, 0.15)',
    mountainTop: '#333b42',
    mountainSide: '#232830',
    ridgeTop: '#2c333c',
    ridgeSide: '#1c222b',
    parkHillTop: '#2c413b',
    parkHillSide: '#1e2e2b',
    blockRoofA: '#50424e',
    blockRoofB: '#624a4e',
    blockWallL: '#3d323e',
    blockWallR: '#2e2531',
    shadow: 'rgba(6, 4, 12, 0.34)',
    treeLight: '#366953',
    treeDark: '#214536',
    label: 'rgba(248, 224, 206, 0.54)',
    seaLabel: 'rgba(154, 196, 216, 0.52)',
    badgeBg: 'rgba(34, 28, 40, 0.92)',
    badgeText: '#faf3ec',
    badgeBorder: 'rgba(255, 224, 200, 0.22)',
    landmarkLabelBg: 'rgba(34, 28, 42, 0.84)',
    cadenceArc: '#fbbf24',
    windowGlow: 'rgba(251, 191, 36, 0.68)'
  },
  night: {
    skyTop: '#0b1220',
    land: '#141e30',
    sand: '#242a38',
    seaShallow: '#0f2036',
    sea: '#0a1628',
    seaDeep: '#060f1d',
    seaFoam: 'rgba(56, 189, 248, 0.26)',
    seaWave: 'rgba(56, 189, 248, 0.15)',
    coastline: '#38bdf8',
    roadMajor: 'rgba(251, 191, 36, 0.28)',
    roadMinor: 'rgba(148, 175, 214, 0.13)',
    mountainTop: '#172232',
    mountainSide: '#0f1622',
    ridgeTop: '#141d2b',
    ridgeSide: '#0c121c',
    parkHillTop: '#162d2b',
    parkHillSide: '#0f2020',
    blockRoofA: '#233045',
    blockRoofB: '#2c384e',
    blockWallL: '#1b2538',
    blockWallR: '#121b2a',
    shadow: 'rgba(2, 6, 14, 0.48)',
    treeLight: '#215444',
    treeDark: '#14352b',
    label: 'rgba(203, 213, 225, 0.46)',
    seaLabel: 'rgba(125, 211, 252, 0.42)',
    badgeBg: 'rgba(15, 23, 35, 0.92)',
    badgeText: '#f1f5f9',
    badgeBorder: 'rgba(148, 173, 209, 0.24)',
    landmarkLabelBg: 'rgba(15, 23, 36, 0.84)',
    cadenceArc: '#38bdf8',
    windowGlow: 'rgba(253, 224, 71, 0.74)'
  }
};

export class IllustratedMap {
  constructor(container, callbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.camera = { panX: 12, panY: 8, zoom: 1.0, pitch: 0, bearing: 0 };
    this.targetCamera = { ...this.camera };
    this.is3D = false;
    this.lastState = null;

    this.hitSpots = [];
    this.hitZoneBadges = [];
    this.hitHome = null;
    this.hoveredSpotId = null;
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
    this.metrosWorld = METRO_STATIONS.map(m => {
      const [wx, wy] = latLngToWorld([m.lat, m.lng]);
      return { ...m, wx, wy };
    });
    this.harborsWorld = {
      barcelonetaPeninsula: GEO_BASEMAP.harbors.barcelonetaPeninsula.map(latLngToWorld),
      portBarcelonaWharf: GEO_BASEMAP.harbors.portBarcelonaWharf.map(latLngToWorld),
      portVellPier: GEO_BASEMAP.harbors.portVellPier.map(latLngToWorld),
      portOlimpicMarina: GEO_BASEMAP.harbors.portOlimpicMarina.map(latLngToWorld),
      portForumMarina: GEO_BASEMAP.harbors.portForumMarina.map(latLngToWorld),
      ciutadellaLake: GEO_BASEMAP.harbors.ciutadellaLake.map(latLngToWorld),
      espigons: GEO_BASEMAP.harbors.espigons.map(pair => pair.map(latLngToWorld))
    };
    this.clouds = [
      { wx: -220, wy: -210, z: 108, r: 42, speed: 0.0045 },
      { wx: 60, wy: -240, z: 118, r: 52, speed: 0.0036 },
      { wx: 240, wy: -185, z: 102, r: 36, speed: 0.0052 },
      { wx: -130, wy: 155, z: 85, r: 34, speed: 0.0040 }
    ];
    this.stars = Array.from({ length: 34 }, (_, i) => ({
      xFrac: ((i * 73 + 19) % 100) / 100,
      yFrac: ((i * 41 + 7) % 34) / 100,
      phase: i * 1.1,
      size: i % 3 === 0 ? 1.7 : 1.1
    }));
    this.plazasWorld = GEO_BASEMAP.plazas.map(pl => {
      const [wx, wy] = latLngToWorld([pl.lat, pl.lng]);
      return { ...pl, wx, wy };
    });
    this.metroLinesWorld = GEO_BASEMAP.metroLines.map(ml => ({
      ...ml,
      pts: ml.points.map(latLngToWorld)
    }));
    this.homeWorld = latLngToWorld([HOME_LOCATION.lat, HOME_LOCATION.lng]);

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
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
    this.targetCamera.bearing += degToRad(deltaDeg);
    this.needsRender = true;
  }

  resetCompass() {
    this.targetCamera.bearing = 0;
    this.needsRender = true;
  }

  setZoom(nextZoom) {
    this.targetCamera.zoom = clamp(nextZoom, 0.72, 6.5);
    this.needsRender = true;
  }

  resetView() {
    this.targetCamera.panX = 12;
    this.targetCamera.panY = 8;
    this.targetCamera.zoom = this.is3D ? 1.15 : 1.0;
    this.targetCamera.bearing = 0;
    this.targetCamera.pitch = this.is3D ? degToRad(52) : 0;
    this.needsRender = true;
  }

  focusPoint(lat, lng, zoomLevel = 1.65) {
    const [wx, wy] = latLngToWorld([lat, lng]);
    this.targetCamera.panX = wx;
    this.targetCamera.panY = wy + (this.is3D ? 10 : 14);
    this.targetCamera.zoom = clamp(zoomLevel, 0.9, 5.5);
    this.needsRender = true;
  }

  update(nextState) {
    this.lastState = nextState;
    this.needsRender = true;
  }

  project(wx, wy, wz = 0) {
    const c = this.camera;
    const isNarrow = this.width < 600;
    const baseScale = Math.min(this.width / (isNarrow ? 580 : 1040), this.height / (isNarrow ? 680 : 760)) * c.zoom;
    const cx = this.width * 0.5;
    const cy = this.height * (isNarrow ? 0.49 : 0.45 + (c.pitch / degToRad(52)) * 0.03);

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

    // Two-finger iPhone pinch-to-zoom & twist-orbit support
    cv.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        this.pointer.down = false;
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
          this.targetCamera.bearing = this.touchPinch.startBearing + (angle - this.touchPinch.angle);
        }
        this.needsRender = true;
      }
    }, { passive: false });

    cv.addEventListener('touchend', () => {
      this.touchPinch = null;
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
        this.targetCamera.bearing = this.pointer.startBearing - dx * 0.0075;
        const nextPitch = clamp(this.pointer.startPitch + dy * 0.006, 0, degToRad(60));
        this.targetCamera.pitch = nextPitch;
        this.is3D = nextPitch > degToRad(8);
        if (this.callbacks.onCameraChange) {
          this.callbacks.onCameraChange({ is3D: this.is3D, bearing: this.targetCamera.bearing });
        }
      } else {
        const isNarrow = this.width < 600;
        const baseScale = Math.min(this.width / (isNarrow ? 580 : 1040), this.height / (isNarrow ? 680 : 760)) * this.camera.zoom;
        const cosP = Math.max(0.45, Math.cos(this.camera.pitch));
        const wxDelta = -dx / baseScale;
        const wyDelta = -dy / (baseScale * cosP);
        const cosB = Math.cos(-this.camera.bearing);
        const sinB = Math.sin(-this.camera.bearing);
        const rx = wxDelta * cosB - wyDelta * sinB;
        const ry = wxDelta * sinB + wyDelta * cosB;

        this.targetCamera.panX = clamp(this.pointer.startPanX + rx, -460, 460);
        this.targetCamera.panY = clamp(this.pointer.startPanY + ry, -340, 340);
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

      // 0. Check Home · La Pau beacon
      if (this.hitHome && Math.hypot(mx - this.hitHome.sx, my - this.hitHome.sy) <= 22) {
        if (this.callbacks.onSelectHome) this.callbacks.onSelectHome();
        return;
      }

      // 1. Check Spot pins
      for (let i = this.hitSpots.length - 1; i >= 0; i--) {
        const h = this.hitSpots[i];
        if (Math.hypot(mx - h.sx, my - h.sy) <= h.r + 7) {
          this.callbacks.onSelectSpot(h.id);
          return;
        }
      }

      // 2. Check Zone badge pills
      for (let i = this.hitZoneBadges.length - 1; i >= 0; i--) {
        const b = this.hitZoneBadges[i];
        if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
          this.callbacks.onSelectZone(b.id);
          return;
        }
      }

      // 3. Check Zone polygons
      const order = ['A', 'D', 'E', 'C', 'B'];
      for (const zId of order) {
        const z = this.zonesWorld.find(zw => zw.id === zId);
        for (const wPoly of z.wPolys) {
          const sPoly = wPoly.map(([wx, wy]) => {
            const p = this.project(wx, wy, z.elevation * (this.camera.pitch > 0.05 ? 0.65 : 0));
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

    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.setZoom(this.targetCamera.zoom * (e.deltaY < 0 ? 1.12 : 0.89));
    }, { passive: false });
  }

  _handleHover(e) {
    const rect = this.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    if (mx < 0 || my < 0 || mx > rect.width || my > rect.height) {
      if (this.hoveredSpotId || this.hoveredZoneId) {
        this.hoveredSpotId = null;
        this.hoveredZoneId = null;
        this.needsRender = true;
      }
      return;
    }

    let nextSpot = null;
    for (let i = this.hitSpots.length - 1; i >= 0; i--) {
      const h = this.hitSpots[i];
      if (Math.hypot(mx - h.sx, my - h.sy) <= h.r + 6) {
        nextSpot = h.id;
        break;
      }
    }

    let nextZone = null;
    if (!nextSpot) {
      for (let i = this.hitZoneBadges.length - 1; i >= 0; i--) {
        const b = this.hitZoneBadges[i];
        if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
          nextZone = b.id;
          break;
        }
      }
    }

    const overHome = this.hitHome && Math.hypot(mx - this.hitHome.sx, my - this.hitHome.sy) <= 22;
    if (nextSpot !== this.hoveredSpotId || nextZone !== this.hoveredZoneId) {
      this.hoveredSpotId = nextSpot;
      this.hoveredZoneId = nextZone;
      this.canvas.style.cursor = nextSpot || nextZone || overHome ? 'pointer' : 'grab';
      this.needsRender = true;
    } else if (overHome) {
      this.canvas.style.cursor = 'pointer';
    }
  }

  _startLoop() {
    const tick = (ts) => {
      const c = this.camera;
      const t = this.targetCamera;
      const ease = 0.22; // snappier, silky camera response
      let moving = false;

      for (const k of ['panX', 'panY', 'zoom', 'pitch', 'bearing']) {
        const diff = t[k] - c[k];
        if (Math.abs(diff) > 0.0006) {
          c[k] += diff * ease;
          moving = true;
        } else {
          c[k] = t[k];
        }
      }

      if (moving && this.callbacks.onCameraChange) {
        this.callbacks.onCameraChange({ is3D: c.pitch > degToRad(12), bearing: c.bearing });
      }

      // Smooth 60fps continuous ambient animation (boats, metro trains, clouds, stars, pulses)
      if (this.lastState) {
        this._render(ts || 0);
        this.needsRender = false;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ================= SMOOTH CURVE & 3D DRAWING HELPERS =================
  _tracePoly(ctx, pts2D, close = true) {
    if (!pts2D.length) return;
    ctx.beginPath();
    ctx.moveTo(pts2D[0].sx, pts2D[0].sy);
    for (let i = 1; i < pts2D.length; i++) ctx.lineTo(pts2D[i].sx, pts2D[i].sy);
    if (close) ctx.closePath();
  }

  // Smooth organic closed spline (replaces harsh polygon corners with graceful curves!)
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
      const mx = (curr.sx + next.sx) / 2;
      const my = (curr.sy + next.sy) / 2;
      ctx.quadraticCurveTo(curr.sx, curr.sy, mx, my);
    }
    ctx.closePath();
  }

  _traceSmoothLine(ctx, pts) {
    const n = pts.length;
    if (n < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].sx, pts[0].sy);
    for (let i = 1; i < n - 1; i++) {
      const mx = (pts[i].sx + pts[i + 1].sx) / 2;
      const my = (pts[i].sy + pts[i + 1].sy) / 2;
      ctx.quadraticCurveTo(pts[i].sx, pts[i].sy, mx, my);
    }
    ctx.lineTo(pts[n - 1].sx, pts[n - 1].sy);
  }

  // Subdivide polygon edges so smooth 3D terrain skirts look sculpted and organic
  _sampleSmoothPoints(worldPts, stepsPerEdge = 3) {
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
        const x = u * u * m1[0] + 2 * u * t * p1[0] + t * t * m2[0];
        const y = u * u * m1[1] + 2 * u * t * p1[1] + t * t * m2[1];
        out.push([x, y]);
      }
    }
    return out;
  }

  _drawSmoothTerrainTier(ctx, worldPts, zBottom, zTop, topColor, sideColor, sunDirX = -0.6) {
    const smoothWorld = this._sampleSmoothPoints(worldPts, 4);
    const topPts = smoothWorld.map(([wx, wy]) => this.project(wx, wy, zTop));

    if (this.camera.pitch > 0.02 && zTop > zBottom) {
      const botPts = smoothWorld.map(([wx, wy]) => this.project(wx, wy, zBottom));
      const [sr, sg, sb] = hexToRgb(sideColor);
      for (let i = 0; i < smoothWorld.length; i++) {
        const j = (i + 1) % smoothWorld.length;
        // Directional 3D slope shading based on facet normal vs sun
        const edgeX = topPts[j].sx - topPts[i].sx;
        const edgeY = topPts[j].sy - topPts[i].sy;
        const len = Math.hypot(edgeX, edgeY) || 1;
        const nx = edgeY / len;
        const ny = -edgeX / len;
        const light = clamp(0.84 + (nx * -sunDirX + ny * 0.45) * 0.24, 0.58, 1.16);
        ctx.fillStyle = `rgb(${Math.min(255, Math.round(sr * light))},${Math.min(255, Math.round(sg * light))},${Math.min(255, Math.round(sb * light))})`;
        ctx.beginPath();
        ctx.moveTo(botPts[i].sx, botPts[i].sy);
        ctx.lineTo(botPts[j].sx, botPts[j].sy);
        ctx.lineTo(topPts[j].sx, topPts[j].sy);
        ctx.lineTo(topPts[i].sx, topPts[i].sy);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Soft top plateau with subtle rim highlight for crisp 3D relief step
    this._tracePoly(ctx, topPts, true);
    ctx.fillStyle = topColor;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  _drawExtrudedPolygon(ctx, worldPts, zBottom, zTop, topColor, sideColor, strokeColor = null, lineWidth = 1) {
    const topPts = worldPts.map(([wx, wy]) => this.project(wx, wy, zTop));
    if (this.camera.pitch > 0.02 && zTop > zBottom) {
      const botPts = worldPts.map(([wx, wy]) => this.project(wx, wy, zBottom));
      ctx.fillStyle = sideColor;
      for (let i = 0; i < worldPts.length; i++) {
        const j = (i + 1) % worldPts.length;
        ctx.beginPath();
        ctx.moveTo(botPts[i].sx, botPts[i].sy);
        ctx.lineTo(botPts[j].sx, botPts[j].sy);
        ctx.lineTo(topPts[j].sx, topPts[j].sy);
        ctx.lineTo(topPts[i].sx, topPts[i].sy);
        ctx.closePath();
        ctx.fill();
      }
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

  _drawHatchOverlay(ctx, screenPts, color = 'rgba(148, 163, 184, 0.34)') {
    ctx.save();
    this._traceSmoothPoly(ctx, screenPts);
    ctx.clip();
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    screenPts.forEach(p => {
      if (p.sx < minX) minX = p.sx; if (p.sx > maxX) maxX = p.sx;
      if (p.sy < minY) minY = p.sy; if (p.sy > maxY) maxY = p.sy;
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    const step = 11;
    ctx.beginPath();
    for (let x = minX - (maxY - minY); x < maxX + (maxY - minY); x += step) {
      ctx.moveTo(x, minY);
      ctx.lineTo(x + (maxY - minY), maxY);
    }
    ctx.stroke();
    ctx.restore();
  }

  _drawBlock(ctx, b, pal, sunDirX, sunDirY, is3DAmount) {
    const half = b.size * 0.5;
    const ch = b.kind === 'eixample' ? b.size * 0.22 : b.size * 0.1;
    const oct = [
      [b.wx - half + ch, b.wy - half], [b.wx + half - ch, b.wy - half],
      [b.wx + half, b.wy - half + ch], [b.wx + half, b.wy + half - ch],
      [b.wx + half - ch, b.wy + half], [b.wx - half + ch, b.wy + half],
      [b.wx - half, b.wy + half - ch], [b.wx - half, b.wy - half + ch]
    ];

    const h = b.height * is3DAmount;
    if (is3DAmount > 0.08) {
      const shPts = oct.map(([x, y]) => this.project(x + sunDirX * h * 0.55, y + sunDirY * h * 0.55, b.baseZ));
      this._tracePoly(ctx, shPts, true);
      ctx.fillStyle = pal.shadow;
      ctx.fill();
    }

    const roofColor = b.warmth > 0.5 ? pal.blockRoofB : pal.blockRoofA;
    const wallColor = b.warmth > 0.5 ? pal.blockWallR : pal.blockWallL;
    this._drawExtrudedPolygon(ctx, oct, b.baseZ, b.baseZ + h, roofColor, wallColor, 'rgba(0,0,0,0.05)', 0.5);

    if (b.kind === 'eixample') {
      const inner = half * 0.36;
      const cPts = [
        [b.wx - inner, b.wy - inner], [b.wx + inner, b.wy - inner],
        [b.wx + inner, b.wy + inner], [b.wx - inner, b.wy + inner]
      ].map(([x, y]) => this.project(x, y, b.baseZ + h));
      this._tracePoly(ctx, cPts, true);
      ctx.fillStyle = pal.windowGlow ? 'rgba(251, 191, 36, 0.16)' : 'rgba(116, 148, 102, 0.28)';
      ctx.fill();
    }

    if (pal.windowGlow && b.hasWindows) {
      const wp = this.project(b.wx, b.wy, b.baseZ + h * 0.65);
      ctx.fillStyle = pal.windowGlow;
      ctx.fillRect(wp.sx - 1.3, wp.sy - 1.1, 2.4, 1.8);
    }
  }

  _drawTree(ctx, t, pal, is3DAmount) {
    const base = this.project(t.wx, t.wy, t.baseZ);
    const r = t.size * base.scale * 0.68;
    const h = (t.style === 'cypress' ? 12.5 : 8.5) * is3DAmount * base.scale;

    ctx.fillStyle = pal.shadow;
    ctx.beginPath();
    ctx.ellipse(base.sx + r * 0.35, base.sy + r * 0.25, r * 0.95, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    const color = t.shade > 0.45 ? pal.treeLight : pal.treeDark;
    if (t.style === 'cypress' && is3DAmount > 0.12) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy - h * 0.65, r * 0.62, r * 1.15 + h * 0.45, 0, 0, Math.PI * 2);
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
      ctx.ellipse(base.sx, base.sy - h, r * 1.15, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(base.sx, base.sy - h * 0.35, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawLandmark(ctx, lm, pal, is3DAmount, isNight) {
    const base = this.project(lm.wx, lm.wy, lm.baseZ);
    const sc = base.scale;
    const lift = lm.height * (0.34 + 0.66 * is3DAmount);
    const top = this.project(lm.wx, lm.wy, lm.baseZ + lift);

    ctx.save();
    ctx.fillStyle = pal.shadow;
    ctx.beginPath();
    ctx.ellipse(base.sx + 5 * sc, base.sy + 3 * sc, 12 * sc, 6.5 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    if (lm.type === 'sagrada') {
      const basePts = [
        [lm.wx - 11, lm.wy - 8.5], [lm.wx + 11, lm.wy - 8.5],
        [lm.wx + 11, lm.wy + 8.5], [lm.wx - 11, lm.wy + 8.5]
      ];
      this._drawExtrudedPolygon(ctx, basePts, lm.baseZ, lm.baseZ + lift * 0.38, '#e8c292', '#ba8c5a');
      const spires = [
        { ox: -6.5, oy: -4, h: 0.74, w: 3 }, { ox: 6.5, oy: -4, h: 0.74, w: 3 },
        { ox: -6.5, oy: 4, h: 0.70, w: 3 }, { ox: 6.5, oy: 4, h: 0.70, w: 3 },
        { ox: 0, oy: 0, h: 1.12, w: 4.6 }
      ];
      spires.forEach(sp => {
        const sb = this.project(lm.wx + sp.ox, lm.wy + sp.oy, lm.baseZ + lift * 0.32);
        const st = this.project(lm.wx + sp.ox, lm.wy + sp.oy, lm.baseZ + lift * sp.h);
        ctx.fillStyle = isNight ? '#f0bd7c' : '#d8a66e';
        ctx.beginPath();
        ctx.moveTo(sb.sx - sp.w * sc, sb.sy);
        ctx.lineTo(st.sx, st.sy);
        ctx.lineTo(sb.sx + sp.w * sc, sb.sy);
        ctx.closePath();
        ctx.fill();
      });
      if (isNight) {
        const g = ctx.createRadialGradient(top.sx, top.sy + 6 * sc, 1, top.sx, top.sy + 6 * sc, 22 * sc);
        g.addColorStop(0, 'rgba(251, 191, 36, 0.58)');
        g.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(top.sx, top.sy + 6 * sc, 22 * sc, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (lm.type === 'glories') {
      const w = 6.6 * sc;
      const h = Math.max(14 * sc, base.sy - top.sy);
      const grad = ctx.createLinearGradient(base.sx, base.sy, base.sx, base.sy - h);
      if (isNight) {
        grad.addColorStop(0, '#ec4899');
        grad.addColorStop(0.52, '#6366f1');
        grad.addColorStop(1, '#38bdf8');
      } else {
        grad.addColorStop(0, '#c06c84');
        grad.addColorStop(0.5, '#6c8ebf');
        grad.addColorStop(1, '#c2e0f4');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(base.sx - w, base.sy);
      ctx.lineTo(base.sx - w * 0.9, base.sy - h * 0.62);
      ctx.quadraticCurveTo(base.sx, base.sy - h * 1.18, base.sx + w * 0.9, base.sy - h * 0.62);
      ctx.lineTo(base.sx + w, base.sy);
      ctx.closePath();
      ctx.fill();
    } else if (lm.type === 'hotelW') {
      const h = Math.max(14 * sc, base.sy - top.sy);
      ctx.fillStyle = isNight ? '#38bdf8' : '#e0f2fe';
      ctx.strokeStyle = isNight ? '#7dd3fc' : '#3b82f6';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(base.sx - 6.5 * sc, base.sy);
      ctx.quadraticCurveTo(base.sx - 8.5 * sc, base.sy - h * 0.6, base.sx + 2 * sc, base.sy - h);
      ctx.quadraticCurveTo(base.sx + 10.5 * sc, base.sy - h * 0.45, base.sx + 6.5 * sc, base.sy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (lm.type === 'tibidabo') {
      const pPts = [
        [lm.wx - 8.5, lm.wy - 5.5], [lm.wx + 8.5, lm.wy - 5.5],
        [lm.wx + 8.5, lm.wy + 5.5], [lm.wx - 8.5, lm.wy + 5.5]
      ];
      this._drawExtrudedPolygon(ctx, pPts, lm.baseZ, lm.baseZ + lift * 0.38, '#f5efe4', '#c9bfa8');
      const spireTop = this.project(lm.wx, lm.wy, lm.baseZ + lift * 0.88);
      const spireBase = this.project(lm.wx, lm.wy, lm.baseZ + lift * 0.38);
      ctx.fillStyle = '#e7dec9';
      ctx.beginPath();
      ctx.moveTo(spireBase.sx - 4.2 * sc, spireBase.sy);
      ctx.lineTo(spireTop.sx, spireTop.sy);
      ctx.lineTo(spireBase.sx + 4.2 * sc, spireBase.sy);
      ctx.closePath();
      ctx.fill();
      const nB = this.project(lm.wx - 14, lm.wy - 4, lm.baseZ);
      const nT = this.project(lm.wx - 14, lm.wy - 4, lm.baseZ + lift * 1.18);
      ctx.strokeStyle = isNight ? 'rgba(248, 113, 113, 0.7)' : '#94a3b8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(nB.sx, nB.sy);
      ctx.lineTo(nT.sx, nT.sy);
      ctx.stroke();
      if (isNight) {
        ctx.fillStyle = '#f87171';
        ctx.beginPath();
        ctx.arc(nT.sx, nT.sy, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (lm.type === 'mnac' || lm.type === 'castle') {
      const w = lm.type === 'mnac' ? 11.5 : 9;
      const pts = [
        [lm.wx - w, lm.wy - 6], [lm.wx + w, lm.wy - 6],
        [lm.wx + w, lm.wy + 6], [lm.wx - w, lm.wy + 6]
      ];
      this._drawExtrudedPolygon(ctx, pts, lm.baseZ, lm.baseZ + lift * 0.65, lm.color, '#9c8b73');
      if (lm.type === 'mnac') {
        const dome = this.project(lm.wx, lm.wy, lm.baseZ + lift * 0.72);
        ctx.fillStyle = '#d4c5ae';
        ctx.beginPath();
        ctx.arc(dome.sx, dome.sy, 5.5 * sc, Math.PI, 0);
        ctx.fill();
      }
    } else if (lm.type === 'arc') {
      const h = Math.max(9 * sc, base.sy - top.sy);
      ctx.fillStyle = '#cc6f53';
      ctx.fillRect(base.sx - 6.5 * sc, base.sy - h, 13 * sc, h);
      ctx.fillStyle = pal.land;
      ctx.beginPath();
      ctx.arc(base.sx, base.sy, 3.4 * sc, Math.PI, 0);
      ctx.fill();
    } else if (lm.type === 'twins') {
      // Port Olímpic Twin Towers (Hotel Arts + Torre Mapfre)
      const h = Math.max(16 * sc, base.sy - top.sy);
      const w = 5.2 * sc;
      // Hotel Arts (exoskeleton silver/cyan)
      ctx.fillStyle = isNight ? '#38bdf8' : '#cbd5e1';
      ctx.fillRect(base.sx - w * 2.1, base.sy - h, w * 1.4, h);
      ctx.strokeStyle = isNight ? '#bae6fd' : '#64748b';
      ctx.lineWidth = 0.9;
      ctx.strokeRect(base.sx - w * 2.1, base.sy - h, w * 1.4, h);
      // Torre Mapfre (warm tinted glass)
      ctx.fillStyle = isNight ? '#818cf8' : '#94a3b8';
      ctx.fillRect(base.sx + w * 0.5, base.sy - h * 0.96, w * 1.4, h * 0.96);
    } else if (lm.type === 'calatrava') {
      // Montjuïc Calatrava slanted white needle
      const h = Math.max(14 * sc, base.sy - top.sy);
      ctx.strokeStyle = isNight ? '#e2e8f0' : '#ffffff';
      ctx.lineWidth = 2.6 * Math.min(1.5, sc);
      ctx.beginPath();
      ctx.moveTo(base.sx, base.sy);
      ctx.lineTo(base.sx + 7 * sc, base.sy - h);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(base.sx + 2.5 * sc, base.sy - h * 0.42, 4.5 * sc, -0.4, 2.2);
      ctx.stroke();
    } else if (lm.type === 'cathedral') {
      const h = Math.max(12 * sc, base.sy - top.sy);
      ctx.fillStyle = isNight ? '#d6be9c' : '#d8c5a8';
      ctx.fillRect(base.sx - 6 * sc, base.sy - h * 0.55, 12 * sc, h * 0.55);
      ctx.beginPath();
      ctx.moveTo(base.sx - 4 * sc, base.sy - h * 0.55);
      ctx.lineTo(base.sx, base.sy - h);
      ctx.lineTo(base.sx + 4 * sc, base.sy - h * 0.55);
      ctx.closePath();
      ctx.fill();
    } else if (lm.type === 'forum') {
      // Tilted cyan photovoltaic solar pergola
      const h = Math.max(8 * sc, base.sy - top.sy);
      ctx.fillStyle = isNight ? '#0ea5e9' : '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(base.sx - 10 * sc, base.sy - h * 0.4);
      ctx.lineTo(base.sx + 10 * sc, base.sy - h);
      ctx.lineTo(base.sx + 12 * sc, base.sy - h * 0.72);
      ctx.lineTo(base.sx - 8 * sc, base.sy - h * 0.12);
      ctx.closePath();
      ctx.fill();
    } else if (lm.type === 'espanya') {
      // Twin Venetian Towers
      const h = Math.max(10 * sc, base.sy - top.sy);
      ctx.fillStyle = '#c97a5b';
      ctx.fillRect(base.sx - 6 * sc, base.sy - h, 3 * sc, h);
      ctx.fillRect(base.sx + 3 * sc, base.sy - h, 3 * sc, h);
    } else if (lm.type === 'stadium' || lm.type === 'olympic') {
      // Sculpted oval stadium bowl (Camp Nou or Estadi Olímpic on Montjuïc)
      const rx = lm.type === 'olympic' ? 9.5 * sc : 12 * sc;
      const ry = lm.type === 'olympic' ? 5.8 * sc : 7.5 * sc;
      ctx.fillStyle = lm.type === 'olympic' ? '#d8cab4' : (isNight ? '#334155' : '#cbd5e1');
      ctx.strokeStyle = isNight ? '#38bdf8' : '#64748b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy - 4 * sc * is3DAmount, rx, ry, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.ellipse(base.sx, base.sy - 4 * sc * is3DAmount, rx * 0.55, ry * 0.52, -0.3, 0, Math.PI * 2);
      ctx.fill();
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

    // Key landmark editorial micro-labels (more landmarks appear as you zoom in!)
    const KEY_LABELS = {
      sagrada: 'Sagrada Família',
      glories: 'Torre Glòries',
      hotelW: 'Hotel W',
      tibidabo: 'Tibidabo',
      mnac: 'MNAC',
      ...(this.camera.zoom >= 1.55 ? {
        twins: 'Port Olímpic',
        calatrava: 'Torre Calatrava',
        cathedral: 'Cathedral',
        forum: 'Fòrum Pergola',
        espanya: 'Pl. Espanya',
        stadium: 'Camp Nou'
      } : {})
    };
    if (KEY_LABELS[lm.type] && this.camera.zoom >= 0.95) {
      const ly = top.sy - 9;
      ctx.font = '600 9px "JetBrains Mono", monospace';
      const txt = KEY_LABELS[lm.type];
      const tw = ctx.measureText(txt).width + 10;
      this._drawRoundRect(ctx, top.sx - tw / 2, ly - 8, tw, 15, 5);
      ctx.fillStyle = pal.landmarkLabelBg;
      ctx.fill();
      ctx.strokeStyle = pal.badgeBorder;
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.fillStyle = pal.badgeText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, top.sx, ly - 0.5);
    }

    ctx.restore();
  }

  _drawHomeBeacon(ctx, pal, is3DAmount, ts) {
    const [hx, hy] = this.homeWorld;
    const base = this.project(hx, hy, 4 * is3DAmount);
    const head = this.project(hx, hy, 4 * is3DAmount + 16 * is3DAmount);
    const pulse = 0.5 + 0.5 * Math.sin(ts * 0.004);

    ctx.save();
    // Concentric warm beacon rings
    ctx.strokeStyle = `rgba(244, 63, 94, ${0.22 + pulse * 0.28})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(base.sx, base.sy, 14 + pulse * 9, 0, Math.PI * 2);
    ctx.stroke();

    if (is3DAmount > 0.08) {
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(base.sx, base.sy);
      ctx.lineTo(head.sx, head.sy);
      ctx.stroke();
    }

    // Rose-coral home badge circle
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

    // House icon inside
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

    // Clean "Home · La Pau" pill (compact on narrow mobile screens)
    const lbl = this.width < 520 ? 'Home · La Pau' : 'Home · La Pau (L2/L4)';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    const tw = ctx.measureText(lbl).width + 14;
    const lx = head.sx - tw / 2;
    const ly = head.sy - 30;
    this._drawRoundRect(ctx, lx, ly, tw, 19, 9.5);
    ctx.fillStyle = '#f43f5e';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, head.sx, ly + 9.5);
    ctx.restore();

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

    const sunAngle = ((st.hour - 6) / 14) * Math.PI;
    const sunDirX = -Math.cos(sunAngle) * 1.1;
    const sunDirY = 0.75;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Soft Editorial Land Gradient + Subtle Twinkling Stars at Night
    const bgGrad = ctx.createLinearGradient(0, 0, 0, this.height);
    bgGrad.addColorStop(0, pal.skyTop);
    bgGrad.addColorStop(1, pal.land);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    if (isNight) {
      ctx.save();
      this.stars.forEach(s => {
        const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(ts * 0.0022 + s.phase));
        ctx.fillStyle = `rgba(226, 238, 255, ${tw.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.xFrac * this.width, s.yFrac * this.height, s.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // 2. Mediterranean Sea + Golden Sand Beach Strip + Surf Foam + Sailboats
    const seaPts = this.seaWorld.map(([wx, wy]) => this.project(wx, wy, 0));
    const coastPts = this.coastWorld.map(([wx, wy]) => this.project(wx, wy, 0));

    // Warm sandy beach ribbon right behind shoreline
    ctx.save();
    this._traceSmoothLine(ctx, coastPts);
    ctx.strokeStyle = pal.sand;
    ctx.lineWidth = 14 * Math.min(1.4, this.camera.zoom);
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    // Sea fill
    this._tracePoly(ctx, seaPts, true);
    const seaGrad = ctx.createLinearGradient(0, this.height * 0.48, 0, this.height);
    seaGrad.addColorStop(0, pal.seaShallow);
    seaGrad.addColorStop(0.28, pal.sea);
    seaGrad.addColorStop(1, pal.seaDeep);
    ctx.fillStyle = seaGrad;
    ctx.fill();

    // Sea shimmer waves & boats clipped to sea
    ctx.save();
    this._tracePoly(ctx, seaPts, true);
    ctx.clip();
    ctx.strokeStyle = pal.seaWave;
    ctx.lineWidth = 1.15;
    const waveOffset = (ts * 0.012) % 36;
    for (let wy = 128; wy <= 280; wy += 19) {
      ctx.beginPath();
      for (let wx = -360; wx <= 380; wx += 48) {
        const p1 = this.project(wx + waveOffset, wy, 0);
        const p2 = this.project(wx + 22 + waveOffset, wy, 0);
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
      }
      ctx.stroke();
    }
    if (!isNight) {
      this.fabric.boats.forEach((b, idx) => {
        const driftX = Math.sin(ts * 0.00045 + idx * 1.7) * 14;
        const bobY = Math.cos(ts * 0.0016 + idx * 2.1) * 1.2;
        const p = this.project(b.wx + driftX, b.wy, 1);
        const s = b.scale * p.scale * 5.2;
        // Subtle boat wake ripple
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

    // Soft coastal surf foam + crisp turquoise shoreline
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

    // Real Barcelona Harbors, Marinas, Barceloneta Peninsula & Stone Espigons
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
    // Iconic Parc de la Ciutadella oval boating lake
    const lakePts = this.harborsWorld.ciutadellaLake.map(([wx, wy]) => this.project(wx, wy, 2.5 * is3DAmount));
    this._traceSmoothPoly(ctx, lakePts);
    ctx.fillStyle = pal.seaShallow;
    ctx.fill();
    ctx.strokeStyle = pal.coastline;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Stone coastal breakwaters (espigons) jutting into the Mediterranean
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
    ctx.restore();

    // River Besòs
    const besosPts = this.besosWorld.map(([wx, wy]) => this.project(wx, wy, 0));
    this._traceSmoothLine(ctx, besosPts);
    ctx.strokeStyle = rgba('#38bdf8', 0.36);
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // 3. Smooth Sculpted Multi-Tier 3D Terrain Massifs (sorted by z elevation, then back-to-front)
    const sortedTiers = [...this.tiersWorld].sort((a, b) => {
      if ((a.zBottom || 0) !== (b.zBottom || 0)) return (a.zBottom || 0) - (b.zBottom || 0);
      const ay = a.pts.reduce((s, p) => s + p[1], 0) / a.pts.length;
      const by = b.pts.reduce((s, p) => s + p[1], 0) / b.pts.length;
      return ay - by;
    });
    sortedTiers.forEach(t => {
      const botZ = (t.zBottom || 0) * is3DAmount;
      const topZ = t.z * (0.08 + 0.92 * is3DAmount);
      let topC = pal.mountainTop, sideC = pal.mountainSide;
      if (t.kind === 'ridge' || t.kind === 'peak') { topC = pal.ridgeTop; sideC = pal.ridgeSide; }
      else if (t.kind === 'parkHill' || t.kind === 'parkCrest') { topC = pal.parkHillTop; sideC = pal.parkHillSide; }
      this._drawSmoothTerrainTier(ctx, t.pts, botZ, topZ, topC, sideC, sunDirX);
    });

    // 4. Major Boulevards (smooth lines) + Iconic Plazas + L2/L4 Metro Spines
    this.arteriesWorld.forEach(art => {
      const pts = art.pts.map(([wx, wy]) => this.project(wx, wy, 1.5 * is3DAmount));
      this._traceSmoothLine(ctx, pts);
      ctx.strokeStyle = art.major ? pal.roadMajor : pal.roadMinor;
      ctx.lineWidth = (art.major ? 2.5 : 1.25) * Math.min(1.5, this.camera.zoom);
      ctx.lineCap = 'round';
      ctx.stroke();
    });

    // Iconic roundabouts / plazas (Pl. Catalunya, Pl. Espanya, Pl. Glòries, Francesc Macià)
    this.plazasWorld.forEach(pl => {
      const p = this.project(pl.wx, pl.wy, 2 * is3DAmount);
      ctx.save();
      ctx.fillStyle = pal.land;
      ctx.strokeStyle = pal.roadMajor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, pl.r * Math.min(1.5, p.scale), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Subtle real Metro L2 (Purple) & L4 (Yellow) spines + Live Gliding Metro Trains from La Pau!
    ctx.save();
    const showFullLines = this.camera.zoom >= 1.32 || st.selectedHome;
    ctx.globalAlpha = st.selectedHome ? 0.78 : showFullLines ? clamp((this.camera.zoom - 1.2) * 0.9, 0.26, 0.58) : 0.26;
    this.metroLinesWorld.forEach((ml, mIdx) => {
      const pts = ml.pts.map(([wx, wy]) => this.project(wx, wy, 3 * is3DAmount));
      this._traceSmoothLine(ctx, pts);
      ctx.strokeStyle = ml.color;
      ctx.lineWidth = showFullLines ? 2.5 : 1.6;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Animated metro train pulse gliding along L2 & L4
      if (pts.length >= 2) {
        const cycle = ((ts * (0.00014 + mIdx * 0.00003)) % 2);
        const u = cycle <= 1 ? cycle : 2 - cycle; // smooth ping-pong
        const segFloat = u * (pts.length - 1);
        const segIdx = Math.min(pts.length - 2, Math.floor(segFloat));
        const segT = segFloat - segIdx;
        const tx = pts[segIdx].sx + (pts[segIdx + 1].sx - pts[segIdx].sx) * segT;
        const ty = pts[segIdx].sy + (pts[segIdx + 1].sy - pts[segIdx].sy) * segT;

        ctx.save();
        ctx.globalAlpha = 0.95;
        ctx.shadowColor = ml.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(tx, ty, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ml.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    });
    ctx.restore();

    // 5. Five Time-Zones Envelopes (Smooth Organic Curves + Soft Glows!)
    const zoneOrder = ['D', 'C', 'B', 'E', 'A'];
    zoneOrder.forEach(zId => {
      const zw = this.zonesWorld.find(z => z.id === zId);
      const ev = st.evaluations[zId];
      const isSelected = st.selectedZoneId === zId;
      const isDimmed = st.selectedZoneId && !isSelected;
      const isHiddenByPrime = st.filterPrimeOnly && ev.status !== 'prime';
      const areaFocusFactor = st.activeAreaTypes.size > 0 && st.activeAreaTypes.size < AREA_TYPES.length ? 0.45 : 1.0;

      let fillAlpha = 0.22;
      let strokeAlpha = 0.78;
      let lineW = 2.0;
      let dash = [];
      let hatch = false;

      if (ev.status === 'prime') { fillAlpha = 0.28; strokeAlpha = 0.95; lineW = 2.5; }
      else if (ev.status === 'crowded') { fillAlpha = 0.13; strokeAlpha = 0.62; dash = [6, 5]; }
      else if (ev.status === 'perimeter') { fillAlpha = 0.08; strokeAlpha = 0.88; lineW = 2.7; dash = [7, 4]; hatch = true; }
      else if (ev.status === 'off-map') { fillAlpha = 0.05; strokeAlpha = 0.32; lineW = 1.4; dash = [4, 5]; hatch = true; }

      if (isSelected) { fillAlpha = Math.min(0.45, fillAlpha + 0.14); lineW += 1.4; strokeAlpha = 1; }
      else if (isDimmed) { fillAlpha *= 0.36; strokeAlpha *= 0.38; }
      if (isHiddenByPrime) { fillAlpha *= 0.15; strokeAlpha *= 0.2; hatch = false; }

      fillAlpha *= areaFocusFactor;
      strokeAlpha *= areaFocusFactor;

      const zElev = zw.elevation * is3DAmount * 0.72 + 1;
      zw.wPolys.forEach(wPoly => {
        const sPts = wPoly.map(([wx, wy]) => this.project(wx, wy, zElev));
        ctx.save();
        this._traceSmoothPoly(ctx, sPts);
        ctx.fillStyle = rgba(zw.color, fillAlpha);
        ctx.fill();

        if (hatch) {
          this._drawHatchOverlay(ctx, sPts, ev.status === 'off-map' ? 'rgba(148,163,184,0.32)' : 'rgba(52,211,153,0.22)');
        }

        ctx.setLineDash(dash);
        ctx.strokeStyle = rgba(zw.colorBorder, strokeAlpha);
        ctx.lineWidth = lineW;
        ctx.stroke();
        ctx.restore();
      });
    });

    // 6. Highlighted Activity Cluster Zones (Organic Soft Blobs + Cluster Labels!)
    if (st.showClusters && st.activeAreaTypes.size > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(ts * 0.0035);
      const isIsolated = st.activeAreaTypes.size < AREA_TYPES.length;
      this.districtsWorld.forEach(d => {
        if (!st.activeAreaTypes.has(d.type)) return;
        const typeMeta = AREA_TYPES.find(a => a.id === d.type);
        const typeEval = st.areaEvaluations[d.type];
        const zElev = d.elevation * is3DAmount * 0.75 + 2.4;
        const sPts = d.wPoly.map(([wx, wy]) => this.project(wx, wy, zElev));

        ctx.save();
        this._traceSmoothPoly(ctx, sPts);
        ctx.fillStyle = rgba(typeMeta.color, isIsolated ? 0.34 : 0.16);
        ctx.fill();

        ctx.strokeStyle = rgba(typeMeta.color, isIsolated ? 0.92 : 0.6);
        ctx.lineWidth = isIsolated ? 2.3 : 1.4;
        if (d.type === 'tourist' && typeEval.status === 'crowded') {
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 2.0 + pulse * 1.4;
        }
        ctx.stroke();
        ctx.restore();
      });
    }

    // 7. Depth-Sorted 3D Objects (Blocks, Trees, Landmarks)
    const renderables = [];
    this.fabric.blocks.forEach(b => renderables.push({ depth: this.project(b.wx, b.wy, b.baseZ).depth, kind: 'block', data: b }));
    this.fabric.trees.forEach(t => renderables.push({ depth: this.project(t.wx, t.wy, t.baseZ).depth, kind: 'tree', data: t }));
    this.landmarksWorld.forEach(lm => renderables.push({ depth: this.project(lm.wx, lm.wy, lm.baseZ).depth + 2, kind: 'landmark', data: lm }));
    renderables.sort((a, b) => a.depth - b.depth);

    for (const item of renderables) {
      if (item.kind === 'block') this._drawBlock(ctx, item.data, pal, sunDirX, sunDirY, is3DAmount);
      else if (item.kind === 'tree') this._drawTree(ctx, item.data, pal, is3DAmount);
      else this._drawLandmark(ctx, item.data, pal, is3DAmount, isNight);
    }

    // 8. Activity Cluster Micro-Tags (drawn cleanly when an area type is isolated or zoomed in)
    if (st.showClusters && (st.activeAreaTypes.size < AREA_TYPES.length || this.camera.zoom >= 1.42)) {
      this.districtsWorld.forEach(d => {
        if (!st.activeAreaTypes.has(d.type)) return;
        const typeMeta = AREA_TYPES.find(a => a.id === d.type);
        const p = this.project(d.wLabel[0], d.wLabel[1], (d.elevation + 10) * is3DAmount + 4);
        ctx.save();
        ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
        const txt = d.clusterLabel;
        const tw = ctx.measureText(txt).width + 12;
        this._drawRoundRect(ctx, p.sx - tw / 2, p.sy - 8, tw, 16, 8);
        ctx.fillStyle = rgba(typeMeta.color, 0.9);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, p.sx, p.sy);
        ctx.restore();
      });
    }

    // 9. Geographic Watermark Labels + High-Zoom Neighborhood & Metro Station Details
    const geoLabels = [
      { text: 'SERRA DE COLLSEROLA · 512M', lat: 41.452, lng: 2.138, z: 96, sea: false },
      { text: 'MEDITERRANEAN SEA · MAR', lat: 41.366, lng: 2.214, z: 0, sea: true }
    ];
    ctx.save();
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    geoLabels.forEach(gl => {
      const [wx, wy] = latLngToWorld([gl.lat, gl.lng]);
      const p = this.project(wx, wy, gl.z * is3DAmount);
      ctx.fillStyle = gl.sea ? pal.seaLabel : pal.label;
      ctx.fillText(gl.text, p.sx, p.sy);
    });

    // Progressive Neighborhood & Avenue Labels when zoomed in (>= 1.45x)
    if (this.camera.zoom >= 1.45) {
      const fineLabels = [
        { t: 'EIXAMPLE', lat: 41.391, lng: 2.164 },
        { t: 'VILA DE GRÀCIA', lat: 41.404, lng: 2.156 },
        { t: 'POBLENOU · 22@', lat: 41.402, lng: 2.198 },
        { t: 'EL CLOT', lat: 41.410, lng: 2.188 },
        { t: 'LA VERNEDA · LA PAU', lat: 41.421, lng: 2.204 },
        { t: 'EL BORN', lat: 41.385, lng: 2.182 },
        { t: 'BARRI GÒTIC', lat: 41.382, lng: 2.175 },
        { t: 'EL RAVAL', lat: 41.381, lng: 2.167 },
        { t: 'SANT ANTONI', lat: 41.378, lng: 2.161 },
        { t: 'POBLE-SEC', lat: 41.372, lng: 2.162 },
        { t: 'SANTS', lat: 41.376, lng: 2.136 },
        { t: 'LES CORTS', lat: 41.388, lng: 2.132 },
        { t: 'SARRIÀ', lat: 41.399, lng: 2.122 },
        { t: 'HORTA', lat: 41.430, lng: 2.160 },
        { t: 'DIAGONAL MAR', lat: 41.410, lng: 2.215 },
        { t: 'AV. DIAGONAL', lat: 41.397, lng: 2.166 },
        { t: 'GRAN VIA', lat: 41.389, lng: 2.169 }
      ];
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillStyle = pal.label;
      ctx.globalAlpha = clamp((this.camera.zoom - 1.35) * 1.4, 0, 0.88);
      fineLabels.forEach(fl => {
        const [wx, wy] = latLngToWorld([fl.lat, fl.lng]);
        const p = this.project(wx, wy, 10 * is3DAmount);
        ctx.fillText(fl.t, p.sx, p.sy);
      });
    }

    // Progressive Metro Station Badges when zoomed in (>= 1.65x)
    if (this.camera.zoom >= 1.65) {
      ctx.globalAlpha = clamp((this.camera.zoom - 1.55) * 1.6, 0, 0.95);
      const lineColors = { L1: '#ef4444', L2: '#a855f7', L3: '#22c55e', L4: '#eab308', L5: '#3b82f6', FGC: '#f97316' };
      this.metrosWorld.forEach(m => {
        const p = this.project(m.wx, m.wy, 5 * is3DAmount);
        const col = lineColors[m.lines[0]] || '#64748b';
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.font = '600 8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = pal.badgeText;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`M ${m.name} (${m.lines.join('/')})`, p.sx + 7, p.sy);
      });
    }
    ctx.restore();

    // 10. Optional Weekly Cadence Flow Arcs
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

        const ang = Math.atan2(p2.sy - midY, p2.sx - midX);
        ctx.setLineDash([]);
        ctx.fillStyle = pal.cadenceArc;
        ctx.beginPath();
        ctx.moveTo(p2.sx, p2.sy);
        ctx.lineTo(p2.sx - 9 * Math.cos(ang - 0.4), p2.sy - 9 * Math.sin(ang - 0.4));
        ctx.lineTo(p2.sx - 9 * Math.cos(ang + 0.4), p2.sy - 9 * Math.sin(ang + 0.4));
        ctx.closePath();
        ctx.fill();

        const lx = (p1.sx + 2 * midX + p2.sx) / 4;
        const ly = (p1.sy + 2 * midY + p2.sy) / 4;
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        const tw = ctx.measureText(arc.label).width + 14;
        this._drawRoundRect(ctx, lx - tw / 2, ly - 10, tw, 19, 9.5);
        ctx.fillStyle = pal.badgeBg;
        ctx.fill();
        ctx.strokeStyle = pal.cadenceArc;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = pal.badgeText;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(arc.label, lx, ly);
        ctx.restore();
      });
    }

    // 11. Live Transit Arc from Home · La Pau → Selected Spot!
    if (st.selectedSpotId) {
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
        ctx.restore();
      }
    }

    // 11b. Multi-Stop Conversational Plan Route (Home · La Pau -> 1 -> 2 -> 3!)
    if (st.activePlan && st.activePlan.stops && st.activePlan.stops.length > 0) {
      const routePts = [
        { wx: this.homeWorld[0], wy: this.homeWorld[1], z: 14 * is3DAmount + 4, isHome: true },
        ...st.activePlan.stops.map((stop, idx) => {
          const sw = this.spotsWorld.find(s => s.id === stop.spot.id);
          return {
            wx: sw ? sw.wx : 0,
            wy: sw ? sw.wy : 0,
            z: (stop.spot.elevation || 4) * is3DAmount + 16 * is3DAmount,
            stepNum: idx + 1,
            time: stop.timeLabel,
            name: stop.spot.name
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

      // Glowing numbered step badges (1, 2, 3)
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
    }

    // 12. Floating Zone Badges (A–E)
    this.hitZoneBadges = [];
    this.zonesWorld.forEach(zw => {
      const ev = st.evaluations[zw.id];
      const isSelected = st.selectedZoneId === zw.id;
      const isHovered = this.hoveredZoneId === zw.id;
      const isHiddenByPrime = st.filterPrimeOnly && ev.status !== 'prime';
      const [wx, wy] = zw.wLabel;
      const p = this.project(wx, wy, (zw.elevation + 14) * is3DAmount + 2);

      const pillW = 104, pillH = 26;
      const bx = p.sx - pillW / 2, by = p.sy - pillH / 2;

      ctx.save();
      ctx.globalAlpha = isHiddenByPrime ? 0.3 : st.selectedZoneId && !isSelected ? 0.58 : 1;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
      ctx.shadowBlur = 10;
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
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(zw.name, bx + 27, by + 13.5);
      ctx.restore();

      this.hitZoneBadges.push({ id: zw.id, x: bx, y: by, w: pillW, h: pillH });
    });

    // 13. Interactive Categorized Spot Pins
    this.hitSpots = [];
    const sortedSpots = [...this.spotsWorld].sort((a, b) => {
      return this.project(a.wx, a.wy, a.elevation).depth - this.project(b.wx, b.wy, b.elevation).depth;
    });

    sortedSpots.forEach(spot => {
      const ev = st.evaluations[spot.zone];
      const areaMeta = AREA_TYPES.find(a => a.id === spot.areaType) || AREA_TYPES[0];
      const isSelected = st.selectedSpotId === spot.id;
      const isHovered = this.hoveredSpotId === spot.id;
      const typeAllowed = st.activeAreaTypes.size === 0 || st.activeAreaTypes.has(spot.areaType);
      const zoneAllowed = !st.selectedZoneId || st.selectedZoneId === spot.zone;
      const primeAllowed = !st.filterPrimeOnly || ev.status === 'prime';

      if (!typeAllowed && !isSelected) return;

      const ground = this.project(spot.wx, spot.wy, spot.elevation * is3DAmount);
      const head = this.project(spot.wx, spot.wy, spot.elevation * is3DAmount + 14 * is3DAmount);
      const radius = isSelected ? 11.5 : isHovered ? 10 : 8.5;

      let op = 1;
      if (!primeAllowed) op = 0.2;
      else if (!zoneAllowed && !isSelected) op = 0.34;
      else if (ev.status === 'off-map' && !isSelected) op = 0.42;

      ctx.save();
      ctx.globalAlpha = op;

      if (is3DAmount > 0.08) {
        ctx.strokeStyle = rgba(areaMeta.color, 0.72);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ground.sx, ground.sy);
        ctx.lineTo(head.sx, head.sy);
        ctx.stroke();

        ctx.fillStyle = rgba(areaMeta.color, 0.45);
        ctx.beginPath();
        ctx.ellipse(ground.sx, ground.sy, 3.8, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isSelected || isHovered) {
        ctx.fillStyle = rgba(areaMeta.color, 0.3);
        ctx.beginPath();
        ctx.arc(head.sx, head.sy, radius + 6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 7;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = areaMeta.color;
      ctx.beginPath();
      ctx.arc(head.sx, head.sy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = 'transparent';

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = isSelected ? 2.4 : 1.7;
      ctx.stroke();

      this._drawAreaIcon(ctx, areaMeta.icon, head.sx, head.sy, radius);

      if (isSelected || isHovered) {
        ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
        const labelText = spot.name;
        const tw = ctx.measureText(labelText).width + 18;
        const tx = head.sx - tw / 2;
        const ty = head.sy - radius - 29;
        this._drawRoundRect(ctx, tx, ty, tw, 23, 7);
        ctx.fillStyle = pal.badgeBg;
        ctx.fill();
        ctx.strokeStyle = areaMeta.color;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.fillStyle = pal.badgeText;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelText, head.sx, ty + 11.5);
      }

      ctx.restore();
      this.hitSpots.push({ id: spot.id, sx: head.sx, sy: head.sy, r: radius });
    });

    // 14. Home · La Pau Beacon (always crisp & visible!)
    this._drawHomeBeacon(ctx, pal, is3DAmount, ts);

    // 15. Soft Drifting Daytime Atmospheric Clouds in 3D
    if (!isNight && is3DAmount > 0.15) {
      ctx.save();
      this.clouds.forEach(cl => {
        const drift = ((cl.wx + ts * cl.speed + 420) % 840) - 420;
        const p = this.project(drift, cl.wy, cl.z * is3DAmount);
        const rad = cl.r * p.scale;
        const grad = ctx.createRadialGradient(p.sx, p.sy, 2, p.sx, p.sy, rad);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
        grad.addColorStop(0.6, 'rgba(255, 255, 255, 0.10)');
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
