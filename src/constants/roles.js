/**
 * OctaneFlow account model
 *
 * PUBLIC (no account)
 *   - Drivers / customers use Petrol Pump Locator only
 *
 * STATION_OWNER
 *   - Petrol pump owner or on-site manager
 *   - Manages ONE assigned station: stock, prices view, refuel logs CRUD
 *
 * LOGISTICS_SUPERVISOR
 *   - Regional / fleet logistics role
 *   - Views all stations, tanker pipeline, read-only logs, can trigger refills
 */

export const ROLES = {
  STATION_OWNER: 'station_owner',
  LOGISTICS_SUPERVISOR: 'logistics_supervisor',
};

export const ROLE_LABELS = {
  [ROLES.STATION_OWNER]: 'Station Owner / Manager',
  [ROLES.LOGISTICS_SUPERVISOR]: 'Logistics Supervisor',
};

export const ROLE_DESCRIPTIONS = {
  [ROLES.STATION_OWNER]:
    'Runs day-to-day operations at your petrol pump — sales logs, stock levels, and station map.',
  [ROLES.LOGISTICS_SUPERVISOR]:
    'Oversees multiple stations — tanker deliveries, stock refills, and read-only audit logs.',
};

/** Demo credentials for prototype (replace with real API auth later) */
export const DEMO_ACCOUNTS = {
  [ROLES.STATION_OWNER]: {
    email: 'owner@octaneflow.in',
    password: 'demo123',
    name: 'Siddhartha Gupta',
    stationId: 'pump-iocl-1',
  },
  [ROLES.LOGISTICS_SUPERVISOR]: {
    email: 'supervisor@octaneflow.in',
    password: 'demo123',
    name: 'Regional Logistics Lead',
    stationId: null,
  },
};
