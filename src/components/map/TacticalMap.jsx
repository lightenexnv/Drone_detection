import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, Target, Navigation, Globe, Map as MapIcon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

// Priority Incident Marker Icon
const createPriorityIcon = (priority, isSelected, victimCount) => {
  let bgClass = 'bg-command-low';
  if (priority === 'CRITICAL') bgClass = 'bg-command-critical';
  else if (priority === 'HIGH') bgClass = 'bg-command-high';

  const selectedRing = isSelected
    ? `<div class="absolute -inset-2.5 rounded-full border-2 border-command-accent animate-ping opacity-75"></div>
       <div class="absolute -inset-2.5 rounded-full border-2 border-command-accent"></div>`
    : '';

  const pulseEffect = priority === 'CRITICAL' ? 'marker-critical-pulse' : '';

  const html = `
    <div class="relative flex items-center justify-center cursor-pointer group">
      ${selectedRing}
      <div class="w-8 h-8 rounded-full ${bgClass} ${pulseEffect} flex items-center justify-center text-white font-mono font-bold text-xs shadow-lg border-2 border-command-bg transition-transform group-hover:scale-110">
        ${victimCount > 0 ? victimCount : '!'}
      </div>
      <div class="absolute -bottom-5 bg-command-surface text-command-text font-mono text-[9px] px-1.5 py-0.5 rounded border border-command-border whitespace-nowrap font-semibold">
        ${priority}
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'custom-leaflet-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18]
  });
};

// Custom Drone Vector Icon
const createDroneIcon = (droneId, heading = 0, isPrimary = false) => {
  const color = isPrimary ? '#00A3FF' : '#34C759';
  const html = `
    <div class="relative flex items-center justify-center cursor-pointer group">
      <div class="absolute -inset-2 rounded-full bg-command-accent/20 animate-ping"></div>
      <div class="w-9 h-9 rounded-full bg-command-surface border-2 border-[${color}] flex items-center justify-center shadow-xl transform transition-transform group-hover:scale-110" style="transform: rotate(${heading}deg)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polygon points="12 2 19 21 12 17 5 21 12 2" />
        </svg>
      </div>
      <div class="absolute -bottom-5 bg-command-surface text-command-text font-mono text-[9px] font-bold px-1.5 py-0.5 rounded border border-command-border shadow-md whitespace-nowrap">
        ${droneId}
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'drone-leaflet-marker',
    iconSize: [36, 36],
    iconAnchor: [18, 18]
  });
};

// Department HQ / Unit Marker Icon
const createAgencyIcon = (dept) => {
  let symbol = '🚑';
  if (dept.id === 'NDRF') symbol = '🚤';
  else if (dept.id === 'AIR_SAR') symbol = '🚁';
  else if (dept.id === 'POLICE') symbol = '🛡️';

  const html = `
    <div class="relative flex items-center justify-center cursor-pointer">
      <div class="w-7 h-7 rounded-md bg-command-surface border-2 border-[#00A3FF] flex items-center justify-center shadow-md text-xs">
        ${symbol}
      </div>
      <div class="absolute -bottom-4 bg-command-surface text-command-text font-mono text-[8px] font-bold px-1 py-0.2 rounded border border-command-border">
        ${dept.id}
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'agency-leaflet-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });
};

const SATELLITE_TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const CARTODB_DARK_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const CARTODB_LIGHT_URL = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

export default function TacticalMap({
  incidents,
  selectedIncidentId,
  onSelectIncident,
  fleetDrones,
  departments,
  onOpenDroneModal
}) {
  const { theme } = useTheme();
  const [mapType, setMapType] = useState('SATELLITE'); // SATELLITE | VECTOR
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const incidentMarkersRef = useRef({});
  const droneMarkersRef = useRef({});
  const agencyMarkersRef = useRef({});

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;

    const initialLat = 26.2483;
    const initialLng = 92.5116;

    const map = L.map(mapRef.current, {
      center: [initialLat, initialLng],
      zoom: 14,
      zoomControl: false,
      attributionControl: true
    });

    const tileLayer = L.tileLayer(SATELLITE_TILE_URL, {
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP | Assam Satellite Recon',
      maxZoom: 19
    }).addTo(map);

    tileLayerRef.current = tileLayer;

    // Zoom Controls top-right
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Sector Geofence Polygon (ASSAM BRAHMAPUTRA ZONE 01 Boundary)
    const sectorBounds = [
      [26.2600, 92.4950],
      [26.2600, 92.5300],
      [26.2350, 92.5300],
      [26.2350, 92.4950]
    ];

    L.polygon(sectorBounds, {
      color: '#00A3FF',
      weight: 2,
      dashArray: '6, 6',
      fillColor: '#00A3FF',
      fillOpacity: 0.06
    }).addTo(map);

    leafletMapRef.current = map;

    return () => {
      map.remove();
      leafletMapRef.current = null;
    };
  }, []);

  // Update Tile Layer dynamically when Map Type or Theme changes
  useEffect(() => {
    if (!tileLayerRef.current) return;

    let targetUrl = SATELLITE_TILE_URL;
    let targetAttr = 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP | Assam Satellite Recon';

    if (mapType === 'VECTOR') {
      targetUrl = theme === 'light' ? CARTODB_LIGHT_URL : CARTODB_DARK_URL;
      targetAttr = '&copy; OpenStreetMap &copy; CARTO | SIH25047 Ground Control (Assam)';
    }

    tileLayerRef.current.setUrl(targetUrl);
  }, [mapType, theme]);

  // Render & Update Fleet Drone Markers
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map || !fleetDrones) return;

    fleetDrones.forEach(drone => {
      if (drone.status === 'STANDBY') {
        if (droneMarkersRef.current[drone.id]) {
          map.removeLayer(droneMarkersRef.current[drone.id]);
          delete droneMarkersRef.current[drone.id];
        }
        return;
      }

      const { lat, lng } = drone.currentPos;
      const icon = createDroneIcon(drone.id, drone.heading, drone.isPrimaryView);

      if (droneMarkersRef.current[drone.id]) {
        droneMarkersRef.current[drone.id].setLatLng([lat, lng]);
        droneMarkersRef.current[drone.id].setIcon(icon);
      } else {
        const marker = L.marker([lat, lng], { icon, zIndexOffset: 1000 })
          .addTo(map)
          .on('click', () => {
            if (onOpenDroneModal) onOpenDroneModal(drone.id);
          });
        droneMarkersRef.current[drone.id] = marker;
      }
    });
  }, [fleetDrones, onOpenDroneModal]);

  // Render Agency Department Base Markers
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map || !departments) return;

    departments.forEach(dept => {
      if (!agencyMarkersRef.current[dept.id]) {
        const icon = createAgencyIcon(dept);
        const marker = L.marker([dept.baseGps.lat, dept.baseGps.lng], { icon })
          .addTo(map);
        agencyMarkersRef.current[dept.id] = marker;
      }
    });
  }, [departments]);

  // Render Incident Markers
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map) return;

    incidents.forEach(inc => {
      const isSelected = inc.id === selectedIncidentId;
      const icon = createPriorityIcon(inc.priority, isSelected, inc.victimCount);

      if (incidentMarkersRef.current[inc.id]) {
        incidentMarkersRef.current[inc.id].setLatLng([inc.gps.lat, inc.gps.lng]);
        incidentMarkersRef.current[inc.id].setIcon(icon);
      } else {
        const marker = L.marker([inc.gps.lat, inc.gps.lng], { icon })
          .addTo(map)
          .on('click', () => {
            onSelectIncident(inc.id);
          });
        incidentMarkersRef.current[inc.id] = marker;
      }
    });
  }, [incidents, selectedIncidentId, onSelectIncident]);

  // Pan Map when Selected Incident Changes
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map || !selectedIncidentId) return;

    const selectedInc = incidents.find(i => i.id === selectedIncidentId);
    if (selectedInc) {
      map.flyTo([selectedInc.gps.lat, selectedInc.gps.lng], 16, {
        animate: true,
        duration: 1.2
      });
    }
  }, [selectedIncidentId, incidents]);

  return (
    <div className="relative w-full h-full bg-command-bg rounded-lg border border-command-border overflow-hidden flex flex-col">
      {/* Map Overlay Badge & Layer Mode Switcher */}
      <div className="absolute top-3 left-3 z-[1000] flex items-center space-x-2 bg-command-surface/90 backdrop-blur-md px-3 py-1.5 rounded-md border border-command-border shadow-lg text-xs font-mono">
        <Globe className="w-4 h-4 text-command-accent" />
        <span className="font-bold text-command-text">SATELLITE GIS RECON</span>

        <div className="flex items-center space-x-1 ml-2 bg-command-bg p-0.5 rounded border border-command-border">
          <button
            onClick={() => setMapType('SATELLITE')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
              mapType === 'SATELLITE'
                ? 'bg-command-accent text-[#0B1118]'
                : 'text-command-muted hover:text-command-text'
            }`}
          >
            SATELLITE
          </button>
          <button
            onClick={() => setMapType('VECTOR')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
              mapType === 'VECTOR'
                ? 'bg-command-accent text-[#0B1118]'
                : 'text-command-muted hover:text-command-text'
            }`}
          >
            VECTOR
          </button>
        </div>
      </div>

      {/* Interactive Leaflet Satellite Surface */}
      <div ref={mapRef} className="w-full h-full z-0" />

      {/* Legend Bar */}
      <div className="absolute bottom-3 right-3 z-[1000] hidden sm:flex items-center space-x-3 bg-command-surface/90 backdrop-blur-md px-3 py-1.5 rounded-md border border-command-border shadow-lg text-[11px] font-mono">
        <div className="flex items-center space-x-1">
          <span className="w-2.5 h-2.5 rounded-full bg-command-critical" />
          <span className="text-command-muted">CRITICAL</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-2.5 h-2.5 rounded-full bg-command-high" />
          <span className="text-command-muted">HIGH</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-2.5 h-2.5 rounded-full bg-command-accent" />
          <span className="text-command-muted">DRONES</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-2.5 h-2.5 rounded-full bg-command-success" />
          <span className="text-command-muted">AGENCIES</span>
        </div>
      </div>
    </div>
  );
}
