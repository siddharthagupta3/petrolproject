import React, { useState, useContext } from 'react';
import { FuelContext } from '../../context/FuelContext';
import { Droplet, Award, Zap } from 'lucide-react';

export default function StockMonitor({ stations: stationsProp }) {
  const { stations: allStations, forceRefillStation } = useContext(FuelContext);
  const stations = stationsProp?.length ? stationsProp : allStations;
  const [selectedId, setSelectedId] = useState(stations[0]?.id || '');

  const station = stations.find(s => s.id === selectedId) || stations[0];

  if (!station) return null;

  // Compute SVG Ring stroke dash offsets
  const radius = 35;
  const circumference = 2 * Math.PI * radius;

  const calculateDashOffset = (current, capacity) => {
    const percentage = Math.min(100, Math.max(0, (current / capacity) * 100));
    return circumference - (percentage / 100) * circumference;
  };

  const getPercentage = (current, capacity) => {
    return Math.round((current / capacity) * 100);
  };

  const handleRefill = (fuelType) => {
    forceRefillStation(station.id, fuelType);
    alert(`Refinery replenishment triggered! ${fuelType.toUpperCase()} underground storage tank refilled to 100% capacity at ${station.name}.`);
  };

  return (
    <div className="glass-panel sidebar-panel glow-card-cyan">
      <div className="card-header-actions" style={{ marginBottom: '14px' }}>
        <h3 style={{ margin: 0 }}><Droplet size={18} className="animate-pulse" style={{ color: 'var(--accent-diesel)' }} /> Storage Stock Monitor</h3>
        {stations.length > 1 && (
        <select 
          value={selectedId} 
          onChange={(e) => setSelectedId(e.target.value)}
          className="form-select"
          style={{ width: '180px', padding: '6px 12px', fontSize: '0.8rem' }}
        >
          {stations.map(s => (
            <option key={s.id} value={s.id}>{s.brand.split(' ')[0]} - {s.name.split('-')[1] || s.name}</option>
          ))}
        </select>
        )}
      </div>

      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
        📍 Terminal Address: <strong style={{ color: 'var(--text-primary)' }}>{station.address}</strong>
      </p>

      {/* Circle Stock Monitors */}
      <div className="stock-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
        {/* Petrol circle */}
        <div className="stock-station-card">
          <h4 style={{ color: 'var(--accent-petrol)' }}>Petrol</h4>
          <div className="svg-progress-box">
            <svg>
              <circle className="circle-bg" cx="45" cy="45" r={radius} />
              <circle 
                className="circle-bar" 
                cx="45" 
                cy="45" 
                r={radius} 
                stroke="var(--accent-petrol)"
                strokeDasharray={circumference}
                strokeDashoffset={calculateDashOffset(station.stock.petrol, station.capacities.petrol)}
              />
            </svg>
            <div className="progress-text">
              {getPercentage(station.stock.petrol, station.capacities.petrol)}%
              <span className="progress-unit">Liters</span>
            </div>
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
            {station.stock.petrol} / {station.capacities.petrol} L
          </div>
          <button 
            onClick={() => handleRefill('petrol')}
            className="btn-outline"
            style={{ width: '100%', padding: '4px', fontSize: '0.65rem', borderRadius: '4px' }}
          >
            Refill Tank
          </button>
        </div>

        {/* Diesel circle */}
        <div className="stock-station-card">
          <h4 style={{ color: 'var(--accent-diesel)' }}>Diesel</h4>
          <div className="svg-progress-box">
            <svg>
              <circle className="circle-bg" cx="45" cy="45" r={radius} />
              <circle 
                className="circle-bar" 
                cx="45" 
                cy="45" 
                r={radius} 
                stroke="var(--accent-diesel)"
                strokeDasharray={circumference}
                strokeDashoffset={calculateDashOffset(station.stock.diesel, station.capacities.diesel)}
              />
            </svg>
            <div className="progress-text">
              {getPercentage(station.stock.diesel, station.capacities.diesel)}%
              <span className="progress-unit">Liters</span>
            </div>
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
            {station.stock.diesel} / {station.capacities.diesel} L
          </div>
          <button 
            onClick={() => handleRefill('diesel')}
            className="btn-outline"
            style={{ width: '100%', padding: '4px', fontSize: '0.65rem', borderRadius: '4px' }}
          >
            Refill Tank
          </button>
        </div>

        {/* CNG circle */}
        <div className="stock-station-card">
          <h4 style={{ color: 'var(--accent-cng)' }}>CNG</h4>
          <div className="svg-progress-box">
            <svg>
              <circle className="circle-bg" cx="45" cy="45" r={radius} />
              <circle 
                className="circle-bar" 
                cx="45" 
                cy="45" 
                r={radius} 
                stroke="var(--accent-cng)"
                strokeDasharray={circumference}
                strokeDashoffset={calculateDashOffset(station.stock.cng, station.capacities.cng)}
              />
            </svg>
            <div className="progress-text">
              {getPercentage(station.stock.cng, station.capacities.cng)}%
              <span className="progress-unit">Kg</span>
            </div>
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
            {station.stock.cng} / {station.capacities.cng} Kg
          </div>
          <button 
            onClick={() => handleRefill('cng')}
            className="btn-outline"
            style={{ width: '100%', padding: '4px', fontSize: '0.65rem', borderRadius: '4px' }}
          >
            Refill CNG
          </button>
        </div>
      </div>
    </div>
  );
}
