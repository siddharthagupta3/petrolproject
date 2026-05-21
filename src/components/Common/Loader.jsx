import React from 'react';

export default function Loader({ message = 'Initializing Telemetry Channels...' }) {
  return (
    <div className="page-loader-box flex-center">
      <div className="spinner-nozzle flex-center"></div>
      <div style={{ textAlign: 'center' }}>
        <h2 className="loader-brand-title"><span className="text-gradient">Octane</span>Flow AI</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '8px', letterSpacing: '0.5px' }}>
          {message}
        </p>
      </div>
    </div>
  );
}
