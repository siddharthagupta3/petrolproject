import React, { useContext } from 'react';
import { FuelContext } from '../../context/FuelContext';
import { Truck, CloudLightning, ShieldAlert, Sparkles, ShieldCheck } from 'lucide-react';

export default function TankerQueue({ stations: stationsProp = [] }) {
  const { tankers: allTankers, weatherCondition } = useContext(FuelContext);
  const stationIds = new Set(stationsProp.map((s) => s.id));
  const tankers =
    stationsProp.length > 0
      ? allTankers.filter((t) => stationIds.has(t.targetStationId))
      : allTankers;

  const isSafetyBlocked = weatherCondition.safetyStatus === 'BLOCKED';

  return (
    <div className="glass-panel sidebar-panel glow-card-yellow">
      <h3>
        <Truck size={18} style={{ color: 'var(--accent-ev)' }} /> 
        Replenishment Logistics Pipeline
      </h3>

      {/* Dynamic Weather Safety Integration Display */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '8px' }}>
          <span>Hazard Monitor Index:</span>
          <span style={{ fontWeight: 'bold', color: isSafetyBlocked ? 'var(--danger)' : 'var(--success)' }}>
            {weatherCondition.hazardIndex} / 100 ({weatherCondition.safetyStatus})
          </span>
        </div>
        
        {isSafetyBlocked ? (
          <div className="decanting-block-alert">
            <CloudLightning size={16} className="animate-bounce" />
            <div>
              <strong>Decanting Locked!</strong> Wind speed ({weatherCondition.windSpeed} km/h) or lightning risk triggers fuel line automatic cutoff safety locks.
            </div>
          </div>
        ) : (
          <div className="safety-check-passed">
            <ShieldCheck size={16} />
            <div>
              <strong>Decanting Approved!</strong> Operational weather parameters safe. Standard refinery flow open.
            </div>
          </div>
        )}
      </div>

      {/* Moving Fuel Tankers list */}
      <div className="tanker-list">
        {tankers.map(tanker => (
          <div key={tanker.id} className="tanker-card">
            <div className="tanker-header">
              <span className="tanker-badge">{tanker.name}</span>
              <span style={{ 
                color: tanker.status === 'Decanting' 
                  ? (isSafetyBlocked ? 'var(--danger)' : 'var(--success)') 
                  : 'var(--accent-diesel)',
                fontWeight: 700,
                fontSize: '0.75rem'
              }}>
                {tanker.status === 'Decanting' && isSafetyBlocked ? 'Decanting Halted' : tanker.status}
              </span>
            </div>
            
            <p style={{ fontSize: '0.8rem', color: 'var(--text-primary)', marginBottom: '8px' }}>
              🚛 Carrying: <strong>{tanker.capacity} L ({tanker.fuelType})</strong>
            </p>
            
            <div className="tanker-route">
              <span>Target: {tanker.targetStationName.split('-')[0]}</span>
              <span>{tanker.etaMinutes > 0 ? `ETA: ${tanker.etaMinutes} min` : 'Arrived'}</span>
            </div>

            {/* Travel visual progress track */}
            <div className="progress-track-tanker" style={{ height: '5px' }}>
              <div 
                className="progress-fill-tanker" 
                style={{ 
                  width: `${tanker.progressPercent}%`,
                  background: tanker.status === 'Decanting' && isSafetyBlocked
                    ? 'var(--danger)'
                    : 'linear-gradient(90deg, var(--accent-diesel) 0%, var(--accent-ai) 100%)'
                }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
