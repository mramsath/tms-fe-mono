# Vehicle Tracking API Specification

> **Purpose:** Backend implementation guide for the TMS **Vehicle Tracking** page (`Dashboard → Vehicle Tracking`).  
> The frontend is implemented and currently uses mock data. Wire real APIs to replace mocks by setting `USE_MOCK = false` in `apps/host/src/services/VehicleTrackingService.js`.

---

## Agent Prompt (copy-paste for BE API agent)

```
Implement Vehicle Tracking APIs for the TMS Core service so the host app Vehicle Tracking page can display live fleet GPS data on a map.

CONTEXT:
- Frontend module: apps/host (Nx monorepo)
- HTTP client: coreApiClient → base URL from env VITE_CORE_API (e.g. https://api.core.dev.tms.kainglobe.com/api)
- Auth: Bearer JWT in Authorization header (same as existing GET /dashboard/metrics)
- Multi-tenant: scope all data by tenantId from the authenticated user (do NOT accept tenantId from client as authority)
- GPS source: integrate with existing Wialon / vehicle telematics where available (vehicle module already references gps_tracker device type and wialon services exist elsewhere in the monorepo)

REQUIRED ENDPOINTS:
1. GET /dashboard/vehicle-tracking — list all trackable vehicles with latest GPS, driver, and assigned orders + transport items
2. GET /dashboard/vehicle-tracking/{vehicleId} — single vehicle detail (same vehicle object shape as list item)

RESPONSE CONTRACT:
- Must match the JSON schemas in this document EXACTLY (field names are camelCase as shown)
- Frontend reads response.data directly from axios (no extra wrapper beyond success + payload fields documented)
- ISO-8601 timestamps in UTC for all date/time fields
- latitude/longitude as numbers (decimal degrees, WGS84)

IMPLEMENT:
- Aggregation query joining: vehicles, latest GPS position, assigned driver, active transport orders, order line items
- Derived vehicle status: IN_TRANSIT | IDLE | OFFLINE (rules below)
- Human-readable eta string (e.g. "45 min", "Pending dispatch") computed server-side
- Error responses: 401, 403, 404, 500 with JSON body { success: false, message, errorCode? }
- Performance: list endpoint should respond < 2s for ~100 vehicles; consider caching GPS snapshots 15–30s

OPTIONAL (Phase 2, not blocking FE v1):
- GET /dashboard/vehicle-tracking/{vehicleId}/history?from=&to= for route trail on map
- WebSocket or SSE channel for GPS push updates

DELIVERABLES:
- OpenAPI/Swagger spec
- Integration tests with sample tenant data
- Sample curl commands
- Confirm contract against mock file: apps/host/src/services/mockResponses/vehicleTrackingData.json
```

---

## Overview

The Vehicle Tracking page shows:

1. **Fleet list** (searchable) — registration plate, name, driver, status, order count  
2. **Map** — markers at `gps.latitude` / `gps.longitude` for each vehicle  
3. **Detail panel** (on vehicle click) — driver, speed, last GPS update, orders, transport items  

**Frontend service:** `apps/host/src/services/VehicleTrackingService.js`  
**Mock reference:** `apps/host/src/services/mockResponses/vehicleTrackingData.json`

---

## Base URL & Authentication

| Item | Value |
|------|--------|
| Base URL | `{VITE_CORE_API}` e.g. `https://api.core.dev.tms.kainglobe.com/api` |
| Path prefix | `/dashboard/vehicle-tracking` |
| Auth | `Authorization: Bearer {jwt}` |
| Content-Type | `application/json` |

Tenant isolation MUST be enforced server-side from the JWT (same pattern as `GET /dashboard/metrics`).

---

## API Endpoints

### 1. List All Vehicles with Tracking Data

**Endpoint:** `GET /dashboard/vehicle-tracking`

**Description:** Returns all vehicles for the tenant that have (or should have) GPS tracking, including latest position, operational status, assigned driver, and active transport orders with line items.

**Query Parameters (optional — FE v1 sends none; implement for future use):**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `status` | string | No | Filter: `IN_TRANSIT`, `IDLE`, `OFFLINE` (comma-separated allowed) |
| `branchId` | string/number | No | Filter vehicles with orders for this branch |
| `search` | string | No | Search registration plate, vehicle name, driver name |
| `includeOffline` | boolean | No | Default `true`. If `false`, exclude OFFLINE vehicles |

**Request Example:**

```http
GET /api/dashboard/vehicle-tracking HTTP/1.1
Host: api.core.dev.tms.kainglobe.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Accept: application/json
```

**Response — 200 OK:**

```json
{
  "success": true,
  "lastUpdated": "2026-05-31T10:30:00Z",
  "vehicles": [
    {
      "id": "VH-001",
      "registrationPlate": "WP-CAB-1234",
      "name": "Refrigerated Truck 01",
      "vehicleType": "REFRIGERATED",
      "status": "IN_TRANSIT",
      "gps": {
        "latitude": 6.9271,
        "longitude": 79.8612,
        "speed": 42,
        "heading": 145,
        "lastUpdated": "2026-05-31T10:29:45Z"
      },
      "driver": {
        "id": "DRV-001",
        "name": "Nimal Perera",
        "phone": "+94 77 123 4567"
      },
      "orders": [
        {
          "orderId": "TO-2026-1042",
          "orderNumber": "TO-2026-1042",
          "status": "IN_PROGRESS",
          "priority": "HIGH",
          "customerName": "Fresh Foods Ltd",
          "branchName": "Colombo Central",
          "pickupAddress": "Warehouse A, Peliyagoda",
          "deliveryAddress": "Keells Super, Bambalapitiya",
          "scheduledDelivery": "2026-05-31T14:00:00Z",
          "eta": "45 min",
          "transportItems": [
            {
              "itemId": "ITM-001",
              "name": "Fresh Milk Crates",
              "quantity": 24,
              "unit": "crates",
              "weightKg": 480
            }
          ]
        }
      ]
    }
  ]
}
```

**Response — empty fleet:**

```json
{
  "success": true,
  "lastUpdated": "2026-05-31T10:30:00Z",
  "vehicles": []
}
```

---

### 2. Get Single Vehicle Tracking Detail

**Endpoint:** `GET /dashboard/vehicle-tracking/{vehicleId}`

**Description:** Returns one vehicle with the same object shape as a list item. Used when FE lazy-loads detail on selection (service already implemented; page currently uses list payload only).

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `vehicleId` | string | Yes | Internal vehicle ID (same as `vehicles[].id`) |

**Request Example:**

```http
GET /api/dashboard/vehicle-tracking/VH-001 HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response — 200 OK:**

```json
{
  "success": true,
  "vehicle": {
    "id": "VH-001",
    "registrationPlate": "WP-CAB-1234",
    "name": "Refrigerated Truck 01",
    "vehicleType": "REFRIGERATED",
    "status": "IN_TRANSIT",
    "gps": {
      "latitude": 6.9271,
      "longitude": 79.8612,
      "speed": 42,
      "heading": 145,
      "lastUpdated": "2026-05-31T10:29:45Z"
    },
    "driver": {
      "id": "DRV-001",
      "name": "Nimal Perera",
      "phone": "+94 77 123 4567"
    },
    "orders": []
  }
}
```

**Response — 404 Not Found:**

```json
{
  "success": false,
  "message": "Vehicle not found",
  "errorCode": "VEHICLE_NOT_FOUND"
}
```

---

## Field Specifications

### Root (list response)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `success` | boolean | Yes | `true` on success |
| `lastUpdated` | string (ISO-8601) | Yes | Server timestamp when snapshot was built |
| `vehicles` | array | Yes | Fleet list (may be empty) |

### Vehicle object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique vehicle ID in TMS |
| `registrationPlate` | string | Yes | Displayed prominently on map/list (e.g. `WP-CAB-1234`) |
| `name` | string | Yes | Friendly vehicle name |
| `vehicleType` | string | Yes | Enum: `REFRIGERATED`, `FLATBED`, `VAN`, `CONTAINER`, `TIPPER`, `OTHER` |
| `status` | string | Yes | Enum: `IN_TRANSIT`, `IDLE`, `OFFLINE` (see derivation rules) |
| `gps` | object | Yes | Latest known position (use last known if offline) |
| `driver` | object | Yes | Currently assigned driver |
| `orders` | array | Yes | Active/pending orders on this vehicle (empty array if none) |

### GPS object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `latitude` | number | Yes | WGS84 decimal degrees (-90 to 90) |
| `longitude` | number | Yes | WGS84 decimal degrees (-180 to 180) |
| `speed` | number | Yes | km/h; `0` when stationary |
| `heading` | number | Yes | Degrees 0–359; `0` when unknown/stationary |
| `lastUpdated` | string (ISO-8601) | Yes | Timestamp of this GPS reading |

### Driver object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Driver ID |
| `name` | string | Yes | Full name; use `"Unassigned"` if none |
| `phone` | string \| null | No | E.164 or local format; `null` if unavailable |

### Order object (on vehicle)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `orderId` | string | Yes | Internal transport order ID |
| `orderNumber` | string | Yes | User-facing order number (shown in UI) |
| `status` | string | Yes | `PENDING`, `IN_PROGRESS`, `COMPLETED`, `DELIVERED`, `CANCELLED` |
| `priority` | string | Yes | `HIGH`, `MEDIUM`, `LOW` |
| `customerName` | string | Yes | Customer / entity name |
| `branchName` | string | Yes | Branch or outlet name |
| `pickupAddress` | string | Yes | Human-readable pickup location |
| `deliveryAddress` | string | Yes | Human-readable delivery location |
| `scheduledDelivery` | string (ISO-8601) | No | Planned delivery datetime |
| `eta` | string | Yes | Human-readable ETA for UI (e.g. `"45 min"`, `"Pending dispatch"`, `"2 hr 30 min"`) |
| `transportItems` | array | Yes | Line items on this order (empty array if none) |

### Transport item object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `itemId` | string | Yes | Line item / product ID |
| `name` | string | Yes | Item description |
| `quantity` | number | Yes | Numeric quantity |
| `unit` | string | Yes | Unit label: `crates`, `boxes`, `bags`, `pallets`, `loads`, `units`, etc. |
| `weightKg` | number | No | Weight in kilograms; omit or `null` if unknown |

---

## Business Rules

### Vehicle status derivation

| Status | Condition (suggested) |
|--------|------------------------|
| `IN_TRANSIT` | GPS update within last **15 minutes** AND (`speed` > 0 OR has order with status `IN_PROGRESS`) |
| `IDLE` | GPS update within last **15 minutes** AND `speed` == 0 OR vehicle has assigned orders but not moving |
| `OFFLINE` | No GPS update for **> 30 minutes** (configurable per tenant) OR telematics device unreachable |

### Which orders to include on a vehicle

Include transport orders where:

- Vehicle is allocated to the order/job, AND  
- Order status is `PENDING` or `IN_PROGRESS` (exclude `COMPLETED`, `DELIVERED`, `CANCELLED` unless business requires otherwise)

Sort orders by `scheduledDelivery` ascending (earliest first).

### GPS data source

- Prefer latest position from Wialon / GPS tracker linked to the vehicle (`deviceType: gps_tracker` in vehicle module).
- If no live GPS: return last known coordinates with `status: OFFLINE` and stale `gps.lastUpdated`.
- Do not omit `gps` object — map requires coordinates for every vehicle in the list.

### ETA calculation

- Compute from current GPS + route/delivery destination, OR scheduled time vs now.
- Return a **short human string** in `eta` (frontend displays as-is).
- Examples: `"15 min"`, `"1 hr 10 min"`, `"Pending dispatch"`, `"Overdue"`.

---

## Error Responses

All errors should return JSON (not HTML).

**401 Unauthorized:**

```json
{
  "success": false,
  "message": "Unauthorized",
  "errorCode": "UNAUTHORIZED"
}
```

**403 Forbidden:**

```json
{
  "success": false,
  "message": "Access denied for this tenant",
  "errorCode": "FORBIDDEN"
}
```

**500 Internal Server Error:**

```json
{
  "success": false,
  "message": "Failed to fetch vehicle tracking data",
  "errorCode": "INTERNAL_ERROR"
}
```

---

## Frontend Integration Checklist

After BE deployment:

1. Set `USE_MOCK = false` in `apps/host/src/services/VehicleTrackingService.js`
2. Verify `VITE_CORE_API` points to the environment with the new endpoints
3. Test with JWT from host app login
4. Confirm CORS allows the host app origin
5. Validate response against mock JSON structure (field-for-field)

**FE calls today:**

| When | Method | Endpoint |
|------|--------|----------|
| Page load | `GET` | `/dashboard/vehicle-tracking` |
| Refresh button | `GET` | `/dashboard/vehicle-tracking` |
| (Future) Vehicle select lazy-load | `GET` | `/dashboard/vehicle-tracking/{vehicleId}` |

---

## Optional Phase 2 Endpoints

### GPS history / route trail

```http
GET /dashboard/vehicle-tracking/{vehicleId}/history?from=2026-05-31T00:00:00Z&to=2026-05-31T23:59:59Z
```

**Response sketch:**

```json
{
  "success": true,
  "vehicleId": "VH-001",
  "points": [
    { "latitude": 6.9271, "longitude": 79.8612, "speed": 40, "recordedAt": "2026-05-31T10:00:00Z" }
  ]
}
```

### Live updates (WebSocket / SSE)

- Channel: e.g. `/ws/vehicle-tracking` or `GET /dashboard/vehicle-tracking/stream` (SSE)
- Push `{ vehicleId, gps, status }` on telematics update
- FE would poll every 30–60s until this exists

---

## Sample cURL Commands

**List all vehicles:**

```bash
curl -s -X GET "${CORE_API}/dashboard/vehicle-tracking" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Accept: application/json" | jq .
```

**Single vehicle:**

```bash
curl -s -X GET "${CORE_API}/dashboard/vehicle-tracking/VH-001" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Accept: application/json" | jq .
```

---

## Related Existing APIs & Data Sources

| Resource | Location in monorepo |
|----------|----------------------|
| Dashboard metrics | `GET /dashboard/metrics` (already live) |
| Wialon distance | `apps/transport-order` → `/wialon-tracking/distance-between-unit-and-geofence/...` |
| Vehicle GPS device type | `apps/vehicle` → `deviceType: gps_tracker` |
| Wialon drivers | `apps/driver`, `apps/vehicle` driver services |
| FE mock payload | `apps/host/src/services/mockResponses/vehicleTrackingData.json` |

---

## Acceptance Criteria

- [ ] `GET /dashboard/vehicle-tracking` returns valid JSON matching schema above for authenticated tenant user  
- [ ] Every vehicle in response has valid `gps.latitude` and `gps.longitude`  
- [ ] `registrationPlate`, `name`, `status`, and `orders[].orderNumber` populate the UI without FE changes  
- [ ] `transportItems` populated from transport order line items  
- [ ] `GET /dashboard/vehicle-tracking/{id}` returns 404 for wrong tenant or unknown ID  
- [ ] Response time acceptable for fleet size up to 100 vehicles  
- [ ] OpenAPI spec published and reviewed with FE team  

---

*Document version: 1.0 — aligned with TMS FE Vehicle Tracking page (May 2026)*
