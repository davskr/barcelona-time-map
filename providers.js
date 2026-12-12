// Live Public Data Providers & Google / Apple Maps Deep-Link Layer
// 100% keyless, CORS-enabled public APIs:
// 1. Open-Meteo Weather & Exact Astronomical Sunrise/Sunset
// 2. Open-Meteo Marine (Mediterranean Sea Temp & Waves)
// 3. Open-Meteo Air Quality & UV Index
// 4. CityBikes Live Barcelona Bicing Network (bikes & e-bikes near La Pau & any spot)
// 5. Wikimedia REST API (spot summaries & thumbnails)
// 6. OpenStreetMap Overpass API (live nearby cafés, dining, shops, viewpoints)
// 7. Google Maps & Apple Maps Direct Deep Links (Transit from La Pau, Multi-stop Plans, Street View)

import { HOME_LOCATION } from './data.js?v=10';

// ================= GOOGLE MAPS & APPLE MAPS DEEP LINKS =================
export function buildGoogleMapsPlaceUrl(name, lat, lng) {
  const q = encodeURIComponent(`${name}, Barcelona`);
  return `https://www.google.com/maps/search/?api=1&query=${q}&center=${lat},${lng}`;
}

export function buildGoogleMapsDirectionsUrl(destLat, destLng, mode = 'transit') {
  return `https://www.google.com/maps/dir/?api=1&origin=${HOME_LOCATION.lat},${HOME_LOCATION.lng}&destination=${destLat},${destLng}&travelmode=${mode}`;
}

export function buildGoogleMapsMultiStopUrl(stops, mode = 'walking') {
  if (!stops || !stops.length) return buildGoogleMapsPlaceUrl('Barcelona', 41.3874, 2.1686);
  const last = stops[stops.length - 1].spot;
  const mid = stops.slice(0, -1).map(s => `${s.spot.lat},${s.spot.lng}`).join('|');
  const wpParam = mid ? `&waypoints=${encodeURIComponent(mid)}` : '';
  return `https://www.google.com/maps/dir/?api=1&origin=${HOME_LOCATION.lat},${HOME_LOCATION.lng}&destination=${last.lat},${last.lng}${wpParam}&travelmode=${mode}`;
}

export function buildGoogleStreetViewUrl(lat, lng) {
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`;
}

export function buildAppleMapsDirectionsUrl(destLat, destLng) {
  // dirflg=r -> Transit directions in iOS Apple Maps
  return `https://maps.apple.com/?saddr=${HOME_LOCATION.lat},${HOME_LOCATION.lng}&daddr=${destLat},${destLng}&dirflg=r`;
}

// ================= WMO WEATHER CODE DECODER =================
const WMO_CODES = {
  0: { label: 'Clear Sky', icon: '☀️', rain: false },
  1: { label: 'Mostly Clear', icon: '🌤️', rain: false },
  2: { label: 'Partly Cloudy', icon: '⛅', rain: false },
  3: { label: 'Overcast', icon: '☁️', rain: false },
  45: { label: 'Misty', icon: '🌫️', rain: false },
  48: { label: 'Fog', icon: '🌫️', rain: false },
  51: { label: 'Light Drizzle', icon: '🌦️', rain: true },
  53: { label: 'Drizzle', icon: '🌦️', rain: true },
  55: { label: 'Dense Drizzle', icon: '🌧️', rain: true },
  61: { label: 'Light Rain', icon: '🌧️', rain: true },
  63: { label: 'Rain', icon: '🌧️', rain: true },
  65: { label: 'Heavy Rain', icon: '⛈️', rain: true },
  80: { label: 'Rain Showers', icon: '🌦️', rain: true },
  81: { label: 'Showers', icon: '🌧️', rain: true },
  82: { label: 'Heavy Showers', icon: '⛈️', rain: true },
  95: { label: 'Thunderstorm', icon: '⛈️', rain: true }
};

function decodeWmo(code, isDay = 1) {
  const base = WMO_CODES[code] || { label: 'Fair', icon: isDay ? '🌤️' : '🌙', rain: false };
  if (!isDay && (code === 0 || code === 1)) {
    return { ...base, icon: '🌙' };
  }
  return base;
}

function parseIsoTimeToHour(isoStr) {
  if (!isoStr || !isoStr.includes('T')) return null;
  const [, hm] = isoStr.split('T');
  const [h, m] = hm.split(':').map(Number);
  return { hour: h + m / 60, label: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` };
}

function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ================= LIVE PUBLIC DATA STORE =================
export const liveProviders = {
  weather: null,       // Open-Meteo Forecast
  marine: null,        // Open-Meteo Marine (Mediterranean)
  airQuality: null,    // Open-Meteo Air Quality & UV
  bicingStations: [],  // CityBikes Barcelona live stations
  bicingUpdatedAt: null,
  status: {
    weather: 'loading',
    marine: 'loading',
    air: 'loading',
    bicing: 'loading'
  }
};

const wikiCache = new Map();
const nearbyCache = new Map();

// Curated Wikipedia page titles for accurate Wikimedia REST lookups
const WIKI_TITLES = {
  'bogatell-promenade': 'Bogatell_Beach',
  'barceloneta-w': 'La_Barceloneta,_Barcelona',
  'mar-bella-forum': 'Parc_del_Fòrum',
  'port-vell': 'Port_Vell',
  'el-born': 'El_Born,_Barcelona',
  'enric-granados': 'Eixample',
  'passeig-de-gracia': 'Passeig_de_Gràcia',
  'portal-angel': 'Portal_de_l%27Àngel',
  'sagrada-familia': 'Sagrada_Família',
  'gotic-raval': 'Barcelona_Museum_of_Contemporary_Art',
  'gracia-plazas': 'Vila_de_Gràcia',
  'gracia-verdi': 'Gràcia',
  'sant-antoni': 'Sant_Antoni,_Barcelona',
  'poblenou-rambla': 'Poblenou',
  'sarria-village': 'Sarrià',
  'poble-sec': 'El_Poble-sec,_Barcelona',
  'sants-osca': 'Sants',
  'carretera-aigues': 'Serra_de_Collserola',
  'tibidabo-vallvidrera': 'Tibidabo',
  'bunkers-carmel': 'Turó_de_la_Rovira',
  'collserola-trails': 'Parc_Natural_de_la_Serra_de_Collserola',
  'montjuic-gardens': 'Montjuïc',
  'mnac-miro': 'Museu_Nacional_d%27Art_de_Catalunya',
  'ciutadella-park': 'Parc_de_la_Ciutadella',
  'park-guell-buffer': 'Park_Güell',
  'parc-guinardo': 'El_Guinardó',
  'turo-park': 'Turó_Park',
  'diagonal-mar-park': 'Diagonal_Mar_i_el_Front_Marítim_del_Poblenou',
  'el-clot-square': 'El_Clot',
  'poblenou-22a': '22@',
  'port-olimpic': 'Port_Olímpic',
  'cathedral-gotic': 'Barcelona_Cathedral',
  'placa-espanya': 'Plaça_d%27Espanya,_Barcelona',
  'laberint-horta': 'Parc_del_Laberint_d%27Horta',
  'pedralbes-gardens': 'Pedralbes',
  'les-corts-illa': 'Les_Corts',
  'creueta-coll': 'Parc_de_la_Creueta_del_Coll'
};

async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(id);
  }
}

/**
 * Loads all live public Barcelona feeds in parallel (Open-Meteo Weather, Marine, Air Quality, Bicing).
 */
export async function fetchAllLiveProviders(onUpdate) {
  const notify = () => { if (onUpdate) onUpdate(liveProviders); };

  const tasks = [
    // 1. Open-Meteo Weather + Exact Today Sunrise/Sunset
    (async () => {
      try {
        const url = 'https://api.open-meteo.com/v1/forecast?latitude=41.3874&longitude=2.1686&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,cloud_cover,is_day&daily=sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=Europe%2FMadrid&forecast_days=1';
        const d = await fetchJsonWithTimeout(url);
        const cur = d.current || {};
        const daily = d.daily || {};
        const wmo = decodeWmo(cur.weather_code, cur.is_day);
        liveProviders.weather = {
          temp: Math.round(cur.temperature_2m),
          feelsLike: Math.round(cur.apparent_temperature),
          windKmh: Math.round(cur.wind_speed_10m),
          cloudPct: cur.cloud_cover ?? 0,
          isDay: Boolean(cur.is_day),
          condition: wmo.label,
          icon: wmo.icon,
          isRaining: wmo.rain,
          rainChance: daily.precipitation_probability_max?.[0] ?? 0,
          uvMax: daily.uv_index_max?.[0] ?? null,
          sunrise: parseIsoTimeToHour(daily.sunrise?.[0]),
          sunset: parseIsoTimeToHour(daily.sunset?.[0]),
          source: 'Open-Meteo'
        };
        liveProviders.status.weather = 'ok';
      } catch {
        liveProviders.status.weather = 'error';
      }
      notify();
    })(),

    // 2. Open-Meteo Marine (Mediterranean Sea Temp & Waves)
    (async () => {
      try {
        const url = 'https://marine-api.open-meteo.com/v1/marine?latitude=41.38&longitude=2.20&current=wave_height,sea_surface_temperature&timezone=Europe%2FMadrid';
        const d = await fetchJsonWithTimeout(url);
        const cur = d.current || {};
        liveProviders.marine = {
          seaTemp: cur.sea_surface_temperature != null ? Number(cur.sea_surface_temperature).toFixed(1) : null,
          waveM: cur.wave_height != null ? Number(cur.wave_height).toFixed(2) : null,
          source: 'Open-Meteo Marine'
        };
        liveProviders.status.marine = 'ok';
      } catch {
        liveProviders.status.marine = 'error';
      }
      notify();
    })(),

    // 3. Open-Meteo Air Quality & UV Index
    (async () => {
      try {
        const url = 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=41.3874&longitude=2.1686&current=european_aqi,pm2_5,uv_index&timezone=Europe%2FMadrid';
        const d = await fetchJsonWithTimeout(url);
        const cur = d.current || {};
        const aqi = cur.european_aqi ?? null;
        let aqiLabel = 'Good';
        if (aqi > 80) aqiLabel = 'Poor';
        else if (aqi > 60) aqiLabel = 'Moderate';
        else if (aqi > 40) aqiLabel = 'Fair';
        liveProviders.airQuality = {
          aqi,
          aqiLabel,
          pm25: cur.pm2_5 != null ? Number(cur.pm2_5).toFixed(1) : null,
          uv: cur.uv_index != null ? Number(cur.uv_index).toFixed(1) : null,
          source: 'Open-Meteo Air'
        };
        liveProviders.status.air = 'ok';
      } catch {
        liveProviders.status.air = 'error';
      }
      notify();
    })(),

    // 4. CityBikes Live Barcelona Bicing Network
    (async () => {
      try {
        const url = 'https://api.citybik.es/v2/networks/bicing?fields=stations';
        const d = await fetchJsonWithTimeout(url, 9000);
        const stations = d?.network?.stations || [];
        liveProviders.bicingStations = stations.map(st => ({
          id: st.id,
          name: st.name,
          lat: st.latitude,
          lng: st.longitude,
          bikes: st.free_bikes || 0,
          ebikes: st.extra?.ebikes || 0,
          slots: st.empty_slots || 0
        }));
        liveProviders.bicingUpdatedAt = new Date();
        liveProviders.status.bicing = stations.length ? 'ok' : 'error';
      } catch {
        liveProviders.status.bicing = 'error';
      }
      notify();
    })()
  ];

  await Promise.allSettled(tasks);
}

/**
 * Returns live Bicing bike & dock summary within radiusMeters of any [lat, lng].
 */
export function getNearbyBicingSummary(lat, lng, radiusMeters = 500) {
  if (!liveProviders.bicingStations.length) return null;
  const near = liveProviders.bicingStations
    .map(st => ({ ...st, dist: Math.round(haversineMeters(lat, lng, st.lat, st.lng)) }))
    .filter(st => st.dist <= radiusMeters)
    .sort((a, b) => a.dist - b.dist);

  if (!near.length) return null;
  const totalBikes = near.reduce((s, st) => s + st.bikes, 0);
  const totalEbikes = near.reduce((s, st) => s + st.ebikes, 0);
  const totalSlots = near.reduce((s, st) => s + st.slots, 0);
  return {
    stationCount: near.length,
    closest: near[0],
    totalBikes,
    totalEbikes,
    totalSlots
  };
}

/**
 * Fetches live Wikimedia REST summary & thumbnail for any spot.
 */
export async function fetchSpotWikiSummary(spotId, fallbackName) {
  if (wikiCache.has(spotId)) return wikiCache.get(spotId);
  const title = WIKI_TITLES[spotId] || encodeURIComponent(fallbackName.replace(/\s+/g, '_'));
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${title}`;
    const d = await fetchJsonWithTimeout(url, 6000);
    const result = {
      title: d.title,
      extract: d.extract ? (d.extract.length > 220 ? d.extract.slice(0, 217).trim() + '…' : d.extract) : null,
      thumbnail: d.thumbnail?.source || null,
      pageUrl: d.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${title}`
    };
    wikiCache.set(spotId, result);
    return result;
  } catch {
    wikiCache.set(spotId, null);
    return null;
  }
}

/**
 * On-demand live nearby places lookup: tries OpenStreetMap Overpass (POST + mirror)
 * and automatically falls back to Wikimedia Geosearch public API so results are always fast & reliable.
 */
export async function fetchNearbyOsmPlaces(spotId, lat, lng) {
  if (nearbyCache.has(spotId)) return nearbyCache.get(spotId);
  const query = `[out:json][timeout:7];(node["amenity"~"cafe|restaurant|bar"](around:320,${lat},${lng});node["tourism"~"viewpoint|museum|attraction"](around:400,${lat},${lng}););out 14;`;
  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter'
  ];

  for (const ep of endpoints) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5500);
      const res = await fetch(ep, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(query)}`,
        signal: ctrl.signal
      });
      clearTimeout(t);
      if (!res.ok) continue;
      const d = await res.json();
      const seen = new Set();
      const places = (d.elements || [])
        .filter(el => el.tags && el.tags.name && !seen.has(el.tags.name) && seen.add(el.tags.name))
        .map(el => ({
          name: el.tags.name,
          kind: el.tags.amenity || el.tags.tourism || 'place',
          cuisine: el.tags.cuisine ? el.tags.cuisine.split(';')[0].replace(/_/g, ' ') : null,
          lat: el.lat,
          lng: el.lon,
          dist: Math.round(haversineMeters(lat, lng, el.lat, el.lon)),
          source: 'OpenStreetMap'
        }))
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 8);
      if (places.length) {
        nearbyCache.set(spotId, places);
        return places;
      }
    } catch {
      // Try next mirror or Wikimedia Geosearch fallback
    }
  }

  // Reliable keyless fallback: Wikimedia Geosearch nearby Barcelona landmarks & points of interest
  try {
    const wikiGeoUrl = `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}|${lng}&gsradius=900&gslimit=8&format=json&origin=*`;
    const d = await fetchJsonWithTimeout(wikiGeoUrl, 6000);
    const places = (d?.query?.geosearch || []).map(item => ({
      name: item.title,
      kind: 'Nearby Landmark',
      cuisine: null,
      lat: item.lat,
      lng: item.lon,
      dist: Math.round(item.dist),
      source: 'Wikipedia Geo'
    }));
    if (places.length) {
      nearbyCache.set(spotId, places);
      return places;
    }
  } catch {
    // ignore
  }
  return [];
}
