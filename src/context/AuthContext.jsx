import React, { createContext, useState, useEffect } from 'react';
import {
  ROLES,
  ROLE_LABELS,
  DEMO_ACCOUNTS,
} from '../constants/roles';

export const AuthContext = createContext();

function buildUser({ email, role, name, stationId, stations, photoUrl = null }) {
  const station = stationId ? stations?.find((s) => s.id === stationId) : null;

  return {
    email,
    role,
    roleLabel: ROLE_LABELS[role] || role,
    name,
    stationId: stationId || null,
    stationName: station?.name || null,
    photoUrl: photoUrl || null,
    avatar: (name || email).substring(0, 2).toUpperCase(),
    joinedDate: new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
    }),
    accountType: role === ROLES.STATION_OWNER ? 'station_operations' : 'logistics_operations',
  };
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedSession = localStorage.getItem('octaneflow_session');
    if (storedSession) {
      try {
        const parsed = JSON.parse(storedSession);
        if (parsed.role === 'Station Manager') parsed.role = ROLES.STATION_OWNER;
        if (parsed.role === 'Logistics Supervisor') parsed.role = ROLES.LOGISTICS_SUPERVISOR;
        if (!parsed.roleLabel && parsed.role) {
          parsed.roleLabel = ROLE_LABELS[parsed.role];
        }
        setUser(parsed);
      } catch (err) {
        console.error('Error recovering auth session', err);
      }
    }
    setLoading(false);
  }, []);

  const login = (email, password, role, stations = []) => {
    const demo = DEMO_ACCOUNTS[role];
    const normalizedEmail = email.trim().toLowerCase();

    if (demo && normalizedEmail === demo.email && password === demo.password) {
      const newUser = buildUser({
        email: demo.email,
        role,
        name: demo.name,
        stationId: demo.stationId,
        stations,
      });
      setUser(newUser);
      localStorage.setItem('octaneflow_session', JSON.stringify(newUser));
      return { success: true };
    }

    // Demo fallback: any email/password with selected role (prototype only)
    const username = normalizedEmail.split('@')[0];
    const formattedName = username.charAt(0).toUpperCase() + username.slice(1);
    const fallbackStationId =
      role === ROLES.STATION_OWNER ? stations[0]?.id || DEMO_ACCOUNTS[ROLES.STATION_OWNER].stationId : null;

    const newUser = buildUser({
      email: normalizedEmail,
      role,
      name: formattedName,
      stationId: fallbackStationId,
      stations,
    });

    setUser(newUser);
    localStorage.setItem('octaneflow_session', JSON.stringify(newUser));
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('octaneflow_session');
  };

  const updateProfile = (name, email, role, stations = []) => {
    if (!user) return;

    const stationId =
      role === ROLES.STATION_OWNER ? user.stationId || stations[0]?.id : null;

    const updatedUser = buildUser({
      email,
      role,
      name,
      stationId,
      stations,
      photoUrl: user.photoUrl,
    });

    setUser(updatedUser);
    localStorage.setItem('octaneflow_session', JSON.stringify(updatedUser));
  };

  const updateProfilePhoto = (photoUrl) => {
    if (!user) return;

    const updatedUser = { ...user, photoUrl: photoUrl || null };
    setUser(updatedUser);
    localStorage.setItem('octaneflow_session', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateProfile, updateProfilePhoto }}>
      {children}
    </AuthContext.Provider>
  );
};
