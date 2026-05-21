import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { FuelProvider } from './context/FuelContext';
import 'leaflet/dist/leaflet.css';
import './styles/index.css';
import './styles/App.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <FuelProvider>
        <App />
      </FuelProvider>
    </AuthProvider>
  </React.StrictMode>
);
