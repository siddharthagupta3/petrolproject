import React from 'react';
import { Fuel, ShieldCheck, MapPin, BarChart3, Bot, Zap, Building2, Users } from 'lucide-react';
import { PumpLocatorCta } from '../Consumer/PumpLocator';

export default function LandingPage({ onFindPump, onStationLogin }) {
  return (
    <div className="main-content">
      <section className="landing-hero container">
        <div className="hero-grid">
          <div className="hero-left">
            <span className="hero-tag">
              <Zap size={14} className="animate-pulse" />
              <span className="hero-tag-text">OctaneFlow — Fuel station platform</span>
            </span>
            <h1 className="hero-title">
              One platform for <span className="text-gradient">drivers</span> and{' '}
              <span className="text-gradient">station operators</span>
            </h1>
            <p className="hero-desc">
              Customers find nearby petrol pumps with live GPS. Station owners and managers run
              inventory, sales logs, tanker tracking, and safety controls from a secure dashboard.
            </p>
          </div>

          <div className="hero-right">
            <div className="audience-split">
              <div className="audience-card audience-card--consumer">
                <div className="audience-card-icon">
                  <Users size={26} />
                </div>
                <span className="audience-card-label">For everyone</span>
                <h3>Find petrol near you</h3>
                <p>No account needed. Uses your phone GPS to show nearby pumps, distance, and directions.</p>
                {onFindPump && (
                  <button type="button" onClick={onFindPump} className="btn-premium flex-center audience-card-btn">
                    <MapPin size={18} />
                    <span className="btn-text">Open Pump Locator</span>
                  </button>
                )}
              </div>

              <div className="audience-card audience-card--operator">
                <div className="audience-card-icon">
                  <Building2 size={26} />
                </div>
                <span className="audience-card-label">For pump owners & staff</span>
                <h3>Manage your station</h3>
                <p>Login to track stock, refuel transactions, prices, tankers, and weather safety for your pump.</p>
                {onStationLogin && (
                  <button type="button" onClick={onStationLogin} className="btn-outline flex-center audience-card-btn">
                    <Fuel size={18} />
                    <span className="btn-text">Station login</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {onFindPump && <PumpLocatorCta onOpenLocator={onFindPump} />}

      <section className="landing-features" id="features">
        <div className="container">
          <div className="section-head">
            <h2>What each side gets</h2>
            <p>Clear separation between public fuel discovery and private station operations.</p>
          </div>

          <div className="features-grid">
            <div className="glass-panel feature-box glow-card-cyan">
              <div className="feature-icon-wrapper flex-center" style={{ background: 'rgba(0, 210, 255, 0.1)', color: 'var(--accent-diesel)' }}>
                <MapPin size={22} />
              </div>
              <h3>Public — Pump Locator</h3>
              <p>Live GPS, nearby stations from OpenStreetMap, distances, and Google Maps directions. Free, no sign-in.</p>
            </div>

            <div className="glass-panel feature-box glow-card-pink">
              <div className="feature-icon-wrapper flex-center" style={{ background: 'rgba(255, 45, 85, 0.1)', color: 'var(--accent-petrol)' }}>
                <Building2 size={22} />
              </div>
              <h3>Owner — Station dashboard</h3>
              <p>One assigned pump: stock gauges, refuel log CRUD, pricing view, and station map for your outlet only.</p>
            </div>

            <div className="glass-panel feature-box glow-card-green">
              <div className="feature-icon-wrapper flex-center" style={{ background: 'rgba(0, 230, 118, 0.1)', color: 'var(--accent-cng)' }}>
                <ShieldCheck size={22} />
              </div>
              <h3>Shared — Safety & compliance</h3>
              <p>Weather hazard index and automatic decanting cutoffs protect refueling during storms.</p>
            </div>

            <div className="glass-panel feature-box glow-card-yellow">
              <div className="feature-icon-wrapper flex-center" style={{ background: 'rgba(175, 82, 222, 0.1)', color: 'var(--accent-ai)' }}>
                <Bot size={22} />
              </div>
              <h3>Staff — AI copilot</h3>
              <p>Logged-in operators get Octane AI for stock, pricing, and log questions on the operations dashboard.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
