// Barcelona Local Concierge Engine, La Pau (L2/L4) Transit Estimates & Live Europe/Madrid Time

import {
  SPOTS,
  ZONES,
  AREA_TYPES,
  SEASONS,
  HOME_LOCATION,
  evaluateZone,
  evaluateAreaType,
  getDaylightState,
  formatHour
} from './data.js';

export const WEEKDAYS = [
  { idx: 0, short: 'Mon', full: 'Monday', dayType: 'workweek' },
  { idx: 1, short: 'Tue', full: 'Tuesday', dayType: 'workweek' },
  { idx: 2, short: 'Wed', full: 'Wednesday', dayType: 'workweek' },
  { idx: 3, short: 'Thu', full: 'Thursday', dayType: 'workweek' },
  { idx: 4, short: 'Fri', full: 'Friday', dayType: 'workweek' },
  { idx: 5, short: 'Sat', full: 'Saturday', dayType: 'weekend' },
  { idx: 6, short: 'Sun', full: 'Sunday', dayType: 'weekend' }
];

export const VIBE_OPTIONS = [
  { id: 'any', label: 'Surprise Me' },
  { id: 'decompress', label: 'Decompress' },
  { id: 'eat', label: 'Eat & Drink' },
  { id: 'move', label: 'Move / Walk' },
  { id: 'explore', label: 'Culture / Sights' },
  { id: 'shop', label: 'Shop / Errands' }
];

export const SETTING_OPTIONS = [
  { id: 'solo', label: 'Solo' },
  { id: 'friends', label: 'Friends' },
  { id: 'date', label: 'Date / Out' }
];

// Realistic door-to-door minutes & direct metro lines from Home · La Pau (L2 Purple + L4 Yellow)
export const TRANSIT_FROM_LA_PAU = {
  'mar-bella-forum': { mins: 12, route: 'L4 El Maresme / Bike', line: 'L4' },
  'poblenou-rambla': { mins: 13, route: 'L4 Poblenou (direct)', line: 'L4' },
  'bogatell-promenade': { mins: 15, route: 'L4 Llacuna / Bogatell', line: 'L4' },
  'sagrada-familia': { mins: 14, route: 'L2 Sagrada Família (direct)', line: 'L2' },
  'ciutadella-park': { mins: 17, route: 'L4 Ciutadella (direct)', line: 'L4' },
  'el-born': { mins: 19, route: 'L4 Jaume I (direct)', line: 'L4' },
  'passeig-de-gracia': { mins: 18, route: 'L2 Passeig de Gràcia (direct)', line: 'L2' },
  'portal-angel': { mins: 19, route: 'L4 Urquinaona (direct)', line: 'L4' },
  'enric-granados': { mins: 20, route: 'L2 Universitat (direct)', line: 'L2' },
  'barceloneta-w': { mins: 22, route: 'L4 Barceloneta (direct)', line: 'L4' },
  'port-vell': { mins: 22, route: 'L4 Barceloneta / Jaume I', line: 'L4' },
  'sant-antoni': { mins: 21, route: 'L2 Sant Antoni (direct)', line: 'L2' },
  'gotic-raval': { mins: 21, route: 'L2 Universitat / L4 Jaume I', line: 'L2' },
  'poble-sec': { mins: 23, route: 'L2 Paral·lel (direct)', line: 'L2' },
  'gracia-plazas': { mins: 23, route: 'L4 Joanic / L2→L3', line: 'L4' },
  'gracia-verdi': { mins: 24, route: 'L4 Joanic (direct)', line: 'L4' },
  'parc-guinardo': { mins: 23, route: 'L4 Guinardó (direct)', line: 'L4' },
  'bunkers-carmel': { mins: 27, route: 'L4 Alfons X + walk', line: 'L4' },
  'park-guell-buffer': { mins: 28, route: 'L4 Alfons X + walk', line: 'L4' },
  'montjuic-gardens': { mins: 27, route: 'L2 Paral·lel + Funicular', line: 'L2' },
  'mnac-miro': { mins: 28, route: 'L2 Paral·lel + Funicular', line: 'L2' },
  'turo-park': { mins: 29, route: 'L2 + Tram / Bus D40', line: 'L2' },
  'sants-osca': { mins: 30, route: 'L2 → L1/L5 Sants', line: 'L2' },
  'sarria-village': { mins: 36, route: 'L2 → FGC Sarrià', line: 'FGC' },
  'carretera-aigues': { mins: 42, route: 'L2 → FGC Peu del Funicular', line: 'FGC' },
  'tibidabo-vallvidrera': { mins: 46, route: 'L2 → FGC Vallvidrera', line: 'FGC' },
  'collserola-trails': { mins: 45, route: 'L2 → FGC Baixador / Sarrià', line: 'FGC' },
  'diagonal-mar-park': { mins: 10, route: 'L4 Selva de Mar / Walk', line: 'L4' },
  'el-clot-square': { mins: 11, route: 'L2 Clot (2 stops direct)', line: 'L2' },
  'poblenou-22a': { mins: 14, route: 'L4 Llacuna / L2 Encants', line: 'L4' },
  'port-olimpic': { mins: 18, route: 'L4 Ciutadella | Vila Olímpica', line: 'L4' },
  'cathedral-gotic': { mins: 20, route: 'L4 Jaume I (direct)', line: 'L4' },
  'placa-espanya': { mins: 26, route: 'L2 → L1/L3 Espanya', line: 'L2' },
  'laberint-horta': { mins: 32, route: 'L4 → L3 Mundet', line: 'L4' },
  'pedralbes-gardens': { mins: 37, route: 'L2 → L3 Zona Universitària', line: 'L2' },
  'les-corts-illa': { mins: 31, route: 'L2 → Tram / Bus Diagonal', line: 'L2' },
  'creueta-coll': { mins: 31, route: 'L4 Alfons X + walk', line: 'L4' }
};

export function getTransitFromLaPau(spotId) {
  return TRANSIT_FROM_LA_PAU[spotId] || { mins: 22, route: 'L2 / L4 Metro', line: 'L2' };
}

export function getBarcelonaLiveTime() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    weekday: 'short',
    month: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  const parts = {};
  for (const p of fmt.formatToParts(now)) {
    parts[p.type] = p.value;
  }

  const dayMap = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
  const dayIndex = dayMap[parts.weekday] ?? 5;
  const wd = WEEKDAYS[dayIndex];
  const rawHour = parseInt(parts.hour, 10) % 24;
  const rawMin = parseInt(parts.minute, 10) || 0;
  const rawFloat = rawHour + rawMin / 60;
  const clampedHour = Math.max(6.0, Math.min(23.5, Math.round(rawFloat * 4) / 4));
  const month = parseInt(parts.month, 10) || 12;
  const season = month >= 4 && month <= 9 ? 'summer' : 'winter';

  return {
    dayIndex,
    dayShort: wd.short,
    dayFull: wd.full,
    dayType: wd.dayType,
    season,
    hour: clampedHour,
    exactHourFloat: rawFloat,
    exactClock: `${String(rawHour).padStart(2, '0')}:${String(rawMin).padStart(2, '0')}`
  };
}

const SPOT_PROFILES = {
  'bogatell-promenade': { energy: 4, buzz: 2, solo: 5, friends: 3, date: 3, vibes: ['move', 'decompress'] },
  'barceloneta-w': { energy: 4, buzz: 4, solo: 4, friends: 4, date: 4, vibes: ['move', 'explore', 'decompress'] },
  'mar-bella-forum': { energy: 4, buzz: 1, solo: 5, friends: 3, date: 2, vibes: ['move', 'decompress'] },
  'port-vell': { energy: 2, buzz: 3, solo: 3, friends: 3, date: 4, vibes: ['decompress', 'explore'] },
  'el-born': { energy: 4, buzz: 5, solo: 2, friends: 5, date: 5, vibes: ['eat', 'shop', 'explore'] },
  'enric-granados': { energy: 3, buzz: 3, solo: 3, friends: 4, date: 5, vibes: ['eat', 'decompress'] },
  'passeig-de-gracia': { energy: 3, buzz: 5, solo: 3, friends: 3, date: 3, vibes: ['shop', 'explore'] },
  'portal-angel': { energy: 3, buzz: 5, solo: 3, friends: 3, date: 1, vibes: ['shop'] },
  'sagrada-familia': { energy: 2, buzz: 5, solo: 4, friends: 3, date: 4, vibes: ['explore'] },
  'gotic-raval': { energy: 4, buzz: 5, solo: 3, friends: 5, date: 4, vibes: ['explore', 'eat'] },
  'gracia-plazas': { energy: 2, buzz: 3, solo: 4, friends: 5, date: 5, vibes: ['eat', 'decompress'] },
  'gracia-verdi': { energy: 2, buzz: 2, solo: 5, friends: 4, date: 4, vibes: ['shop', 'explore', 'decompress'] },
  'sant-antoni': { energy: 2, buzz: 3, solo: 4, friends: 5, date: 4, vibes: ['eat', 'decompress'] },
  'poblenou-rambla': { energy: 2, buzz: 2, solo: 4, friends: 4, date: 4, vibes: ['eat', 'decompress'] },
  'sarria-village': { energy: 1, buzz: 1, solo: 5, friends: 3, date: 4, vibes: ['decompress', 'shop', 'eat'] },
  'poble-sec': { energy: 2, buzz: 3, solo: 3, friends: 5, date: 4, vibes: ['eat', 'decompress'] },
  'sants-osca': { energy: 1, buzz: 2, solo: 4, friends: 4, date: 3, vibes: ['eat', 'decompress'] },
  'carretera-aigues': { energy: 5, buzz: 1, solo: 5, friends: 4, date: 3, vibes: ['move', 'decompress'] },
  'tibidabo-vallvidrera': { energy: 4, buzz: 3, solo: 3, friends: 4, date: 4, vibes: ['explore', 'move'] },
  'bunkers-carmel': { energy: 3, buzz: 4, solo: 3, friends: 5, date: 5, vibes: ['explore', 'decompress'] },
  'collserola-trails': { energy: 5, buzz: 1, solo: 5, friends: 4, date: 2, vibes: ['move'] },
  'montjuic-gardens': { energy: 2, buzz: 1, solo: 5, friends: 4, date: 5, vibes: ['decompress', 'move', 'explore'] },
  'mnac-miro': { energy: 2, buzz: 2, solo: 5, friends: 4, date: 5, vibes: ['explore', 'decompress'] },
  'ciutadella-park': { energy: 3, buzz: 2, solo: 5, friends: 4, date: 4, vibes: ['move', 'decompress'] },
  'park-guell-buffer': { energy: 3, buzz: 2, solo: 5, friends: 3, date: 4, vibes: ['move', 'decompress', 'explore'] },
  'parc-guinardo': { energy: 3, buzz: 1, solo: 5, friends: 3, date: 3, vibes: ['move', 'decompress'] },
  'turo-park': { energy: 1, buzz: 1, solo: 5, friends: 3, date: 4, vibes: ['decompress'] },
  'diagonal-mar-park': { energy: 2, buzz: 1, solo: 5, friends: 4, date: 4, vibes: ['decompress', 'move'] },
  'el-clot-square': { energy: 2, buzz: 2, solo: 4, friends: 5, date: 4, vibes: ['eat', 'decompress'] },
  'poblenou-22a': { energy: 3, buzz: 3, solo: 4, friends: 4, date: 4, vibes: ['explore', 'eat'] },
  'port-olimpic': { energy: 3, buzz: 3, solo: 4, friends: 4, date: 4, vibes: ['move', 'eat'] },
  'cathedral-gotic': { energy: 2, buzz: 4, solo: 4, friends: 4, date: 5, vibes: ['explore'] },
  'placa-espanya': { energy: 3, buzz: 4, solo: 3, friends: 4, date: 4, vibes: ['shop', 'explore'] },
  'laberint-horta': { energy: 2, buzz: 1, solo: 5, friends: 4, date: 5, vibes: ['decompress', 'explore'] },
  'pedralbes-gardens': { energy: 1, buzz: 1, solo: 5, friends: 3, date: 4, vibes: ['decompress'] },
  'les-corts-illa': { energy: 2, buzz: 3, solo: 4, friends: 3, date: 3, vibes: ['shop', 'eat'] },
  'creueta-coll': { energy: 4, buzz: 1, solo: 5, friends: 4, date: 4, vibes: ['move', 'explore'] }
};

export function getConciergeRecommendations(params) {
  const {
    dayIndex,
    dayType,
    season,
    hour,
    isLive,
    vibe = 'any',
    setting = 'solo',
    energy = 3,
    crowdTolerance = 2,
    transitEffort = 2
  } = params;

  const wd = WEEKDAYS[dayIndex] || WEEKDAYS[0];
  const seasonObj = SEASONS[season] || SEASONS.winter;
  const daylight = getDaylightState(season, hour);
  const pastSunset = hour >= seasonObj.sunset;
  const nearSunset = hour >= seasonObj.sunset - 0.75 && hour < seasonObj.sunset;
  const isSunday = dayIndex === 6;

  // Map transitEffort (1..5) to preferred max travel minutes from La Pau (L2/L4)
  const maxComfortMins = [15, 20, 26, 35, 55][transitEffort - 1] || 24;

  let greeting = '';
  if (pastSunset) {
    greeting = `${wd.full} after dark (${formatHour(hour)}): from La Pau, L4 puts Poblenou, Bogatell & Born 13–19 min away while high trails (D) drop off.`;
  } else if (nearSunset) {
    greeting = `Golden hour on ${wd.full} (${formatHour(hour)}, sunset ~${formatHour(seasonObj.sunset)}): skip upper hills now — hop L4 to Poblenou/Born or L2 to Eixample/Sant Antoni.`;
  } else if (dayType === 'weekend' && hour < 11.5) {
    greeting = `${wd.full} morning (${formatHour(hour)}) from La Pau: Mar Bella/Bogatell is ~12 min away for empty miles, or commit to Collserola before noon crowds.`;
  } else if (dayType === 'weekend' && hour < 17.0) {
    greeting = `${wd.full} midday (${formatHour(hour)}): dodge central coast & downtown peaks — ride L4 to Poblenou/Guinardó or L2 to Montjuïc gardens.`;
  } else {
    greeting = `${wd.full} (${formatHour(hour)} · ${daylight.label}) from ${HOME_LOCATION.shortLabel}: picking the best-timed spots on L2 & L4 right now.`;
  }

  let caveat = null;
  if (isSunday && vibe === 'shop') {
    caveat = 'Heads-up: Most Barcelona shops close on Sundays (except Maremagnum/Port Vell & bakeries).';
  } else if (pastSunset && transitEffort >= 4) {
    caveat = `High-ground trails are unlit after ${formatHour(seasonObj.sunset)} in ${seasonObj.label.toLowerCase()} — keeping picks inside lit zones.`;
  }

  const scored = SPOTS.map(spot => {
    const zoneEv = evaluateZone(spot.zone, dayType, season, hour);
    const areaEv = evaluateAreaType(spot.areaType, dayType, season, hour);
    const prof = SPOT_PROFILES[spot.id] || { energy: 3, buzz: 3, solo: 3, friends: 3, date: 3, vibes: ['decompress'] };
    const transit = getTransitFromLaPau(spot.id);

    let score = 0;

    if (zoneEv.status === 'off-map') {
      score -= 65;
    } else if (zoneEv.status === 'perimeter' && !spot.perimeterLit && pastSunset) {
      score -= 35;
    } else {
      score += (zoneEv.score / 100) * 34;
    }

    if (isSunday && spot.areaType === 'shopping') {
      score -= 40;
    } else {
      score += (areaEv.score / 100) * 15;
    }

    if (vibe === 'any') score += 14;
    else if (prof.vibes[0] === vibe) score += 25;
    else if (prof.vibes.includes(vibe)) score += 17;
    else score -= 8;

    score += (prof[setting] || 3) * 2.2;

    const energyDiff = Math.abs(prof.energy - energy);
    score += Math.max(-6, 12 - energyDiff * 4.2);

    const isCurrentlyCrowded = zoneEv.status === 'crowded' || (spot.crowdSensitive && dayType === 'weekend' && hour >= 11.5 && hour < 17.0);
    const liveBuzz = isCurrentlyCrowded ? 5 : pastSunset && spot.zone === 'B' ? 4.5 : prof.buzz;
    const crowdDiff = Math.abs(liveBuzz - crowdTolerance);
    score += Math.max(-14, 14 - crowdDiff * 4.5);
    if (crowdTolerance <= 2 && isCurrentlyCrowded) score -= 18;

    // Real travel-time fit from La Pau (L2/L4)
    if (transit.mins <= maxComfortMins) {
      score += 12 - Math.max(0, (transit.mins - 12) * 0.15);
    } else {
      score -= (transit.mins - maxComfortMins) * 0.9;
    }

    const whyParts = [`${transit.mins}m from La Pau (${transit.route})`];
    if (zoneEv.status === 'prime') whyParts.push(`Zone ${spot.zone} Prime`);
    if (crowdTolerance <= 2 && !isCurrentlyCrowded) whyParts.push('low friction');
    else if (crowdTolerance >= 4 && liveBuzz >= 4) whyParts.push('lively buzz');

    return {
      spot,
      zone: ZONES.find(z => z.id === spot.zone),
      area: AREA_TYPES.find(a => a.id === spot.areaType),
      transit,
      zoneEv,
      rawScore: score,
      whyNow: `${whyParts.join(' · ')}. ${spot.tip}`
    };
  });

  scored.sort((a, b) => b.rawScore - a.rawScore);

  const topRaw = Math.max(1, scored[0]?.rawScore || 1);
  const top3 = scored.slice(0, 3).map((item, idx) => {
    const pct = Math.max(68, Math.min(99, Math.round(97 - idx * 5 - Math.max(0, (topRaw - item.rawScore) * 0.45))));
    return { ...item, matchPct: pct };
  });

  return {
    greeting,
    caveat,
    timeTag: `${isLive ? 'LIVE · ' : ''}${wd.short} ${formatHour(hour)}`,
    recommendations: top3
  };
}


// ================= MENU INSIGHTS ENGINE =================
export function getMenuInsights({ dayIndex, dayType, season, hour }) {
  const s = SEASONS[season] || SEASONS.winter;
  const wd = WEEKDAYS[dayIndex] || WEEKDAYS[0];
  const isSunday = dayIndex === 6;

  // 1. Daylight & Gate Clocks
  const minsToSunset = Math.round((s.sunset - hour) * 60);
  let daylightStatus = '';
  let daylightTone = 'good';
  if (hour < s.sunrise) {
    daylightStatus = `Pre-dawn · Sunrise ~${formatHour(s.sunrise)}`;
    daylightTone = 'perimeter';
  } else if (minsToSunset > 60) {
    const hrs = Math.floor(minsToSunset / 60);
    const rem = minsToSunset % 60;
    daylightStatus = `${hrs}h ${rem}m daylight left (sunset ${formatHour(s.sunset)})`;
    daylightTone = 'prime';
  } else if (minsToSunset > 0) {
    daylightStatus = `Golden hour · Sunset in ~${minsToSunset}m (${formatHour(s.sunset)})`;
    daylightTone = 'crowded';
  } else {
    daylightStatus = `After dark · Sunset was ${formatHour(s.sunset)}`;
    daylightTone = 'off-map';
  }

  const bunkersOpen = hour >= 9.0 && hour < s.bunkersClose - 0.25;
  const bunkersClosing = hour >= s.bunkersClose - 0.5 && hour < s.bunkersClose;
  const gardensOpen = hour >= s.sunrise && hour < s.sunset - 0.15;
  const shopsOpen = !isSunday && hour >= 10.0 && hour < 20.5;

  const gates = [
    {
      label: 'Bunkers Gate',
      value: bunkersClosing ? `Closing ~${formatHour(s.bunkersClose)}` : bunkersOpen ? `Open until ${formatHour(s.bunkersClose)}` : 'Locked',
      tone: bunkersClosing ? 'crowded' : bunkersOpen ? 'prime' : 'off-map'
    },
    {
      label: 'Hillside Gardens',
      value: gardensOpen ? 'Interior Open' : 'Lit Perimeters Only',
      tone: gardensOpen ? 'prime' : 'perimeter'
    },
    {
      label: 'Local Shops',
      value: isSunday ? 'Sunday Closures' : shopsOpen ? 'Open (~20:30)' : 'Closed Hours',
      tone: shopsOpen ? 'good' : 'off-map'
    },
    {
      label: 'High Trails (D)',
      value: hour >= s.sunrise && hour < s.sunset - 0.25 ? 'Daylight Safe' : 'Unlit · Off Map',
      tone: hour >= s.sunrise && hour < s.sunset - 0.25 ? 'prime' : 'off-map'
    }
  ];

  // 2. Dual Metro Corridor Snapshot from Home · La Pau (L4 Yellow vs L2 Purple)
  const pickBestForLine = (lineCode) => {
    const candidates = SPOTS
      .map(sp => {
        const tr = getTransitFromLaPau(sp.id);
        const ev = evaluateZone(sp.zone, dayType, season, hour);
        return { spot: sp, transit: tr, ev };
      })
      .filter(c => c.transit.line === lineCode && c.ev.status !== 'off-map')
      .sort((a, b) => (b.ev.score - b.transit.mins * 0.45) - (a.ev.score - a.transit.mins * 0.45));
    return candidates[0] || null;
  };

  const metroCompare = [
    {
      line: 'L4',
      name: 'L4 Yellow · Coast, Poblenou & Born',
      color: '#eab308',
      best: pickBestForLine('L4')
    },
    {
      line: 'L2',
      name: 'L2 Purple · Clot, Eixample & Montjuïc',
      color: '#a855f7',
      best: pickBestForLine('L2')
    }
  ];

  // 3. Next 3-Hour Forecast Radar
  const forecast = [1, 2, 3].map(offset => {
    const h = Math.min(23.5, hour + offset);
    const evals = ZONES.map(z => ({ z, ev: evaluateZone(z.id, dayType, season, h) }));
    const primes = evals.filter(x => x.ev.status === 'prime').map(x => `${x.z.id} (${x.z.name})`);
    const crowded = evals.filter(x => x.ev.status === 'crowded').map(x => x.z.name);
    const off = evals.filter(x => x.ev.status === 'off-map').map(x => x.z.name);
    let summary = primes.length ? `Prime: ${primes.slice(0, 2).join(', ')}` : 'Transition window';
    if (crowded.length) summary += ` · Avoid ${crowded.join(' & ')}`;
    else if (off.length && hour < s.sunset && h >= s.sunset) summary += ` · Dusk drops ${off.join(', ')}`;
    return {
      offsetLabel: `+${offset}h (${formatHour(h)})`,
      hour: h,
      summary
    };
  });

  // 4. Smart Local Pairings from La Pau
  const pairings = hour >= s.sunset - 0.5
    ? [
        { title: 'Boardwalk → Village Dinner', route: 'Bogatell (A) → Rambla del Poblenou (C)', spotId: 'poblenou-rambla', mins: '13m L4' },
        { title: 'Quick Local Reset', route: 'El Clot Market (C) → Sagrada Evening Glow (B)', spotId: 'el-clot-square', mins: '11m L2' },
        { title: 'Intentional Night Out', route: 'Ciutadella Edge (E) → El Born Wine Bars (B)', spotId: 'el-born', mins: '19m L4' }
      ]
    : dayType === 'weekend' && hour < 12.0
    ? [
        { title: 'Empty Miles → Brunch', route: 'Mar Bella / Bogatell (A) → Poblenou (C)', spotId: 'bogatell-promenade', mins: '12m L4' },
        { title: 'Ridge Hike → Village Lunch', route: 'Carretera de les Aigües (D) → Old Sarrià (C)', spotId: 'carretera-aigues', mins: '42m FGC' },
        { title: 'Calm Park → Coffee', route: 'Parc de Diagonal Mar (E) → 22@ Roasters (C)', spotId: 'diagonal-mar-park', mins: '10m L4' }
      ]
    : [
        { title: 'Hillside Shade → Tapas', route: 'Montjuïc Gardens (E) → Poble-sec (C)', spotId: 'montjuic-gardens', mins: '27m L2' },
        { title: 'Upper Forest → Plazas', route: 'Parc del Guinardó (E) → Vila de Gràcia (C)', spotId: 'parc-guinardo', mins: '23m L4' },
        { title: 'Design Quarter → Beach', route: 'Poblenou 22@ (C) → Mar Bella Esplanade (A)', spotId: 'poblenou-22a', mins: '14m L4' }
      ];

  return {
    dayFull: wd.full,
    daylightStatus,
    daylightTone,
    gates,
    metroCompare,
    forecast,
    pairings
  };
}

// ================= CONVERSATIONAL PLANS MODE ENGINE =================
export function getInitialChatPrompts({ dayType, season, hour }) {
  const s = SEASONS[season] || SEASONS.winter;
  if (hour >= s.sunset - 0.75) {
    return [
      'Build a 3-stop evening plan from La Pau',
      'Relaxed dinner & walk without crowds',
      'Date night with great atmosphere',
      'Quick 45m solo reset near La Pau'
    ];
  }
  if (dayType === 'weekend' && hour < 12.0) {
    return [
      'Plan a full weekend day from La Pau',
      'Morning ridge hike + village lunch',
      'Quiet coastline run + coffee',
      'Culture & parks midday escape'
    ];
  }
  return [
    'Build a 3-stop afternoon → evening plan',
    'Escape midday crowds in shaded parks',
    'Easy creative afternoon near L4 / L2',
    'Relaxed tapas & plaza dinner plan'
  ];
}

function buildMultiStopPlan({ dayIndex, dayType, season, hour, prefs }) {
  const s = SEASONS[season] || SEASONS.winter;
  const count = prefs.stops || 3;
  const stepHours = prefs.quick ? 0.75 : 1.5;

  // Choose sensible vibe sequence across stops
  let vibeSeq = [];
  if (prefs.fullDay) {
    vibeSeq = ['move', 'decompress', 'eat'];
  } else if (prefs.intent === 'date') {
    vibeSeq = hour < s.sunset - 1 ? ['decompress', 'explore', 'eat'] : ['decompress', 'eat', 'explore'];
  } else if (prefs.intent === 'culture') {
    vibeSeq = ['explore', 'decompress', 'eat'];
  } else if (prefs.intent === 'hike') {
    vibeSeq = ['move', 'eat', 'decompress'];
  } else if (prefs.intent === 'quick') {
    vibeSeq = ['decompress', 'eat'];
  } else if (hour >= s.sunset - 0.5) {
    vibeSeq = ['move', 'eat', 'explore'];
  } else {
    vibeSeq = ['decompress', 'eat', 'explore'];
  }

  const usedIds = new Set(prefs.excludeIds || []);
  const stops = [];
  let cursorHour = Math.max(6.5, Math.min(22.0, prefs.startHour ?? hour));

  for (let i = 0; i < count; i++) {
    const slotVibe = i === 0 && prefs.vibe && prefs.vibe !== 'any'
      ? prefs.vibe
      : vibeSeq[i % vibeSeq.length];

    // Score spots for this exact stop time
    const rec = getConciergeRecommendations({
      dayIndex,
      dayType,
      season,
      hour: Math.min(23.25, cursorHour),
      isLive: false,
      vibe: slotVibe,
      setting: prefs.setting || 'solo',
      energy: prefs.energy ?? 3,
      crowdTolerance: prefs.crowdTolerance ?? 2,
      transitEffort: prefs.transitEffort ?? 2
    });

    // Pick highest-scoring unused spot (fall back to searching all spots if needed)
    let chosen = rec.recommendations.find(r => !usedIds.has(r.spot.id));
    if (!chosen) {
      // Broaden search across all spots so we always get distinct stops
      const fallbackPool = SPOTS
        .filter(sp => !usedIds.has(sp.id))
        .map(sp => {
          const ev = evaluateZone(sp.zone, dayType, season, Math.min(23.25, cursorHour));
          const tr = getTransitFromLaPau(sp.id);
          return {
            spot: sp,
            zone: ZONES.find(z => z.id === sp.zone),
            area: AREA_TYPES.find(a => a.id === sp.areaType),
            transit: tr,
            zoneEv: ev,
            score: ev.score - (prefs.transitEffort <= 2 ? tr.mins : 0)
          };
        })
        .filter(x => x.zoneEv.status !== 'off-map')
        .sort((a, b) => b.score - a.score);
      chosen = fallbackPool[0];
    }

    if (chosen) {
      usedIds.add(chosen.spot.id);
      const roleLabels = ['Start', 'Then', 'Finish'];
      stops.push({
        step: i + 1,
        role: roleLabels[i] || `Stop ${i + 1}`,
        hour: Math.min(23.25, cursorHour),
        timeLabel: formatHour(Math.min(23.25, cursorHour)),
        spot: chosen.spot,
        zone: chosen.zone,
        area: chosen.area,
        transit: chosen.transit || getTransitFromLaPau(chosen.spot.id),
        note: chosen.spot.tip
      });
    }
    cursorHour = Math.min(23.0, cursorHour + stepHours);
  }

  return {
    title: prefs.title || 'Custom Barcelona Plan',
    prefs,
    stops
  };
}

export function handlePlanConversation(userText, context, currentPlan) {
  const txt = userText.toLowerCase();
  const basePrefs = currentPlan?.prefs
    ? { ...currentPlan.prefs, excludeIds: [] }
    : {
        vibe: 'any',
        setting: 'solo',
        energy: 3,
        crowdTolerance: 2,
        transitEffort: 2,
        stops: 3,
        quick: false,
        fullDay: false,
        intent: 'general',
        title: 'Tailored Route from La Pau'
      };

  const changes = [];

  // Parse conversational intents & refinements
  if (/(quiet|less crowd|no crowd|calm|chill|relax|decompress|peace)/.test(txt)) {
    basePrefs.crowdTolerance = 1;
    basePrefs.energy = Math.min(basePrefs.energy, 2);
    changes.push('dialed down crowds & kept it restorative');
  }
  if (/(buzz|lively|nightlife|party|energy|drinks|bars)/.test(txt)) {
    basePrefs.crowdTolerance = 4;
    basePrefs.energy = 4;
    basePrefs.vibe = 'eat';
    changes.push('turned up evening buzz & bar energy');
  }
  if (/(closer|near la pau|nearby|quick|45|short|l4|l2|lazy|low friction)/.test(txt)) {
    basePrefs.transitEffort = 1;
    if (/(45|quick|short)/.test(txt)) {
      basePrefs.stops = 2;
      basePrefs.quick = true;
      basePrefs.intent = 'quick';
      basePrefs.title = 'Quick Reset Near La Pau';
    }
    changes.push('tightened radius to 10–18 min on L4/L2 from La Pau');
  }
  if (/(date|romantic|special|couple|sunset)/.test(txt)) {
    basePrefs.setting = 'date';
    basePrefs.intent = 'date';
    basePrefs.title = 'Atmospheric Date Sequence';
    changes.push('tuned for romantic lighting & atmosphere');
  }
  if (/(friend|group|crew|tapas|dinner|eat|food|lunch|brunch)/.test(txt)) {
    if (/(friend|group|crew)/.test(txt)) basePrefs.setting = 'friends';
    basePrefs.vibe = 'eat';
    if (!/(date)/.test(txt)) basePrefs.title = 'Food, Plazas & Stroll Plan';
    changes.push('anchored around village dining & plazas');
  }
  if (/(hike|run|walk|active|trail|coast|beach|ridge)/.test(txt)) {
    basePrefs.vibe = 'move';
    basePrefs.energy = 4;
    if (/(hike|ridge|collserola)/.test(txt)) {
      basePrefs.transitEffort = 5;
      basePrefs.intent = 'hike';
      basePrefs.title = 'High-Ground Hike + Village Refuel';
    }
    changes.push('prioritized movement & open-air corridors');
  }
  if (/(culture|museum|art|rain|indoor|design|gallery)/.test(txt)) {
    basePrefs.vibe = 'explore';
    basePrefs.intent = 'culture';
    basePrefs.title = 'Culture, Design & Café Loop';
    changes.push('focused on museums, architecture & galleries');
  }
  if (/(shop|boutique|errand)/.test(txt)) {
    basePrefs.vibe = 'shop';
    basePrefs.title = 'Shopping & Neighborhood Loop';
    changes.push('included shopping & local boutiques');
  }
  if (/(park|green|garden|shade)/.test(txt)) {
    basePrefs.vibe = 'decompress';
    basePrefs.title = 'Shaded Parks & Village Buffer';
    changes.push('routed through restorative green buffers');
  }
  if (/(full.*day|saturday|sunday|all day|weekend day)/.test(txt)) {
    basePrefs.fullDay = true;
    basePrefs.stops = 3;
    basePrefs.startHour = Math.min(context.hour, 9.5);
    basePrefs.transitEffort = 4;
    basePrefs.title = 'Full Rotating Weekend Cadence';
    changes.push('mapped morning open space → midday refuge → evening plaza');
  }
  if (/(swap|different|other|new|another|change)/.test(txt) && currentPlan?.stops?.length) {
    basePrefs.excludeIds = currentPlan.stops.map(s => s.spot.id);
    changes.push('swapped in fresh spots you haven’t tried yet');
  }

  const plan = buildMultiStopPlan({
    dayIndex: context.dayIndex,
    dayType: context.dayType,
    season: context.season,
    hour: context.hour,
    prefs: basePrefs
  });

  const s = SEASONS[context.season] || SEASONS.winter;
  const darkNote = context.hour >= s.sunset - 0.4
    ? `Since winter daylight fades around ${formatHour(s.sunset)}, I kept every stop inside lit, low-friction zones.`
    : `Timed around Barcelona’s daylight and crowd waves from La Pau.`;

  const intro = changes.length
    ? `Got it — I ${changes.join(' and ')}. Here’s your updated ${plan.stops.length}-stop sequence (mapped live in 1 → ${plan.stops.length} on the map):`
    : `Here’s a smart ${plan.stops.length}-stop plan starting from La Pau right now. ${darkNote}`;

  const followUps = [
    'Make it quieter / fewer crowds',
    'Closer to La Pau (L4/L2)',
    'Swap for fresh spots',
    'Tune it for a date'
  ];

  return {
    reply: intro,
    plan,
    followUps
  };
}
