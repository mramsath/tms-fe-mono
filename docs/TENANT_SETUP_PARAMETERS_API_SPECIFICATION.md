# Tenant Setup Parameters — API Specification

## Overview

This document defines the backend APIs and database model for **tenant setup parameters**: fixed, product-level configuration keys that control runtime UI behaviour (maps, geofencing, transport jobs, manual order status updates, and related features).

These parameters replace browser `localStorage` storage (`tms_setup_params_{tenantId}`) with tenant-scoped persistence in the database.

This API is **separate** from the existing generic admin APIs:

| Existing (Advanced tab) | New (section tabs) |
|-------------------------|-------------------|
| `GET/POST/PUT/DELETE /admin/api/config-parameter-categories` | Fixed allow-list of known keys |
| `GET/POST/PUT/DELETE /admin/api/config-parameter-attributes` | Typed values with system defaults |
| Free-form `keyId` / `keyValue` strings | Used by all micro-frontends at runtime |

---

## Base URL

```
{ADMIN_API_BASE_URL}/admin/api/tenant-setup-parameters
```

Example:

```
GET https://api.admin.tms.example.com/admin/api/tenant-setup-parameters
```

---

## Authentication

All endpoints require Bearer token authentication:

```http
Authorization: Bearer {token}
Content-Type: application/json
Accept: application/json
```

| Operation | Required role |
|-----------|---------------|
| Read (`GET`) | Any authenticated user in the tenant |
| Write (`PUT`, `PATCH`, `POST /reset`) | Tenant admin or setup-admin role |

---

## Tenancy rules

1. Every record is scoped to a single tenant.
2. Resolve `tenantId` from the JWT claim (preferred). Accept an explicit `tenantId` query/body field only for super-admin cross-tenant access.
3. Save endpoints **merge** partial updates; keys not included in the request are unchanged.
4. Reset endpoints remove tenant overrides for the given keys and restore system defaults.
5. Reject reads and writes across tenants unless the caller is a super-admin with an explicit `tenantId`.

---

## Database model (Option A — EAV)

One row per parameter key per tenant.

### Table: `tenant_setup_parameter`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `BIGINT` | `PRIMARY KEY`, auto-increment | Surrogate key |
| `tenant_id` | `VARCHAR(64)` or `UUID` | `NOT NULL` | Tenant identifier |
| `param_key` | `VARCHAR(100)` | `NOT NULL` | Setup parameter key (see catalog below) |
| `param_value` | `TEXT` | `NOT NULL` | JSON-encoded value (`true`, `"openstreetmap"`, `""`, etc.) |
| `value_type` | `VARCHAR(20)` | `NOT NULL` | `boolean`, `string`, or `number` |
| `is_secret` | `BOOLEAN` | `NOT NULL`, default `false` | `true` for sensitive values (e.g. API keys) |
| `updated_by` | `VARCHAR(255)` | nullable | Email or user id of last editor |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Last update timestamp (UTC) |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Creation timestamp (UTC) |

**Unique constraint:**

```sql
UNIQUE (tenant_id, param_key)
```

**Indexes:**

```sql
CREATE INDEX idx_tenant_setup_parameter_tenant_id ON tenant_setup_parameter (tenant_id);
CREATE INDEX idx_tenant_setup_parameter_param_key ON tenant_setup_parameter (param_key);
```

### Table: `tenant_setup_parameter_audit` (audit trail)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `BIGINT` | `PRIMARY KEY`, auto-increment | Audit event id |
| `tenant_id` | `VARCHAR(64)` or `UUID` | `NOT NULL` | Tenant identifier |
| `param_key` | `VARCHAR(100)` | `NOT NULL` | Parameter key changed |
| `old_value` | `TEXT` | nullable | Previous JSON-encoded value |
| `new_value` | `TEXT` | nullable | New JSON-encoded value |
| `performed_by` | `VARCHAR(255)` | `NOT NULL` | User who made the change |
| `occurred_at` | `TIMESTAMP` | `NOT NULL` | Change timestamp (UTC) |

**Index:**

```sql
CREATE INDEX idx_tenant_setup_parameter_audit_tenant_key
  ON tenant_setup_parameter_audit (tenant_id, param_key, occurred_at DESC);
```

### System defaults

System defaults are **not** stored in `tenant_setup_parameter`. They are defined in application configuration (or a read-only `setup_parameter_definition` reference table). On read, the API merges:

```
resolved_value = tenant_override ?? system_default
```

---

## Parameter catalog

All keys are a fixed allow-list. Unknown keys must be rejected with `400 Bad Request`.

| Key | `value_type` | `is_secret` | System default | Allowed values |
|-----|--------------|-------------|----------------|----------------|
| `GEOFENCE_MAP_PROVIDER` | `string` | `false` | `"openstreetmap"` | `"openstreetmap"`, `"google_maps"` |
| `GOOGLE_MAPS_API_KEY` | `string` | `true` | `""` | Any string |
| `GOOGLE_MAPS_ENABLED` | `boolean` | `false` | `false` | `true`, `false` |
| `GOOGLE_MAPS_ROUTE_OPTIMIZATION_ENABLED` | `boolean` | `false` | `false` | `true`, `false` |
| `GOOGLE_MAPS_DISTANCE_TIME_ENABLED` | `boolean` | `false` | `false` | `true`, `false` |
| `BRANCHES_DEFAULT_LIST_VIEW` | `boolean` | `false` | `true` | `true`, `false` |
| `BRANCHES_SHOW_GEOFENCE_WARNINGS` | `boolean` | `false` | `true` | `true`, `false` |
| `TRANSPORT_JOB_MAP_ENABLED` | `boolean` | `false` | `true` | `true`, `false` |
| `MANUAL_ORDER_STATUS_UPDATE_ENABLED` | `boolean` | `false` | `false` | `true`, `false` |
| `WIALON_AUTO_SYNC_ENABLED` | `boolean` | `false` | `false` | `true`, `false` |
| `SYSTEM_DARK_MODE_DEFAULT` | `boolean` | `false` | `false` | `true`, `false` |

### UI section groupings (reference only)

The backend does not store sections. The frontend groups keys as follows:

| Section ID | Label | Keys |
|------------|-------|------|
| `maps` | Maps & Geofencing | `GEOFENCE_MAP_PROVIDER`, `GOOGLE_MAPS_ENABLED`, `GOOGLE_MAPS_API_KEY`, `GOOGLE_MAPS_ROUTE_OPTIMIZATION_ENABLED`, `GOOGLE_MAPS_DISTANCE_TIME_ENABLED` |
| `branches` | Branches & Outlets | `BRANCHES_DEFAULT_LIST_VIEW`, `BRANCHES_SHOW_GEOFENCE_WARNINGS` |
| `transport` | Transport & Jobs | `TRANSPORT_JOB_MAP_ENABLED`, `MANUAL_ORDER_STATUS_UPDATE_ENABLED` |
| `integrations` | Integrations | `WIALON_AUTO_SYNC_ENABLED` |
| `system` | System | `SYSTEM_DARK_MODE_DEFAULT` |

---

## API endpoints

### 1. Get all setup parameters (resolved)

Retrieves the full parameter map for a tenant, with tenant overrides merged over system defaults.

**Endpoint:** `GET /admin/api/tenant-setup-parameters`

**Query parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tenantId` | string | No | Tenant id (required only when not inferred from JWT) |
| `resolved` | boolean | No | Default `true`. If `false`, return only stored overrides |

**Request example:**

```http
GET /admin/api/tenant-setup-parameters?tenantId=caravan-fresh-001
Authorization: Bearer {token}
```

**Response `200 OK`:**

```json
{
  "tenantId": "caravan-fresh-001",
  "parameters": {
    "GEOFENCE_MAP_PROVIDER": "openstreetmap",
    "GOOGLE_MAPS_API_KEY": "",
    "GOOGLE_MAPS_ENABLED": false,
    "BRANCHES_DEFAULT_LIST_VIEW": true,
    "BRANCHES_SHOW_GEOFENCE_WARNINGS": true,
    "TRANSPORT_JOB_MAP_ENABLED": true,
    "MANUAL_ORDER_STATUS_UPDATE_ENABLED": false,
    "WIALON_AUTO_SYNC_ENABLED": false,
    "SYSTEM_DARK_MODE_DEFAULT": false
  },
  "overrides": {
    "MANUAL_ORDER_STATUS_UPDATE_ENABLED": true
  },
  "updatedAt": "2026-07-04T09:15:00Z",
  "updatedBy": "caravanadmin@gmail.com"
}
```

**Field definitions:**

| Field | Description |
|-------|-------------|
| `parameters` | Resolved map: tenant overrides merged with system defaults |
| `overrides` | Keys explicitly stored in `tenant_setup_parameter` for this tenant |
| `updatedAt` | Timestamp of the most recent parameter change for this tenant |
| `updatedBy` | User who made the most recent change |

**Secret handling:** Return the full value of `GOOGLE_MAPS_API_KEY` to authorized admin readers. Mask as `"********"` in audit list responses when `is_secret = true`.

---

### 2. Get one setup parameter

Retrieves a single parameter with resolved value and override metadata.

**Endpoint:** `GET /admin/api/tenant-setup-parameters/{paramKey}`

**Path parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `paramKey` | string | Parameter key from the catalog (e.g. `MANUAL_ORDER_STATUS_UPDATE_ENABLED`) |

**Request example:**

```http
GET /admin/api/tenant-setup-parameters/MANUAL_ORDER_STATUS_UPDATE_ENABLED?tenantId=caravan-fresh-001
Authorization: Bearer {token}
```

**Response `200 OK` (tenant override exists):**

```json
{
  "tenantId": "caravan-fresh-001",
  "paramKey": "MANUAL_ORDER_STATUS_UPDATE_ENABLED",
  "value": true,
  "defaultValue": false,
  "isOverridden": true,
  "valueType": "boolean",
  "isSecret": false,
  "updatedAt": "2026-07-04T09:15:00Z",
  "updatedBy": "caravanadmin@gmail.com"
}
```

**Response `200 OK` (no tenant override — system default):**

```json
{
  "tenantId": "caravan-fresh-001",
  "paramKey": "MANUAL_ORDER_STATUS_UPDATE_ENABLED",
  "value": false,
  "defaultValue": false,
  "isOverridden": false,
  "valueType": "boolean",
  "isSecret": false,
  "updatedAt": null,
  "updatedBy": null
}
```

---

### 3. Bulk save / merge

Saves one or more parameter values for a tenant. Used when the Setup Parameters page saves a section.

**Endpoint:** `PUT /admin/api/tenant-setup-parameters`

**Request body:**

```json
{
  "tenantId": "caravan-fresh-001",
  "parameters": {
    "TRANSPORT_JOB_MAP_ENABLED": true,
    "MANUAL_ORDER_STATUS_UPDATE_ENABLED": true
  }
}
```

**Response `200 OK`:**

```json
{
  "tenantId": "caravan-fresh-001",
  "savedKeys": [
    "TRANSPORT_JOB_MAP_ENABLED",
    "MANUAL_ORDER_STATUS_UPDATE_ENABLED"
  ],
  "parameters": {
    "GEOFENCE_MAP_PROVIDER": "openstreetmap",
    "GOOGLE_MAPS_API_KEY": "",
    "GOOGLE_MAPS_ENABLED": false,
    "BRANCHES_DEFAULT_LIST_VIEW": true,
    "BRANCHES_SHOW_GEOFENCE_WARNINGS": true,
    "TRANSPORT_JOB_MAP_ENABLED": true,
    "MANUAL_ORDER_STATUS_UPDATE_ENABLED": true,
    "WIALON_AUTO_SYNC_ENABLED": false,
    "SYSTEM_DARK_MODE_DEFAULT": false
  },
  "updatedAt": "2026-07-04T09:15:00Z",
  "updatedBy": "caravanadmin@gmail.com"
}
```

**Validation error `400 Bad Request`:**

```json
{
  "timestamp": "2026-07-04T09:15:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed for setup parameters",
  "details": [
    {
      "paramKey": "GEOFENCE_MAP_PROVIDER",
      "message": "Invalid value 'bing_maps'. Allowed: openstreetmap, google_maps"
    },
    {
      "paramKey": "UNKNOWN_KEY",
      "message": "Unknown setup parameter key"
    }
  ]
}
```

---

### 4. Update single parameter

Updates one parameter value.

**Endpoint:** `PATCH /admin/api/tenant-setup-parameters/{paramKey}`

**Request body:**

```json
{
  "tenantId": "caravan-fresh-001",
  "value": true
}
```

**Response `200 OK`:**

```json
{
  "tenantId": "caravan-fresh-001",
  "paramKey": "MANUAL_ORDER_STATUS_UPDATE_ENABLED",
  "value": true,
  "updatedAt": "2026-07-04T09:15:00Z",
  "updatedBy": "caravanadmin@gmail.com"
}
```

---

### 5. Reset parameters to system defaults

Removes tenant overrides for the specified keys. Used when the Setup Parameters page resets a section.

**Endpoint:** `POST /admin/api/tenant-setup-parameters/reset`

**Request body:**

```json
{
  "tenantId": "caravan-fresh-001",
  "paramKeys": [
    "TRANSPORT_JOB_MAP_ENABLED",
    "MANUAL_ORDER_STATUS_UPDATE_ENABLED"
  ]
}
```

**Response `200 OK`:**

```json
{
  "tenantId": "caravan-fresh-001",
  "resetKeys": [
    "TRANSPORT_JOB_MAP_ENABLED",
    "MANUAL_ORDER_STATUS_UPDATE_ENABLED"
  ],
  "parameters": {
    "GEOFENCE_MAP_PROVIDER": "openstreetmap",
    "GOOGLE_MAPS_API_KEY": "",
    "GOOGLE_MAPS_ENABLED": false,
    "BRANCHES_DEFAULT_LIST_VIEW": true,
    "BRANCHES_SHOW_GEOFENCE_WARNINGS": true,
    "TRANSPORT_JOB_MAP_ENABLED": true,
    "MANUAL_ORDER_STATUS_UPDATE_ENABLED": false,
    "WIALON_AUTO_SYNC_ENABLED": false,
    "SYSTEM_DARK_MODE_DEFAULT": false
  },
  "updatedAt": "2026-07-04T09:15:00Z",
  "updatedBy": "caravanadmin@gmail.com"
}
```

---

### 6. Audit history

Returns change history for setup parameters.

**Endpoint:** `GET /admin/api/tenant-setup-parameters/audit-history`

**Query parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tenantId` | string | No | Tenant id (when not inferred from JWT) |
| `paramKey` | string | No | Filter by parameter key |
| `page` | number | No | Page index, zero-based. Default: `0` |
| `size` | number | No | Page size. Default: `20` |

**Request example:**

```http
GET /admin/api/tenant-setup-parameters/audit-history?tenantId=caravan-fresh-001&paramKey=MANUAL_ORDER_STATUS_UPDATE_ENABLED&page=0&size=20
Authorization: Bearer {token}
```

**Response `200 OK`:**

```json
{
  "content": [
    {
      "id": 101,
      "tenantId": "caravan-fresh-001",
      "paramKey": "MANUAL_ORDER_STATUS_UPDATE_ENABLED",
      "oldValue": false,
      "newValue": true,
      "performedBy": "caravanadmin@gmail.com",
      "occurredAt": "2026-07-04T09:15:00Z"
    }
  ],
  "totalElements": 1,
  "totalPages": 1,
  "number": 0,
  "size": 20
}
```

---

## Validation rules

1. Reject any key not in the parameter catalog with `400 Bad Request`.
2. Enforce `value_type` per key. Booleans must be JSON booleans (`true` / `false`), not strings.
3. Validate enum values for `GEOFENCE_MAP_PROVIDER` (`openstreetmap`, `google_maps` only).
4. Persist `GOOGLE_MAPS_API_KEY` with `is_secret = true`. Write an audit record on every change.
5. Return `403 Forbidden` when the caller lacks write permission.
6. Return `404 Not Found` when `{paramKey}` is not in the catalog.

---

## Standard error responses

**403 Forbidden:**

```json
{
  "timestamp": "2026-07-04T09:15:00Z",
  "status": 403,
  "error": "Forbidden",
  "message": "You do not have permission to modify setup parameters"
}
```

**404 Not Found:**

```json
{
  "timestamp": "2026-07-04T09:15:00Z",
  "status": 404,
  "error": "Not Found",
  "message": "Setup parameter not found: UNKNOWN_KEY"
}
```

---

## Frontend integration mapping

When the frontend is wired to these APIs, the following replacements apply:

| Current localStorage operation | API |
|--------------------------------|-----|
| `getTenantSetupParams(tenantId)` | `GET /tenant-setup-parameters` |
| `getSetupParameterValue(tenantId, key)` | `GET /tenant-setup-parameters/{paramKey}` |
| `setSetupParameterValues(tenantId, updates)` | `PUT /tenant-setup-parameters` |
| `setSetupParameterValue(tenantId, key, value)` | `PATCH /tenant-setup-parameters/{paramKey}` |
| `resetSetupParameterValues(tenantId, keys)` | `POST /tenant-setup-parameters/reset` |

**Minimum endpoints for first frontend integration:** `GET` (bulk), `PUT` (merge), and `POST /reset`.

---

## Related frontend source (reference)

| File | Purpose |
|------|---------|
| `packages/shared/src/constants/setupParameterDefinitions.js` | Parameter keys, defaults, sections |
| `packages/shared/src/utils/setupParameterStore.js` | Current localStorage read/write |
| `packages/shared/src/hooks/useSetupParameter.js` | Runtime parameter hook |
| `apps/host/src/components/pages/setup-parameters/SetupParametersPage.jsx` | Setup Parameters UI |

---

## Document history

| Date | Change |
|------|--------|
| 2026-07-04 | Initial specification — EAV database model (Option A) |
