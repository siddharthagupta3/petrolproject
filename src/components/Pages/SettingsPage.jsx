import React, { useContext, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { FuelContext } from '../../context/FuelContext';
import { Settings, Wind, UserCheck, RefreshCw } from 'lucide-react';
import { ROLES, ROLE_LABELS } from '../../constants/roles';
import ProfilePhotoUpload from '../Settings/ProfilePhotoUpload';

export default function SettingsPage() {
  const { user, updateProfile, updateProfilePhoto } = useContext(AuthContext);
  const { weatherCondition, setWeatherCondition, stations } = useContext(FuelContext);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [role, setRole] = useState(user?.role || ROLES.STATION_OWNER);

  // Weather simulation state
  const [simWind, setSimWind] = useState(weatherCondition.windSpeed);
  const [simTemp, setSimTemp] = useState(weatherCondition.temperature);
  const [simCondition, setSimCondition] = useState(weatherCondition.condition);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile(name, email, role, stations);
    alert('Profile settings saved successfully.');
  };

  const handleWeatherChange = (newWind, newTemp, newCondition) => {
    setSimWind(newWind);
    setSimTemp(newTemp);
    setSimCondition(newCondition);

    // Calculate simulated EHI Hazard score (0-100) based on inputs
    const windScore = Math.min(45, (newWind / 50) * 45);
    const condScore = newCondition === 'Severe Thunderstorm' ? 45 : (newCondition === 'Scattered Rain' ? 20 : 5);
    const totalHazard = Math.round(windScore + condScore + (newTemp > 38 ? 10 : 2));
    
    const safety = totalHazard > 40 ? 'BLOCKED' : 'SAFE';

    setWeatherCondition({
      temperature: parseInt(newTemp),
      windSpeed: parseInt(newWind),
      condition: newCondition,
      hazardIndex: totalHazard,
      safetyStatus: safety
    });
  };

  const handleResetTelemetry = () => {
    const conf = window.confirm('Reset local station volumes and logs database back to refinery baseline?');
    if (conf) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="container" style={{ padding: '40px 0 80px' }}>
      <div className="section-head" style={{ textAlign: 'left', margin: '0 0 32px' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Settings size={28} className="animate-spin" style={{ color: 'var(--accent-diesel)', animationDuration: '6s' }} />
          Operations Control Terminal
        </h2>
        <p style={{ marginTop: '4px' }}>Configure security clearances, profile settings, and simulate environmental hazard conditions.</p>
      </div>

      <div className="settings-grid">
        {/* Left main forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Weather Simulation Slider panel */}
          <div className="glass-panel settings-card glow-card-yellow">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Wind size={20} style={{ color: 'var(--accent-ev)' }} />
              Environmental Safety Simulator
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Simulate extreme wind and storm conditions to verify that OctaneFlow's automatic decanting cutoffs and safety locks respond correctly!
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Wind Speed Slider */}
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <label className="form-label" style={{ margin: 0 }}>Simulated Wind Velocity</label>
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: simWind > 35 ? 'var(--danger)' : 'var(--success)' }}>
                    {simWind} km/h {simWind > 35 && ' (Gale Alarm!)'}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="60" 
                  className="form-input" 
                  style={{ padding: 0, cursor: 'pointer' }}
                  value={simWind}
                  onChange={(e) => handleWeatherChange(e.target.value, simTemp, simCondition)}
                />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  * Speeds exceeding 35 km/h trigger high hazard cutoffs, locking all active tankers in decanting queues.
                </span>
              </div>

              {/* Storm Select */}
              <div className="form-group" style={{ maxWidth: '300px' }}>
                <label className="form-label">Precipitation & Hazard Severity</label>
                <select 
                  className="form-select"
                  value={simCondition}
                  onChange={(e) => handleWeatherChange(simWind, simTemp, e.target.value)}
                >
                  <option value="Clear Sky">Sunny / Normal Operation</option>
                  <option value="Scattered Rain">Scattered Rain / Alert Caution</option>
                  <option value="Severe Thunderstorm">Severe Thunderstorm / Emergency Block</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: '24px', background: 'rgba(7, 10, 19, 0.4)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                <span>Simulated Hazard Score:</span>
                <strong style={{ color: weatherCondition.safetyStatus === 'BLOCKED' ? 'var(--danger)' : 'var(--success)' }}>
                  {weatherCondition.hazardIndex} / 100
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span>Pipeline Decanting Lock:</span>
                <strong style={{ color: weatherCondition.safetyStatus === 'BLOCKED' ? 'var(--danger)' : 'var(--success)' }}>
                  {weatherCondition.safetyStatus === 'BLOCKED' ? '🔒 LOCKED (Cutoff Active)' : '🔓 OPEN (Safe)'}
                </strong>
              </div>
            </div>
          </div>

          {/* Profile photo */}
          <div className="glass-panel settings-card glow-card-cyan profile-photo-card">
            <ProfilePhotoUpload user={user} onPhotoUpdate={updateProfilePhoto} />
          </div>

          {/* User Profile / Clearances Form */}
          <div className="glass-panel settings-card glow-card-cyan">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <UserCheck size={20} style={{ color: 'var(--accent-diesel)' }} />
              Account & security
            </h3>
            
            <form onSubmit={handleSaveProfile}>
              <div className="form-group">
                <label className="form-label">Operator Signature Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Secure Work Email</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Clearance Role</label>
                  <select 
                    className="form-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value={ROLES.STATION_OWNER}>{ROLE_LABELS[ROLES.STATION_OWNER]}</option>
                    <option value={ROLES.LOGISTICS_SUPERVISOR}>{ROLE_LABELS[ROLES.LOGISTICS_SUPERVISOR]}</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                <button type="submit" className="btn-premium">
                  Save Settings Signature
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar panels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Quick Resets */}
          <div className="glass-panel settings-card glow-card-pink" style={{ padding: '24px' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px', color: 'var(--accent-petrol)' }}>Database Systems</h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
              Resetting local console data purges refueling log registries and sets pump inventories back to initial refinery limits.
            </p>
            <button onClick={handleResetTelemetry} className="btn-outline flex-center" style={{ width: '100%', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
              <RefreshCw size={14} />
              <span>Full Telemetry Reset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
