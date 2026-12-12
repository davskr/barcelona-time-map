// Live Street Map Controller (Leaflet + Keyless CartoDB Voyager with Night CSS Filter)
// Shares the exact same WGS84 zone polygons, area-type districts, spots, and live time-state.

import { BCN_CENTER, ZONES, SPOTS, AREA_TYPES, AREA_DISTRICTS, HOME_LOCATION } from './data.js?v=12';

export class LiveStreetMap {
  constructor(container, callbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.map = null;
    this.tileLayer = null;
    this.currentTheme = null;
    this.provider = 'osm'; // 'osm' | 'satellite' | 'topo'
    this.zoneLayers = new Map();
    this.districtLayers = new Map();
    this.spotMarkers = new Map();
    this.ready = false;
  }

  ensureInitialized() {
    if (this.ready) return true;
    if (typeof window.L === 'undefined') {
      this.container.innerHTML = `
        <div class="leaflet-fallback">
          <h3>Live Street Tiles Unavailable Offline</h3>
          <p>Switch back to <strong>Illustrated 2D/3D</strong> for the full offline cartographic experience.</p>
        </div>
      `;
      return false;
    }

    const L = window.L;
    this.map = L.map(this.container, {
      center: BCN_CENTER,
      zoom: 13,
      zoomControl: false,
      attributionControl: true
    });

    this.map.on('click', () => {
      this.callbacks.onClearSelection();
    });

    // Zone polygons
    const renderOrder = ['B', 'C', 'E', 'D', 'A'];
    renderOrder.forEach(zoneId => {
      const zone = ZONES.find(z => z.id === zoneId);
      const group = L.featureGroup();
      const polys = zone.polygons.map(coords => {
        const poly = L.polygon(coords, {
          color: zone.colorBorder,
          fillColor: zone.color,
          weight: 2,
          fillOpacity: 0.24,
          smoothFactor: 1.5
        });
        poly.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          this.callbacks.onSelectZone(zone.id);
        });
        poly.bindTooltip(`${zone.code} · ${zone.name}`, { sticky: true, direction: 'top', className: 'bcn-leaflet-tip' });
        poly.addTo(group);
        return poly;
      });
      group.addTo(this.map);
      this.zoneLayers.set(zone.id, { group, polys, zone });
    });

    // Area-type district overlays
    AREA_DISTRICTS.forEach(d => {
      const meta = AREA_TYPES.find(a => a.id === d.type);
      const poly = L.polygon(d.polygon, {
        color: meta.color,
        fillColor: meta.color,
        weight: 1.5,
        fillOpacity: 0.22,
        dashArray: d.type === 'tourist' ? '5 4' : null
      });
      poly.bindTooltip(`<strong>${d.name}</strong><br/><span>${meta.fullLabel} · ${d.note}</span>`, {
        sticky: true,
        direction: 'top',
        className: 'bcn-leaflet-tip'
      });
      poly.addTo(this.map);
      this.districtLayers.set(d.id, { poly, district: d, meta });
    });

    // Spot markers colored by Area Type
    SPOTS.forEach(spot => {
      const zone = ZONES.find(z => z.id === spot.zone);
      const meta = AREA_TYPES.find(a => a.id === spot.areaType) || AREA_TYPES[0];
      const marker = L.circleMarker([spot.lat, spot.lng], {
        radius: 7,
        color: '#ffffff',
        weight: 2,
        fillColor: meta.color,
        fillOpacity: 0.96
      });
      marker.bindTooltip(`<strong>${spot.name}</strong><br/><span>${meta.label} · ${zone.code} · ${spot.tag}</span>`, {
        direction: 'top',
        offset: [0, -8],
        className: 'bcn-leaflet-tip'
      });
      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        this.callbacks.onSelectSpot(spot.id);
      });
      marker.addTo(this.map);
      this.spotMarkers.set(spot.id, { marker, spot, zone, meta });
    });

    // Home · La Pau beacon on Live Streets
    const homeMarker = L.circleMarker([HOME_LOCATION.lat, HOME_LOCATION.lng], {
      radius: 9,
      color: '#ffffff',
      weight: 2.5,
      fillColor: '#f43f5e',
      fillOpacity: 1
    });
    homeMarker.bindTooltip(`<strong>${HOME_LOCATION.name}</strong><br/><span>${HOME_LOCATION.metro} · ${HOME_LOCATION.neighborhood}</span>`, {
      permanent: false,
      direction: 'top',
      offset: [0, -10],
      className: 'bcn-leaflet-tip'
    });
    homeMarker.addTo(this.map);

    this.ready = true;
    return true;
  }

  setProvider(providerId) {
    if (this.provider === providerId) return;
    this.provider = providerId;
    if (this.ready) {
      this._rebuildTileLayer();
    }
  }

  getCenterZoom() {
    if (!this.map) return { lat: BCN_CENTER[0], lng: BCN_CENTER[1], zoom: 13 };
    const c = this.map.getCenter();
    return { lat: c.lat, lng: c.lng, zoom: this.map.getZoom() };
  }

  _rebuildTileLayer() {
    const L = window.L;
    if (this.tileLayer) {
      this.map.removeLayer(this.tileLayer);
    }
    let url = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
    let attribution = '&copy; OpenStreetMap contributors';
    let maxZoom = 19;

    if (this.provider === 'satellite') {
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution = '&copy; Esri World Imagery';
      maxZoom = 18;
    } else if (this.provider === 'topo') {
      url = 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png';
      attribution = '&copy; OpenStreetMap &copy; OpenTopoMap';
      maxZoom = 17;
    }

    this.tileLayer = L.tileLayer(url, { attribution, maxZoom }).addTo(this.map);
    this.tileLayer.bringToBack();
    const isDark = this.currentTheme === 'dark';
    this.container.classList.toggle('leaflet-night-tiles', isDark && this.provider === 'osm');
  }

  _syncTileTheme(isDark) {
    if (!this.ready) return;
    const desired = isDark ? 'dark' : 'light';
    if (!this.tileLayer) {
      this.currentTheme = desired;
      this._rebuildTileLayer();
      return;
    }
    if (this.currentTheme === desired) return;
    this.currentTheme = desired;
    this.container.classList.toggle('leaflet-night-tiles', isDark && this.provider === 'osm');
  }

  invalidate() {
    if (this.map) setTimeout(() => this.map.invalidateSize(), 60);
  }

  zoomIn() { if (this.map) this.map.zoomIn(); }
  zoomOut() { if (this.map) this.map.zoomOut(); }
  resetView() { if (this.map) this.map.setView(BCN_CENTER, 13, { animate: true }); }
  focusPoint(lat, lng, zoom = 14) { if (this.map) this.map.setView([lat, lng], zoom, { animate: true }); }
  focusPoints(latLngList, fallbackZoom = 14) {
    if (!this.map || !latLngList || !latLngList.length) return;
    if (latLngList.length === 1) {
      this.focusPoint(latLngList[0][0], latLngList[0][1], Math.max(fallbackZoom, 15));
      return;
    }
    const L = window.L;
    if (L) {
      this.map.fitBounds(L.latLngBounds(latLngList), { padding: [70, 70], maxZoom: 15, animate: true });
    }
  }

  update({ evaluations, selectedZoneId, selectedSpotId, filterPrimeOnly, activeAreaTypes, isDark }) {
    if (!this.ready) return;
    this._syncTileTheme(isDark);

    const isolatingArea = activeAreaTypes.size > 0 && activeAreaTypes.size < AREA_TYPES.length;

    for (const [zoneId, entry] of this.zoneLayers.entries()) {
      const ev = evaluations[zoneId];
      const isSelected = selectedZoneId === zoneId;
      const isDimmed = selectedZoneId && !isSelected;
      const isFiltered = filterPrimeOnly && ev.status !== 'prime';

      let fillOpacity = 0.22;
      let opacity = 0.82;
      let weight = 2;
      let dashArray = null;

      if (ev.status === 'prime') { fillOpacity = 0.32; weight = 2.8; }
      else if (ev.status === 'crowded') { fillOpacity = 0.13; dashArray = '6 5'; }
      else if (ev.status === 'perimeter') { fillOpacity = 0.08; weight = 2.8; dashArray = '7 5'; }
      else if (ev.status === 'off-map') { fillOpacity = 0.06; opacity = 0.32; dashArray = '4 6'; }

      if (isSelected) { fillOpacity = Math.min(0.5, fillOpacity + 0.14); weight += 1.4; opacity = 1; }
      else if (isDimmed) { fillOpacity *= 0.35; opacity *= 0.42; }
      if (isFiltered) { fillOpacity *= 0.15; opacity *= 0.2; }
      if (isolatingArea) { fillOpacity *= 0.45; opacity *= 0.45; }

      entry.polys.forEach(p => p.setStyle({ fillOpacity, opacity, weight, dashArray }));
    }

    for (const [, entry] of this.districtLayers.entries()) {
      const show = activeAreaTypes.has(entry.district.type);
      entry.poly.setStyle({
        fillOpacity: show ? (isolatingArea ? 0.34 : 0.14) : 0,
        opacity: show ? (isolatingArea ? 0.92 : 0.45) : 0
      });
    }

    for (const [spotId, entry] of this.spotMarkers.entries()) {
      const ev = evaluations[entry.spot.zone];
      const isSelected = selectedSpotId === spotId;
      const zoneMatches = !selectedZoneId || selectedZoneId === entry.spot.zone;
      const primePass = !filterPrimeOnly || ev.status === 'prime';
      const typePass = activeAreaTypes.size === 0 || activeAreaTypes.has(entry.spot.areaType);
      const isOff = ev.status === 'off-map';

      let fillOpacity = 0.96;
      let opacity = 1;
      const isFocusedMatch = Boolean(selectedZoneId && isolatingArea && zoneMatches && typePass);
      let radius = isSelected ? 10.5 : isFocusedMatch ? 9 : 7;

      if (!typePass && !isSelected) { fillOpacity = 0; opacity = 0; }
      else if (!primePass) { fillOpacity = 0.15; opacity = 0.2; }
      else if (!zoneMatches && !isSelected) { fillOpacity = isolatingArea ? 0.15 : 0.28; opacity = isolatingArea ? 0.2 : 0.35; }
      else if (isOff && !isSelected) { fillOpacity = 0.35; opacity = 0.42; }

      entry.marker.setStyle({ fillOpacity, opacity, radius });
      if (isSelected || isFocusedMatch) entry.marker.bringToFront();
    }
  }
}
