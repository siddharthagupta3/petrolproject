import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { FuelContext } from '../../context/FuelContext';
import { Lock, Mail, Building2, Truck, ArrowRight, MapPin, Info } from 'lucide-react';
import { ROLES, ROLE_LABELS, ROLE_DESCRIPTIONS, DEMO_ACCOUNTS } from '../../constants/roles';

export default function LoginPage({ onLoginSuccess, onFindPump }) {
  const { login } = useContext(AuthContext);
  const { stations } = useContext(FuelContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(ROLES.STATION_OWNER);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      alert('Please enter your email and password.');
      return;
    }
    login(email, password, role, stations);
    onLoginSuccess(role);
  };

  const handleQuickLogin = (selectedRole) => {
    const demo = DEMO_ACCOUNTS[selectedRole];
    login(demo.email, demo.password, selectedRole, stations);
    onLoginSuccess(selectedRole);
  };

  return (
    <div className="login-page">
      <div className="login-page-grid container">
        <aside className="login-explainer glass-panel">
          <span className="login-explainer-tag">For station staff only</span>
          <h2>Station Operations Login</h2>
          <p>
            This portal is for <strong>petrol pump owners, managers, and logistics supervisors</strong>.
            Drivers and customers do not need an account.
          </p>

          <div className="login-audience-compare">
            <div className="login-audience-card login-audience-card--public">
              <MapPin size={20} />
              <div>
                <strong>Public user (driver)</strong>
                <p>Find nearest pump with GPS — no login.</p>
                {onFindPump && (
                  <button type="button" onClick={onFindPump} className="btn-outline" style={{ marginTop: 10, fontSize: '0.8rem' }}>
                    Open Pump Locator
                  </button>
                )}
              </div>
            </div>
            <div className="login-audience-card login-audience-card--ops">
              <Building2 size={20} />
              <div>
                <strong>Station owner / manager</strong>
                <p>Login to manage your pump: stock, sales logs, map.</p>
              </div>
            </div>
            <div className="login-audience-card login-audience-card--ops">
              <Truck size={20} />
              <div>
                <strong>Logistics supervisor</strong>
                <p>Login to monitor all stations and tanker deliveries.</p>
              </div>
            </div>
          </div>

          <div className="login-demo-hint">
            <Info size={14} />
            <span>
              Demo: owner <code>owner@octaneflow.in</code> / supervisor <code>supervisor@octaneflow.in</code> — password <code>demo123</code>
            </span>
          </div>
        </aside>

        <div className="glass-panel login-card glow-card-cyan">
          <div className="login-head">
            <h2>Sign in to your station</h2>
            <p>Choose your role and enter credentials</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                <Mail size={12} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                Work email
              </label>
              <input
                type="email"
                placeholder="owner@octaneflow.in"
                className="form-input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <Lock size={12} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className="form-input"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">I am a</label>
              <select className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value={ROLES.STATION_OWNER}>{ROLE_LABELS[ROLES.STATION_OWNER]}</option>
                <option value={ROLES.LOGISTICS_SUPERVISOR}>
                  {ROLE_LABELS[ROLES.LOGISTICS_SUPERVISOR]}
                </option>
              </select>
              <p className="login-role-desc">{ROLE_DESCRIPTIONS[role]}</p>
            </div>

            <button type="submit" className="btn-premium btn-block flex-center" style={{ padding: 12 }}>
              <span>Sign in to dashboard</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="demo-account-tip">
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-ev)', display: 'block', marginBottom: 8 }}>
              Quick demo access
            </span>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={() => handleQuickLogin(ROLES.STATION_OWNER)}
                className="btn-outline"
                style={{ flex: 1, padding: 8, fontSize: '0.75rem' }}
              >
                <Building2 size={14} style={{ marginRight: 4 }} />
                Station owner
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin(ROLES.LOGISTICS_SUPERVISOR)}
                className="btn-outline"
                style={{ flex: 1, padding: 8, fontSize: '0.75rem' }}
              >
                <Truck size={14} style={{ marginRight: 4 }} />
                Logistics supervisor
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
