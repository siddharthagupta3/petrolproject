import React, { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  MapPin,
  Navigation,
  AlertCircle,
  ExternalLink,
  Fuel,
  Crosshair,
  RefreshCw,
  Shield,
  Globe,
  ChevronRight,
} from 'lucide-react';
import { googleMapsDirectionsUrl } from '../../utils/geo';
import { getCurrentLocation } from '../../utils/geolocation';
import {
  fetchNearbyPumpsFromOsm,
  mergeAppStations,
  mergePumpResults,
} from '../../utils/fetchNearbyPumps';
import '../../styles/PumpLocator.css';

const userIcon = L.divIcon({
  className: 'custom-neon-marker',
  html: `<div style="width:16px;height:16px;border-radius:50%;background:#00e5ff;border:3px solid #fff;box-shadow:0 0 14px #00e5ff"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const pumpIcon = (active) =>
  L.divIcon({
    className: 'custom-neon-marker',
    html: `<div style="width:${active ? 14 : 11}px;height:${active ? 14 : 11}px;border-radius:50%;background:${active ? '#00e5ff' : '#ff2d55'};border:2px solid #fff;box-shadow:0 0 ${active ? 14 : 8}px ${active ? '#00e5ff' : '#ff2d55'}"></div>`,
    iconSize: [active ? 14 : 11, active ? 14 : 11],
    iconAnchor: [active ? 7 : 5, active ? 7 : 5],
  });

function MapFitBounds({ userCoords, selected }) {
  const map = useMap();
  useEffect(() => {
    if (!userCoords) return;
    if (selected) {
      const bounds = L.latLngBounds(
        [userCoords.lat, userCoords.lng],
        [selected.lat, selected.lng]
      );
      map.fitBounds(bounds.pad(0.3), { animate: true });
    } else {
      map.setView([userCoords.lat, userCoords.lng], 14, { animate: true });
    }
  }, [userCoords, selected, map]);
  return null;
}

function getBrandColor(brand) {
  const b = brand?.toLowerCase() || '';
  if (b.includes('shell')) return 'var(--accent-petrol)';
  if (b.includes('bharat') || b.includes('bpcl')) return 'var(--accent-cng)';
  if (b.includes('hp')) return 'var(--accent-ev)';
  if (b.includes('indian') || b.includes('iocl')) return 'var(--accent-diesel)';
  return 'var(--accent-petrol)';
}

function formatCoords(lat, lng) {
  return `${lat.toFixed(5)}°, ${lng.toFixed(5)}°`;
}

function PumpResultCard({ station, index, isActive, onSelect }) {
  return (
    <article
      role="button"
      tabIndex={0}
      className={`pump-locator-result-card ${index === 0 ? 'pump-locator-result-card--nearest' : ''} ${isActive ? 'pump-locator-result-card--active' : ''}`}
      onClick={() => onSelect(station)}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(station)}
    >
      <div className="pump-locator-result-top">
        <div>
          {index === 0 && <span className="pump-locator-nearest-chip">Nearest</span>}
          <span
            className="pump-locator-brand-chip"
            style={{ background: getBrandColor(station.brand) }}
          >
            {station.brand}
          </span>
          <h4 className="pump-locator-result-name">{station.name}</h4>
        </div>
        <div className="pump-locator-distance">
          <strong>{station.distance.toFixed(1)}</strong>
          <span>km</span>
        </div>
      </div>
      <p className="pump-locator-address">
        <MapPin size={14} />
        {station.address}
      </p>
      <div className="pump-locator-meta">
        {station.prices ? (
          <>
            <span>
              Petrol <strong>₹{station.prices.petrol}/L</strong>
            </span>
            <span>
              Diesel <strong>₹{station.prices.diesel}/L</strong>
            </span>
          </>
        ) : (
          <span className="pump-locator-meta-muted">Price at station</span>
        )}
        {station.source === 'osm' && (
          <span className="pump-locator-meta-muted">OpenStreetMap</span>
        )}
      </div>
      <a
        href={googleMapsDirectionsUrl(station.lat, station.lng)}
        target="_blank"
        rel="noopener noreferrer"
        className="pump-locator-directions-link"
        onClick={(e) => e.stopPropagation()}
      >
        <ExternalLink size={14} />
        Open in Google Maps
      </a>
    </article>
  );
}

export default function PumpLocator({ stations = [], autoLocate = true }) {
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [userCoords, setUserCoords] = useState(null);
  const [locationAccuracy, setLocationAccuracy] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const searchFromCurrentLocation = useCallback(async () => {
    setLoading(true);
    setError('');
    setResults([]);
    setSelected(null);
    setHasSearched(true);

    try {
      const { lat, lng, accuracy } = await getCurrentLocation();
      setUserCoords({ lat, lng });
      setLocationAccuracy(accuracy);

      const [osmPumps, appNearby] = await Promise.all([
        fetchNearbyPumpsFromOsm(lat, lng),
        Promise.resolve(mergeAppStations(stations, lat, lng)),
      ]);

      const merged = mergePumpResults(osmPumps, appNearby, 6);

      if (merged.length === 0) {
        setError(
          'No petrol stations found within 12 km. Try again after moving to a different area.'
        );
        setResults([]);
      } else {
        setResults(merged);
        setSelected(merged[0]);
      }
    } catch (err) {
      setError(err.message || 'Could not detect your location.');
      setResults([]);
      setUserCoords(null);
    } finally {
      setLoading(false);
    }
  }, [stations]);

  useEffect(() => {
    if (autoLocate) searchFromCurrentLocation();
  }, [autoLocate, searchFromCurrentLocation]);

  const routeLine =
    userCoords && selected
      ? [
          [userCoords.lat, userCoords.lng],
          [selected.lat, selected.lng],
        ]
      : null;

  return (
    <div className="pump-locator-page">
      <header className="pump-locator-hero">
        <div className="pump-locator-hero-inner">
          <div className="pump-locator-badge-row">
            <span className="pump-locator-badge">
              <Globe size={12} />
              Live GPS
            </span>
            <span className="pump-locator-badge pump-locator-badge--muted">
              <Shield size={12} />
              No login required
            </span>
          </div>
          <h1 className="pump-locator-title">
            Find the <span className="text-gradient">Nearest Petrol Pump</span>
          </h1>
          <p className="pump-locator-subtitle">
            Uses your real-time device location to discover nearby fuel stations on the map.
            No default city — only your actual GPS coordinates.
          </p>
        </div>
      </header>

      <div className="pump-locator-workspace">
        <aside className="pump-locator-sidebar">
          <div className="pump-locator-control-card">
            <h2 className="pump-locator-control-title">
              <Crosshair size={18} />
              Your location
            </h2>
            <p className="pump-locator-control-desc">
              Allow location access when prompted. We search OpenStreetMap for fuel stations near you.
            </p>

            {userCoords && (
              <div className="pump-locator-location-pill">
                <Crosshair size={18} />
                <div>
                  <strong>Live coordinates</strong>
                  <span>
                    {formatCoords(userCoords.lat, userCoords.lng)}
                    {locationAccuracy != null && ` · ±${Math.round(locationAccuracy)} m`}
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={searchFromCurrentLocation}
              disabled={loading}
              className="btn-premium flex-center pump-locator-gps-btn"
            >
              {loading ? (
                <>
                  <Navigation size={18} className="animate-spin" />
                  Locating...
                </>
              ) : (
                <>
                  <RefreshCw size={18} />
                  Use my current location
                </>
              )}
            </button>
            <p className="pump-locator-hint">
              Click <strong>Allow</strong> in your browser when asked for location permission.
            </p>
          </div>

          {error && (
            <div className="pump-locator-alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {loading && (
            <div className="pump-locator-loading">
              <Navigation size={28} className="animate-spin" />
              Scanning nearby fuel stations...
            </div>
          )}

          {!loading && !error && results.length > 0 && (
            <>
              <div className="pump-locator-results-head">
                <h3>
                  <Fuel size={16} />
                  Nearby stations
                </h3>
                <span className="pump-locator-results-count">{results.length} found</span>
              </div>
              <div className="pump-locator-results-list">
                {results.map((station, index) => (
                  <PumpResultCard
                    key={station.id}
                    station={station}
                    index={index}
                    isActive={selected?.id === station.id}
                    onSelect={setSelected}
                  />
                ))}
              </div>
            </>
          )}

          {!loading && !error && hasSearched && results.length === 0 && (
            <div className="pump-locator-empty">
              <MapPin size={40} />
              <h4>No stations to show</h4>
              <p>Enable location and tap the button above to search again.</p>
            </div>
          )}

          {!hasSearched && !loading && !error && (
            <div className="pump-locator-empty">
              <Navigation size={40} />
              <h4>Ready when you are</h4>
              <p>Press the button to find petrol pumps near your current position.</p>
            </div>
          )}
        </aside>

        <div className="pump-locator-map-panel">
          {userCoords ? (
            <MapContainer
              center={[userCoords.lat, userCoords.lng]}
              zoom={14}
              scrollWheelZoom
              className="pump-locator-map"
            >
              <TileLayer
                attribution='&copy; OpenStreetMap &copy; CARTO'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />
              <Marker position={[userCoords.lat, userCoords.lng]} icon={userIcon}>
                <Popup>You are here</Popup>
              </Marker>
              {results.map((station) => (
                <Marker
                  key={station.id}
                  position={[station.lat, station.lng]}
                  icon={pumpIcon(selected?.id === station.id)}
                  eventHandlers={{ click: () => setSelected(station) }}
                >
                  <Popup>{station.name}</Popup>
                </Marker>
              ))}
              {routeLine && (
                <Polyline
                  positions={routeLine}
                  color="var(--accent-diesel)"
                  weight={4}
                  dashArray="10 8"
                />
              )}
              <MapFitBounds userCoords={userCoords} selected={selected} />
            </MapContainer>
          ) : (
            <div className="pump-locator-empty" style={{ minHeight: 520, justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <MapPin size={48} />
              <h4>Map awaits your location</h4>
              <p>Allow GPS access to see stations on the interactive map.</p>
            </div>
          )}

          {selected && (
            <div className="pump-locator-map-overlay">
              <div className="pump-locator-map-overlay-card">
                <h4>{selected.name}</h4>
                <p>
                  {selected.distance.toFixed(1)} km away · {selected.brand}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Compact promo block for landing page — links to full locator */
export function PumpLocatorCta({ onOpenLocator }) {
  return (
    <section className="pump-locator-cta">
      <div className="pump-locator-cta-inner container">
        <div>
          <h2>Need fuel nearby?</h2>
          <p>
            Open our dedicated Petrol Pump Locator — live GPS, nearby stations, distances, and
            one-tap Google Maps directions. Free for everyone, no account needed.
          </p>
        </div>
        <button type="button" onClick={onOpenLocator} className="btn-premium flex-center pump-locator-cta-btn">
          <MapPin size={20} />
          Open Pump Locator
          <ChevronRight size={18} />
        </button>
      </div>
    </section>
  );
}
