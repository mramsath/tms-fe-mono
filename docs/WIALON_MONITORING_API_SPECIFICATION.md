# Wialon Vehicle Monitoring API Specification

> **Purpose:** Backend implementation guide for the TMS **Vehicle Monitoring** page (`Dashboard → Vehicle Monitoring`).  
> The frontend is implemented and currently uses mock data. Wire real APIs by setting `USE_MOCK = false` in `apps/host/src/services/WialonMonitoringService.js`.

---

## Agent Prompt (copy-paste for BE API agent)

```
Implement Wialon Vehicle Monitoring APIs for the TMS Core service so the host app Vehicle Monitoring page can display full Wialon unit telemetry (sensors, parameters, connectivity, maintenance, alerts) for all registered vehicles.

CONTEXT:
- Frontend module: apps/host (Nx monorepo)
- HTTP client: coreApiClient → base URL from env VITE_CORE_API
- Auth: Bearer JWT in Authorization header (same as GET /dashboard/metrics)
- Multi-tenant: scope all data by tenantId from the authenticated user
- Data source: Wialon API / existing Wialon integration in the monorepo (gps_tracker devices, wialon services)
- Tenant gating (FE): menu shown only for tenants in WIALON_MONITORING_TENANT_IDS (Caravan=24, TMS Admin=1)

REQUIRED ENDPOINTS:
1. GET /dashboard/wialon-monitoring — fleet summary + all units with latest Wialon message data
2. GET /dashboard/wialon-monitoring/{unitId} — single unit detail (same vehicle object shape as list item)
3. GET /dashboard/wialon-monitoring/alerts — flattened fleet-wide alerts (optional if included in list response)

RESPONSE CONTRACT:
- Must match JSON schemas in this document (camelCase field names)
- Frontend reads response.data directly from axios
- ISO-8601 UTC timestamps for lastMessageAt, lastUpdated
- Human-readable lastSeenAgo computed server-side (e.g. "3 s ago", "2 min ago")
- parameters: key-value map of Wialon IO / custom params (dynamic keys allowed)

IMPLEMENT:
- Join TMS vehicles ↔ Wialon units (by uniqueId / IMEI / registration plate mapping)
- Pull latest message: location, speed, sensors (temperature, engine, power, fuel), connectivity, raw parameters
- Maintenance state from TMS vehicle records or Wialon maintenance tables
- Alerts: maintenance overdue, offline units, sensor thresholds (severity: LOW | MEDIUM | HIGH)
- Summary counts: totalUnits, online, offline, maintenanceOverdue, activeAlerts
- Error responses: 401, 403, 404, 500 with { success: false, message, errorCode? }
- Performance: list endpoint < 2s for ~100 units; cache Wialon snapshots 15–30s

DELIVERABLES:
- OpenAPI/Swagger spec
- Integration tests with sample tenant data
- Sample curl commands
- Confirm contract against mock: apps/host/src/services/mockResponses/wialonMonitoringData.json
```

---

## Overview

The Vehicle Monitoring page shows Wialon-style unit data in two tabs:

1. **Fleet Monitor** — KPI summary bar, searchable unit list, detail panel (sensors, connectivity, parameters, maintenance, unit alerts)
2. **Alerts** — fleet-wide alerts table with drill-down to unit detail

**Frontend service:** `apps/host/src/services/WialonMonitoringService.js`  
**Mock reference:** `apps/host/src/services/mockResponses/wialonMonitoringData.json`  
**Page:** `apps/host/src/components/pages/VehicleMonitoringPage.jsx`

---

## Base URL & Authentication

| Item | Value |
|------|--------|
| Base URL | `{VITE_CORE_API}` |
| Path prefix | `/dashboard/wialon-monitoring` |
| Auth | `Authorization: Bearer {jwt}` |
| Content-Type | `application/json` |

---

## API Endpoints

### 1. List All Units (Fleet + Summary)

**Endpoint:** `GET /dashboard/wialon-monitoring`

**Response:**

```json
{
  "success": true,
  "lastUpdated": "2026-05-31T14:34:45Z",
  "summary": {
    "totalUnits": 6,
    "online": 4,
    "offline": 2,
    "maintenanceOverdue": 3,
    "activeAlerts": 7
  },
  "vehicles": [ /* WialonUnit[] — see schema below */ ]
}
```

### 2. Single Unit Detail

**Endpoint:** `GET /dashboard/wialon-monitoring/{unitId}`

**Response:**

```json
{
  "success": true,
  "vehicle": { /* WialonUnit */ }
}
```

### 3. Fleet Alerts (optional dedicated endpoint)

**Endpoint:** `GET /dashboard/wialon-monitoring/alerts`

**Query params:** `severity`, `type`, `page`, `limit`

**Response:**

```json
{
  "success": true,
  "total": 7,
  "alerts": [
    {
      "id": "ALT-001",
      "unitId": "WUN-001",
      "unitName": "LN-4256",
      "registrationPlate": "LN-4256",
      "type": "MAINTENANCE",
      "severity": "HIGH",
      "message": "Insurance 799 days overdue",
      "createdAt": "2026-05-31T14:34:41Z"
    }
  ]
}
```

---

## WialonUnit Schema

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Internal TMS/Wialon unit ID |
| `unitName` | string | Wialon unit display name |
| `registrationPlate` | string | Vehicle registration |
| `lastSeenAgo` | string | Human-readable, e.g. `"3 s ago"` |
| `lastMessageAt` | string (ISO) | Last Wialon message timestamp |
| `connectionStatus` | `"ONLINE"` \| `"OFFLINE"` | Derived from last message age |
| `location.address` | string | Reverse-geocoded address |
| `location.latitude` | number | WGS84 |
| `location.longitude` | number | WGS84 |
| `speedKmh` | number | Current speed |
| `sensors.temperatureC` | number | °C |
| `sensors.engine` | string | e.g. `"On"` / `"Off"` |
| `sensors.power` | string | e.g. `"Main"` / `"Backup"` |
| `sensors.fuelLevelLiters` | number | Fuel level (FLS) |
| `connectivity.deviceType` | string | e.g. `"Teltonika FMB125"` |
| `connectivity.phone` | string | SIM phone number |
| `connectivity.uniqueId` | string | Device IMEI / unique ID |
| `parameters` | object | Dynamic Wialon IO params (`io_*`, `gsm`, `hdop`, etc.) |
| `maintenance[]` | array | See maintenance item schema below |
| `drivers[]` | array | `{ name, phone?, licenseNo? }` assigned drivers |

### Maintenance Item Schema

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | e.g. `"Engine oil change"`, `"Insurance Ex Date"` |
| `unitType` | `"KM"` \| `"DAYS"` | Distance-based or date-based maintenance |
| `status` | `"OK"` \| `"DUE_SOON"` \| `"OVERDUE"` | Current state |
| `kmLeft` | number | Remaining km until service (KM type) |
| `kmOverdue` | number | Km past service interval (when OVERDUE) |
| `daysLeft` | number | Days until expiry (DAYS type) |
| `daysOverdue` | number | Days past expiry (when OVERDUE) |
| `alerts[]` | array | `{ id, type, severity, message }` |

---

## Connection Status Rules

| Status | Rule (suggested) |
|--------|------------------|
| `ONLINE` | Last message within 5 minutes |
| `OFFLINE` | No message > 5 minutes |

---

## Frontend Integration Checklist

- [ ] Implement endpoints above in Core API
- [ ] Map Wialon units to TMS tenant vehicles
- [ ] Set `USE_MOCK = false` in `WialonMonitoringService.js`
- [ ] Verify with Caravan tenant (ID 24)
- [ ] Add new tenant IDs to `WIALON_MONITORING_TENANT_IDS` in `packages/shared/src/constants/tenantConfig.js` as needed
