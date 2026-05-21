import React, { useContext, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Fuel, LogOut, MapPin, Building2, LayoutDashboard, Menu, X } from 'lucide-react';
import { ROLE_LABELS } from '../../constants/roles';
import { isStationOwner } from '../../utils/authPermissions';
import UserAvatar from './UserAvatar';

export default function Navbar({ activePage, setActivePage }) {
  const { user, logout } = useContext(AuthContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="container nav-container">
        <a href="#home" onClick={() => handleNavClick('home')} className="logo-block">
          <Fuel className="logo-icon animate-pulse" size={28} />
          <span className="logo-text">
            <span className="text-gradient">Octane</span>Flow
          </span>
        </a>

        {/* Desktop Navigation */}
        <ul className="nav-menu nav-menu-desktop">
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

        {/* Desktop Actions */}
        <div className="nav-actions nav-actions-desktop">
          {user ? (
            <>
              <div className="user-badge">
                <UserAvatar user={user} size="sm" />
                <div className="user-badge-info">
                  <span className="user-badge-name">{user.name}</span>
                  <span className="user-badge-role">
                    {user.roleLabel || ROLE_LABELS[user.role]}
                  </span>
                </div>
              </div>
              <button onClick={logout} className="btn-outline flex-center btn-logout" title="Sign out">
                <LogOut size={16} />
                <span className="btn-text">Logout</span>
              </button>
            </>
          ) : (
            <button onClick={() => handleNavClick('login')} className="btn-premium flex-center">
              <Building2 size={16} />
              <span className="btn-text">Station login</span>
            </button>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'mobile-menu-open' : ''}`}>
        <ul className="mobile-nav-links">
          <li>
            <a
              href="#home"
              onClick={() => handleNavClick('home')}
              className={`mobile-nav-link ${activePage === 'home' ? 'active' : ''}`}
            >
              Home
            </a>
          </li>
          <li>
            <a
              href="#find-pump"
              onClick={() => handleNavClick('find-pump')}
              className={`mobile-nav-link ${activePage === 'find-pump' ? 'active' : ''}`}
            >
              <MapPin size={16} style={{ marginRight: 8 }} />
              Find pump
            </a>
          </li>
          {user && (
            <>
              <li>
                <a
                  href="#dashboard"
                  onClick={() => handleNavClick('dashboard')}
                  className={`mobile-nav-link ${activePage === 'dashboard' ? 'active' : ''}`}
                >
                  <LayoutDashboard size={16} style={{ marginRight: 8 }} />
                  {isStationOwner(user) ? 'My station' : 'Operations'}
                </a>
              </li>
              <li>
                <a
                  href="#settings"
                  onClick={() => handleNavClick('settings')}
                  className={`mobile-nav-link ${activePage === 'settings' ? 'active' : ''}`}
                >
                  Settings
                </a>
              </li>
            </>
          )}
        </ul>

        <div className="mobile-nav-actions">
          {user ? (
            <>
              <div className="mobile-user-badge">
                <UserAvatar user={user} size="md" />
                <div className="mobile-user-info">
                  <span className="mobile-user-name">{user.name}</span>
                  <span className="mobile-user-role">
                    {user.roleLabel || ROLE_LABELS[user.role]}
                  </span>
                </div>
              </div>
              <button onClick={logout} className="btn-outline flex-center btn-mobile-logout">
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button onClick={() => handleNavClick('login')} className="btn-premium flex-center btn-mobile-login">
              <Building2 size={18} />
              <span>Station login</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
