import { ROLES } from '../constants/roles';

export function isStationOwner(user) {
  return user?.role === ROLES.STATION_OWNER;
}

export function isLogisticsSupervisor(user) {
  return user?.role === ROLES.LOGISTICS_SUPERVISOR;
}

export function canManageRefuelLogs(user) {
  return isStationOwner(user);
}

export function canDeleteRefuelLogs(user) {
  return isStationOwner(user);
}

export function canTriggerRefill(user) {
  return isStationOwner(user) || isLogisticsSupervisor(user);
}

/** Stations visible in dashboard for this account */
export function getStationsForUser(stations, user) {
  if (!user) return [];
  if (isStationOwner(user) && user.stationId) {
    return stations.filter((s) => s.id === user.stationId);
  }
  return stations;
}

/** Refuel logs scoped to user's station(s) */
export function getLogsForUser(logs, user, stations) {
  const scopedStations = getStationsForUser(stations, user);
  const stationIds = new Set(scopedStations.map((s) => s.id));
  return logs.filter((log) => stationIds.has(log.stationId));
}

export function getPrimaryStation(stations, user) {
  const scoped = getStationsForUser(stations, user);
  return scoped[0] || null;
}
