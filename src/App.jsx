import React, { useState, useEffect, useContext, useMemo } from 'react';
import { AuthContext } from './context/AuthContext';
import { FuelContext } from './context/FuelContext';
import { ROLES } from './constants/roles';
import { getStationsForUser, getLogsForUser, getPrimaryStation } from './utils/authPermissions';

import Navbar from './components/Common/Navbar';
import Loader from './components/Common/Loader';

import LandingPage from './components/Pages/LandingPage';
import FindPumpPage from './components/Pages/FindPumpPage';
import LoginPage from './components/Pages/LoginPage';
import SettingsPage from './components/Pages/SettingsPage';

import StationPortalBanner from './components/Dashboard/StationPortalBanner';
import MetricCards from './components/Dashboard/MetricCards';
import StockMonitor from './components/Dashboard/StockMonitor';
import PriceMatrix from './components/Dashboard/PriceMatrix';
import TankerQueue from './components/Dashboard/TankerQueue';
import RefuelManager from './components/Logs/RefuelManager';
import InteractiveMap from './components/Map/InteractiveMap';
import AIWidget from './components/Copilot/AIWidget';

export default function App() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const { stations, refuelLogs } = useContext(FuelContext);

  const [activePage, setActivePage] = useState('home');
  const [pageLoading, setPageLoading] = useState(true);
  const [mapFilter, setMapFilter] = useState('all');

  const scopedStations = useMemo(() => getStationsForUser(stations, user), [stations, user]);
  const scopedLogs = useMemo(
    () => getLogsForUser(refuelLogs, user, stations),
    [refuelLogs, user, stations]
  );
  const primaryStation = useMemo(
    () => getPrimaryStation(stations, user),
    [stations, user]
  );

  useEffect(() => {
    const timer = setTimeout(() => setPageLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!authLoading && !user && (activePage === 'dashboard' || activePage === 'settings')) {
      setActivePage('login');
    }
  }, [user, activePage, authLoading]);

  useEffect(() => {
    const onFooterNav = (e) => {
      const page = e.detail;
      if (page === 'features') {
        setActivePage('home');
        setTimeout(() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }), 150);
      } else if (['home', 'find-pump', 'login', 'dashboard', 'settings'].includes(page)) {
        setActivePage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('octane-nav', onFooterNav);
    return () => window.removeEventListener('octane-nav', onFooterNav);
  }, []);

  const handleLoginSuccess = (role) => {
    setActivePage('dashboard');
  };

  if (authLoading || pageLoading) {
    return <Loader message="Connecting to OctaneFlow fuel network..." />;
  }

  return (
    <div className="app-layout">
      <Navbar activePage={activePage} setActivePage={setActivePage} />

      <main className="main-content">
        {activePage === 'home' && (
          <LandingPage
            onFindPump={() => setActivePage('find-pump')}
            onStationLogin={() => setActivePage('login')}
          />
        )}

        {activePage === 'find-pump' && (
          <div className="find-pump-route">
            <FindPumpPage stations={stations} />
          </div>
        )}

        {activePage === 'login' && (
          <LoginPage
            onLoginSuccess={handleLoginSuccess}
            onFindPump={() => setActivePage('find-pump')}
          />
        )}

        {activePage === 'settings' && user && <SettingsPage />}

        {activePage === 'dashboard' && user && (
          <div className="container dashboard-page" style={{ padding: '0 24px 48px' }}>
            <StationPortalBanner user={user} station={primaryStation} />

            <div className="dashboard-grid">
              <MetricCards stations={scopedStations} logs={scopedLogs} />

              <div className="dashboard-main-row">
                <div className="glass-panel map-card">
                  <div className="card-header-actions">
                    <h3>
                      <span className="text-gradient">
                        {user.role === ROLES.STATION_OWNER ? 'Your station map' : 'Network map'}
                      </span>
                    </h3>
                    <div className="map-filter-bar">
                      <select
                        value={mapFilter}
                        onChange={(e) => setMapFilter(e.target.value)}
                        className="form-select"
                        style={{ padding: '6px 12px', fontSize: '0.8rem', width: '130px' }}
                      >
                        <option value="all">All fuels</option>
                        <option value="petrol">Petrol</option>
                        <option value="diesel">Diesel</option>
                        <option value="cng">CNG</option>
                      </select>
                    </div>
                  </div>
                  <div
                    className="map-wrapper"
                    style={{ border: '1px solid var(--border-color)', borderRadius: '12px' }}
                  >
                    <InteractiveMap
                      stations={scopedStations}
                      onSelectStation={() => {}}
                      filterType={mapFilter}
                    />
                  </div>
                </div>

                <div className="analytics-sidebar">
                  <StockMonitor stations={scopedStations} />
                </div>
              </div>

              <div className="dashboard-bottom-row">
                <RefuelManager
                  stations={scopedStations}
                  logs={scopedLogs}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <TankerQueue stations={scopedStations} />
                  <PriceMatrix stations={scopedStations} />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {user && <AIWidget user={user} station={primaryStation} />}
    </div>
  );
}
