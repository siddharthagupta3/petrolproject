# OctaneFlow — Project Architecture & User Model

## What is OctaneFlow?

OctaneFlow is a **fuel station platform** with two clearly separated experiences:

| Audience | Needs login? | Primary feature |
|----------|--------------|-----------------|
| **Public user** (driver / customer) | No | Find nearest petrol pump via GPS |
| **Station owner / manager** | Yes | Operate one assigned petrol pump |
| **Logistics supervisor** | Yes | Monitor all stations & tanker deliveries |

---

## User journeys

### 1. Public user (no account)

```
Home → "Open Pump Locator" OR Navbar "Find pump"
     → GPS permission → OpenStreetMap nearby stations
     → Distance, directions (Google Maps)
```

- Does **not** see Dashboard, Settings, or AI copilot.
- Data comes from **live GPS** + **OpenStreetMap** (not Mumbai default).

### 2. Station owner / manager

```
Home → "Station login" → Role: Station Owner
     → Dashboard scoped to ONE station (e.g. IOCL Gateway Fuel Hub)
     → Stock gauges, refuel log CRUD, map, prices
```

**Permissions:**

- View & manage **only their assigned station** (`user.stationId`)
- Add / edit / delete refuel transactions
- Trigger manual stock refill on their tanks
- Octane AI answers questions about **their** station

**Demo login:** `owner@octaneflow.in` / `demo123`

### 3. Logistics supervisor

```
Home → "Station login" → Role: Logistics Supervisor
     → Dashboard shows ALL stations in network
     → Tanker pipeline, weather safety, read-only refuel logs
```

**Permissions:**

- View **all stations**, tankers, metrics
- **Read-only** refuel logs (cannot add/edit/delete)
- Can still use stock refill triggers & weather simulator in settings
- Octane AI with **network-wide** context

**Demo login:** `supervisor@octaneflow.in` / `demo123`

---

## Tech stack

| Layer | Technology |
|-------|------------|
| UI | React 18 + Vite |
| Maps | React-Leaflet, Carto dark tiles |
| Public pump data | Overpass API (OpenStreetMap) |
| Station demo data | `FuelContext` (in-memory Mumbai seed stations) |
| Auth | `AuthContext` + `localStorage` (prototype; replace with real API) |

---

## Folder structure (logical)

```
src/
├── constants/roles.js       # Role IDs, labels, demo accounts
├── utils/
│   ├── authPermissions.js # Who sees what; CRUD rules
│   ├── geolocation.js     # Real GPS only
│   └── fetchNearbyPumps.js# OSM + merge with app stations
├── context/
│   ├── AuthContext.jsx    # Login, session, station assignment
│   └── FuelContext.jsx    # Stations, logs, tankers, weather
├── components/
│   ├── Consumer/PumpLocator.jsx   # PUBLIC pump finder UI
│   ├── Pages/
│   │   ├── LandingPage.jsx        # Two-audience entry
│   │   ├── FindPumpPage.jsx       # Public locator route
│   │   └── LoginPage.jsx          # STATION staff only
│   └── Dashboard/                 # LOGGED-IN operations only
└── styles/PumpLocator.css         # Isolated public UI styles
```

---

## Auth model (prototype)

```js
user = {
  email,
  role: 'station_owner' | 'logistics_supervisor',
  roleLabel: 'Station Owner / Manager' | 'Logistics Supervisor',
  stationId: 'pump-iocl-1' | null,  // null = regional (all stations)
  stationName: 'IOCL - Gateway Fuel Hub',
  name,
  avatar,
}
```

**Scoping rules** (`authPermissions.js`):

- `getStationsForUser()` — owner gets 1 station; supervisor gets all
- `getLogsForUser()` — logs filtered by visible stations
- `canManageRefuelLogs()` — owners only

---

## Pages & access control

| Page | Public | Owner | Supervisor |
|------|--------|-------|------------|
| Home | ✅ | ✅ | ✅ |
| Find pump | ✅ | ✅ | ✅ |
| Station login | ✅ | ✅ | ✅ |
| Dashboard | ❌ | ✅ (1 station) | ✅ (all) |
| Settings | ❌ | ✅ | ✅ |
| AI Copilot | ❌ | ✅ | ✅ |

---

## Future production steps

1. Replace demo auth with JWT + backend (`/api/auth/login`).
2. Link `stationId` from database to owner account.
3. Sync station prices/stock from backend instead of `INITIAL_STATIONS` mock.
4. Keep public locator on OSM or add partnered pump API.

---

## Quick reference

- **Driver?** → Navbar **Find pump** (no login).
- **Pump owner?** → **Station login** → demo owner account.
- **Regional logistics?** → **Station login** → demo supervisor account.
