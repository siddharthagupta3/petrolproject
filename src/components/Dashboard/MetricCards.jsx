import React from 'react';
import { Fuel, TrendingUp, AlertTriangle, BatteryCharging } from 'lucide-react';

export default function MetricCards({ stations, logs }) {
  // Compute metrics dynamically from state
  const totalStations = stations.length;
  const criticalStockCount = stations.filter(s => s.status === 'Critical Stock').length;
  
  // Calculate average fuel rates
  const avgPetrol = (stations.reduce((acc, s) => acc + s.prices.petrol, 0) / totalStations).toFixed(2);
  const avgDiesel = (stations.reduce((acc, s) => acc + s.prices.diesel, 0) / totalStations).toFixed(2);
  
  // Calculate total liters dispensed today
  const totalLitersDispensed = logs.reduce((acc, l) => acc + parseFloat(l.liters), 0).toFixed(1);

  return (
    <div className="metrics-row">
      {/* Total Pump Hubs Card */}
      <div className="glass-panel metric-card glow-card-cyan">
        <div className="metric-icon-box flex-center" style={{ background: 'rgba(0, 210, 255, 0.1)', color: 'var(--accent-diesel)' }}>
          <Fuel size={24} />
        </div>
        <div className="metric-details">
          <h4>Active Pumps</h4>
          <div className="value">{totalStations} Stations</div>
          <div className="trend trend-up">● All Online</div>
        </div>
      </div>

      {/* Avg Petrol Card */}
      <div className="glass-panel metric-card glow-card-pink">
        <div className="metric-icon-box flex-center" style={{ background: 'rgba(255, 45, 85, 0.1)', color: 'var(--accent-petrol)' }}>
          <TrendingUp size={24} />
        </div>
        <div className="metric-details">
          <h4>Avg Petrol Rate</h4>
          <div className="value">₹{avgPetrol} / L</div>
          <div className="trend trend-up">▲ 0.12% Today</div>
        </div>
      </div>

      {/* Avg Diesel Card */}
      <div className="glass-panel metric-card glow-card-green">
        <div className="metric-icon-box flex-center" style={{ background: 'rgba(0, 230, 118, 0.1)', color: 'var(--accent-cng)' }}>
          <TrendingUp size={24} />
        </div>
        <div className="metric-details">
          <h4>Avg Diesel Rate</h4>
          <div className="value">₹{avgDiesel} / L</div>
          <div className="trend trend-down">▼ 0.05% Today</div>
        </div>
      </div>

      {/* Critical Stocks Warning Card */}
      <div className="glass-panel metric-card glow-card-yellow" style={{ borderLeft: criticalStockCount > 0 ? '3px solid var(--danger)' : '1px solid var(--border-color)' }}>
        <div className="metric-icon-box flex-center" style={{ 
          background: criticalStockCount > 0 ? 'rgba(255, 23, 68, 0.1)' : 'rgba(255, 204, 0, 0.1)', 
          color: criticalStockCount > 0 ? 'var(--danger)' : 'var(--accent-ev)' 
        }}>
          <AlertTriangle size={24} className={criticalStockCount > 0 ? 'animate-pulse' : ''} />
        </div>
        <div className="metric-details">
          <h4>Inventory Alerts</h4>
          <div className="value" style={{ color: criticalStockCount > 0 ? 'var(--danger)' : 'inherit' }}>
            {criticalStockCount} Stations
          </div>
          <div className="trend" style={{ color: criticalStockCount > 0 ? 'var(--danger)' : 'var(--text-secondary)' }}>
            {criticalStockCount > 0 ? '⚠ Replenishment Required' : '✓ Stock Levels Stable'}
          </div>
        </div>
      </div>
    </div>
  );
}
