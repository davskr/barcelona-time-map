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
