import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Fuel, LogOut, MapPin, Building2, LayoutDashboard } from 'lucide-react';
import { ROLE_LABELS } from '../../constants/roles';
import { isStationOwner } from '../../utils/authPermissions';
import UserAvatar from './UserAvatar';

export default function Navbar({ activePage, setActivePage }) {
  const { user, logout } = useContext(AuthContext);

  const handleNavClick = (page) => {
    setActivePage(page);
  };

  return (
    <nav className="navbar">
      <div className="container nav-container">
        <a href="#home" onClick={() => handleNavClick('home')} className="logo-block">
          <Fuel className="logo-icon animate-pulse" size={28} />
          <span>
            <span className="text-gradient">Octane</span>Flow
          </span>
        </a>

        <ul className="nav-menu">
          <li>
            <a
              href="#home"
              onClick={() => handleNavClick('home')}
              className={`nav-link ${activePage === 'home' ? 'active' : ''}`}
            >
              Home
            </a>
          </li>
          <li>
            <a
              href="#find-pump"
              onClick={() => handleNavClick('find-pump')}
              className={`nav-link ${activePage === 'find-pump' ? 'active' : ''}`}
            >
              <MapPin size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Find pump
            </a>
          </li>
          {user && (
            <>
              <li>
                <a
                  href="#dashboard"
                  onClick={() => handleNavClick('dashboard')}
                  className={`nav-link ${activePage === 'dashboard' ? 'active' : ''}`}
                >
                  <LayoutDashboard size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  {isStationOwner(user) ? 'My station' : 'Operations'}
                </a>
              </li>
              <li>
                <a
                  href="#settings"
                  onClick={() => handleNavClick('settings')}
                  className={`nav-link ${activePage === 'settings' ? 'active' : ''}`}
                >
                  Settings
                </a>
              </li>
            </>
          )}
        </ul>

        <div className="nav-actions">
          {user ? (
            <>
              <div className="user-badge">
                <UserAvatar user={user} size="sm" />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {user.name}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--accent-diesel)', fontWeight: 600 }}>
                    {user.roleLabel || ROLE_LABELS[user.role]}
                  </span>
                </div>
              </div>
              <button onClick={logout} className="btn-outline flex-center" title="Sign out">
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button onClick={() => handleNavClick('login')} className="btn-premium flex-center">
              <Building2 size={16} />
              <span>Station login</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
