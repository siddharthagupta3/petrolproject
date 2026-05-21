import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, MapPin, Sparkles } from 'lucide-react';

// Custom Neon Pulse DivIcon to bypass standard Leaflet icon path resolution issues and match the premium theme perfectly
const createNeonIcon = (color, text) => {
  return L.divIcon({
    className: 'custom-neon-marker',
    html: `
      <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 30px; height: 30px;">
        <div style="
          position: absolute;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: ${color};
          opacity: 0.25;
          animation: pulse-glow-marker 2s infinite ease-out;
        "></div>
        <div style="
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: ${color};
          border: 2px solid #fff;
          box-shadow: 0 0 10px ${color};
        "></div>
        <div style="
          position: absolute;
          bottom: -18px;
          background: rgba(7, 10, 19, 0.85);
          color: #fff;
          font-size: 0.65rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
          border: 1px solid rgba(255,255,255,0.1);
          white-space: nowrap;
        ">${text}</div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -10]
  });
};

// CSS Keyframes injected dynamically inside the browser for the custom neon pulse marker
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes pulse-glow-marker {
      0% { transform: scale(0.5); opacity: 0.8; }
      100% { transform: scale(2.2); opacity: 0; }
    }
    .custom-neon-marker {
      background: transparent !important;
      border: none !important;
    }
    .glowing-route {
      filter: drop-shadow(0 0 5px var(--accent-diesel));
    }
  `;
  document.head.appendChild(style);
}

// User current location marker icon (Cyan pulse)
const userLocationIcon = L.divIcon({
  className: 'custom-neon-marker',
  html: `
    <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 34px; height: 34px;">
      <div style="
        position: absolute;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: #00e5ff;
        opacity: 0.3;
        animation: pulse-glow-marker 1.5s infinite ease-out;
      "></div>
      <div style="
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #00e5ff;
        border: 2.5px solid #070a13;
        box-shadow: 0 0 12px #00e5ff;
      "></div>
      <div style="
        position: absolute;
        top: -18px;
        background: var(--accent-diesel);
        color: #070a13;
        font-size: 0.65rem;
        font-weight: 800;
        padding: 2px 6px;
        border-radius: 4px;
        white-space: nowrap;
      ">YOU</div>
    </div>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 17]
});

// Component to dynamically pan/zoom map when user clicks a station (Vite-friendly)
function MapController({ selectedStation, triggerRoute }) {
  const map = useMap();
  
  useEffect(() => {
    if (selectedStation) {
      map.setView([selectedStation.lat, selectedStation.lng], 15, {
        animate: true,
        duration: 1.2
      });
    }
  }, [selectedStation, map]);

  return null;
}

export default function InteractiveMap({ stations, onSelectStation, filterType }) {
  const [selectedStation, setSelectedStation] = useState(null);
  const [routingPath, setRoutingPath] = useState(null);
  const [calculatingRoute, setCalculatingRoute] = useState(false);

  // Mock User coordinates in central Mumbai
  const USER_COORDS = [19.0176, 72.8561];

  // Helper to resolve neon pulse colors based on brand
  const getBrandColor = (brand) => {
    switch (brand.toLowerCase()) {
      case 'shell': return 'var(--accent-petrol)';
      case 'bharat petroleum': return 'var(--accent-cng)';
      case 'hp': return 'var(--accent-ev)';
      default: return 'var(--accent-diesel)';
    }
  };

  const handleStationClick = (station) => {
    setSelectedStation(station);
    onSelectStation(station);
    setRoutingPath(null); // clear old routes
  };

  const handleGetRoute = (station) => {
    setCalculatingRoute(true);
    // Simulate API routing calculations delay
    setTimeout(() => {
      // Create a nice bending mock roadmap from user to target coordinates
      const midLat = (USER_COORDS[0] + station.lat) / 2 + 0.005;
      const midLng = (USER_COORDS[1] + station.lng) / 2 - 0.005;
      
      setRoutingPath([
        USER_COORDS,
        [midLat, midLng],
        [station.lat, station.lng]
      ]);
      setCalculatingRoute(false);
    }, 1000);
  };

  // Filter stations based on select dropdowns
  const filteredStations = stations.filter(station => {
    if (filterType === 'all') return true;
    // check if station has stock of selected type
    return station.stock[filterType.toLowerCase()] > 100;
  });

  return (
    <div className="map-wrapper dark-map" style={{ width: '100%', height: '100%' }}>
      {calculatingRoute && (
        <div className="route-calculating-banner">
          <Navigation size={14} className="animate-spin" />
          Calculating Safest Tanker Route...
        </div>
      )}

      <MapContainer 
        center={[19.0176, 72.8561]} 
        zoom={12} 
        style={{ width: '100%', height: '100%' }}
        scrollWheelZoom={true}
      >
        {/* Dark Matter CartoDB Vector Tiles for high tech visual aesthetics */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {/* User Marker */}
        <Marker position={USER_COORDS} icon={userLocationIcon}>
          <Popup>
            <div style={{ textAlign: 'center' }}>
              <strong style={{ color: 'var(--accent-diesel)' }}>Fleet HQ Terminal</strong>
              <p style={{ fontSize: '0.75rem', marginTop: '4px' }}>Logistics Supervisor</p>
            </div>
          </Popup>
        </Marker>

        {/* Station Markers */}
        {filteredStations.map(station => {
          const color = getBrandColor(station.brand);
          const icon = createNeonIcon(color, station.brand.split(' ')[0]);

          return (
            <Marker 
              key={station.id} 
              position={[station.lat, station.lng]} 
              icon={icon}
              eventHandlers={{
                click: () => handleStationClick(station)
              }}
            >
              <Popup>
                <div style={{ minWidth: '180px', padding: '4px' }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>{station.name}</h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>📍 {station.address}</p>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.75rem', marginBottom: '10px' }}>
                    <div>⛽ Petrol: <strong style={{ color: 'var(--accent-petrol)' }}>₹{station.prices.petrol}</strong></div>
                    <div>⚡ Diesel: <strong style={{ color: 'var(--accent-diesel)' }}>₹{station.prices.diesel}</strong></div>
                    <div>🍃 CNG: <strong style={{ color: 'var(--accent-cng)' }}>₹{station.prices.cng}</strong></div>
                    <div>🔌 EV: <strong style={{ color: 'var(--accent-ev)' }}>₹{station.prices.ev}</strong></div>
                  </div>

                  <div style={{ fontSize: '0.7rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '6px', marginBottom: '10px' }}>
                    Stock Level: <strong>{Math.round((station.stock.petrol / station.capacities.petrol) * 100)}%</strong>
                  </div>

                  <button 
                    onClick={() => handleGetRoute(station)}
                    style={{
                      width: '100%',
                      background: 'linear-gradient(135deg, var(--accent-diesel) 0%, var(--accent-ai) 100%)',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      color: '#070a13',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <Navigation size={12} />
                    Get Route Directions
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Glowing Route Polyline if computed */}
        {routingPath && (
          <Polyline 
            positions={routingPath} 
            color="var(--accent-diesel)" 
            weight={4} 
            className="glowing-route"
          />
        )}

        {/* Map Controller Pan/Zoom hook */}
        <MapController selectedStation={selectedStation} />
      </MapContainer>
    </div>
  );
}
