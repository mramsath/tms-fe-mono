# Dashboard API Specification

## Overview
This document outlines the required API endpoints for the TMS Dashboard functionality. These APIs will provide real-time data for dashboard summary cards, recent orders, and performance metrics.

## Base URL
```
{API_BASE_URL}/dashboard
```

## Authentication
All endpoints require Bearer token authentication:
```
Authorization: Bearer {token}
```

## API Endpoints

### 1. Dashboard Summary Statistics

**Endpoint:** `GET /dashboard/summary-stats`

**Description:** Retrieves aggregated statistics for dashboard summary cards including orders, vehicles, drivers, and performance metrics.

**Request Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `dateRange` | string | No | Date range for statistics (e.g., '7d', '30d', '90d'). Default: '30d' |
| `tenantId` | string | No | Tenant ID for multi-tenant support |

**Request Example:**
```http
GET /dashboard/summary-stats?dateRange=30d&tenantId=tenant123
```

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "activeOrders": 24,
      "pendingOrders": 12,
      "completedOrders": 156,
      "cancelledOrders": 3,
      "totalOrders": 195
    },
    "vehicles": {
      "totalVehicles": 18,
      "availableVehicles": 12,
      "inUseVehicles": 5,
      "maintenanceVehicles": 1,
      "utilizationRate": 66.7
    },
    "drivers": {
      "totalDrivers": 22,
      "availableDrivers": 15,
      "busyDrivers": 6,
      "offlineDrivers": 1,
      "utilizationRate": 68.2
    },
    "performance": {
      "onTimeDelivery": 92.5,
      "delayedDelivery": 7.5,
      "averageDeliveryTime": "4.2 hours",
      "customerSatisfaction": 4.6
    },
    "trends": {
      "ordersTrend": {
        "direction": "up",
        "percentage": 15.2,
        "period": "vs last month"
      },
      "revenueTrend": {
        "direction": "up",
        "percentage": 8.7,
        "period": "vs last month"
      },
      "efficiencyTrend": {
        "direction": "up",
        "percentage": 3.4,
        "period": "vs last month"
      }
    },
    "alerts": {
      "critical": 2,
      "warning": 5,
      "info": 8
    },
    "lastUpdated": "2024-01-15T10:30:00Z",
    "dateRange": "30d"
  },
  "message": "Dashboard statistics retrieved successfully"
}
```

---

### 2. Recent Orders

**Endpoint:** `GET /dashboard/recent-orders`

**Description:** Retrieves recent transport orders for the dashboard table display.

**Request Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `limit` | number | No | Number of orders to fetch. Default: 10 |
| `status` | string | No | Filter by order status (e.g., 'PENDING', 'IN_PROGRESS', 'COMPLETED') |
| `tenantId` | string | No | Tenant ID for multi-tenant support |

**Request Example:**
```http
GET /dashboard/recent-orders?limit=10&status=IN_PROGRESS&tenantId=tenant123
```

**Response:**
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "id": "TO-2024-001",
        "orderNumber": "TO-2024-001",
        "customer": {
          "id": "CUST-001",
          "name": "ABC Logistics",
          "contact": "+1-555-0123"
        },
        "status": "In Progress",
        "statusCode": "IN_PROGRESS",
        "priority": "High",
        "vehicle": {
          "id": "VH-003",
          "registrationPlate": "ABC-123",
          "driver": {
            "id": "DRV-001",
            "name": "John Doe",
            "phone": "+1-555-0124"
          }
        },
        "route": {
          "pickup": {
            "address": "123 Main St, City A",
            "coordinates": { "lat": 40.7128, "lng": -74.0060 },
            "scheduledTime": "2024-01-15T08:00:00Z"
          },
          "delivery": {
            "address": "456 Oak Ave, City B",
            "coordinates": { "lat": 40.7589, "lng": -73.9851 },
            "scheduledTime": "2024-01-15T12:00:00Z"
          }
        },
        "eta": "2 hours",
        "progress": 65,
        "createdAt": "2024-01-15T06:30:00Z",
        "updatedAt": "2024-01-15T10:15:00Z"
      }
    ],
    "pagination": {
      "total": 195,
      "page": 1,
      "limit": 10,
      "totalPages": 20
    },
    "lastUpdated": "2024-01-15T10:30:00Z"
  },
  "message": "Recent orders retrieved successfully"
}
```

---

### 3. Performance Metrics

**Endpoint:** `GET /dashboard/performance-metrics`

**Description:** Retrieves detailed performance metrics for charts and analytics.

**Request Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `period` | string | No | Time period for metrics (e.g., '7d', '30d', '90d'). Default: '30d' |
| `metricType` | string | No | Type of metrics (e.g., 'delivery', 'vehicle', 'driver', 'all'). Default: 'all' |
| `tenantId` | string | No | Tenant ID for multi-tenant support |

**Request Example:**
```http
GET /dashboard/performance-metrics?period=30d&metricType=all&tenantId=tenant123
```

**Response:**
```json
{
  "success": true,
  "data": {
    "deliveryPerformance": {
      "onTimeDeliveries": 92.5,
      "delayedDeliveries": 7.5,
      "averageDeliveryTime": "4.2 hours",
      "customerSatisfaction": 4.6,
      "trends": {
        "onTimeTrend": {
          "direction": "up",
          "percentage": 2.3,
          "period": "vs last month"
        }
      }
    },
    "vehicleUtilization": {
      "overallUtilization": 66.7,
      "byVehicle": [
        {
          "vehicleId": "VH-001",
          "registrationPlate": "ABC-123",
          "utilizationRate": 85.0,
          "totalHours": 180,
          "activeHours": 153
        }
      ],
      "trends": {
        "utilizationTrend": {
          "direction": "up",
          "percentage": 3.4,
          "period": "vs last month"
        }
      }
    },
    "driverPerformance": {
      "overallPerformance": 68.2,
      "byDriver": [
        {
          "driverId": "DRV-001",
          "name": "John Doe",
          "onTimeRate": 95.0,
          "totalDeliveries": 45,
          "onTimeDeliveries": 43,
          "rating": 4.8
        }
      ],
      "trends": {
        "performanceTrend": {
          "direction": "up",
          "percentage": 1.8,
          "period": "vs last month"
        }
      }
    },
    "revenueMetrics": {
      "totalRevenue": 125000.00,
      "averageOrderValue": 641.03,
      "revenueGrowth": 8.7,
      "byMonth": [
        { "month": "2023-07", "revenue": 115000.00 },
        { "month": "2023-08", "revenue": 118000.00 }
      ]
    },
    "operationalMetrics": {
      "fuelEfficiency": 8.5,
      "maintenanceCosts": 15000.00,
      "averageRouteOptimization": 12.3,
      "customerRetentionRate": 94.2
    },
    "period": "30d",
    "lastUpdated": "2024-01-15T10:30:00Z"
  },
  "message": "Performance metrics retrieved successfully"
}
```

---

### 4. Dashboard Notifications

**Endpoint:** `GET /dashboard/notifications`

**Description:** Retrieves dashboard-specific notifications and alerts.

**Request Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `limit` | number | No | Number of notifications to fetch. Default: 5 |
| `unreadOnly` | boolean | No | Fetch only unread notifications. Default: false |
| `tenantId` | string | No | Tenant ID for multi-tenant support |

**Request Example:**
```http
GET /dashboard/notifications?limit=5&unreadOnly=false&tenantId=tenant123
```

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "NOTIF-001",
        "title": "New transport order created",
        "message": "Transport order #TO-2024-001 has been created and assigned to John Doe",
        "type": "info",
        "isRead": false,
        "createdAt": "2024-01-15T10:25:00Z"
      }
    ],
    "unreadCount": 3,
    "lastUpdated": "2024-01-15T10:30:00Z"
  },
  "message": "Dashboard notifications retrieved successfully"
}
```

---

### 5. Complete Dashboard Data (All-in-One)

**Endpoint:** `GET /dashboard/data`

**Description:** Retrieves all dashboard data in a single API call for optimal performance.

**Request Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `dateRange` | string | No | Date range for statistics. Default: '30d' |
| `recentOrdersLimit` | number | No | Limit for recent orders. Default: 10 |
| `period` | string | No | Period for performance metrics. Default: '30d' |
| `includeMetrics` | boolean | No | Include performance metrics. Default: true |
| `includeNotifications` | boolean | No | Include notifications. Default: true |
| `tenantId` | string | No | Tenant ID for multi-tenant support |

**Request Example:**
```http
GET /dashboard/data?dateRange=30d&recentOrdersLimit=10&period=30d&includeMetrics=true&includeNotifications=true&tenantId=tenant123
```

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "activeOrders": 24,
      "pendingOrders": 12,
      "completedOrders": 156,
      "cancelledOrders": 3,
      "totalOrders": 195
    },
    "vehicles": {
      "totalVehicles": 18,
      "availableVehicles": 12,
      "inUseVehicles": 5,
      "maintenanceVehicles": 1,
      "utilizationRate": 66.7
    },
    "drivers": {
      "totalDrivers": 22,
      "availableDrivers": 15,
      "busyDrivers": 6,
      "offlineDrivers": 1,
      "utilizationRate": 68.2
    },
    "performance": {
      "onTimeDelivery": 92.5,
      "delayedDelivery": 7.5,
      "averageDeliveryTime": "4.2 hours",
      "customerSatisfaction": 4.6
    },
    "recentOrders": [
      {
        "id": "TO-2024-001",
        "orderNumber": "TO-2024-001",
        "customer": {
          "id": "CUST-001",
          "name": "ABC Logistics",
          "contact": "+1-555-0123"
        },
        "status": "In Progress",
        "statusCode": "IN_PROGRESS",
        "priority": "High",
        "vehicle": {
          "id": "VH-003",
          "registrationPlate": "ABC-123",
          "driver": {
            "id": "DRV-001",
            "name": "John Doe",
            "phone": "+1-555-0124"
          }
        },
        "route": {
          "pickup": {
            "address": "123 Main St, City A",
            "coordinates": { "lat": 40.7128, "lng": -74.0060 },
            "scheduledTime": "2024-01-15T08:00:00Z"
          },
          "delivery": {
            "address": "456 Oak Ave, City B",
            "coordinates": { "lat": 40.7589, "lng": -73.9851 },
            "scheduledTime": "2024-01-15T12:00:00Z"
          }
        },
        "eta": "2 hours",
        "progress": 65,
        "createdAt": "2024-01-15T06:30:00Z",
        "updatedAt": "2024-01-15T10:15:00Z"
      }
    ],
    "notifications": [
      {
        "id": "NOTIF-001",
        "title": "New transport order created",
        "message": "Transport order #TO-2024-001 has been created and assigned to John Doe",
        "type": "info",
        "isRead": false,
        "createdAt": "2024-01-15T10:25:00Z"
      }
    ],
    "trends": {
      "ordersTrend": {
        "direction": "up",
        "percentage": 15.2,
        "period": "vs last month"
      },
      "revenueTrend": {
        "direction": "up",
        "percentage": 8.7,
        "period": "vs last month"
      },
      "efficiencyTrend": {
        "direction": "up",
        "percentage": 3.4,
        "period": "vs last month"
      }
    },
    "alerts": {
      "critical": 2,
      "warning": 5,
      "info": 8
    },
    "lastUpdated": "2024-01-15T10:30:00Z",
    "dateRange": "30d"
  },
  "message": "Dashboard data retrieved successfully"
}
```

---

### 6. Refresh Dashboard Data

**Endpoint:** `POST /dashboard/refresh`

**Description:** Triggers a refresh of dashboard data and returns updated information.

**Request Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tenantId` | string | No | Tenant ID for multi-tenant support |

**Request Example:**
```http
POST /dashboard/refresh
Content-Type: application/json

{
  "tenantId": "tenant123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Dashboard data refreshed successfully",
    "lastUpdated": "2024-01-15T10:35:00Z",
    "refreshId": "refresh_123456"
  }
}
```

---

## Error Responses

All endpoints return standardized error responses:

**400 Bad Request:**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_PARAMETERS",
    "message": "Invalid request parameters",
    "details": {
      "dateRange": "Invalid date range format"
    }
  }
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentication required"
  }
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Insufficient permissions"
  }
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An internal server error occurred"
  }
}
```

---

## Data Models

### Order Status Codes
- `PENDING` - Order created but not assigned
- `IN_PROGRESS` - Order assigned and in progress
- `COMPLETED` - Order completed successfully
- `CANCELLED` - Order cancelled
- `DELAYED` - Order delayed

### Priority Levels
- `LOW` - Low priority
- `MEDIUM` - Medium priority
- `HIGH` - High priority
- `URGENT` - Urgent priority

### Notification Types
- `info` - Informational notification
- `warning` - Warning notification
- `error` - Error notification
- `success` - Success notification

### Trend Directions
- `up` - Positive trend
- `down` - Negative trend
- `stable` - No change

---

## Performance Requirements

1. **Response Time:** All endpoints should respond within 2 seconds
2. **Caching:** Implement appropriate caching for frequently accessed data
3. **Rate Limiting:** Implement rate limiting to prevent abuse
4. **Pagination:** Use pagination for large datasets
5. **Real-time Updates:** Consider WebSocket implementation for real-time data

---

## Implementation Notes

1. **Multi-tenancy:** All endpoints should support tenant isolation
2. **Data Aggregation:** Use efficient database queries and caching
3. **Error Handling:** Implement comprehensive error handling and logging
4. **Security:** Validate all input parameters and sanitize data
5. **Monitoring:** Implement proper monitoring and alerting
6. **Documentation:** Keep API documentation updated with any changes

---

## Testing

The frontend team has provided mock JSON responses for testing. These can be found in:
- `apps/host/src/services/mockResponses/dashboardStats.json`
- `apps/host/src/services/mockResponses/recentOrders.json`
- `apps/host/src/services/mockResponses/performanceMetrics.json`
- `apps/host/src/services/mockResponses/dashboardData.json`

Use these mock responses as reference for the expected data structure and format.

---

## Contact

For questions or clarifications regarding this API specification, please contact the frontend development team.
