import React from 'react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="text-gradient">Octane</span>Flow AI
        </div>
        <div className="footer-copy">
          &copy; {new Date().getFullYear()} OctaneFlow. All rights reserved. System Status: <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>● Operational</span>
        </div>
        <div className="footer-designer">
          Designed by <span>Siddhartha Gupta</span>
        </div>
      </div>
    </footer>
  );
}
