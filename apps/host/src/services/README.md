# Dashboard Service Implementation

## Overview
This directory contains the dashboard service implementation with mock data that can be easily replaced with real API calls when the backend is ready.

## Files Structure

```
services/
├── DashboardService.js          # Main dashboard service with API calls
├── mockResponses/              # Mock JSON responses for testing
│   ├── dashboardStats.json     # Mock summary statistics
│   ├── recentOrders.json       # Mock recent orders data
│   ├── performanceMetrics.json # Mock performance metrics
│   └── dashboardData.json      # Mock complete dashboard data
└── README.md                   # This file
```

## DashboardService.js

The main service file that handles all dashboard-related API calls. Currently uses mock data but is structured to easily switch to real API calls.

### Key Functions:

1. **getDashboardStats(params)** - Get summary statistics
2. **getRecentOrders(params)** - Get recent transport orders
3. **getPerformanceMetrics(params)** - Get performance metrics
4. **getDashboardNotifications(params)** - Get dashboard notifications
5. **getDashboardData(params)** - Get all dashboard data in one call
6. **refreshDashboardData(tenantId)** - Refresh dashboard data

### Usage Example:

```javascript
import { getDashboardData } from '../services/DashboardService';

// Get complete dashboard data
const data = await getDashboardData({
  dateRange: '30d',
  recentOrdersLimit: 10,
  period: '30d'
});

// Get only summary statistics
const stats = await getDashboardStats({
  dateRange: '7d',
  tenantId: 'tenant123'
});
```

## Mock Data

The mock responses are located in the `mockResponses/` directory and provide realistic data structures that match the expected API responses. These files can be used for:

1. **Frontend Development** - Continue development while backend is being built
2. **Testing** - Unit and integration testing
3. **Backend Reference** - Backend team can use these as reference for API structure

## Switching to Real APIs

When the backend APIs are ready, follow these steps:

1. **Update DashboardService.js:**
   - Uncomment the real API call code
   - Remove the mock implementation code
   - Remove the mock data imports

2. **Example of switching from mock to real API:**

```javascript
// BEFORE (Mock implementation)
export const getDashboardStats = async (params = {}) => {
  try {
    // Mock implementation - Remove when real API is ready
    console.log('Using mock data for dashboard stats. Params:', params);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(dashboardStatsMock.data);
      }, 500);
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    throw error;
  }
};

// AFTER (Real API implementation)
export const getDashboardStats = async (params = {}) => {
  try {
    const queryParams = {};
    
    if (params.dateRange) {
      queryParams.dateRange = params.dateRange;
    }
    
    if (params.tenantId) {
      queryParams.tenantId = params.tenantId;
    }

    const response = await apiClient.get('/dashboard/summary-stats', {
      params: queryParams,
    });
    
    return response.data;
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    throw error;
  }
};
```

3. **Remove mock files:**
   - Delete the `mockResponses/` directory
   - Remove mock imports from `DashboardService.js`

## API Documentation

Complete API specification is available in the root directory:
- `DASHBOARD_API_SPECIFICATION.md` - Comprehensive API documentation for backend team

## Error Handling

The service includes comprehensive error handling:

- **Network Errors** - Handled by axios interceptors
- **API Errors** - Proper error messages and logging
- **Validation Errors** - Parameter validation
- **Timeout Errors** - Request timeout handling

## Performance Considerations

1. **Caching** - Consider implementing client-side caching for frequently accessed data
2. **Debouncing** - Implement debouncing for refresh operations
3. **Loading States** - Proper loading states for better UX
4. **Error Recovery** - Retry mechanisms for failed requests

## Testing

The mock data can be used for testing:

```javascript
// Test with mock data
import { getDashboardStats } from '../services/DashboardService';

test('should return dashboard stats', async () => {
  const stats = await getDashboardStats();
  expect(stats.summary.activeOrders).toBeDefined();
  expect(stats.vehicles.totalVehicles).toBeDefined();
});
```

## Future Enhancements

1. **Real-time Updates** - WebSocket integration for live data
2. **Caching Layer** - Redis or similar for data caching
3. **Data Aggregation** - Backend aggregation for better performance
4. **Analytics** - Usage analytics and performance monitoring
5. **Offline Support** - Service worker for offline functionality

## Troubleshooting

### Common Issues:

1. **Mock data not loading:**
   - Check file paths in imports
   - Verify JSON file syntax
   - Check browser console for errors

2. **API calls failing:**
   - Verify API endpoint URLs
   - Check authentication tokens
   - Verify network connectivity

3. **Data not displaying:**
   - Check data transformation logic
   - Verify component props
   - Check for null/undefined values

### Debug Mode:

Enable debug logging by setting:
```javascript
localStorage.setItem('debug', 'dashboard:*');
```

## Support

For issues or questions regarding the dashboard service implementation, please contact the frontend development team.