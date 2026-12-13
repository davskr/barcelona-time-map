// Barcelona 2D/3D Illustrative Five-Zone, Area-Type, Live Clock & Concierge Controller

import {
  ZONES,
  SPOTS,
  AREA_TYPES,
  AREA_DISTRICTS,
  HOME_LOCATION,
  SEASONS,
  PRESETS,
  evaluateZone,
  evaluateAreaType,
  getDaylightState,
  getTimeBrief,
  formatHour,
  formatHour12
} from './data.js?v=22';
import {
  WEEKDAYS,
  VIBE_OPTIONS,
  SETTING_OPTIONS,
  getBarcelonaLiveTime,
  getConciergeRecommendations,
  getTransitFromLaPau,
  getMenuInsights,
  getInitialChatPrompts,
  handlePlanConversation,
  getCityHeatRankings,
  getSpotHeatInfo,
  getZoneSparkline,
  ZONE_TELEMETRY
} from './concierge.js?v=22';
import {
  liveProviders,
  fetchAllLiveProviders,
  getNearbyBicingSummary,
  fetchSpotWikiSummary,
  fetchNearbyOsmPlaces,
  buildGoogleMapsPlaceUrl,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsMultiStopUrl,
  buildGoogleStreetViewUrl,
  buildAppleMapsDirectionsUrl
} from './providers.js?v=22';
import {
  getSavedGeminiKey,
  saveGeminiKey,
  hasGeminiKey,
  askGeminiConcierge
} from './gemini-chat.js?v=22';
import {
  VETTED_CATEGORIES,
  VETTED_SPOTS,
  ACTIVITY_TO_VETTED,
  getVettedForZone,
  getVettedNearSpot,
  buildVettedGoogleMapsUrl,
  estimateVenueTransitFromLaPau,
  evaluateVettedSpotNow,
  buildUserRouteGoogleMapsUrl
} from './vetted-spots.js?v=22';
import { IllustratedMap } from './map-illustrated.js?v=22';
import { LiveStreetMap } from './map-leaflet.js?v=22';

const initialLive = getBarcelonaLiveTime();
const isEmbeddedPhone = new URLSearchParams(window.location.search).get('embedded') === 'phone';
if (isEmbeddedPhone) {
  document.documentElement.classList.add('is-embedded-phone');
}
const isMobileViewport = () => isEmbeddedPhone || window.matchMedia('(max-width: 900px)').matches;

const ROUTE_STORAGE_KEY = 'bcn_map_saved_route_v1';
function loadSavedRoute() {
  try {
    const raw = JSON.parse(localStorage.getItem(ROUTE_STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter(id => VETTED_SPOTS.some(v => v.id === id)) : [];
  } catch { return []; }
}
function persistSavedRoute(ids) {
  try { localStorage.setItem(ROUTE_STORAGE_KEY, JSON.stringify(ids)); } catch {}
}

const state = {
  isLive: true,
  liveClockStr: initialLive.exactClock,
  dayIndex: initialLive.dayIndex,   // 0=Mon .. 6=Sun
  dayType: initialLive.dayType,     // 'workweek' | 'weekend'
  season: initialLive.season,       // 'winter' | 'summer'
  hour: initialLive.hour,           // 6.0 .. 23.5
  mapView: 'illustrated',           // 'illustrated' | 'street'
  is3D: false,
  sidebarTab: 'zones',              // 'zones' | 'vetted' | 'insights'
  vettedCategory: 'all',
  vettedZone: 'all',
  vettedSearch: '',
  vettedSortBestNow: true,
  zoneVettedCat: 'all',
  selectedVettedId: null,
  userRouteIds: loadSavedRoute(),
  routeDrawerOpen: false,
  cmdOpen: false,
  cmdQuery: '',
  cmdActiveIndex: 0,
  selectedZoneId: null,
  zoneActivityFilter: null,         // null | 'tourist' | 'culture' | 'shopping' | 'dining' | 'parks' | 'active'
  selectedSpotId: null,
  selectedAreaTypeId: null,
  selectedHome: false,
  activeAreaTypes: new Set(AREA_TYPES.map(a => a.id)),
  showHeatRadar: true,
  showClusters: false,
  streetProvider: 'osm',            // 'osm' | 'satellite' | 'topo'
  spotWiki: {},                     // spotId -> wiki summary
  spotNearby: {},                   // spotId -> { loading, places }
  filterPrimeOnly: false,
  showCadence: false,
  isPlaying: false,
  playTimer: null,
  liveTimer: null,
  // Mobile bottom sheet: null | 'time' | 'guide' | 'zones'
  mobileSheet: null,
  // Start Guide collapsed so 100% of the Barcelona map (Montjuïc -> La Pau) is unobstructed on load
  assistantOpen: false,
  guideMode: 'quick',               // 'quick' | 'chat'
  activePlan: null,                 // multi-stop plan drawn on map from Plan Chat
  chatHistory: [],                  // [{ role: 'bot'|'user', text, thoughts?, plan?, poweredBy? }]
  chatPrompts: [],
  chatThinking: false,
  showGeminiKeyBar: false,
  assistant: {
    vibe: 'any',
    setting: 'solo',
    energy: 3,
    crowdTolerance: 2,
    transitEffort: 2
  }
};

const ENERGY_LABELS = { 1: 'Very Chill', 2: 'Easygoing', 3: 'Balanced', 4: 'Active', 5: 'Full Send' };
const CROWD_LABELS = { 1: 'Quiet Only', 2: 'Low Friction', 3: 'Moderate', 4: 'Lively', 5: 'Love Buzz' };
const TRANSIT_LABELS = { 1: 'Right Here', 2: 'Nearby', 3: 'Short Ride', 4: 'Hill / Outer', 5: 'Worth Trek' };

const ACTIVITY_ORDER = ['coffee', 'dining', 'tourist', 'culture', 'shopping', 'parks', 'active'];
const ACTIVITY_EMOJI = {
  coffee: '☕',
  tourist: '🏛️',
  culture: '🎭',
  shopping: '🛍️',
  dining: '🍽️',
  parks: '🌿',
  active: '🏃'
};

function getZoneActivityGroups(zoneId) {
  const zoneSpots = SPOTS.filter(s => s.zone === zoneId);
  return ACTIVITY_ORDER
    .map(id => {
      const meta = AREA_TYPES.find(a => a.id === id);
      const spots = zoneSpots.filter(s => s.areaType === id);
      return meta ? { ...meta, emoji: ACTIVITY_EMOJI[id] || '', spots, count: spots.length } : null;
    })
    .filter(g => g && g.count > 0);
}

const el = {
  illustratedContainer: document.getElementById('illustrated-map'),
  leafletContainer: document.getElementById('leaflet-map'),
  compassWidget: document.getElementById('compass-widget'),
  compassDial: document.getElementById('compass-dial'),
  orientationCaption: document.getElementById('map-orientation-caption'),
  btnView2D: document.getElementById('btn-view-2d'),
  btnView3D: document.getElementById('btn-view-3d'),
  btnViewStreet: document.getElementById('btn-view-street'),
  btnQuick3D: document.getElementById('btn-quick-3d'),
  orbitControls: document.getElementById('orbit-controls'),
  btnOrbitLeft: document.getElementById('btn-orbit-left'),
  btnOrbitRight: document.getElementById('btn-orbit-right'),
  btnToggleHeat: document.getElementById('btn-toggle-heat'),
  btnLayersMenu: document.getElementById('btn-layers-menu'),
  layersPopover: document.getElementById('layers-popover'),
  layersActiveDot: document.getElementById('layers-active-dot'),
  btnToggleClusters: document.getElementById('btn-toggle-clusters'),
  btnToggleCadence: document.getElementById('btn-toggle-cadence'),
  btnWeatherPill: document.getElementById('btn-weather-pill'),
  btnCmdK: document.getElementById('btn-cmd-k'),
  cmdModal: document.getElementById('cmd-palette-modal'),
  cmdInput: document.getElementById('cmd-input'),
  cmdResults: document.getElementById('cmd-results'),
  routeFabPill: document.getElementById('route-fab-pill'),
  routeDrawer: document.getElementById('route-drawer'),
  streetProviderBar: document.getElementById('street-provider-bar'),
  btnOpenGmapsView: document.getElementById('btn-open-gmaps-view'),
  btnTogglePrime: document.getElementById('btn-toggle-prime'),
  btnOpenMatrix: document.getElementById('btn-open-matrix'),
  btnPhoneMode: document.getElementById('btn-phone-mode'),
  phoneOverlay: document.getElementById('phone-mode-overlay'),
  phoneIframe: document.getElementById('phone-iframe'),
  iphoneStatusClock: document.getElementById('iphone-status-clock'),
  iphoneShareUrl: document.getElementById('iphone-share-url'),
  btnCopyIphoneUrl: document.getElementById('btn-copy-iphone-url'),
  btnReloadPhone: document.getElementById('btn-reload-phone'),
  btnExitPhone: document.getElementById('btn-exit-phone'),
  timeDock: document.querySelector('.time-dock'),
  inspectorPanel: document.getElementById('inspector-panel'),
  btnCloseMobileSidebar: document.getElementById('btn-close-mobile-sidebar'),
  btnCloseMobileTime: document.getElementById('btn-close-mobile-time'),
  mobBtnOrbit: document.getElementById('mob-btn-orbit'),
  mobBtnReset: document.getElementById('mob-btn-reset'),
  mobileSpotCard: document.getElementById('mobile-spot-card'),
  mobBtnTime: document.getElementById('mob-btn-time'),
  mobBtnGuide: document.getElementById('mob-btn-guide'),
  mobBtnZones: document.getElementById('mob-btn-zones'),
  mobBtnHome: document.getElementById('mob-btn-home'),
  mobClockLabel: document.getElementById('mob-clock-label'),
  areaTypeBar: document.getElementById('area-type-bar'),
  zoneFocusBanner: document.getElementById('zone-focus-banner'),
  btnZoomIn: document.getElementById('btn-zoom-in'),
  btnZoomOut: document.getElementById('btn-zoom-out'),
  btnZoomReset: document.getElementById('btn-zoom-reset'),
  zoomSlider: document.getElementById('zoom-slider'),
  zoomReadout: document.getElementById('zoom-readout'),
  btnPlay: document.getElementById('btn-play'),
  playIcon: document.getElementById('play-icon'),
  btnLiveToggle: document.getElementById('btn-live-toggle'),
  clock24h: document.getElementById('clock-24h'),
  clock12h: document.getElementById('clock-12h'),
  lightBadge: document.getElementById('light-badge'),
  sunsetNote: document.getElementById('sunset-note'),
  weekdayStrip: document.getElementById('weekday-strip'),
  btnWinter: document.getElementById('btn-season-winter'),
  btnSummer: document.getElementById('btn-season-summer'),
  timeSlider: document.getElementById('time-slider'),
  skyBar: document.getElementById('scrubber-sky-bar'),
  solarMarkers: document.getElementById('solar-markers'),
  solarDots: document.getElementById('scrubber-solar-dots'),
  presetsRow: document.getElementById('presets-row'),
  briefWindow: document.getElementById('brief-window'),
  briefHeadline: document.getElementById('brief-headline'),
  briefDetail: document.getElementById('brief-detail'),
  selectionDetail: document.getElementById('selection-detail-container'),
  sidebarRootNav: document.getElementById('sidebar-root-nav'),
  sidebarDrillBar: document.getElementById('sidebar-drill-bar'),
  sidebarRootBody: document.getElementById('sidebar-root-body'),
  panelScroll: document.getElementById('panel-scroll'),
  tabZones: document.getElementById('tab-zones'),
  tabVetted: document.getElementById('tab-vetted'),
  tabInsights: document.getElementById('tab-insights'),
  zonesList: document.getElementById('zones-list'),
  vettedPanel: document.getElementById('vetted-panel'),
  insightsPanel: document.getElementById('insights-panel'),
  guideTabQuick: document.getElementById('guide-tab-quick'),
  guideTabChat: document.getElementById('guide-tab-chat'),
  assistantQuickView: document.getElementById('assistant-quick-view'),
  assistantChatView: document.getElementById('assistant-chat-view'),
  chatMessages: document.getElementById('chat-messages'),
  chatPrompts: document.getElementById('chat-prompts'),
  chatForm: document.getElementById('chat-form'),
  chatInput: document.getElementById('chat-input'),
  chatSendBtn: document.getElementById('chat-send-btn'),
  geminiEngineBadge: document.getElementById('gemini-engine-badge'),
  btnGeminiKey: document.getElementById('btn-gemini-key'),
  geminiKeyForm: document.getElementById('gemini-key-form'),
  geminiKeyInput: document.getElementById('gemini-key-input'),
  matrixModal: document.getElementById('matrix-modal'),
  matrixBody: document.getElementById('matrix-body'),
  matrixSubtitle: document.getElementById('matrix-subtitle'),
  btnCloseMatrix: document.getElementById('btn-close-matrix'),
  // Assistant DOM
  assistantWidget: document.getElementById('assistant-widget'),
  btnAssistantFab: document.getElementById('btn-assistant-fab'),
  btnAssistantMinimize: document.getElementById('btn-assistant-minimize'),
  btnAssistantLive: document.getElementById('btn-assistant-live'),
  assistantTimeTag: document.getElementById('assistant-time-tag'),
  assistantGreeting: document.getElementById('assistant-greeting'),
  assistantCaveat: document.getElementById('assistant-caveat'),
  assistantVibes: document.getElementById('assistant-vibes'),
  assistantSettings: document.getElementById('assistant-settings'),
  slEnergy: document.getElementById('sl-energy'),
  slCrowd: document.getElementById('sl-crowd'),
  slTransit: document.getElementById('sl-transit'),
  lblEnergy: document.getElementById('lbl-energy'),
  lblCrowd: document.getElementById('lbl-crowd'),
  lblTransit: document.getElementById('lbl-transit'),
  assistantRecs: document.getElementById('assistant-recs')
};

const callbacks = {
  onSelectHome() {
    state.selectedHome = true;
    state.selectedSpotId = null;
    state.selectedVettedId = null;
    state.selectedZoneId = null;
    state.zoneActivityFilter = null;
    state.zoneVettedCat = 'all';
    state.selectedAreaTypeId = null;
    state.activeAreaTypes = new Set(AREA_TYPES.map(a => a.id));
    if (state.mapView === 'illustrated') {
      illustratedMap.focusPoint(HOME_LOCATION.lat, HOME_LOCATION.lng, state.is3D ? 1.45 : 1.35);
    } else {
      streetMap.focusPoint(HOME_LOCATION.lat, HOME_LOCATION.lng, 14);
    }
    if (isMobileViewport()) {
      state.mobileSheet = null;
      state.assistantOpen = false;
    }
    render();
  },
  onSelectZone(zoneId, { fromSidebar = false } = {}) {
    const nextZone = state.selectedZoneId === zoneId ? null : zoneId;
    state.selectedHome = false;
    state.selectedSpotId = null;
    state.selectedVettedId = null;
    state.selectedAreaTypeId = null;
    state.selectedZoneId = nextZone;
    state.zoneActivityFilter = null;
    state.zoneVettedCat = 'all';
    state.activeAreaTypes = new Set(AREA_TYPES.map(a => a.id));
    if (nextZone) {
      const zone = ZONES.find(z => z.id === nextZone);
      if (zone) {
        if (state.mapView === 'illustrated') {
          illustratedMap.focusPoint(zone.labelAnchor[0], zone.labelAnchor[1], state.is3D ? 1.32 : 1.24);
        } else {
          streetMap.focusPoint(zone.labelAnchor[0], zone.labelAnchor[1], 13.5);
        }
      }
      if (isMobileViewport()) {
        // Show floating activity focus prompt directly on map unless user is browsing inside the Zones sheet
        state.mobileSheet = fromSidebar ? 'zones' : null;
        state.assistantOpen = false;
      }
    }
    render();
  },
  onSelectSpot(spotId) {
    const spot = SPOTS.find(s => s.id === spotId);
    if (!spot) return;
    state.selectedHome = false;
    state.selectedSpotId = spotId;
    state.selectedVettedId = null;
    if (state.selectedZoneId !== spot.zone) {
      state.zoneActivityFilter = null;
      state.zoneVettedCat = 'all';
    }
    state.selectedZoneId = spot.zone;
    state.selectedAreaTypeId = null;
    if (state.mapView === 'illustrated') {
      illustratedMap.focusPoint(spot.lat, spot.lng, state.is3D ? 1.52 : 1.42);
    } else {
      streetMap.focusPoint(spot.lat, spot.lng, 15);
    }
    if (isMobileViewport()) {
      state.mobileSheet = null;
      state.assistantOpen = false;
    }
    // Kick off live Wikipedia public summary lookup
    if (!(spotId in state.spotWiki)) {
      state.spotWiki[spotId] = 'loading';
      fetchSpotWikiSummary(spotId, spot.name).then(summary => {
        state.spotWiki[spotId] = summary;
        if (state.selectedSpotId === spotId) render();
      });
    }
    render();
  },
  onClearSelection() {
    if (state.selectedZoneId || state.selectedSpotId || state.selectedVettedId || state.selectedAreaTypeId || state.selectedHome || state.zoneActivityFilter) {
      state.selectedHome = false;
      state.selectedZoneId = null;
      state.zoneActivityFilter = null;
      state.zoneVettedCat = 'all';
      state.selectedSpotId = null;
      state.selectedVettedId = null;
      state.selectedAreaTypeId = null;
      state.activeAreaTypes = new Set(AREA_TYPES.map(a => a.id));
      render();
    }
  },
  onSelectVetted(venueId) {
    const v = VETTED_SPOTS.find(item => item.id === venueId);
    if (!v) return;
    state.selectedHome = false;
    state.selectedSpotId = null;
    state.selectedAreaTypeId = null;
    state.selectedVettedId = v.id;
    state.selectedZoneId = v.zone;
    if (state.mapView === 'illustrated') {
      illustratedMap.focusPoint(v.lat, v.lng, Math.max(illustratedMap.targetCamera.zoom, state.is3D ? 3.2 : 3.0));
    } else {
      streetMap.focusPoint(v.lat, v.lng, 16);
    }
    if (isMobileViewport()) {
      state.mobileSheet = 'zones';
      state.assistantOpen = false;
    }
    if (el.panelScroll) el.panelScroll.scrollTop = 0;
    render();
  },
  onCameraChange({ is3D, bearing, zoom }) {
    if (el.compassDial) {
      const deg = (bearing * 180) / Math.PI;
      el.compassDial.setAttribute('transform', `rotate(${deg.toFixed(1)})`);
    }
    if (typeof zoom === 'number') {
      syncZoomUi(zoom);
    }
    if (state.is3D !== is3D) {
      state.is3D = is3D;
      syncViewButtons();
    }
  }
};

const MIN_ZOOM = 0.70;
const MAX_ZOOM = 16.0;
function zoomFromSlider(val) {
  return MIN_ZOOM * Math.pow(MAX_ZOOM / MIN_ZOOM, val / 100);
}
function sliderFromZoom(z) {
  const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z));
  return (Math.log(clamped / MIN_ZOOM) / Math.log(MAX_ZOOM / MIN_ZOOM)) * 100;
}
function syncZoomUi(zoom) {
  if (el.zoomSlider && document.activeElement !== el.zoomSlider) {
    el.zoomSlider.value = sliderFromZoom(zoom).toFixed(1);
  }
  if (el.zoomReadout) {
    const label = zoom >= 10 ? `${zoom.toFixed(0)}×` : `${zoom.toFixed(1)}×`;
    el.zoomReadout.textContent = label;
    el.zoomReadout.classList.toggle('is-street', zoom >= 2.3);
    el.zoomReadout.title = zoom >= 3.6 ? `Street Level (${label}) — All 84 vetted venues & street names visible`
      : zoom >= 2.3 ? `Barri Detail (${label}) — Vetted venues & metro stations visible`
      : `City Overview (${label}) — Zoom in for street-level vetted venues`;
  }
}

const illustratedMap = new IllustratedMap(el.illustratedContainer, callbacks);
const streetMap = new LiveStreetMap(el.leafletContainer, callbacks);

function syncToLiveNow() {
  stopPlayback();
  const live = getBarcelonaLiveTime();
  state.isLive = true;
  state.liveClockStr = live.exactClock;
  state.dayIndex = live.dayIndex;
  state.dayType = live.dayType;
  state.season = live.season;
  state.hour = live.hour;
  render();
}

function exitLiveMode() {
  if (state.isLive) {
    state.isLive = false;
  }
}

function initWeekdayStrip() {
  el.weekdayStrip.innerHTML = WEEKDAYS.map(d => `
    <button
      type="button"
      class="day-btn ${d.dayType === 'weekend' ? 'is-weekend' : ''}"
      data-day-idx="${d.idx}"
      title="${d.full} (${d.dayType === 'weekend' ? 'Weekend' : 'Workweek'})"
    >${d.short.slice(0, 2)}</button>
  `).join('');

  el.weekdayStrip.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-day-idx]');
    if (!btn) return;
    exitLiveMode();
    const idx = parseInt(btn.dataset.dayIdx, 10);
    state.dayIndex = idx;
    state.dayType = WEEKDAYS[idx].dayType;
    render();
  });
}

function initPresets() {
  el.presetsRow.innerHTML = PRESETS.map(p => `
    <button class="preset-btn" data-preset="${p.id}" type="button" title="${p.label} (${p.timeRange}): ${p.summary}">
      <span class="preset-title">${p.shortLabel}</span>
    </button>
  `).join('');

  el.presetsRow.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset]');
    if (!btn) return;
    const preset = PRESETS.find(p => p.id === btn.dataset.preset);
    if (!preset) return;
    stopPlayback();
    exitLiveMode();
    state.dayType = preset.dayType;
    state.dayIndex = preset.dayType === 'weekend' ? 5 : 2; // Sat or Wed
    state.hour = preset.hour;
    el.timeSlider.value = String(state.hour);
    render();
  });
}

function initAssistantControls() {
  el.assistantVibes.innerHTML = VIBE_OPTIONS.map(v => `
    <button type="button" class="q-pill" data-vibe="${v.id}">${v.label}</button>
  `).join('');

  el.assistantSettings.innerHTML = SETTING_OPTIONS.map(s => `
    <button type="button" class="q-pill" data-setting="${s.id}">${s.label}</button>
  `).join('');

  el.assistantVibes.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-vibe]');
    if (!btn) return;
    state.assistant.vibe = btn.dataset.vibe;
    renderAssistant();
  });

  el.assistantSettings.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-setting]');
    if (!btn) return;
    state.assistant.setting = btn.dataset.setting;
    renderAssistant();
  });

  el.slEnergy.addEventListener('input', (e) => {
    state.assistant.energy = parseInt(e.target.value, 10);
    renderAssistant();
  });
  el.slCrowd.addEventListener('input', (e) => {
    state.assistant.crowdTolerance = parseInt(e.target.value, 10);
    renderAssistant();
  });
  el.slTransit.addEventListener('input', (e) => {
    state.assistant.transitEffort = parseInt(e.target.value, 10);
    renderAssistant();
  });

  el.assistantRecs.addEventListener('click', (e) => {
    const card = e.target.closest('[data-rec-spot]');
    if (!card) return;
    const spotId = card.dataset.recSpot;
    // Ensure its area type isn't filtered out
    const spot = SPOTS.find(s => s.id === spotId);
    if (spot && !state.activeAreaTypes.has(spot.areaType)) {
      state.activeAreaTypes.add(spot.areaType);
    }
    callbacks.onSelectSpot(spotId);
  });
}

function renderInsightsPanel(heatRankings) {
  const ins = getMenuInsights({
    dayIndex: state.dayIndex,
    dayType: state.dayType,
    season: state.season,
    hour: state.hour
  });
  const w = liveProviders.weather;
  const mar = liveProviders.marine;
  const air = liveProviders.airQuality;
  const homeBicing = getNearbyBicingSummary(HOME_LOCATION.lat, HOME_LOCATION.lng, 550);

  const heatBoardHtml = `
    <div class="insight-card">
      <div class="insight-title">
        <span>🔥 City Social Heat Radar (Live Rank)</span>
        <span style="color:#f97316;">Yellow → Red</span>
      </div>
      ${heatRankings.slice(0, 6).map(h => `
        <button type="button" class="heat-rank-row" data-insight-spot="${h.spotId}">
          <div style="display:flex; align-items:center; gap:8px; min-width:0;">
            <span class="heat-rank-pill" style="background:${h.heat.hex}; color:${h.heat.tier === 'yellow' ? '#14191f' : '#ffffff'};">#${h.rank}</span>
            <div style="min-width:0;">
              <div style="font-size:12px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${h.name}</div>
              <div style="font-size:10px; color:var(--text-muted);">${h.heat.label} (${h.score}/100) · Zone ${h.zone} · ${h.transit.mins}m ${h.transit.line}</div>
            </div>
          </div>
          <span style="font-weight:700; color:${h.heat.hex};">→</span>
        </button>
      `).join('')}
    </div>
  `;

  const liveFeedsHtml = `
    <div class="insight-card">
      <div class="insight-title">
        <span>Live Public Data Feeds</span>
        <span class="status-pill status-prime">${w ? 'Connected' : 'Syncing…'}</span>
      </div>
      <div class="live-feeds-grid">
        <div class="feed-tile">
          <span class="feed-src">Open-Meteo Weather</span>
          <span class="feed-big">${w ? `${w.icon} ${w.temp}°C` : '—'}</span>
          <span class="feed-sub">${w ? `${w.condition} · Wind ${w.windKmh} km/h` : 'Loading live sky…'}</span>
        </div>
        <div class="feed-tile">
          <span class="feed-src">Mediterranean Marine</span>
          <span class="feed-big">${mar && mar.seaTemp ? `🌊 ${mar.seaTemp}°C` : '—'}</span>
          <span class="feed-sub">${mar && mar.waveM ? `Waves ${mar.waveM}m off coast` : 'Loading sea data…'}</span>
        </div>
        <div class="feed-tile">
          <span class="feed-src">Air Quality & UV</span>
          <span class="feed-big">${air && air.aqi != null ? `${air.aqiLabel} (${air.aqi})` : '—'}</span>
          <span class="feed-sub">${air ? `PM2.5 ${air.pm25 ?? '—'} · UV ${air.uv ?? '—'}` : 'Loading EAQI…'}</span>
        </div>
        <div class="feed-tile">
          <span class="feed-src">CityBikes · Bicing La Pau</span>
          <span class="feed-big">${homeBicing ? `🚲 ${homeBicing.totalBikes} bikes` : liveProviders.status.bicing === 'loading' ? '…' : '—'}</span>
          <span class="feed-sub">${homeBicing ? `${homeBicing.totalEbikes} e-bikes · ${homeBicing.totalSlots} docks (${homeBicing.closest.dist}m)` : 'Live dock count'}</span>
        </div>
      </div>
      ${w && w.sunset ? `
        <div style="margin-top:8px; font-family:var(--font-mono); font-size:10px; color:var(--text-muted);">
          Today’s real sun: Sunrise ${w.sunrise?.label || '—'} · Sunset ${w.sunset?.label || '—'} · Rain chance ${w.rainChance}%
        </div>
      ` : ''}
    </div>
  `;

  el.insightsPanel.innerHTML = heatBoardHtml + liveFeedsHtml + `
    <div class="insight-card">
      <div class="insight-title">
        <span>Daylight & Access Clocks</span>
        <span class="status-pill status-${ins.daylightTone}">${ins.dayFull}</span>
      </div>
      <div style="font-size:12.5px; font-weight:700; color:var(--text-primary);">${ins.daylightStatus}</div>
      <div class="gate-grid">
        ${ins.gates.map(g => `
          <div class="gate-item">
            <span class="gate-label">${g.label}</span>
            <span class="gate-val status-${g.tone}" style="background:transparent; padding:0;">${g.value}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="insight-card">
      <div class="insight-title">
        <span>Best Right Now from La Pau</span>
        <span>L4 vs L2</span>
      </div>
      ${ins.metroCompare.map(m => m.best ? `
        <button type="button" class="metro-row-btn" data-insight-spot="${m.best.spot.id}">
          <div style="display:flex; align-items:center; gap:8px; min-width:0;">
            <span class="metro-badge" style="background:${m.color}">${m.line}</span>
            <div style="min-width:0;">
              <div style="font-size:12px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${m.best.spot.name}</div>
              <div style="font-size:10.5px; color:var(--text-muted);">${m.best.transit.mins} min · ${m.best.ev.statusLabel}</div>
            </div>
          </div>
          <span style="font-weight:700; color:${m.color};">→</span>
        </button>
      ` : '').join('')}
    </div>

    <div class="insight-card">
      <div class="insight-title">
        <span>Next 3-Hour Shift Radar</span>
        <span>Click to preview</span>
      </div>
      ${ins.forecast.map(f => `
        <button type="button" class="forecast-btn" data-jump-hour="${f.hour}">
          <span style="font-family:var(--font-mono); font-size:10px; font-weight:700; color:#14b8a6;">${f.offsetLabel}</span>
          <span style="font-size:11.5px; color:var(--text-secondary);">${f.summary}</span>
        </button>
      `).join('')}
    </div>

    <div class="insight-card">
      <div class="insight-title">
        <span>Smart Pairings Right Now</span>
        <span>La Pau Base</span>
      </div>
      ${ins.pairings.map(p => `
        <button type="button" class="metro-row-btn" data-insight-spot="${p.spotId}">
          <div>
            <div style="font-size:12px; font-weight:700;">${p.title}</div>
            <div style="font-size:10.5px; color:var(--text-muted);">${p.route}</div>
          </div>
          <span style="font-family:var(--font-mono); font-size:10px; font-weight:700; color:#f43f5e; white-space:nowrap;">${p.mins}</span>
        </button>
      `).join('')}
    </div>
  `;
}

function initChatConversation() {
  const wd = WEEKDAYS[state.dayIndex];
  state.chatPrompts = getInitialChatPrompts({ dayType: state.dayType, season: state.season, hour: state.hour });
  state.chatHistory = [
    {
      role: 'bot',
      text: `Hey! I’m Oriol powered by Gemini Thinking. It’s ${wd.full} ${state.isLive ? state.liveClockStr : formatHour(state.hour)} — ask me for a Barcelona plan from La Pau (or tap a prompt below) and I’ll think through daylight, weather, crowds & metro times to map a 2–3 stop route with Google Maps links.`
    }
  ];
}

async function sendChatMessage(rawText) {
  const text = rawText.trim();
  if (!text || state.chatThinking) return;

  state.chatHistory.push({ role: 'user', text });
  state.chatThinking = true;
  renderChatView();
  if (el.chatMessages) el.chatMessages.scrollTop = el.chatMessages.scrollHeight;

  const res = await askGeminiConcierge({
    userText: text,
    chatHistory: state.chatHistory.slice(0, -1),
    context: { dayIndex: state.dayIndex, dayType: state.dayType, season: state.season, hour: state.hour },
    currentPlan: state.activePlan
  });

  state.chatThinking = false;
  state.activePlan = res.plan;
  state.chatPrompts = res.followUps;
  state.chatHistory.push({
    role: 'bot',
    text: res.reply,
    thoughts: res.thoughts,
    plan: res.plan,
    poweredBy: res.poweredBy
  });

  if (res.plan?.stops?.[0] && state.mapView === 'illustrated') {
    illustratedMap.focusPoint(res.plan.stops[0].spot.lat, res.plan.stops[0].spot.lng, state.is3D ? 1.24 : 1.16);
  }
  render();
  setTimeout(() => {
    if (el.chatMessages) el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
  }, 30);
}

function renderChatView() {
  if (!state.chatHistory.length) initChatConversation();

  const connected = hasGeminiKey();
  if (el.geminiEngineBadge) {
    el.geminiEngineBadge.textContent = connected ? '✦ Gemini 2.5 Flash · Thinking' : '✦ Instant Planner (Add Gemini Key)';
    el.geminiEngineBadge.classList.toggle('is-connected', connected);
  }
  if (el.btnGeminiKey) {
    el.btnGeminiKey.textContent = connected ? 'Key Saved ✓' : 'Connect Gemini Key';
  }
  if (el.geminiKeyForm) {
    el.geminiKeyForm.classList.toggle('is-hidden', !state.showGeminiKeyBar);
  }
  if (el.chatSendBtn) {
    el.chatSendBtn.disabled = state.chatThinking;
  }

  const msgsHtml = state.chatHistory.map(m => {
    if (m.role === 'user') {
      return `<div class="chat-msg chat-msg-user">${m.text}</div>`;
    }
    const thoughtsHtml = m.thoughts ? `
      <details class="thinking-details">
        <summary>✦ ${m.poweredBy === 'gemini' ? 'Gemini Thinking Process' : 'Local Reasoning'} ▾</summary>
        <div class="thinking-body">${m.thoughts}</div>
      </details>
    ` : '';
    const planHtml = m.plan ? `
      <div class="plan-timeline">
        <div class="plan-timeline-head">
          <span>${m.plan.title}</span>
          <div style="display:flex; gap:4px; align-items:center;">
            <a class="mini-pill-btn" href="${buildGoogleMapsMultiStopUrl(m.plan.stops)}" target="_blank" rel="noopener noreferrer" style="padding:2px 7px; font-size:9px; text-decoration:none; color:#38bdf8; border-color:rgba(56,189,248,0.45);">Full Route ↗</a>
            <button type="button" class="mini-pill-btn" data-action="clear-plan" style="padding:2px 7px; font-size:9px;">Clear</button>
          </div>
        </div>
        ${m.plan.stops.map(st => `
          <div class="plan-stop-btn" data-plan-spot="${st.spot.id}" data-plan-hour="${st.hour}" role="button" tabindex="0">
            <span class="plan-step-num">${st.step}</span>
            <div style="flex:1; min-width:0;">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
                <span class="plan-stop-meta">${st.timeLabel} · ${st.zone.code} · ${st.transit.mins}m ${st.transit.line}</span>
                <a class="mini-gmaps-link" href="${buildGoogleMapsDirectionsUrl(st.spot.lat, st.spot.lng, 'transit')}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">Maps ↗</a>
              </div>
              <div class="plan-stop-name">${st.spot.name}</div>
              <div class="plan-stop-note">${st.note}</div>
            </div>
          </div>
        `).join('')}
      </div>
    ` : '';
    return `<div class="chat-msg chat-msg-bot">${thoughtsHtml}<p>${m.text}</p>${planHtml}</div>`;
  }).join('');

  const thinkingHtml = state.chatThinking ? `
    <div class="thinking-bubble">
      <span class="sparkle-spin">✦</span>
      <span>${connected ? 'Gemini 2.5 is thinking about Barcelona right now…' : 'Thinking through daylight, weather & La Pau metro…'}</span>
    </div>
  ` : '';

  el.chatMessages.innerHTML = msgsHtml + thinkingHtml;

  el.chatPrompts.innerHTML = state.chatPrompts.map(p => `
    <button type="button" class="chat-prompt-chip" data-chat-prompt="${p.replace(/"/g, '&quot;')}">${p}</button>
  `).join('');
}

function renderAssistant() {
  const showGuide = isMobileViewport() ? state.mobileSheet === 'guide' : state.assistantOpen;
  el.assistantWidget.classList.toggle('is-hidden', !showGuide);
  el.btnAssistantFab.classList.toggle('is-open', state.assistantOpen);
  el.btnAssistantFab.setAttribute('aria-expanded', String(showGuide));

  el.guideTabQuick.classList.toggle('is-active', state.guideMode === 'quick');
  el.guideTabChat.classList.toggle('is-active', state.guideMode === 'chat');
  el.guideTabQuick.setAttribute('aria-selected', String(state.guideMode === 'quick'));
  el.guideTabChat.setAttribute('aria-selected', String(state.guideMode === 'chat'));
  el.assistantQuickView.classList.toggle('is-hidden', state.guideMode !== 'quick');
  el.assistantChatView.classList.toggle('is-hidden', state.guideMode !== 'chat');

  if (state.guideMode === 'chat') {
    renderChatView();
  }

  // Hide compass gently only when assistant is open on desktop so they never touch
  el.compassWidget.classList.toggle('is-hidden', state.mapView !== 'illustrated' || state.assistantOpen);

  // Sync pill & slider UI
  el.assistantVibes.querySelectorAll('[data-vibe]').forEach(b => {
    b.classList.toggle('is-active', b.dataset.vibe === state.assistant.vibe);
  });
  el.assistantSettings.querySelectorAll('[data-setting]').forEach(b => {
    b.classList.toggle('is-active', b.dataset.setting === state.assistant.setting);
  });

  el.slEnergy.value = String(state.assistant.energy);
  el.slCrowd.value = String(state.assistant.crowdTolerance);
  el.slTransit.value = String(state.assistant.transitEffort);
  el.lblEnergy.textContent = ENERGY_LABELS[state.assistant.energy];
  el.lblCrowd.textContent = CROWD_LABELS[state.assistant.crowdTolerance];
  el.lblTransit.textContent = TRANSIT_LABELS[state.assistant.transitEffort];

  el.btnAssistantLive.classList.toggle('is-live', state.isLive);

  const result = getConciergeRecommendations({
    dayIndex: state.dayIndex,
    dayType: state.dayType,
    season: state.season,
    hour: state.hour,
    isLive: state.isLive,
    ...state.assistant
  });

  el.assistantTimeTag.textContent = state.isLive
    ? `LIVE · ${WEEKDAYS[state.dayIndex].short} ${state.liveClockStr}`
    : result.timeTag;
  el.assistantGreeting.textContent = result.greeting;

  if (result.caveat) {
    el.assistantCaveat.textContent = result.caveat;
    el.assistantCaveat.classList.remove('is-hidden');
  } else if (liveProviders.weather?.isRaining) {
    el.assistantCaveat.textContent = `Live Weather (${liveProviders.weather.icon} ${liveProviders.weather.condition}, ${liveProviders.weather.temp}°C): consider covered markets, museums, or cozy village cafés.`;
    el.assistantCaveat.classList.remove('is-hidden');
  } else {
    el.assistantCaveat.classList.add('is-hidden');
  }

  el.assistantRecs.innerHTML = result.recommendations.map((rec, i) => `
    <div
      role="button"
      tabindex="0"
      class="rec-card ${i === 0 ? 'is-top-pick' : ''}"
      style="--rec-color: ${rec.area.color}"
      data-rec-spot="${rec.spot.id}"
    >
      <div class="rec-top">
        <div class="rec-badges">
          <span class="rec-rank" style="background: ${rec.area.color}">${i === 0 ? 'Top Pick' : `#${i + 1}`}</span>
          <span class="rec-tag">${rec.zone.code} · ${rec.area.label}</span>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          <span class="rec-match">${rec.matchPct}%</span>
          <a class="mini-gmaps-link" href="${buildGoogleMapsDirectionsUrl(rec.spot.lat, rec.spot.lng, 'transit')}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">Maps ↗</a>
        </div>
      </div>
      <div class="rec-name">${rec.spot.name}</div>
      <div class="rec-why">${rec.whyNow}</div>
    </div>
  `).join('');
}

function renderAreaTypeBar() {
  // Cohesive Unified Bar: When a Zone is loaded on desktop, this single bar morphs cleanly into the Zone Activity Focus Bar!
  if (state.selectedZoneId && !isMobileViewport()) {
    const zone = ZONES.find(z => z.id === state.selectedZoneId);
    if (zone) {
      const groups = getZoneActivityGroups(zone.id);
      const totalCount = groups.reduce((acc, g) => acc + g.count, 0);
      const activeGroup = state.zoneActivityFilter ? groups.find(g => g.id === state.zoneActivityFilter) : null;
      el.areaTypeBar.classList.add('is-zone-scoped');
      el.areaTypeBar.style.borderColor = activeGroup ? activeGroup.color : zone.color;
      el.areaTypeBar.innerHTML = `
        <button type="button" class="atb-zone-chip" style="--zone-tint:color-mix(in srgb, ${zone.color} 18%, transparent);" data-atb-action="clear-zone" title="Exit ${zone.name} focus">
          <span class="atb-zone-letter" style="background:${zone.color}">${zone.id}</span>
          <span>${zone.name}</span>
          <span style="opacity:0.65; font-size:10px;">✕</span>
        </button>
        <span class="atb-sep" aria-hidden="true"></span>
        <button type="button" class="area-pill ${!state.zoneActivityFilter ? 'is-active' : ''}" data-area-filter="all">
          All (${totalCount})
        </button>
        ${groups.map(g => {
          const isOn = state.zoneActivityFilter === g.id;
          return `
            <button
              type="button"
              class="area-pill ${isOn ? 'is-active' : ''}"
              style="${isOn ? `--pill-bg:${g.color}; --pill-fg:#ffffff;` : ''}"
              data-area-filter="${g.id}"
              title="Focus on ${g.fullLabel} in ${zone.name}"
            >
              <span>${g.emoji}</span>
              <span>${g.label}</span>
            </button>
          `;
        }).join('')}
        <span class="atb-sep" aria-hidden="true"></span>
        <button type="button" class="zfb-mini-btn zfb-ask-btn" data-atb-action="ask-oriol" title="Ask Oriol for a live plan in ${zone.name}">✦ Plan</button>
      `;
      return;
    }
  }

  el.areaTypeBar.classList.remove('is-zone-scoped');
  el.areaTypeBar.style.borderColor = '';
  const allActive = state.activeAreaTypes.size === AREA_TYPES.length;
  el.areaTypeBar.innerHTML = `
    <button type="button" class="area-pill ${allActive ? 'is-active' : ''}" data-area-filter="all">
      All
    </button>
    ${AREA_TYPES.map(a => {
      const isolated = !allActive && state.activeAreaTypes.has(a.id);
      const em = ACTIVITY_EMOJI[a.id] || '';
      return `
        <button
          type="button"
          class="area-pill ${isolated ? 'is-active' : ''}"
          style="${isolated ? `--pill-bg:${a.color}; --pill-fg:#ffffff;` : ''}"
          data-area-filter="${a.id}"
          title="${a.fullLabel}: ${a.description}"
        >
          <span>${em}</span>
          <span>${a.label}</span>
        </button>
      `;
    }).join('')}
  `;
}

function setZoneActivityFocus(activityId, { closeMobileSheet = false } = {}) {
  if (!state.selectedZoneId) return;
  const zone = ZONES.find(z => z.id === state.selectedZoneId);
  if (!zone) return;

  const clear = !activityId || activityId === 'all' || state.zoneActivityFilter === activityId;
  state.selectedSpotId = null;
  state.selectedVettedId = null;
  state.selectedAreaTypeId = null;
  state.zoneVettedCat = 'all';

  if (clear) {
    state.zoneActivityFilter = null;
    state.activeAreaTypes = new Set(AREA_TYPES.map(a => a.id));
    if (state.mapView === 'illustrated') {
      illustratedMap.focusPoint(zone.labelAnchor[0], zone.labelAnchor[1], state.is3D ? 1.32 : 1.24);
    } else {
      streetMap.focusPoint(zone.labelAnchor[0], zone.labelAnchor[1], 13.5);
    }
  } else {
    state.zoneActivityFilter = activityId;
    state.activeAreaTypes = new Set([activityId]);
    const matching = SPOTS.filter(s => s.zone === zone.id && s.areaType === activityId);
    const coords = matching.map(s => [s.lat, s.lng]);
    if (coords.length) {
      if (state.mapView === 'illustrated') {
        illustratedMap.focusPoints(coords, state.is3D ? 1.52 : 1.44);
      } else {
        streetMap.focusPoints(coords, 14.5);
      }
    }
    if (closeMobileSheet && isMobileViewport()) {
      state.mobileSheet = null;
    }
  }
  render();
}

function renderZoneFocusBanner(evaluations) {
  if (!el.zoneFocusBanner) return;
  const hideForMobileSheet = isMobileViewport() && (state.mobileSheet !== null || state.selectedSpotId || state.selectedHome);
  if (!state.selectedZoneId || hideForMobileSheet) {
    el.zoneFocusBanner.classList.add('is-hidden');
    el.zoneFocusBanner.innerHTML = '';
    return;
  }

  const zone = ZONES.find(z => z.id === state.selectedZoneId);
  if (!zone) return;
  const ev = evaluations[zone.id];
  const groups = getZoneActivityGroups(zone.id);
  const totalCount = groups.reduce((acc, g) => acc + g.count, 0);
  const activeGroup = state.zoneActivityFilter ? groups.find(g => g.id === state.zoneActivityFilter) : null;

  el.zoneFocusBanner.classList.remove('is-hidden');
  el.zoneFocusBanner.style.borderColor = activeGroup ? activeGroup.color : zone.color;
  el.zoneFocusBanner.innerHTML = `
    <div class="zfb-head">
      <div class="zfb-title-group">
        <span class="zfb-zone-dot" style="background:${zone.color}">${zone.id}</span>
        <div class="zfb-title">${zone.name}</div>
      </div>
    </div>
    <span class="zfb-divider" aria-hidden="true"></span>
    <div class="zfb-pills" role="group" aria-label="Focus activity in ${zone.name}">
      <button type="button" class="zfb-pill ${!state.zoneActivityFilter ? 'is-active' : ''}" data-zfb-activity="all">
        All <span class="zfb-count">${totalCount}</span>
      </button>
      ${groups.map(g => {
        const isOn = state.zoneActivityFilter === g.id;
        return `
          <button
            type="button"
            class="zfb-pill ${isOn ? 'is-active' : ''}"
            style="${isOn ? `--zfb-bg:${g.color}; border-color:${g.color};` : `--zfb-dot:${g.color};`}"
            data-zfb-activity="${g.id}"
            title="Focus on ${g.fullLabel} in ${zone.name}"
          >
            <span>${g.emoji}</span>
            <span>${g.label}</span>
          </button>
        `;
      }).join('')}
    </div>
    <div class="zfb-actions">
      <button type="button" class="zfb-mini-btn zfb-ask-btn" data-zfb-action="ask-oriol" title="Ask Oriol for a tailored plan here">✦ Plan</button>
      <button type="button" class="zfb-mini-btn zfb-mob-only" data-zfb-action="open-details">Info</button>
      <button type="button" class="close-small" data-zfb-action="close-zone" aria-label="Clear area focus">✕</button>
    </div>
  `;
}

function toggleAreaTypeFilter(areaId, multi = false) {
  if (state.selectedZoneId && !multi) {
    if (areaId === 'all') {
      setZoneActivityFocus('all');
      return;
    }
    const zoneHasType = SPOTS.some(s => s.zone === state.selectedZoneId && s.areaType === areaId);
    if (zoneHasType) {
      setZoneActivityFocus(areaId);
      return;
    }
  }

  if (areaId === 'all') {
    state.activeAreaTypes = new Set(AREA_TYPES.map(a => a.id));
    state.selectedAreaTypeId = null;
    state.zoneActivityFilter = null;
    render();
    return;
  }

  const allActive = state.activeAreaTypes.size === AREA_TYPES.length;
  if (multi) {
    if (allActive) {
      state.activeAreaTypes = new Set([areaId]);
    } else if (state.activeAreaTypes.has(areaId)) {
      state.activeAreaTypes.delete(areaId);
      if (state.activeAreaTypes.size === 0) {
        state.activeAreaTypes = new Set(AREA_TYPES.map(a => a.id));
      }
    } else {
      state.activeAreaTypes.add(areaId);
    }
  } else {
    if (!allActive && state.activeAreaTypes.size === 1 && state.activeAreaTypes.has(areaId)) {
      state.activeAreaTypes = new Set(AREA_TYPES.map(a => a.id));
      state.selectedAreaTypeId = null;
    } else {
      state.activeAreaTypes = new Set([areaId]);
      state.selectedAreaTypeId = areaId;
      state.selectedZoneId = null;
      state.zoneActivityFilter = null;
      state.selectedSpotId = null;
    }
  }
  render();
}

function updateSkyBar() {
  const s = SEASONS[state.season];
  const minH = 6.0;
  const maxH = 23.5;
  const pctNum = (h) => Math.max(0, Math.min(100, ((h - minH) / (maxH - minH)) * 100));
  const srH = s.sunrise;
  const ssH = s.sunset;
  const peakH = (srH + ssH) / 2;

  const sr = pctNum(srH);
  const peak = pctNum(peakH);
  const ss = pctNum(ssH);
  const duskEnd = pctNum(s.duskEnd);

  el.skyBar.style.background = `linear-gradient(90deg,
    #111827 0%,
    #312e81 ${Math.max(0, sr - 5).toFixed(1)}%,
    #f59e0b ${sr.toFixed(1)}%,
    #7dd3fc ${Math.min(100, sr + 8).toFixed(1)}%,
    #fde047 ${peak.toFixed(1)}%,
    #38bdf8 ${Math.max(0, ss - 9).toFixed(1)}%,
    #f97316 ${ss.toFixed(1)}%,
    #581c87 ${duskEnd.toFixed(1)}%,
    #0f172a 100%)`;

  if (el.solarDots) {
    el.solarDots.innerHTML = `
      <span class="solar-track-dot" style="left:${sr.toFixed(1)}%; background:#f59e0b;" title="Sunrise ${formatHour(srH)}"></span>
      <span class="solar-track-dot" style="left:${peak.toFixed(1)}%; background:#fde047;" title="Peak Sun ${formatHour(peakH)}"></span>
      <span class="solar-track-dot" style="left:${ss.toFixed(1)}%; background:#f97316;" title="Sunset ${formatHour(ssH)}"></span>
    `;
  }

  if (el.solarMarkers) {
    // Clamp badge centers so labels never clip off left/right edges (even in Summer when sunrise is 06:18 or sunset is 21:21)
    const srLeft = Math.max(12, Math.min(28, sr));
    const ssLeft = Math.max(66, Math.min(88, ss));
    const peakLeft = Math.max(srLeft + 24, Math.min(ssLeft - 24, peak));

    const nearSr = Math.abs(state.hour - srH) <= 0.6;
    const nearPeak = Math.abs(state.hour - peakH) <= 0.85;
    const nearSs = Math.abs(state.hour - ssH) <= 0.6;

    // SVG smooth solar altitude arc rising at Sunrise, cresting at Peak Sun, dipping at Sunset
    const arcPath = `M ${sr.toFixed(1)} 33 Q ${peak.toFixed(1)} -10 ${ss.toFixed(1)} 33`;
    const areaPath = `${arcPath} L ${ss.toFixed(1)} 35 L ${sr.toFixed(1)} 35 Z`;

    el.solarMarkers.innerHTML = `
      <svg class="solar-arc-svg" viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="solarArcFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#facc15" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <line x1="0" y1="33" x2="100" y2="33" stroke="currentColor" stroke-opacity="0.16" stroke-dasharray="1.5 1.5" stroke-width="0.6" />
        <path d="${areaPath}" fill="url(#solarArcFill)" />
        <path d="${arcPath}" fill="none" stroke="#f59e0b" stroke-opacity="0.78" stroke-width="1.3" vector-effect="non-scaling-stroke" />
        <line x1="${sr.toFixed(1)}" y1="20" x2="${sr.toFixed(1)}" y2="36" stroke="#f59e0b" stroke-opacity="0.7" stroke-width="1.2" vector-effect="non-scaling-stroke" />
        <line x1="${peak.toFixed(1)}" y1="18" x2="${peak.toFixed(1)}" y2="36" stroke="#eab308" stroke-opacity="0.78" stroke-width="1.2" vector-effect="non-scaling-stroke" />
        <line x1="${ss.toFixed(1)}" y1="20" x2="${ss.toFixed(1)}" y2="36" stroke="#f97316" stroke-opacity="0.75" stroke-width="1.2" vector-effect="non-scaling-stroke" />
      </svg>
      <button type="button" class="solar-pin is-sunrise ${nearSr ? 'is-near' : ''}" style="left:${srLeft.toFixed(1)}%;" data-solar-hour="${srH.toFixed(2)}" title="Jump to Sunrise (${formatHour(srH)})">
        <span>🌅</span><span class="solar-pin-lbl">Sunrise</span><span class="solar-pin-time">${formatHour(srH)}</span>
      </button>
      <button type="button" class="solar-pin is-peak ${nearPeak ? 'is-near' : ''}" style="left:${peakLeft.toFixed(1)}%;" data-solar-hour="${peakH.toFixed(2)}" title="Jump to Peak Sun / Solar Noon (${formatHour(peakH)})">
        <span>☀️</span><span class="solar-pin-lbl">Peak</span><span class="solar-pin-time">${formatHour(peakH)}</span>
      </button>
      <button type="button" class="solar-pin is-sunset ${nearSs ? 'is-near' : ''}" style="left:${ssLeft.toFixed(1)}%;" data-solar-hour="${ssH.toFixed(2)}" title="Jump to Sunset (${formatHour(ssH)})">
        <span>🌇</span><span class="solar-pin-lbl">Sunset</span><span class="solar-pin-time">${formatHour(ssH)}</span>
      </button>
    `;
  }
}

function getEvaluations() {
  const map = {};
  ZONES.forEach(z => { map[z.id] = evaluateZone(z.id, state.dayType, state.season, state.hour); });
  return map;
}

function getAreaEvaluations() {
  const map = {};
  AREA_TYPES.forEach(a => { map[a.id] = evaluateAreaType(a.id, state.dayType, state.season, state.hour); });
  return map;
}

function syncViewButtons() {
  const isIll = state.mapView === 'illustrated';
  el.btnView2D.classList.toggle('is-active', isIll && !state.is3D);
  el.btnView3D.classList.toggle('is-active', isIll && state.is3D);
  el.btnViewStreet.classList.toggle('is-active', !isIll);
  el.btnQuick3D.classList.toggle('is-active', isIll && state.is3D);
  el.btnQuick3D.textContent = isIll && state.is3D ? '2D' : '3D';
  el.orbitControls.classList.toggle('is-hidden', !(isIll && state.is3D));
  if (el.mobBtnOrbit) {
    el.mobBtnOrbit.classList.toggle('is-hidden', !(isIll && state.is3D));
  }

  if (!isIll) {
    el.orientationCaption.textContent = 'True North Street Map · Live Day/Night Tiles';
  } else if (state.is3D) {
    el.orientationCaption.textContent = '3D Diorama · Drag Pan · Shift+Drag Orbit';
  } else {
    el.orientationCaption.textContent = '2D Illustrative · Mar ↔ Muntanya';
  }
}

function renderZonesList(evaluations, heatRankings) {
  const zoneCardsHtml = ZONES.map(zone => {
    const ev = evaluations[zone.id];
    const isSelected = state.selectedZoneId === zone.id;
    const tel = ZONE_TELEMETRY[zone.id] || { bestMetro: '—' };
    const vettedCount = VETTED_SPOTS.filter(v => v.zone === zone.id).length;
    const hottestHub = heatRankings.find(h => h.zone === zone.id);
    return `
      <button
        type="button"
        class="zone-card ${isSelected ? 'is-selected' : ''} ${ev.status === 'off-map' ? 'is-off-map' : ''}"
        style="--zone-color: ${zone.color}"
        data-zone-card="${zone.id}"
      >
        <div class="zone-card-top">
          <div class="zone-id-group">
            <span class="zone-letter-badge" style="background: ${zone.color}">${zone.id}</span>
            <div>
              <div class="zone-card-name">${zone.name}</div>
              <div class="zone-card-sub">${zone.subtitle}</div>
            </div>
          </div>
          <span class="status-pill status-${ev.status}">${ev.statusLabel}</span>
        </div>
        <div class="zone-meter">
          <div class="zone-meter-fill" style="width: ${ev.score}%; background: ${zone.color}"></div>
        </div>
        <p class="zone-reason">${ev.reason}</p>
        <div class="zone-card-foot">
          <span>🚇 ${tel.bestMetro}${hottestHub ? ` · 🔥 #${hottestHub.rank}` : ''}</span>
          <span class="zone-foot-cta">${vettedCount} vetted spots →</span>
        </div>
      </button>
    `;
  }).join('');

  const quickCatOrder = ['coffee', 'restaurants', 'drinking', 'culture', 'shopping', 'tourist', 'parks', 'all'];
  const quickCats = quickCatOrder.map(id => VETTED_CATEGORIES.find(c => c.id === id)).filter(Boolean);
  const quickGridHtml = `
    <div class="explore-section-head">
      <span>Jump Straight to Top Spots</span>
      <span>${VETTED_SPOTS.length} vetted</span>
    </div>
    <div class="quick-cat-grid">
      ${quickCats.map(c => {
        const cnt = c.id === 'all' ? VETTED_SPOTS.length : VETTED_SPOTS.filter(v => v.category === c.id).length;
        return `
          <button type="button" class="quick-cat-tile" style="--qc-color:${c.color};" data-quick-cat="${c.id}">
            <span class="quick-cat-ico">${c.emoji}</span>
            <div>
              <div class="quick-cat-name">${c.id === 'all' ? 'All Top Spots' : c.label}</div>
              <div class="quick-cat-sub">${cnt} Google Maps picks</div>
            </div>
          </button>
        `;
      }).join('')}
    </div>
  `;

  el.zonesList.innerHTML = zoneCardsHtml + quickGridHtml;
}

function getLiveSpotScore(v) {
  return evaluateVettedSpotNow(v, {
    hour: state.hour,
    dayType: state.dayType,
    season: state.season,
    weather: liveProviders.weather
  });
}

function toggleRouteStop(venueId) {
  const idx = state.userRouteIds.indexOf(venueId);
  if (idx >= 0) {
    state.userRouteIds.splice(idx, 1);
  } else {
    state.userRouteIds.push(venueId);
  }
  persistSavedRoute(state.userRouteIds);
  if (state.userRouteIds.length === 0) state.routeDrawerOpen = false;
  render();
}

function renderRouteWidgets() {
  if (!el.routeFabPill || !el.routeDrawer) return;
  const stops = state.userRouteIds
    .map(id => VETTED_SPOTS.find(v => v.id === id))
    .filter(Boolean);

  const hideMob = isMobileViewport() && (state.mobileSheet !== null || state.selectedSpotId || state.selectedZoneId);
  if (!stops.length || hideMob) {
    el.routeFabPill.classList.add('is-hidden');
    el.routeDrawer.classList.add('is-hidden');
    return;
  }

  const firstTransit = estimateVenueTransitFromLaPau(stops[0]);
  const gmapsUrl = buildUserRouteGoogleMapsUrl(stops);

  el.routeFabPill.classList.remove('is-hidden');
  el.routeFabPill.innerHTML = `
    <button type="button" class="route-fab-main" data-route-action="toggle-drawer">
      <span class="route-count-dot">${stops.length}</span>
      <span>My Route</span>
      <span style="font-family:var(--font-mono); font-size:10px; color:var(--text-muted);">~${firstTransit.mins}m+</span>
    </button>
    <a class="vetted-btn vetted-btn-gmaps" style="padding:4px 9px; font-size:10.5px; border-radius:999px;" href="${gmapsUrl}" target="_blank" rel="noopener noreferrer">Maps ↗</a>
  `;

  el.routeDrawer.classList.toggle('is-hidden', !state.routeDrawerOpen);
  if (state.routeDrawerOpen) {
    el.routeDrawer.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="font-size:13.5px; font-weight:700;">🧭 My Barcelona Route (${stops.length})</div>
          <div style="font-family:var(--font-mono); font-size:9.5px; color:var(--text-muted);">Starts from Home · La Pau (L2/L4)</div>
        </div>
        <div style="display:flex; gap:5px; align-items:center;">
          <button type="button" class="mini-pill-btn" data-route-action="clear-all">Clear</button>
          <button type="button" class="close-small" data-route-action="close-drawer" aria-label="Close">✕</button>
        </div>
      </div>
      <div class="route-stops-list">
        ${stops.map((v, i) => {
          const tr = estimateVenueTransitFromLaPau(v);
          const cat = VETTED_CATEGORIES.find(c => c.id === v.category);
          return `
            <div class="route-stop-row">
              <span class="route-stop-num">${i + 1}</span>
              <div class="route-stop-info" data-route-fly="${v.id}">
                <div class="route-stop-name">${cat ? cat.emoji : ''} ${v.name}</div>
                <div class="route-stop-meta">${v.barri} · Zone ${v.zone} · ~${tr.mins}m ${tr.line}</div>
              </div>
              <button type="button" class="route-remove-btn" data-route-remove="${v.id}" title="Remove stop">✕</button>
            </div>
          `;
        }).join('')}
      </div>
      <a class="vetted-btn vetted-btn-gmaps" style="width:100%; padding:8px 12px;" href="${gmapsUrl}" target="_blank" rel="noopener noreferrer">
        Open Full ${stops.length}-Stop Route in Google Maps ↗
      </a>
    `;
  }
}

function renderVettedVenueCard(v, { distMeters = null } = {}) {
  const cat = VETTED_CATEGORIES.find(c => c.id === v.category) || VETTED_CATEGORIES[0];
  const isSel = state.selectedVettedId === v.id;
  const inRoute = state.userRouteIds.includes(v.id);
  const live = getLiveSpotScore(v);
  const tr = estimateVenueTransitFromLaPau(v);
  const distTag = distMeters != null ? (distMeters < 1000 ? `${distMeters}m away` : `${(distMeters / 1000).toFixed(1)}km away`) : null;
  return `
    <div class="vetted-card ${isSel ? 'is-selected' : ''}" style="--vc-color:${cat.color};">
      <div class="vetted-card-head">
        <span class="vetted-icon-badge" aria-hidden="true">${cat.emoji}</span>
        <div class="vetted-title-col">
          <div class="vetted-title-row">
            <div class="vetted-name">${v.name}</div>
            <div style="display:flex; gap:4px; align-items:center; flex-shrink:0;">
              ${live.badge ? `<span class="v-live-badge is-${live.status}">${live.badge}</span>` : ''}
              <span class="vetted-price">${v.price}</span>
            </div>
          </div>
          <div class="vetted-pills">
            <span class="v-meta-chip is-cat">${cat.label}</span>
            <span class="v-meta-chip">📍 ${v.barri}</span>
            <span class="v-meta-chip">🚇 ${tr.mins}m ${tr.line}</span>
            <span class="v-meta-chip">${distTag || `🕒 ${v.bestWindow}`}</span>
          </div>
        </div>
      </div>
      <p class="vetted-why">${v.why}</p>
      <div class="vetted-actions">
        <button type="button" class="vetted-btn vetted-btn-map ${isSel ? 'is-selected' : ''}" data-fly-vetted="${v.id}">
          ${isSel ? '★ On Map' : '⌖ Map'}
        </button>
        <a class="vetted-btn vetted-btn-gmaps" href="${buildVettedGoogleMapsUrl(v)}" target="_blank" rel="noopener noreferrer">Maps ↗</a>
        <button type="button" class="vetted-btn vetted-btn-route ${inRoute ? 'is-saved' : ''}" data-toggle-route="${v.id}" title="${inRoute ? 'Remove from My Route' : 'Add to My Route'}">
          ${inRoute ? '✓ Route' : '+ Route'}
        </button>
        <a class="vetted-btn" href="${buildGoogleMapsDirectionsUrl(v.lat, v.lng, 'transit')}" target="_blank" rel="noopener noreferrer" title="Transit directions from La Pau">🚇</a>
      </div>
    </div>
  `;
}

function focusVettedVenue(venueId) {
  const v = VETTED_SPOTS.find(item => item.id === venueId);
  if (!v) return;
  state.selectedVettedId = v.id;
  state.selectedHome = false;
  if (state.mapView === 'illustrated') {
    illustratedMap.focusPoint(v.lat, v.lng, Math.max(illustratedMap.targetCamera.zoom, state.is3D ? 3.2 : 2.8));
  } else {
    streetMap.focusPoint(v.lat, v.lng, 16);
  }
  if (isMobileViewport()) {
    state.mobileSheet = null;
    state.assistantOpen = false;
  }
  render();
}

function getFilteredVettedSpots() {
  const q = (state.vettedSearch || '').trim().toLowerCase();
  const list = VETTED_SPOTS.filter(v => {
    const catOk = state.vettedCategory === 'all' || v.category === state.vettedCategory;
    const zoneOk = state.vettedZone === 'all' || v.zone === state.vettedZone;
    const qOk = !q || v.name.toLowerCase().includes(q) || v.barri.toLowerCase().includes(q) || v.why.toLowerCase().includes(q) || v.category.toLowerCase().includes(q);
    return catOk && zoneOk && qOk;
  });
  if (state.vettedSortBestNow) {
    return [...list].sort((a, b) => getLiveSpotScore(b).score - getLiveSpotScore(a).score);
  }
  return list;
}

function renderVettedResultsOnly() {
  const resultsEl = document.getElementById('vetted-results-list');
  const metaEl = document.getElementById('vetted-results-meta');
  if (!resultsEl) return;
  const filtered = getFilteredVettedSpots();
  if (metaEl) {
    metaEl.innerHTML = `
      <span>Showing ${filtered.length} vetted ${filtered.length === 1 ? 'spot' : 'spots'}</span>
      <button type="button" class="vetted-sort-btn ${state.vettedSortBestNow ? 'is-active' : ''}" data-action="toggle-sort-now">
        ${state.vettedSortBestNow ? '✨ Sorted: Best Now' : 'Sort: By Zone'}
      </button>
    `;
  }
  resultsEl.innerHTML = filtered.length
    ? filtered.map(v => renderVettedVenueCard(v)).join('')
    : '<div class="insight-card" style="font-size:12px; color:var(--text-muted); text-align:center;">No spots match your search — try clearing the search or choosing All Zones.</div>';
}

function renderVettedPanel() {
  if (!el.vettedPanel) return;
  const searchFocused = document.activeElement && document.activeElement.id === 'vetted-search-input';
  if (searchFocused && document.getElementById('vetted-results-list')) {
    renderVettedResultsOnly();
    return;
  }

  const filtered = getFilteredVettedSpots();
  const catCounts = {};
  VETTED_SPOTS.forEach(v => {
    if (state.vettedZone === 'all' || v.zone === state.vettedZone) {
      catCounts[v.category] = (catCounts[v.category] || 0) + 1;
      catCounts.all = (catCounts.all || 0) + 1;
    }
  });

  const safeSearch = (state.vettedSearch || '').replace(/"/g, '&quot;');
  el.vettedPanel.innerHTML = `
    <div class="vetted-filter-wrap">
      <div class="spot-search-wrap">
        <span class="spot-search-ico" aria-hidden="true">🔎</span>
        <input
          id="vetted-search-input"
          class="spot-search-input"
          type="text"
          value="${safeSearch}"
          placeholder="Search tapas, cocktails, Gràcia, museums…"
          autocomplete="off"
        />
        ${state.vettedSearch ? '<button type="button" class="spot-search-clear" data-action="clear-search" aria-label="Clear search">✕</button>' : ''}
      </div>
      <div class="vetted-cat-row" role="group" aria-label="Filter vetted top spots by category">
        ${VETTED_CATEGORIES.map(c => {
          const cnt = catCounts[c.id] || 0;
          const isOn = state.vettedCategory === c.id;
          return `
            <button
              type="button"
              class="vetted-cat-pill ${isOn ? 'is-active' : ''}"
              style="--vc-color:${c.color};"
              data-vetted-cat="${c.id}"
            >${c.emoji} ${c.id === 'all' ? 'All' : c.label} (${cnt})</button>
          `;
        }).join('')}
      </div>
      <div class="vetted-zone-row" role="group" aria-label="Filter vetted top spots by zone">
        <button type="button" class="vetted-zone-pill ${state.vettedZone === 'all' ? 'is-active' : ''}" data-vetted-zone="all">All</button>
        ${ZONES.map(z => `
          <button type="button" class="vetted-zone-pill ${state.vettedZone === z.id ? 'is-active' : ''}" data-vetted-zone="${z.id}">${z.id} ${z.name}</button>
        `).join('')}
      </div>
      <div id="vetted-results-meta" class="spot-results-meta">
        <span>Showing ${filtered.length} vetted ${filtered.length === 1 ? 'spot' : 'spots'}</span>
        <button type="button" class="vetted-sort-btn ${state.vettedSortBestNow ? 'is-active' : ''}" data-action="toggle-sort-now">
          ${state.vettedSortBestNow ? '✨ Sorted: Best Now' : 'Sort: By Zone'}
        </button>
      </div>
    </div>
    <div id="vetted-results-list" style="display:flex; flex-direction:column; gap:10px;">
      ${filtered.length ? filtered.map(v => renderVettedVenueCard(v)).join('') : '<div class="insight-card" style="font-size:12px; color:var(--text-muted); text-align:center;">No spots match your search — try clearing the search or choosing All Zones.</div>'}
    </div>
  `;
}

function renderSelectionDetail(evaluations, areaEvaluations, heatRankings) {
  if (state.selectedHome) {
    const nearest = [...SPOTS]
      .map(s => ({ spot: s, transit: getTransitFromLaPau(s.id) }))
      .sort((a, b) => a.transit.mins - b.transit.mins)
      .slice(0, 5);
    const homeBicing = getNearbyBicingSummary(HOME_LOCATION.lat, HOME_LOCATION.lng, 550);
    el.selectionDetail.classList.remove('is-hidden');
    el.selectionDetail.innerHTML = `
      <div class="detail-card" style="border-color: #f43f5e">
        <div class="detail-header">
          <div>
            <span class="detail-kicker" style="color: #f43f5e">
              Home Base · ${HOME_LOCATION.metro}
            </span>
            <h3 class="detail-title">${HOME_LOCATION.name}</h3>
          </div>
          <button class="close-small" data-action="close-detail" type="button" aria-label="Close">✕</button>
        </div>
        <p class="detail-body">${HOME_LOCATION.note}</p>
        ${homeBicing ? `
          <div class="meta-box" style="margin-bottom: 10px;">
            <span class="meta-label">Live Bicing Around La Pau (${homeBicing.stationCount} stations)</span>
            <span class="meta-value">🚲 ${homeBicing.totalBikes} bikes (${homeBicing.totalEbikes} e-bikes) · ${homeBicing.totalSlots} free docks</span>
          </div>
        ` : ''}
        <div class="ext-actions-row" style="margin-bottom:10px;">
          <a class="ext-link-btn ext-link-primary" href="${buildGoogleMapsPlaceUrl('Metro La Pau', HOME_LOCATION.lat, HOME_LOCATION.lng)}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>
          <a class="ext-link-btn" href="${buildGoogleStreetViewUrl(HOME_LOCATION.lat, HOME_LOCATION.lng)}" target="_blank" rel="noopener noreferrer">Street View ↗</a>
        </div>
        <div class="meta-label" style="margin-bottom: 6px;">Fastest Direct Spots From La Pau</div>
        <div class="spot-list-mini">
          ${nearest.map(({ spot, transit }) => `
            <button type="button" class="spot-row-btn" data-focus-spot="${spot.id}">
              <span>
                <span class="spot-row-name">${spot.name}</span>
                <span class="spot-row-tag">${transit.mins} min · ${transit.route}</span>
              </span>
              <span style="color: #f43f5e; font-weight: 700;">→</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    return;
  }

  if (state.selectedVettedId && !state.selectedSpotId && state.selectedZoneId) {
    const v = VETTED_SPOTS.find(item => item.id === state.selectedVettedId);
    if (v) {
      const cat = VETTED_CATEGORIES.find(c => c.id === v.category) || VETTED_CATEGORIES[0];
      const zone = ZONES.find(z => z.id === v.zone);
      const live = getLiveSpotScore(v);
      const tr = estimateVenueTransitFromLaPau(v);
      const bicing = getNearbyBicingSummary(v.lat, v.lng, 450);
      const inRoute = state.userRouteIds.includes(v.id);
      const pairNearby = getVettedNearSpot({ lat: v.lat, lng: v.lng, zone: v.zone }, 5)
        .filter(x => x.venue.id !== v.id)
        .slice(0, 4);

      el.selectionDetail.classList.remove('is-hidden');
      el.selectionDetail.innerHTML = `
        <div class="drill-hero" style="border-color:${cat.color};">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:6px;">
            <div style="display:flex; gap:10px; align-items:center;">
              <span class="vetted-icon-badge" style="--vc-color:${cat.color};">${cat.emoji}</span>
              <div>
                <span class="detail-kicker" style="color:${cat.color};">${cat.label} · ${v.barri} · ${zone ? zone.code : ''}</span>
                <h3 class="detail-title" style="margin-top:2px;">${v.name}</h3>
              </div>
            </div>
            <span class="vetted-price">${v.price}</span>
          </div>
          <p class="detail-body" style="margin-bottom:8px;">${v.why}</p>
          <div class="drill-stats-row">
            <div class="drill-stat-pill">
              <span class="drill-stat-lbl">Right Now</span>
              <span class="drill-stat-val" style="color:${live.status === 'prime' ? '#10b981' : live.status === 'good' ? '#38bdf8' : 'var(--text-secondary)'}">${live.badge || v.bestWindow}</span>
            </div>
            <div class="drill-stat-pill">
              <span class="drill-stat-lbl">From La Pau</span>
              <span class="drill-stat-val" style="color:#f43f5e">~${tr.mins}m ${tr.line}</span>
            </div>
            <div class="drill-stat-pill">
              <span class="drill-stat-lbl">${bicing ? 'Bicing' : 'Best Window'}</span>
              <span class="drill-stat-val">${bicing ? `🚲 ${bicing.totalBikes} bikes` : v.bestWindow}</span>
            </div>
          </div>
          <div class="ext-actions-row" style="margin-top:11px;">
            <a class="ext-link-btn ext-link-primary" href="${buildVettedGoogleMapsUrl(v)}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>
            <button type="button" class="ext-link-btn vetted-btn-route ${inRoute ? 'is-saved' : ''}" data-toggle-route="${v.id}">${inRoute ? '✓ In My Route' : '+ Add to Route'}</button>
            <a class="ext-link-btn" href="${buildGoogleMapsDirectionsUrl(v.lat, v.lng, 'transit')}" target="_blank" rel="noopener noreferrer">Transit ↗</a>
            <a class="ext-link-btn" href="${buildGoogleStreetViewUrl(v.lat, v.lng)}" target="_blank" rel="noopener noreferrer">Street View ↗</a>
          </div>
        </div>
        ${pairNearby.length ? `
          <div class="drill-spot-section-head">
            <span class="drill-spot-section-title">Pair Nearby in ${v.barri}</span>
            <span class="drill-spot-section-sub">Walkable</span>
          </div>
          <div class="vetted-inline-list" style="margin-top:0;">
            ${pairNearby.map(({ venue, dist }) => renderVettedVenueCard(venue, { distMeters: dist })).join('')}
          </div>
        ` : ''}
      `;
      return;
    }
  }

  if (state.selectedSpotId) {
    const spot = SPOTS.find(s => s.id === state.selectedSpotId);
    const zone = ZONES.find(z => z.id === spot.zone);
    const areaMeta = AREA_TYPES.find(a => a.id === spot.areaType);
    const transit = getTransitFromLaPau(spot.id);
    const ev = evaluations[spot.zone];
    const bicing = getNearbyBicingSummary(spot.lat, spot.lng, 500);
    const heatInfo = getSpotHeatInfo(spot.id, heatRankings);
    const wiki = state.spotWiki[spot.id];
    const nearby = state.spotNearby[spot.id];

    const wikiHtml = wiki && wiki !== 'loading' && wiki.extract ? `
      <div class="wiki-box">
        ${wiki.thumbnail ? `<img class="wiki-thumb" src="${wiki.thumbnail}" alt="${wiki.title}" loading="lazy" />` : ''}
        <div>
          <div class="wiki-extract">${wiki.extract}</div>
          <a class="wiki-link" href="${wiki.pageUrl}" target="_blank" rel="noopener noreferrer">Wikipedia ↗</a>
        </div>
      </div>
    ` : '';

    let nearbyHtml = `
      <div class="osm-nearby-box">
        <button type="button" class="ext-link-btn" style="width:100%; justify-content:center;" data-load-osm="${spot.id}">
          ${nearby?.loading ? 'Loading live OpenStreetMap places…' : '🔎 Load Live Nearby Cafés, Bars & Sights (OSM)'}
        </button>
      </div>
    `;
    if (nearby && !nearby.loading && Array.isArray(nearby.places)) {
      nearbyHtml = `
        <div class="osm-nearby-box">
          <div class="meta-label">Live Nearby Places · OpenStreetMap (${nearby.places.length})</div>
          ${nearby.places.length ? nearby.places.map(pl => `
            <a class="osm-place-row" href="${buildGoogleMapsPlaceUrl(pl.name, pl.lat, pl.lng)}" target="_blank" rel="noopener noreferrer">
              <span><strong>${pl.name}</strong> <span style="color:var(--text-muted); font-size:10px;">${pl.cuisine || pl.kind}</span></span>
              <span style="font-family:var(--font-mono); font-size:10px; color:#38bdf8;">${pl.dist}m ↗</span>
            </a>
          `).join('') : '<div style="font-size:11px; color:var(--text-muted); margin-top:4px;">No tagged POIs returned nearby.</div>'}
        </div>
      `;
    }

    const nearVetted = getVettedNearSpot(spot, 4);
    const vettedNearHtml = nearVetted.length ? `
      <div class="vetted-inline-box">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="meta-label" style="margin:0;">⭐ Vetted Top Venues Nearby (Google Maps)</span>
          <span style="font-family:var(--font-mono); font-size:9px; color:#60a5fa;">${nearVetted.length} picks</span>
        </div>
        <div class="vetted-inline-list">
          ${nearVetted.map(({ venue, dist }) => renderVettedVenueCard(venue, { distMeters: dist })).join('')}
        </div>
      </div>
    ` : '';

    el.selectionDetail.classList.remove('is-hidden');
    el.selectionDetail.innerHTML = `
      <div class="detail-card" style="border-color: ${areaMeta.color}">
        <div class="detail-header">
          <div>
            <span class="detail-kicker" style="color: ${areaMeta.color}">
              ${areaMeta.label} · ${zone.code} (${zone.name})
            </span>
            <h3 class="detail-title">${spot.name}</h3>
          </div>
          <button class="close-small" data-action="close-detail" type="button" aria-label="Close">✕</button>
        </div>
        <p class="detail-body">${spot.vibe}</p>
        <p class="detail-body" style="color: var(--text-primary); font-weight: 500;">Tip: ${spot.tip}</p>
        <div class="detail-meta-grid">
          <div class="meta-box">
            <span class="meta-label">From Home (La Pau)</span>
            <span class="meta-value" style="color:#f43f5e">~${transit.mins} min · ${transit.line}</span>
          </div>
          <div class="meta-box">
            <span class="meta-label">Route</span>
            <span class="meta-value">${transit.route}</span>
          </div>
          <div class="meta-box">
            <span class="meta-label">Social Heat Now</span>
            <span class="meta-value" style="color:${heatInfo ? heatInfo.heat.hex : 'var(--text-primary)'}">
              ${heatInfo ? `🔥 ${heatInfo.rank ? `#${heatInfo.rank} City · ` : ''}${heatInfo.score}/100 (${heatInfo.heat.label})` : ev.statusLabel}
            </span>
          </div>
          <div class="meta-box">
            <span class="meta-label">${bicing ? 'Live Bicing (500m)' : 'Elevation / Lighting'}</span>
            <span class="meta-value">${bicing ? `🚲 ${bicing.totalBikes} bikes (${bicing.totalEbikes}e) · ${bicing.totalSlots} docks` : `${spot.elevation * 5}m · ${spot.litAtNight ? 'Lit' : 'Daylight'}`}</span>
          </div>
        </div>
        <div class="ext-actions-row">
          <a class="ext-link-btn ext-link-primary" href="${buildGoogleMapsDirectionsUrl(spot.lat, spot.lng, 'transit')}" target="_blank" rel="noopener noreferrer">Google Maps Transit ↗</a>
          <a class="ext-link-btn" href="${buildAppleMapsDirectionsUrl(spot.lat, spot.lng)}" target="_blank" rel="noopener noreferrer">Apple Maps ↗</a>
          <a class="ext-link-btn" href="${buildGoogleMapsPlaceUrl(spot.name, spot.lat, spot.lng)}" target="_blank" rel="noopener noreferrer">Reviews ↗</a>
          <a class="ext-link-btn" href="${buildGoogleStreetViewUrl(spot.lat, spot.lng)}" target="_blank" rel="noopener noreferrer">Street View ↗</a>
        </div>
        ${wikiHtml}
        ${vettedNearHtml}
        ${nearbyHtml}
        <button class="jump-btn" data-jump-spot="${spot.id}" type="button">
          Jump Clock to Optimal Window (${spot.bestTime.dayType === 'weekend' ? 'Weekend' : 'Workweek'} · ${formatHour(spot.bestTime.hour)})
        </button>
      </div>
    `;
    return;
  }

  if (state.selectedAreaTypeId) {
    const area = AREA_TYPES.find(a => a.id === state.selectedAreaTypeId);
    const ev = areaEvaluations[area.id];
    const matchingSpots = SPOTS.filter(s => s.areaType === area.id);
    const matchingDistricts = AREA_DISTRICTS.filter(d => d.type === area.id);
    const allowedCats = new Set(ACTIVITY_TO_VETTED[area.id] || []);
    const matchingVetted = VETTED_SPOTS.filter(v => allowedCats.has(v.category));

    el.selectionDetail.classList.remove('is-hidden');
    el.selectionDetail.innerHTML = `
      <div class="drill-hero" style="border-color: ${area.color}">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:6px;">
          <div>
            <span class="detail-kicker" style="color: ${area.color}">Citywide Activity Filter</span>
            <h3 class="detail-title" style="margin-top:2px;">${area.fullLabel}</h3>
          </div>
          <span class="status-pill status-${ev.status}">${ev.label}</span>
        </div>
        <p class="detail-body" style="margin-bottom:0;">${area.description} ${ev.note}</p>
        ${matchingDistricts.length ? `
          <div class="barri-chips" style="margin-top:9px;">
            ${matchingDistricts.map(d => `<span class="barri-chip">${d.name}</span>`).join('')}
          </div>
        ` : ''}
      </div>

      <div class="drill-spot-section-head">
        <span class="drill-spot-section-title">⭐ Vetted ${area.label} Spots (${matchingVetted.length})</span>
        <span class="drill-spot-section-sub">Google Maps</span>
      </div>
      <div class="vetted-inline-list" style="margin-top:0;">
        ${matchingVetted.map(v => renderVettedVenueCard(v)).join('')}
      </div>

      <details class="zone-intel-drawer">
        <summary>
          <span>📍 All ${area.label} Map Pins (${matchingSpots.length})</span>
          <span style="font-size:11px; color:var(--text-muted);">▾</span>
        </summary>
        <div class="zone-intel-body">
          <div class="spot-list-mini">
            ${matchingSpots.map(s => `
              <button type="button" class="spot-row-btn" data-focus-spot="${s.id}">
                <span>
                  <span class="spot-row-name">${s.name}</span>
                  <span class="spot-row-tag">Zone ${s.zone} · ${s.bestLabel}</span>
                </span>
                <span style="color: ${area.color}; font-weight: 700;">→</span>
              </button>
            `).join('')}
          </div>
        </div>
      </details>
    `;
    return;
  }

  if (state.selectedZoneId) {
    const zone = ZONES.find(z => z.id === state.selectedZoneId);
    const ev = evaluations[zone.id];
    const tel = ZONE_TELEMETRY[zone.id] || { elevationRange: '—', bestMetro: '—', barris: [] };
    const allZoneSpots = SPOTS.filter(s => s.zone === zone.id);
    const activityGroups = getZoneActivityGroups(zone.id);
    const activeActivity = state.zoneActivityFilter ? activityGroups.find(g => g.id === state.zoneActivityFilter) : null;
    const zoneSpots = activeActivity ? activeActivity.spots : allZoneSpots;
    const zoneHubs = heatRankings.filter(h => h.zone === zone.id);
    const hottestHub = zoneHubs[0];
    const spark = getZoneSparkline(zone.id, state.dayType, state.season);
    const zoneBicing = getNearbyBicingSummary(zone.labelAnchor[0], zone.labelAnchor[1], 1400);
    const currentBin = Math.round(state.hour);
    const allZoneVetted = VETTED_SPOTS.filter(v => v.zone === zone.id);
    const availCats = VETTED_CATEGORIES.filter(c => c.id === 'all' || allZoneVetted.some(v => v.category === c.id));
    const shownVetted = getVettedForZone(zone.id, state.zoneActivityFilter, state.zoneVettedCat)
      .sort((a, b) => getLiveSpotScore(b).score - getLiveSpotScore(a).score);

    el.selectionDetail.classList.remove('is-hidden');
    el.selectionDetail.innerHTML = `
      <div class="drill-hero" style="border-color: ${activeActivity ? activeActivity.color : zone.color};">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:6px;">
          <div>
            <span class="detail-kicker" style="color: ${zone.color}">${zone.code} · ${zone.bandLabel}</span>
            <h3 class="detail-title" style="margin-top:2px;">${zone.name}</h3>
          </div>
          <span class="status-pill status-${ev.status}">${ev.statusLabel}</span>
        </div>
        <p class="detail-body" style="margin-bottom:0;">${zone.coreThesis}</p>
        <div class="drill-stats-row">
          <div class="drill-stat-pill">
            <span class="drill-stat-lbl">Heat Peak</span>
            <span class="drill-stat-val" style="color:${hottestHub ? hottestHub.heat.hex : 'var(--text-primary)'}">${hottestHub ? `🔥 #${hottestHub.rank} (${hottestHub.score})` : ev.crowd}</span>
          </div>
          <div class="drill-stat-pill">
            <span class="drill-stat-lbl">From La Pau</span>
            <span class="drill-stat-val" style="color:#f43f5e">${tel.bestMetro}</span>
          </div>
          <div class="drill-stat-pill">
            <span class="drill-stat-lbl">${zoneBicing ? 'Bicing' : 'Elevation'}</span>
            <span class="drill-stat-val">${zoneBicing ? `🚲 ${zoneBicing.totalBikes} bikes` : tel.elevationRange}</span>
          </div>
        </div>
      </div>

      <!-- SPOTS FIRST: High-Visibility Vetted Google Maps Spots right above the fold! -->
      <div class="drill-spot-section-head">
        <span class="drill-spot-section-title">⭐ Top Spots in ${zone.name} (${shownVetted.length})</span>
        ${(state.zoneVettedCat !== 'all' || state.zoneActivityFilter)
          ? '<button type="button" class="mini-reset-link" data-zone-activity="all">Show all</button>'
          : '<span class="drill-spot-section-sub">Google Maps</span>'}
      </div>
      <div class="vetted-cat-row" style="margin-bottom:10px;">
        ${availCats.map(c => {
          const isOn = state.zoneVettedCat === c.id;
          return `<button type="button" class="vetted-cat-pill ${isOn ? 'is-active' : ''}" style="--vc-color:${c.color};" data-zone-vetted-cat="${c.id}">${c.emoji} ${c.id === 'all' ? 'All' : c.label}</button>`;
        }).join('')}
      </div>
      <div class="vetted-inline-list" style="margin-top:0;">
        ${shownVetted.length
          ? shownVetted.map(v => renderVettedVenueCard(v)).join('')
          : '<div class="insight-card" style="font-size:12px; color:var(--text-muted);">No vetted spots in that sub-category yet — tap "All" above.</div>'}
      </div>

      <!-- Collapsible Zone Telemetry, 24h Curve & Map Anchors (1 tap away, zero clutter!) -->
      <details class="zone-intel-drawer">
        <summary>
          <span>📊 24h Usability Curve, Barris & Map Anchors (${zoneSpots.length})</span>
          <span style="font-size:11px; color:var(--text-muted);">▾</span>
        </summary>
        <div class="zone-intel-body">
          <div class="sparkline-box">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="meta-label">24h Zone Usability (Tap Hour)</span>
              <span style="font-family:var(--font-mono); font-size:9px; color:var(--text-muted);">${state.dayType === 'weekend' ? 'Weekend' : 'Workweek'} · ${state.season}</span>
            </div>
            <div class="sparkline-bars">
              ${spark.map(pt => `
                <button type="button" class="spark-col" data-spark-hour="${pt.hour}" title="${formatHour(pt.hour)} · Score ${pt.score}/100">
                  <span class="spark-bar" style="height:${Math.max(12, Math.round(pt.score * 0.34))}px; background:${zone.color}; opacity:${Math.abs(pt.hour - currentBin) <= 1 ? 1 : 0.45};"></span>
                  <span class="spark-lbl">${String(pt.hour).padStart(2, '0')}</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="meta-box" style="margin-bottom: 8px;">
            <span class="meta-label">Neighborhoods (Barris) · ${tel.elevationRange}</span>
            <div class="barri-chips">
              ${tel.barris.map(b => `<span class="barri-chip">${b}</span>`).join('')}
            </div>
          </div>
          <div class="meta-box" style="margin-bottom: 10px;">
            <span class="meta-label">Friction / Avoid</span>
            <span class="meta-value" style="font-weight: 500; font-size: 11.5px; color: var(--text-secondary);">${zone.avoidWindows}</span>
          </div>
          <div class="meta-label" style="margin-bottom: 6px;">Map Anchor Pins in ${zone.code} (${zoneSpots.length})</div>
          <div class="spot-list-mini">
            ${zoneSpots.map(s => {
              const meta = AREA_TYPES.find(a => a.id === s.areaType);
              const tr = getTransitFromLaPau(s.id);
              const hInfo = getSpotHeatInfo(s.id, heatRankings);
              return `
                <div class="mini-spot-chip">
                  <span class="heat-dot" style="background:${hInfo ? hInfo.heat.hex : (meta ? meta.color : zone.color)};"></span>
                  <button type="button" class="mini-spot-focus" data-focus-spot="${s.id}">
                    ${s.name} <span style="color:var(--text-muted); font-weight:500;">· ${tr.mins}m ${tr.line}</span>
                  </button>
                  <a class="mini-gmaps-link" href="${buildGoogleMapsPlaceUrl(s.name, s.lat, s.lng)}" target="_blank" rel="noopener noreferrer">Maps ↗</a>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </details>
    `;
    return;
  }

  el.selectionDetail.classList.add('is-hidden');
  el.selectionDetail.innerHTML = '';
}

function renderMatrix() {
  const hours = [];
  for (let h = 6; h <= 23; h++) hours.push(h);

  const seasonObj = SEASONS[state.season];
  el.matrixSubtitle.textContent = `${seasonObj.label} schedule (sunset ${formatHour(seasonObj.sunset)}). Click any hour cell to inspect that state on the map.`;

  const renderGrid = (dayType, title) => {
    const headerRow = `
      <div></div>
      ${hours.map(h => `<div class="matrix-hour-hdr">${String(h).padStart(2, '0')}</div>`).join('')}
    `;
    const rows = ZONES.map(zone => {
      const cells = hours.map(h => {
        const ev = evaluateZone(zone.id, dayType, state.season, h + 0.25);
        return `<button
          type="button"
          class="matrix-cell st-${ev.status}"
          title="${zone.code} ${zone.name} · ${dayType} ${formatHour(h)} — ${ev.statusLabel}"
          data-m-day="${dayType}"
          data-m-hour="${h}"
          data-m-zone="${zone.id}"
        ></button>`;
      }).join('');
      return `
        <div class="matrix-zone-lbl">
          <span class="zone-letter-badge" style="width:20px;height:20px;font-size:10px;background:${zone.color}">${zone.id}</span>
          <span>${zone.name}</span>
        </div>
        ${cells}
      `;
    }).join('');

    return `
      <div class="matrix-block">
        <h3>${title}</h3>
        <div class="matrix-grid">${headerRow}${rows}</div>
      </div>
    `;
  };

  el.matrixBody.innerHTML =
    renderGrid('workweek', 'Workweek (Mon–Fri)') +
    renderGrid('weekend', 'Weekend (Sat–Sun)');
}

function renderMobileSpotCard(evaluations) {
  if (!el.mobileSpotCard) return;
  if (!isMobileViewport() || state.mobileSheet || (!state.selectedSpotId && !state.selectedHome)) {
    el.mobileSpotCard.classList.add('is-hidden');
    el.mobileSpotCard.innerHTML = '';
    return;
  }

  if (state.selectedHome) {
    const homeBicing = getNearbyBicingSummary(HOME_LOCATION.lat, HOME_LOCATION.lng, 550);
    el.mobileSpotCard.classList.remove('is-hidden');
    el.mobileSpotCard.style.borderColor = '#f43f5e';
    el.mobileSpotCard.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <div>
          <span style="font-family:var(--font-mono); font-size:9.5px; font-weight:700; color:#f43f5e; text-transform:uppercase;">Home Base · ${HOME_LOCATION.metro}</span>
          <div style="font-size:15px; font-weight:700; margin-top:2px;">${HOME_LOCATION.name}</div>
          <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">${homeBicing ? `🚲 ${homeBicing.totalBikes} bikes (${homeBicing.totalEbikes} e-bikes) nearby` : HOME_LOCATION.neighborhood}</div>
        </div>
        <button class="close-small" data-mob-action="close-spot" type="button" aria-label="Close">✕</button>
      </div>
      <div class="ext-actions-row" style="margin-top:8px;">
        <a class="ext-link-btn ext-link-primary" href="${buildGoogleMapsPlaceUrl('Metro La Pau', HOME_LOCATION.lat, HOME_LOCATION.lng)}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>
        <button class="ext-link-btn" data-mob-action="open-details" type="button">Fastest Spots</button>
      </div>
    `;
    return;
  }

  const spot = SPOTS.find(s => s.id === state.selectedSpotId);
  if (!spot) return;
  const zone = ZONES.find(z => z.id === spot.zone);
  const areaMeta = AREA_TYPES.find(a => a.id === spot.areaType);
  const transit = getTransitFromLaPau(spot.id);
  const ev = evaluations[spot.zone];

  el.mobileSpotCard.classList.remove('is-hidden');
  el.mobileSpotCard.style.borderColor = areaMeta.color;
  el.mobileSpotCard.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
      <div style="min-width:0;">
        <span style="font-family:var(--font-mono); font-size:9.5px; font-weight:700; color:${areaMeta.color}; text-transform:uppercase;">${areaMeta.label} · ${zone.code} · ~${transit.mins}m ${transit.line}</span>
        <div style="font-size:14.5px; font-weight:700; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${spot.name}</div>
        <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">${ev.statusLabel} · ${transit.route}</div>
      </div>
      <button class="close-small" data-mob-action="close-spot" type="button" aria-label="Close">✕</button>
    </div>
    <div class="ext-actions-row" style="margin-top:8px;">
      <a class="ext-link-btn ext-link-primary" href="${buildGoogleMapsDirectionsUrl(spot.lat, spot.lng, 'transit')}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>
      <a class="ext-link-btn" href="${buildAppleMapsDirectionsUrl(spot.lat, spot.lng)}" target="_blank" rel="noopener noreferrer">Apple Maps ↗</a>
      <button class="ext-link-btn" data-mob-action="open-details" type="button">Full Info</button>
    </div>
  `;
}

function render() {
  const evaluations = getEvaluations();
  const areaEvaluations = getAreaEvaluations();
  const heatRankings = getCityHeatRankings({
    dayIndex: state.dayIndex,
    dayType: state.dayType,
    season: state.season,
    hour: state.hour
  });
  const daylight = getDaylightState(state.season, state.hour);
  const brief = getTimeBrief(state.dayType, state.season, state.hour);
  const seasonObj = SEASONS[state.season];
  const wd = WEEKDAYS[state.dayIndex];

  document.documentElement.setAttribute('data-theme', daylight.theme);

  // Clock & Live metadata
  el.clock24h.textContent = state.isLive ? state.liveClockStr : formatHour(state.hour);
  el.clock12h.textContent = formatHour12(state.hour);
  el.btnLiveToggle.classList.toggle('is-live', state.isLive);
  el.lightBadge.textContent = daylight.label;
  el.sunsetNote.textContent = `${wd.short} · ${seasonObj.label} dusk ~${formatHour(seasonObj.sunset)}`;
  el.timeSlider.value = String(state.hour);
  updateSkyBar();

  // Weekday strip active state
  el.weekdayStrip.querySelectorAll('[data-day-idx]').forEach(btn => {
    btn.classList.toggle('is-active', parseInt(btn.dataset.dayIdx, 10) === state.dayIndex);
  });

  // Toggles
  el.btnWinter.classList.toggle('is-active', state.season === 'winter');
  el.btnSummer.classList.toggle('is-active', state.season === 'summer');
  if (el.btnToggleHeat) el.btnToggleHeat.classList.toggle('is-active', state.showHeatRadar);
  el.btnToggleClusters.classList.toggle('is-active', state.showClusters);
  el.btnToggleCadence.classList.toggle('is-active', state.showCadence);
  el.btnTogglePrime.classList.toggle('is-active', state.filterPrimeOnly);
  if (el.layersActiveDot) {
    const anyOverlay = state.showClusters || state.showCadence || state.filterPrimeOnly;
    el.layersActiveDot.classList.toggle('is-hidden', !anyOverlay);
  }
  syncViewButtons();

  // Mobile sheet state & bottom nav labels
  const dispClock = state.isLive ? state.liveClockStr : formatHour(state.hour);
  el.mobClockLabel.textContent = `${wd.short} ${dispClock}`;
  el.timeDock.classList.toggle('is-mobile-open', state.mobileSheet === 'time');
  el.inspectorPanel.classList.toggle('is-mobile-open', state.mobileSheet === 'zones');
  el.mobBtnTime.classList.toggle('is-active', state.mobileSheet === 'time');
  el.mobBtnGuide.classList.toggle('is-active', state.mobileSheet === 'guide');
  el.mobBtnZones.classList.toggle('is-active', state.mobileSheet === 'zones');

  // Map layer visibility & Streets provider switcher
  el.illustratedContainer.classList.toggle('is-active', state.mapView === 'illustrated');
  el.leafletContainer.classList.toggle('is-active', state.mapView === 'street');
  if (el.streetProviderBar) {
    el.streetProviderBar.classList.toggle('is-hidden', state.mapView !== 'street');
    el.streetProviderBar.querySelectorAll('[data-tile-provider]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.tileProvider === state.streetProvider);
    });
    if (state.mapView === 'street' && el.btnOpenGmapsView) {
      const cz = streetMap.getCenterZoom();
      el.btnOpenGmapsView.href = `https://www.google.com/maps/@${cz.lat.toFixed(5)},${cz.lng.toFixed(5)},${cz.zoom}z`;
    }
  }

  // Live weather pill in header
  if (el.btnWeatherPill && liveProviders.weather) {
    const w = liveProviders.weather;
    const seaStr = liveProviders.marine?.seaTemp ? ` · 🌊 ${liveProviders.marine.seaTemp}°` : '';
    el.btnWeatherPill.textContent = `${w.icon} ${w.temp}°C${seaStr}`;
    el.btnWeatherPill.classList.remove('is-hidden');
  }

  // Area filter strip
  renderAreaTypeBar();

  // Presets active state
  document.querySelectorAll('[data-preset]').forEach(btn => {
    const p = PRESETS.find(pr => pr.id === btn.dataset.preset);
    const active = p && p.dayType === state.dayType && Math.abs(p.hour - state.hour) <= 1.25;
    btn.classList.toggle('is-active', Boolean(active));
  });

  // Clean Drill-Down vs Root Sidebar Switching (NEVER stacks detail cards above root tabs!)
  const isDrilledIn = Boolean(state.selectedHome || state.selectedSpotId || state.selectedAreaTypeId || state.selectedZoneId);
  if (el.sidebarRootNav) el.sidebarRootNav.classList.toggle('is-hidden', isDrilledIn);
  if (el.sidebarRootBody) el.sidebarRootBody.classList.toggle('is-hidden', isDrilledIn);
  if (el.sidebarDrillBar) {
    el.sidebarDrillBar.classList.toggle('is-hidden', !isDrilledIn);
    if (isDrilledIn) {
      let backAction = 'back-root';
      let backLabel = '← All Zones';
      let crumbDot = '';
      let crumbTitle = '';
      if (state.selectedHome) {
        crumbDot = '<span class="zfb-zone-dot" style="background:#f43f5e; width:22px; height:22px; font-size:11px;">⌂</span>';
        crumbTitle = 'Home · La Pau';
      } else if (state.selectedSpotId) {
        const sp = SPOTS.find(s => s.id === state.selectedSpotId);
        const zn = sp ? ZONES.find(z => z.id === sp.zone) : null;
        backAction = zn ? 'back-zone' : 'back-root';
        backLabel = zn ? `← ${zn.name}` : '← Explore';
        crumbDot = zn ? `<span class="zfb-zone-dot" style="background:${zn.color}; width:22px; height:22px; font-size:10px;">${zn.id}</span>` : '';
        crumbTitle = sp ? sp.name : 'Spot';
      } else if (state.selectedAreaTypeId) {
        const ar = AREA_TYPES.find(a => a.id === state.selectedAreaTypeId);
        backAction = 'clear-area';
        backLabel = '← Explore';
        crumbDot = ar ? `<span class="zfb-zone-dot" style="background:${ar.color}; width:22px; height:22px; font-size:10px;">${ar.label[0]}</span>` : '';
        crumbTitle = ar ? ar.fullLabel : 'Area';
      } else if (state.selectedVettedId && state.selectedZoneId) {
        const vv = VETTED_SPOTS.find(x => x.id === state.selectedVettedId);
        const zn = ZONES.find(z => z.id === state.selectedZoneId);
        backAction = 'back-zone';
        backLabel = zn ? `← ${zn.name}` : '← Explore';
        crumbDot = zn ? `<span class="zfb-zone-dot" style="background:${zn.color}; width:22px; height:22px; font-size:10px;">${zn.id}</span>` : '';
        crumbTitle = vv ? vv.name : 'Venue';
      } else if (state.selectedZoneId) {
        const zn = ZONES.find(z => z.id === state.selectedZoneId);
        crumbDot = zn ? `<span class="zfb-zone-dot" style="background:${zn.color}; width:22px; height:22px; font-size:10px;">${zn.id}</span>` : '';
        crumbTitle = zn ? `${zn.code} · ${zn.name}` : 'Zone';
      }
      el.sidebarDrillBar.innerHTML = `
        <button type="button" class="drill-back-btn" data-drill-action="${backAction}">${backLabel}</button>
        <div class="drill-crumb">
          ${crumbDot}
          <span class="drill-crumb-title">${crumbTitle}</span>
        </div>
      `;
    }
  }

  // Sidebar tabs (3 crisp root views: Explore | ⭐ Top Spots | Pulse)
  el.tabZones.classList.toggle('is-active', state.sidebarTab === 'zones');
  if (el.tabVetted) el.tabVetted.classList.toggle('is-active', state.sidebarTab === 'vetted');
  el.tabInsights.classList.toggle('is-active', state.sidebarTab === 'insights');
  el.tabZones.setAttribute('aria-selected', String(state.sidebarTab === 'zones'));
  if (el.tabVetted) el.tabVetted.setAttribute('aria-selected', String(state.sidebarTab === 'vetted'));
  el.tabInsights.setAttribute('aria-selected', String(state.sidebarTab === 'insights'));
  el.zonesList.classList.toggle('is-hidden', state.sidebarTab !== 'zones');
  if (el.vettedPanel) el.vettedPanel.classList.toggle('is-hidden', state.sidebarTab !== 'vetted');
  el.insightsPanel.classList.toggle('is-hidden', state.sidebarTab !== 'insights');

  // Brief
  el.briefWindow.textContent = `${state.isLive ? 'LIVE BCN · ' : ''}${brief.windowTitle}`;
  el.briefHeadline.textContent = brief.headline;
  el.briefDetail.textContent = brief.detail;

  // Sidebar & Assistant
  if (!isDrilledIn) {
    if (state.sidebarTab === 'zones') renderZonesList(evaluations, heatRankings);
    if (state.sidebarTab === 'vetted') renderVettedPanel();
    if (state.sidebarTab === 'insights') renderInsightsPanel(heatRankings);
  }
  renderSelectionDetail(evaluations, areaEvaluations, heatRankings);
  renderZoneFocusBanner(evaluations);
  renderRouteWidgets();
  renderMobileSpotCard(evaluations);
  renderAssistant();

  const selectedVettedVenue = state.selectedVettedId
    ? VETTED_SPOTS.find(v => v.id === state.selectedVettedId) || null
    : null;
  const userRoute = state.userRouteIds
    .map(id => VETTED_SPOTS.find(v => v.id === id))
    .filter(Boolean);

  // Sync map engines
  illustratedMap.update({
    evaluations,
    areaEvaluations,
    heatRankings,
    showHeatRadar: state.showHeatRadar,
    selectedZoneId: state.selectedZoneId,
    zoneActivityFilter: state.zoneActivityFilter,
    selectedSpotId: state.selectedSpotId,
    selectedVettedVenue,
    userRoute,
    selectedHome: state.selectedHome,
    activePlan: state.activePlan,
    activeAreaTypes: state.activeAreaTypes,
    showClusters: state.showClusters,
    filterPrimeOnly: state.filterPrimeOnly,
    showCadence: state.showCadence,
    dayType: state.dayType,
    theme: daylight.theme,
    hour: state.hour
  });

  if (state.mapView === 'street' && streetMap.ensureInitialized()) {
    streetMap.update({
      evaluations,
      selectedZoneId: state.selectedZoneId,
      selectedSpotId: state.selectedSpotId,
      activeAreaTypes: state.activeAreaTypes,
      filterPrimeOnly: state.filterPrimeOnly,
      isDark: daylight.theme === 'night' || daylight.theme === 'dusk'
    });
  }
}

function switchTo2D() {
  state.mapView = 'illustrated';
  state.is3D = false;
  illustratedMap.set3D(false);
  render();
}

function switchTo3D() {
  state.mapView = 'illustrated';
  state.is3D = true;
  illustratedMap.set3D(true);
  render();
}

function togglePlayback() {
  if (state.isPlaying) {
    stopPlayback();
  } else {
    exitLiveMode();
    state.isPlaying = true;
    el.playIcon.textContent = '❚❚';
    state.playTimer = setInterval(() => {
      state.hour += 0.25;
      if (state.hour > 23.5) state.hour = 6.0;
      render();
    }, 420);
  }
}

function stopPlayback() {
  state.isPlaying = false;
  el.playIcon.textContent = '▶';
  if (state.playTimer) {
    clearInterval(state.playTimer);
    state.playTimer = null;
  }
}

function startLiveClockTick() {
  state.liveTimer = setInterval(() => {
    if (!state.isLive) return;
    const live = getBarcelonaLiveTime();
    if (live.exactClock !== state.liveClockStr || live.dayIndex !== state.dayIndex) {
      state.liveClockStr = live.exactClock;
      state.dayIndex = live.dayIndex;
      state.dayType = live.dayType;
      state.season = live.season;
      state.hour = live.hour;
      render();
    }
  }, 15000);
}

function bindEvents() {
  el.timeSlider.addEventListener('input', (e) => {
    stopPlayback();
    exitLiveMode();
    state.hour = parseFloat(e.target.value);
    render();
  });

  if (el.solarMarkers) {
    el.solarMarkers.addEventListener('click', (e) => {
      const pin = e.target.closest('[data-solar-hour]');
      if (!pin) return;
      stopPlayback();
      exitLiveMode();
      const raw = parseFloat(pin.dataset.solarHour);
      state.hour = Math.max(6.0, Math.min(23.5, Math.round(raw * 4) / 4));
      render();
    });
  }

  el.btnPlay.addEventListener('click', togglePlayback);

  el.btnLiveToggle.addEventListener('click', () => {
    if (state.isLive) {
      exitLiveMode();
      render();
    } else {
      syncToLiveNow();
    }
  });

  el.btnAssistantLive.addEventListener('click', syncToLiveNow);

  el.btnAssistantFab.addEventListener('click', () => {
    state.assistantOpen = !state.assistantOpen;
    renderAssistant();
  });
  el.btnAssistantMinimize.addEventListener('click', () => {
    state.assistantOpen = false;
    state.mobileSheet = null;
    render();
  });

  // Mobile bottom nav
  const toggleMobileSheet = (sheetName) => {
    state.mobileSheet = state.mobileSheet === sheetName ? null : sheetName;
    if (sheetName === 'guide') state.assistantOpen = state.mobileSheet === 'guide';
    render();
  };
  el.mobBtnTime.addEventListener('click', () => toggleMobileSheet('time'));
  el.mobBtnGuide.addEventListener('click', () => toggleMobileSheet('guide'));
  el.mobBtnZones.addEventListener('click', () => toggleMobileSheet('zones'));
  el.mobBtnHome.addEventListener('click', () => {
    state.mobileSheet = null;
    callbacks.onSelectHome();
  });
  el.btnCloseMobileSidebar.addEventListener('click', () => {
    state.mobileSheet = null;
    render();
  });
  if (el.btnCloseMobileTime) {
    el.btnCloseMobileTime.addEventListener('click', () => {
      state.mobileSheet = null;
      render();
    });
  }
  if (el.mobBtnOrbit) {
    el.mobBtnOrbit.addEventListener('click', () => illustratedMap.orbitBy(45));
  }
  if (el.mobBtnReset) {
    el.mobBtnReset.addEventListener('click', () => {
      if (state.mapView === 'illustrated') illustratedMap.resetView();
      else streetMap.resetView();
    });
  }
  if (el.mobileSpotCard) {
    el.mobileSpotCard.addEventListener('click', (e) => {
      if (e.target.closest('[data-mob-action="close-spot"]')) {
        callbacks.onClearSelection();
        return;
      }
      if (e.target.closest('[data-mob-action="open-details"]')) {
        state.mobileSheet = 'zones';
        render();
      }
    });
  }

  if (el.btnToggleHeat) {
    el.btnToggleHeat.addEventListener('click', () => { state.showHeatRadar = !state.showHeatRadar; render(); });
  }
  if (el.btnLayersMenu && el.layersPopover) {
    const closeLayers = () => {
      el.layersPopover.classList.add('is-hidden');
      el.btnLayersMenu.setAttribute('aria-expanded', 'false');
    };
    el.btnLayersMenu.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = el.layersPopover.classList.contains('is-hidden');
      el.layersPopover.classList.toggle('is-hidden', !willOpen);
      el.btnLayersMenu.setAttribute('aria-expanded', String(willOpen));
    });
    document.addEventListener('click', (e) => {
      if (!el.layersPopover.classList.contains('is-hidden') && !e.target.closest('.layers-menu-wrap')) {
        closeLayers();
      }
    });
    el.btnOpenMatrix.addEventListener('click', closeLayers);
    if (el.btnPhoneMode) el.btnPhoneMode.addEventListener('click', closeLayers);
  }
  el.btnToggleClusters.addEventListener('click', () => { state.showClusters = !state.showClusters; render(); });

  // Live weather pill opens Pulse live feeds cleanly (exiting any drill-down)
  if (el.btnWeatherPill) {
    el.btnWeatherPill.addEventListener('click', () => {
      state.selectedHome = false;
      state.selectedZoneId = null;
      state.selectedSpotId = null;
      state.selectedAreaTypeId = null;
      state.zoneActivityFilter = null;
      state.sidebarTab = 'insights';
      if (isMobileViewport()) state.mobileSheet = 'zones';
      if (el.panelScroll) el.panelScroll.scrollTop = 0;
      render();
    });
  }

  // Live Streets tile provider switcher (OSM / Esri Satellite / OpenTopo)
  if (el.streetProviderBar) {
    el.streetProviderBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tile-provider]');
      if (!btn) return;
      state.streetProvider = btn.dataset.tileProvider;
      streetMap.setProvider(state.streetProvider);
      render();
    });
  }

  // iPhone Screen Mode (Phone Mode)
  const openPhoneMode = () => {
    if (isEmbeddedPhone) return;
    if (el.iphoneStatusClock) el.iphoneStatusClock.textContent = getBarcelonaLiveTime().exactClock;
    if (!el.phoneIframe.getAttribute('src')) {
      el.phoneIframe.setAttribute('src', './index.html?embedded=phone');
    }
    el.phoneOverlay.classList.remove('is-hidden');
  };
  const closePhoneMode = () => {
    el.phoneOverlay.classList.add('is-hidden');
  };
  if (el.btnPhoneMode) el.btnPhoneMode.addEventListener('click', openPhoneMode);
  if (el.btnExitPhone) el.btnExitPhone.addEventListener('click', closePhoneMode);
  if (el.btnReloadPhone) {
    el.btnReloadPhone.addEventListener('click', () => {
      el.phoneIframe.setAttribute('src', `./index.html?embedded=phone&t=${Date.now()}`);
    });
  }
  if (el.btnCopyIphoneUrl) {
    el.btnCopyIphoneUrl.addEventListener('click', async () => {
      const url = el.iphoneShareUrl.textContent.trim();
      try {
        await navigator.clipboard.writeText(url);
        el.btnCopyIphoneUrl.textContent = 'Copied!';
        setTimeout(() => { el.btnCopyIphoneUrl.textContent = 'Copy'; }, 1800);
      } catch {
        el.btnCopyIphoneUrl.textContent = 'Select URL';
      }
    });
  }
  if (el.phoneOverlay) {
    el.phoneOverlay.addEventListener('click', (e) => {
      if (e.target === el.phoneOverlay) closePhoneMode();
    });
  }

  el.btnWinter.addEventListener('click', () => { exitLiveMode(); state.season = 'winter'; render(); });
  el.btnSummer.addEventListener('click', () => { exitLiveMode(); state.season = 'summer'; render(); });

  el.btnView2D.addEventListener('click', switchTo2D);
  el.btnView3D.addEventListener('click', switchTo3D);
  el.btnViewStreet.addEventListener('click', () => {
    state.mapView = 'street';
    streetMap.ensureInitialized();
    render();
    streetMap.invalidate();
  });

  el.btnQuick3D.addEventListener('click', () => {
    if (state.mapView !== 'illustrated') switchTo3D();
    else if (state.is3D) switchTo2D();
    else switchTo3D();
  });

  el.btnOrbitLeft.addEventListener('click', () => illustratedMap.orbitBy(-25));
  el.btnOrbitRight.addEventListener('click', () => illustratedMap.orbitBy(25));
  el.compassWidget.addEventListener('click', () => illustratedMap.resetCompass());

  el.btnToggleCadence.addEventListener('click', () => { state.showCadence = !state.showCadence; render(); });
  el.btnTogglePrime.addEventListener('click', () => { state.filterPrimeOnly = !state.filterPrimeOnly; render(); });

  el.areaTypeBar.addEventListener('click', (e) => {
    const actBtn = e.target.closest('[data-atb-action]');
    if (actBtn) {
      const act = actBtn.dataset.atbAction;
      if (act === 'clear-zone') {
        callbacks.onClearSelection();
      } else if (act === 'ask-oriol') {
        const zone = ZONES.find(z => z.id === state.selectedZoneId);
        const areaMeta = state.zoneActivityFilter ? AREA_TYPES.find(a => a.id === state.zoneActivityFilter) : null;
        state.guideMode = 'chat';
        state.assistantOpen = true;
        render();
        if (zone) {
          const prompt = areaMeta
            ? `Build a ${areaMeta.label.toLowerCase()} plan in ${zone.name} (${zone.code}) right now from La Pau`
            : `What are the best activities in ${zone.name} (${zone.code}) right now from La Pau?`;
          sendChatMessage(prompt);
        }
      }
      return;
    }
    const btn = e.target.closest('[data-area-filter]');
    if (!btn) return;
    toggleAreaTypeFilter(btn.dataset.areaFilter, e.metaKey || e.ctrlKey || e.shiftKey);
  });

  el.btnZoomIn.addEventListener('click', () => {
    if (state.mapView === 'illustrated') illustratedMap.setZoom(illustratedMap.targetCamera.zoom * 1.25);
    else streetMap.zoomIn();
  });
  el.btnZoomOut.addEventListener('click', () => {
    if (state.mapView === 'illustrated') illustratedMap.setZoom(illustratedMap.targetCamera.zoom * 0.8);
    else streetMap.zoomOut();
  });
  if (el.zoomSlider) {
    el.zoomSlider.addEventListener('input', (e) => {
      const z = zoomFromSlider(parseFloat(e.target.value));
      if (state.mapView === 'illustrated') {
        illustratedMap.setZoom(z);
        syncZoomUi(z);
      }
    });
  }
  el.btnZoomReset.addEventListener('click', () => {
    if (state.mapView === 'illustrated') illustratedMap.resetView();
    else streetMap.resetView();
  });

  el.tabZones.addEventListener('click', () => { state.sidebarTab = 'zones'; render(); });
  if (el.tabVetted) el.tabVetted.addEventListener('click', () => { state.sidebarTab = 'vetted'; render(); });
  el.tabInsights.addEventListener('click', () => { state.sidebarTab = 'insights'; render(); });

  if (el.sidebarDrillBar) {
    el.sidebarDrillBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-drill-action]');
      if (!btn) return;
      const act = btn.dataset.drillAction;
      if (act === 'back-zone') {
        state.selectedSpotId = null;
        state.selectedVettedId = null;
        if (el.panelScroll) el.panelScroll.scrollTop = 0;
        render();
      } else if (act === 'clear-area') {
        toggleAreaTypeFilter('all');
        if (el.panelScroll) el.panelScroll.scrollTop = 0;
      } else {
        callbacks.onClearSelection();
        if (el.panelScroll) el.panelScroll.scrollTop = 0;
      }
    });
  }

  if (el.vettedPanel) {
    el.vettedPanel.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'vetted-search-input') {
        state.vettedSearch = e.target.value;
        renderVettedResultsOnly();
      }
    });
    el.vettedPanel.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="clear-search"]')) {
        state.vettedSearch = '';
        render();
        return;
      }
      if (e.target.closest('[data-action="toggle-sort-now"]')) {
        state.vettedSortBestNow = !state.vettedSortBestNow;
        render();
        return;
      }
      const routeBtn = e.target.closest('[data-toggle-route]');
      if (routeBtn) {
        toggleRouteStop(routeBtn.dataset.toggleRoute);
        return;
      }
      const catBtn = e.target.closest('[data-vetted-cat]');
      if (catBtn) {
        state.vettedCategory = catBtn.dataset.vettedCat;
        render();
        return;
      }
      const zoneBtn = e.target.closest('[data-vetted-zone]');
      if (zoneBtn) {
        state.vettedZone = zoneBtn.dataset.vettedZone;
        render();
        return;
      }
      const flyBtn = e.target.closest('[data-fly-vetted]');
      if (flyBtn) {
        focusVettedVenue(flyBtn.dataset.flyVetted);
      }
    });
  }

  // Insights delegated actions
  el.insightsPanel.addEventListener('click', (e) => {
    const spotBtn = e.target.closest('[data-insight-spot]');
    if (spotBtn) {
      callbacks.onSelectSpot(spotBtn.dataset.insightSpot);
      return;
    }
    const hourBtn = e.target.closest('[data-jump-hour]');
    if (hourBtn) {
      stopPlayback();
      exitLiveMode();
      state.hour = parseFloat(hourBtn.dataset.jumpHour);
      render();
    }
  });

  // Guide Mode tabs & Conversational Plan Chat events
  el.guideTabQuick.addEventListener('click', () => {
    state.guideMode = 'quick';
    renderAssistant();
  });
  el.guideTabChat.addEventListener('click', () => {
    state.guideMode = 'chat';
    renderAssistant();
  });
  el.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    sendChatMessage(el.chatInput.value);
    el.chatInput.value = '';
  });
  el.chatPrompts.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-chat-prompt]');
    if (chip) sendChatMessage(chip.dataset.chatPrompt);
  });
  el.chatMessages.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="clear-plan"]')) {
      state.activePlan = null;
      render();
      return;
    }
    const stopBtn = e.target.closest('[data-plan-spot]');
    if (stopBtn) {
      callbacks.onSelectSpot(stopBtn.dataset.planSpot);
    }
  });

  el.zonesList.addEventListener('click', (e) => {
    const qCat = e.target.closest('[data-quick-cat]');
    if (qCat) {
      state.vettedCategory = qCat.dataset.quickCat;
      state.vettedZone = 'all';
      state.sidebarTab = 'vetted';
      if (el.panelScroll) el.panelScroll.scrollTop = 0;
      render();
      return;
    }
    const card = e.target.closest('[data-zone-card]');
    if (!card) return;
    const zoneId = card.dataset.zoneCard;
    callbacks.onSelectZone(zoneId, { fromSidebar: true });
    if (el.panelScroll) el.panelScroll.scrollTop = 0;
  });

  if (el.zoneFocusBanner) {
    el.zoneFocusBanner.addEventListener('click', (e) => {
      const actBtn = e.target.closest('[data-zfb-activity]');
      if (actBtn) {
        setZoneActivityFocus(actBtn.dataset.zfbActivity);
        return;
      }
      const actionBtn = e.target.closest('[data-zfb-action]');
      if (!actionBtn) return;
      const act = actionBtn.dataset.zfbAction;
      if (act === 'close-zone') {
        callbacks.onClearSelection();
      } else if (act === 'open-details') {
        state.sidebarTab = 'zones';
        state.mobileSheet = 'zones';
        render();
      } else if (act === 'ask-oriol') {
        const zone = ZONES.find(z => z.id === state.selectedZoneId);
        const areaMeta = state.zoneActivityFilter ? AREA_TYPES.find(a => a.id === state.zoneActivityFilter) : null;
        state.guideMode = 'chat';
        state.assistantOpen = true;
        if (isMobileViewport()) state.mobileSheet = 'guide';
        render();
        if (zone) {
          const prompt = areaMeta
            ? `Build a ${areaMeta.label.toLowerCase()} plan in ${zone.name} (${zone.code}) right now from La Pau`
            : `What are the best activities in ${zone.name} (${zone.code}) right now from La Pau?`;
          sendChatMessage(prompt);
        }
      }
    });
  }

  // Legacy areasList listener removed in favor of Top Spots + Drill-Down sidebar

  // Gemini API Key inline setup (stored strictly in localStorage)
  if (el.btnGeminiKey) {
    el.btnGeminiKey.addEventListener('click', () => {
      state.showGeminiKeyBar = !state.showGeminiKeyBar;
      if (state.showGeminiKeyBar && el.geminiKeyInput) {
        el.geminiKeyInput.value = getSavedGeminiKey();
      }
      renderChatView();
    });
  }
  if (el.geminiKeyForm) {
    el.geminiKeyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      saveGeminiKey(el.geminiKeyInput.value);
      state.showGeminiKeyBar = false;
      renderChatView();
    });
  }

  el.selectionDetail.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="close-detail"]')) {
      callbacks.onClearSelection();
      return;
    }
    if (e.target.closest('[data-action="clear-area-filter"]')) {
      toggleAreaTypeFilter('all');
      return;
    }
    const zoneActBtn = e.target.closest('[data-zone-activity]');
    if (zoneActBtn) {
      setZoneActivityFocus(zoneActBtn.dataset.zoneActivity, { closeMobileSheet: true });
      return;
    }
    const zoneVetCatBtn = e.target.closest('[data-zone-vetted-cat]');
    if (zoneVetCatBtn) {
      state.zoneVettedCat = zoneVetCatBtn.dataset.zoneVettedCat;
      render();
      return;
    }
    const flyVetBtn = e.target.closest('[data-fly-vetted]');
    if (flyVetBtn) {
      focusVettedVenue(flyVetBtn.dataset.flyVetted);
      return;
    }
    const routeBtn = e.target.closest('[data-toggle-route]');
    if (routeBtn) {
      toggleRouteStop(routeBtn.dataset.toggleRoute);
      return;
    }
    const sparkBtn = e.target.closest('[data-spark-hour]');
    if (sparkBtn) {
      stopPlayback();
      exitLiveMode();
      state.hour = parseFloat(sparkBtn.dataset.sparkHour);
      render();
      return;
    }
    const focusBtn = e.target.closest('[data-focus-spot]');
    if (focusBtn) {
      callbacks.onSelectSpot(focusBtn.dataset.focusSpot);
      return;
    }
    const osmBtn = e.target.closest('[data-load-osm]');
    if (osmBtn) {
      const spotId = osmBtn.dataset.loadOsm;
      const spot = SPOTS.find(s => s.id === spotId);
      if (spot && !state.spotNearby[spotId]?.loading) {
        state.spotNearby[spotId] = { loading: true, places: null };
        render();
        fetchNearbyOsmPlaces(spotId, spot.lat, spot.lng).then(places => {
          state.spotNearby[spotId] = { loading: false, places: places || [] };
          if (state.selectedSpotId === spotId) render();
        });
      }
      return;
    }
    const jumpBtn = e.target.closest('[data-jump-spot]');
    if (jumpBtn) {
      const spot = SPOTS.find(s => s.id === jumpBtn.dataset.jumpSpot);
      if (spot) {
        stopPlayback();
        exitLiveMode();
        state.dayType = spot.bestTime.dayType;
        state.dayIndex = spot.bestTime.dayType === 'weekend' ? 5 : 2;
        state.hour = spot.bestTime.hour;
        render();
      }
    }
  });

  el.btnOpenMatrix.addEventListener('click', () => {
    renderMatrix();
    el.matrixModal.classList.remove('is-hidden');
  });
  el.btnCloseMatrix.addEventListener('click', () => el.matrixModal.classList.add('is-hidden'));
  el.matrixModal.addEventListener('click', (e) => {
    if (e.target === el.matrixModal) {
      el.matrixModal.classList.add('is-hidden');
      return;
    }
    const cell = e.target.closest('.matrix-cell');
    if (cell) {
      stopPlayback();
      exitLiveMode();
      state.dayType = cell.dataset.mDay;
      state.dayIndex = cell.dataset.mDay === 'weekend' ? 5 : 2;
      state.hour = parseFloat(cell.dataset.mHour);
      state.selectedZoneId = cell.dataset.mZone;
      state.selectedSpotId = null;
      state.selectedAreaTypeId = null;
      el.matrixModal.classList.add('is-hidden');
      render();
    }
  });

  // Persistent My Route Pill & Drawer Events
  if (el.routeFabPill) {
    el.routeFabPill.addEventListener('click', (e) => {
      if (e.target.closest('[data-route-action="toggle-drawer"]')) {
        state.routeDrawerOpen = !state.routeDrawerOpen;
        renderRouteWidgets();
      }
    });
  }
  if (el.routeDrawer) {
    el.routeDrawer.addEventListener('click', (e) => {
      const act = e.target.closest('[data-route-action]')?.dataset.routeAction;
      if (act === 'close-drawer') { state.routeDrawerOpen = false; renderRouteWidgets(); return; }
      if (act === 'clear-all') { state.userRouteIds = []; state.routeDrawerOpen = false; persistSavedRoute([]); render(); return; }
      const rem = e.target.closest('[data-route-remove]')?.dataset.routeRemove;
      if (rem) { toggleRouteStop(rem); return; }
      const fly = e.target.closest('[data-route-fly]')?.dataset.routeFly;
      if (fly) { focusVettedVenue(fly); }
    });
  }

  // ⌘K Spotlight Command Palette
  const getCmdItems = (query) => {
    const q = (query || '').trim().toLowerCase();
    const s = SEASONS[state.season];
    const peakH = (s.sunrise + s.sunset) / 2;
    const quickActions = [
      { id: 'act-3d', group: 'Quick Actions', ico: '🧊', title: state.is3D ? 'Switch to 2D Map' : 'Switch to 3D Diorama', sub: 'Toggle Apple-Maps-style 3D tilt', right: '3', run: () => state.is3D ? switchTo2D() : switchTo3D() },
      { id: 'act-live', group: 'Quick Actions', ico: '🟢', title: 'Sync to Live Barcelona Time', sub: 'Real Europe/Madrid clock & weather', right: 'L', run: () => syncToLiveNow() },
      { id: 'act-sunrise', group: 'Quick Actions', ico: '🌅', title: `Jump to Sunrise (${formatHour(s.sunrise)})`, sub: 'Quiet coastal miles & morning coffee', right: 'Solar', run: () => { stopPlayback(); exitLiveMode(); state.hour = Math.round(s.sunrise * 4) / 4; render(); } },
      { id: 'act-peak', group: 'Quick Actions', ico: '☀️', title: `Jump to Peak Sun (${formatHour(peakH)})`, sub: 'Solar noon · parks & village lunches', right: 'Solar', run: () => { stopPlayback(); exitLiveMode(); state.hour = Math.round(peakH * 4) / 4; render(); } },
      { id: 'act-sunset', group: 'Quick Actions', ico: '🌇', title: `Jump to Sunset / Golden Hour (${formatHour(s.sunset)})`, sub: 'Twilight shift into villages & downtown', right: 'Solar', run: () => { stopPlayback(); exitLiveMode(); state.hour = Math.round(s.sunset * 4) / 4; render(); } },
      { id: 'act-guide', group: 'Quick Actions', ico: '✦', title: 'Ask Oriol · Gemini Thinking Guide', sub: 'Build a custom multi-stop plan from La Pau', right: 'G', run: () => { state.guideMode = 'chat'; state.assistantOpen = true; if (isMobileViewport()) state.mobileSheet = 'guide'; render(); } }
    ];
    const zoneItems = ZONES.map(z => ({
      id: `z-${z.id}`, group: 'Barcelona Zones', ico: z.id, title: `${z.code} · ${z.name}`, sub: z.subtitle, right: 'Zone',
      run: () => callbacks.onSelectZone(z.id)
    }));
    const catItems = AREA_TYPES.map(a => ({
      id: `c-${a.id}`, group: 'Explore Categories', ico: ACTIVITY_EMOJI[a.id] || '●', title: a.fullLabel, sub: a.description, right: 'Filter',
      run: () => { state.selectedZoneId = null; toggleAreaTypeFilter(a.id, false); }
    }));
    const vettedItems = VETTED_SPOTS.map(v => {
      const cat = VETTED_CATEGORIES.find(c => c.id === v.category);
      const tr = estimateVenueTransitFromLaPau(v);
      const live = getLiveSpotScore(v);
      return {
        id: `v-${v.id}`,
        group: 'Vetted Google Maps Spots',
        ico: cat ? cat.emoji : '⭐',
        title: v.name,
        sub: `${v.barri} · ${v.why}`,
        right: `${live.badge || v.price} · ${tr.mins}m`,
        searchBlob: `${v.name} ${v.barri} ${v.category} ${v.why} zone ${v.zone}`.toLowerCase(),
        run: () => {
          state.selectedHome = false;
          state.selectedZoneId = null;
          state.selectedSpotId = null;
          state.selectedAreaTypeId = null;
          state.sidebarTab = 'vetted';
          state.vettedCategory = 'all';
          state.vettedZone = 'all';
          focusVettedVenue(v.id);
        }
      };
    });

    if (!q) {
      const bestNowSpots = [...vettedItems].sort((a, b) => {
        const va = VETTED_SPOTS.find(x => `v-${x.id}` === a.id);
        const vb = VETTED_SPOTS.find(x => `v-${x.id}` === b.id);
        return getLiveSpotScore(vb).score - getLiveSpotScore(va).score;
      }).slice(0, 6);
      return [...bestNowSpots, ...catItems.slice(0, 4), ...quickActions.slice(0, 4)];
    }
    const all = [...vettedItems, ...zoneItems, ...catItems, ...quickActions];
    return all.filter(it => (it.searchBlob || `${it.title} ${it.sub}`).toLowerCase().includes(q)).slice(0, 14);
  };

  let currentCmdItems = [];
  const renderCmdPalette = () => {
    if (!el.cmdResults) return;
    currentCmdItems = getCmdItems(state.cmdQuery);
    state.cmdActiveIndex = Math.max(0, Math.min(state.cmdActiveIndex, Math.max(0, currentCmdItems.length - 1)));
    let lastGroup = '';
    el.cmdResults.innerHTML = currentCmdItems.length ? currentCmdItems.map((it, idx) => {
      const hdr = it.group !== lastGroup ? `<div class="cmd-group-lbl">${it.group}</div>` : '';
      lastGroup = it.group;
      return `${hdr}
        <button type="button" class="cmd-item ${idx === state.cmdActiveIndex ? 'is-active' : ''}" data-cmd-idx="${idx}">
          <div class="cmd-item-left">
            <span class="cmd-item-ico">${it.ico}</span>
            <div style="min-width:0;">
              <div class="cmd-item-title">${it.title}</div>
              <div class="cmd-item-sub">${it.sub}</div>
            </div>
          </div>
          <span class="cmd-item-right">${it.right}</span>
        </button>`;
    }).join('') : '<div style="padding:20px; text-align:center; font-size:12.5px; color:var(--text-muted);">No matching Barcelona places or actions.</div>';
  };

  const openCmdPalette = () => {
    if (!el.cmdModal) return;
    state.cmdOpen = true;
    state.cmdQuery = '';
    state.cmdActiveIndex = 0;
    el.cmdModal.classList.remove('is-hidden');
    if (el.cmdInput) { el.cmdInput.value = ''; el.cmdInput.focus(); }
    renderCmdPalette();
  };
  const closeCmdPalette = () => {
    if (!el.cmdModal) return;
    state.cmdOpen = false;
    el.cmdModal.classList.add('is-hidden');
  };

  if (el.btnCmdK) el.btnCmdK.addEventListener('click', openCmdPalette);
  if (el.cmdModal) {
    el.cmdModal.addEventListener('click', (e) => {
      if (e.target === el.cmdModal) closeCmdPalette();
    });
  }
  if (el.cmdInput) {
    el.cmdInput.addEventListener('input', (e) => {
      state.cmdQuery = e.target.value;
      state.cmdActiveIndex = 0;
      renderCmdPalette();
    });
    el.cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); state.cmdActiveIndex = Math.min(currentCmdItems.length - 1, state.cmdActiveIndex + 1); renderCmdPalette(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); state.cmdActiveIndex = Math.max(0, state.cmdActiveIndex - 1); renderCmdPalette(); }
      else if (e.key === 'Enter' && currentCmdItems[state.cmdActiveIndex]) {
        e.preventDefault();
        const chosen = currentCmdItems[state.cmdActiveIndex];
        closeCmdPalette();
        chosen.run();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeCmdPalette();
      }
    });
  }
  if (el.cmdResults) {
    el.cmdResults.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cmd-idx]');
      if (!btn) return;
      const chosen = currentCmdItems[parseInt(btn.dataset.cmdIdx, 10)];
      if (chosen) { closeCmdPalette(); chosen.run(); }
    });
  }

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (state.cmdOpen) closeCmdPalette();
      else openCmdPalette();
      return;
    }
    if (e.target.tagName === 'INPUT') return;
    if (e.key === '/') {
      e.preventDefault();
      openCmdPalette();
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      togglePlayback();
    } else if (e.key.toLowerCase() === 'l') {
      if (state.isLive) { exitLiveMode(); render(); }
      else syncToLiveNow();
    } else if (e.key.toLowerCase() === 'g') {
      state.assistantOpen = !state.assistantOpen;
      renderAssistant();
    } else if (e.key === '3') {
      if (state.mapView === 'illustrated' && state.is3D) switchTo2D();
      else switchTo3D();
    } else if (e.key === 'ArrowRight') {
      stopPlayback();
      exitLiveMode();
      state.hour = Math.min(23.5, state.hour + 0.5);
      render();
    } else if (e.key === 'ArrowLeft') {
      stopPlayback();
      exitLiveMode();
      state.hour = Math.max(6.0, state.hour - 0.5);
      render();
    } else if (['a', 'b', 'c', 'd', 'e'].includes(e.key.toLowerCase())) {
      callbacks.onSelectZone(e.key.toUpperCase());
    } else if (e.key.toLowerCase() === 'p' && !isEmbeddedPhone) {
      if (el.phoneOverlay.classList.contains('is-hidden')) openPhoneMode();
      else closePhoneMode();
    } else if (e.key === 'Escape') {
      closeCmdPalette();
      if (el.layersPopover) el.layersPopover.classList.add('is-hidden');
      state.routeDrawerOpen = false;
      el.matrixModal.classList.add('is-hidden');
      if (el.phoneOverlay) el.phoneOverlay.classList.add('is-hidden');
      callbacks.onClearSelection();
    }
  });
}

// Boot & fetch live public Barcelona data providers (Open-Meteo Weather/Marine/Air + CityBikes Bicing)
initWeekdayStrip();
initPresets();
initAssistantControls();
bindEvents();
startLiveClockTick();
render();

const refreshLiveData = () => {
  fetchAllLiveProviders((lp) => {
    // Sync today's real astronomical sunrise/sunset from Open-Meteo when live
    if (lp.weather?.sunrise && lp.weather?.sunset && state.isLive) {
      SEASONS[state.season].sunrise = lp.weather.sunrise.hour;
      SEASONS[state.season].sunset = lp.weather.sunset.hour;
      SEASONS[state.season].duskEnd = lp.weather.sunset.hour + 0.6;
    }
    render();
  });
};
refreshLiveData();
setInterval(refreshLiveData, 5 * 60 * 1000);
