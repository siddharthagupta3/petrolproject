import React from 'react';
import { Building2, Truck, MapPin } from 'lucide-react';
import UserAvatar from '../Common/UserAvatar';
import { ROLES, ROLE_LABELS } from '../../constants/roles';
import { isStationOwner } from '../../utils/authPermissions';

export default function StationPortalBanner({ user, station }) {
  if (!user) return null;

  const isOwner = isStationOwner(user);

  return (
    <div className={`station-portal-banner ${isOwner ? 'station-portal-banner--owner' : 'station-portal-banner--supervisor'}`}>
      <div className="station-portal-banner-icon">
        {isOwner ? <Building2 size={28} /> : <Truck size={28} />}
      </div>
      <div className="station-portal-banner-body">
        <span className="station-portal-banner-tag">
          {isOwner ? 'Station operations portal' : 'Regional logistics portal'}
        </span>
        <h2>
          Welcome, {user.name}
          <span className="station-portal-role"> · {ROLE_LABELS[user.role]}</span>
        </h2>
        <p>
          {isOwner ? (
            <>
              You manage <strong>{station?.name || user.stationName || 'your assigned pump'}</strong>.
              Track live stock, record customer refuels, and monitor safety cutoffs for your station only.
            </>
          ) : (
            <>
              You oversee <strong>all stations</strong> in the network — tanker deliveries, stock levels,
              and audit logs. Refuel log editing is restricted to station owners.
            </>
          )}
        </p>
        {isOwner && station && (
          <div className="station-portal-meta">
            <MapPin size={14} />
            {station.address}
          </div>
        )}
      </div>
      <div className="station-portal-banner-aside">
        <UserAvatar user={user} size="md" />
        <span>{user.email}</span>
      </div>
    </div>
  );
}
