import { adminApiClient, coreApiClient } from '@tms/shared';
import { getRecentTransportOrders } from './TransportOrderService';

// Mock data imports - Remove these when real APIs are ready
import dashboardStatsMock from './mockResponses/dashboardStats.json';
import recentOrdersMock from './mockResponses/recentOrders.json';
import performanceMetricsMock from './mockResponses/performanceMetrics.json';
import dashboardDataMock from './mockResponses/dashboardData.json';

/**
 * Dashboard Service - Centralized service for dashboard data aggregation
 * This service handles all dashboard-related API calls and data processing
 */

/**
 * Get dashboard summary statistics
 * @param {Object} params - Optional parameters for filtering
 * @param {string} params.dateRange - Date range for statistics (e.g., '7d', '30d', '90d')
 * @param {string} params.tenantId - Tenant ID for multi-tenant support
 * @returns {Promise<Object>} Dashboard summary statistics
 */
export const getDashboardStats = async (params = {}) => {
  try {
    // TODO: Replace with real API call when backend is ready
    // const queryParams = {};
    // 
    // if (params.dateRange) {
    //   queryParams.dateRange = params.dateRange;
    // }
    // 
    // if (params.tenantId) {
    //   queryParams.tenantId = params.tenantId;
    // }
    //
    // const response = await apiClient.get('/dashboard/summary-stats', {
    //   params: queryParams,
    // });
    // 
    // return response.data;

    // Mock implementation - Remove when real API is ready
    console.log('Using mock data for dashboard stats. Params:', params);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(dashboardStatsMock.data);
      }, 500); // Simulate API delay
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    throw error;
  }
};

/**
 * Get recent transport orders for dashboard
 * @param {Object} params - Parameters for recent orders
 * @param {number} params.limit - Number of orders to fetch (default: 10)
 * @param {string} params.status - Filter by order status
 * @param {string} params.tenantId - Tenant ID for multi-tenant support
 * @returns {Promise<Object>} Recent orders data
 */
export const getRecentOrders = async (params = {}) => {
  try {
    // TODO: Replace with real API call when backend is ready
    // const queryParams = {
    //   limit: params.limit || 10,
    //   sort: 'createdAt',
    //   order: 'desc'
    // };
    // 
    // if (params.status) {
    //   queryParams.status = params.status;
    // }
    // 
    // if (params.tenantId) {
    //   queryParams.tenantId = params.tenantId;
    // }
    //
    // const response = await apiClient.get('/dashboard/recent-orders', {
    //   params: queryParams,
    // });
    // 
    // return response.data;

    // Mock implementation - Remove when real API is ready
    console.log('Using mock data for recent orders. Params:', params);
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockData = { ...recentOrdersMock.data };
        if (params.limit) {
          mockData.orders = mockData.orders.slice(0, params.limit);
        }
        resolve(mockData);
      }, 300); // Simulate API delay
    });
  } catch (error) {
    console.error('Error fetching recent orders:', error);
    throw error;
  }
};

/**
 * Get dashboard performance metrics
 * @param {Object} params - Parameters for performance metrics
 * @param {string} params.period - Time period for metrics (e.g., '7d', '30d', '90d')
 * @param {string} params.metricType - Type of metrics (e.g., 'delivery', 'vehicle', 'driver')
 * @param {string} params.tenantId - Tenant ID for multi-tenant support
 * @returns {Promise<Object>} Performance metrics data
 */
export const getPerformanceMetrics = async (params = {}) => {
  try {
    // TODO: Replace with real API call when backend is ready
    // const queryParams = {
    //   period: params.period || '30d',
    //   metricType: params.metricType || 'all'
    // };
    // 
    // if (params.tenantId) {
    //   queryParams.tenantId = params.tenantId;
    // }
    //
    // const response = await apiClient.get('/dashboard/performance-metrics', {
    //   params: queryParams,
    // });
    // 
    // return response.data;

    // Mock implementation - Remove when real API is ready
    console.log('Using mock data for performance metrics. Params:', params);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(performanceMetricsMock.data);
      }, 400); // Simulate API delay
    });
  } catch (error) {
    console.error('Error fetching performance metrics:', error);
    throw error;
  }
};

/**
 * Get dashboard notifications
 * @param {Object} params - Parameters for notifications
 * @param {number} params.limit - Number of notifications to fetch
 * @param {boolean} params.unreadOnly - Fetch only unread notifications
 * @param {string} params.tenantId - Tenant ID for multi-tenant support
 * @returns {Promise<Object>} Notifications data
 */
export const getDashboardNotifications = async (params = {}) => {
  try {
    const queryParams = {
      limit: params.limit || 5,
      unreadOnly: params.unreadOnly || false
    };
    
    if (params.tenantId) {
      queryParams.tenantId = params.tenantId;
    }

    const response = await adminApiClient.get('/dashboard/notifications', {
      params: queryParams,
    });
    
    return response.data;
  } catch (error) {
    console.error('Error fetching dashboard notifications:', error);
    throw error;
  }
};

/**
 * Get real dashboard metrics from API
 * @returns {Promise<Object>} Real dashboard metrics data
 */
export const getRealDashboardMetrics = async () => {
  try {
    const response = await coreApiClient.get('/dashboard/metrics');
    return response.data;
  } catch (error) {
    console.error('Error fetching real dashboard metrics:', error);
    throw error;
  }
};

/**
 * Get empty dashboard data structure
 * Returns empty data structure when backend is unavailable
 * @param {Object} params - Parameters for dashboard data
 * @returns {Object} Empty dashboard data structure
 */
const getEmptyDashboardData = (params = {}) => {
  return {
    summary: {
      activeOrders: 0,
      pendingOrders: 0,
      completedOrders: 0,
      cancelledOrders: 0,
      totalOrders: 0
    },
    vehicles: {
      totalVehicles: 0,
      availableVehicles: 0,
      activeVehicles: 0,
      vehiclesInUse: 0,
      utilizationRate: 0
    },
    drivers: {
      totalDrivers: 0,
      availableDrivers: 0,
      activeDrivers: 0,
      driversOnDuty: 0,
      utilizationRate: 0
    },
    performance: {
      onTimeDelivery: 0,
      delayedDelivery: 0,
      averageDeliveryTime: 0,
      customerSatisfaction: 0
    },
    orderStatusBreakdown: [],
    timeBasedStats: {
      ordersCreatedToday: 0,
      ordersCreatedThisWeek: 0,
      ordersCreatedThisMonth: 0
    },
    priorityDistribution: {
      highPriorityCount: 0,
      mediumPriorityCount: 0,
      lowPriorityCount: 0
    },
    deliveryMetrics: {
      upcomingDeliveries24h: 0,
      upcomingDeliveries7Days: 0,
      overdueOrders: 0,
      scheduledForToday: 0,
      scheduledForThisWeek: 0
    },
    transportJobMetrics: {
      totalJobs: 0,
      activeJobs: 0,
      completedJobsToday: 0,
      pendingJobs: 0,
      inProgressJobs: 0
    },
    branchDistribution: [],
    customerMetrics: {
      totalUniqueCustomers: 0,
      customersWithActiveOrders: 0
    },
    performanceMetrics: {
      ordersCompletedToday: 0,
      totalOrders: 0,
      completionRate: 0
    },
    alertIndicators: {
      overdueOrdersCount: 0,
      highPriorityPendingCount: 0,
      ordersRequiringAttention: 0
    },
    recentOrders: [],
    notifications: [],
    trends: [],
    alerts: [],
    lastUpdated: new Date().toISOString(),
    dateRange: params.dateRange || '30d'
  };
};

/**
 * Get comprehensive dashboard data (all-in-one endpoint)
 * This endpoint aggregates all dashboard data in a single call for better performance
 * @param {Object} params - Parameters for dashboard data
 * @param {string} params.dateRange - Date range for statistics
 * @param {number} params.recentOrdersLimit - Limit for recent orders
 * @param {string} params.period - Period for performance metrics
 * @param {string} params.tenantId - Tenant ID for multi-tenant support
 * @returns {Promise<Object>} Complete dashboard data
 */
export const getDashboardData = async (params = {}) => {
  try {
    // Fetch real data from the API
    const realMetrics = await getRealDashboardMetrics();
    
    // Get mock data for unavailable metrics
    const mockData = { ...dashboardDataMock.data };
    
    // Transform real API data to match dashboard structure
    const transformedData = {
      summary: {
        activeOrders: realMetrics.todaysActiveOrders || 0,
        pendingOrders: mockData.summary.pendingOrders, // Keep mock data
        completedOrders: mockData.summary.completedOrders, // Keep mock data
        cancelledOrders: mockData.summary.cancelledOrders, // Keep mock data
        totalOrders: mockData.summary.totalOrders // Keep mock data
      },
      vehicles: {
        totalVehicles: realMetrics.vehicleMetrics?.totalVehicles || 0,
        availableVehicles: realMetrics.vehicleMetrics?.availableVehicles || realMetrics.vehicleMetrics?.activeVehicles || 0,
        activeVehicles: realMetrics.vehicleMetrics?.activeVehicles || 0,
        vehiclesInUse: realMetrics.vehicleMetrics?.vehiclesInUse || 0,
        utilizationRate: realMetrics.vehicleMetrics?.totalVehicles > 0 
          ? ((realMetrics.vehicleMetrics.activeVehicles / realMetrics.vehicleMetrics.totalVehicles) * 100)
          : 0
      },
      drivers: {
        totalDrivers: realMetrics.driverMetrics?.totalDrivers || 0,
        availableDrivers: realMetrics.driverMetrics?.activeDrivers || 0,
        activeDrivers: realMetrics.driverMetrics?.activeDrivers || 0,
        driversOnDuty: realMetrics.driverMetrics?.driversOnDuty || 0,
        utilizationRate: realMetrics.driverMetrics?.totalDrivers > 0 
          ? ((realMetrics.driverMetrics.activeDrivers / realMetrics.driverMetrics.totalDrivers) * 100)
          : 0
      },
      performance: {
        onTimeDelivery: mockData.performance.onTimeDelivery, // Keep mock data
        delayedDelivery: mockData.performance.delayedDelivery, // Keep mock data
        averageDeliveryTime: mockData.performance.averageDeliveryTime, // Keep mock data
        customerSatisfaction: mockData.performance.customerSatisfaction // Keep mock data
      },
      // New metrics from API
      orderStatusBreakdown: realMetrics.orderStatusBreakdown || [],
      timeBasedStats: realMetrics.timeBasedStats || {
        ordersCreatedToday: 0,
        ordersCreatedThisWeek: 0,
        ordersCreatedThisMonth: 0
      },
      priorityDistribution: realMetrics.priorityDistribution || {
        highPriorityCount: 0,
        mediumPriorityCount: 0,
        lowPriorityCount: 0
      },
      deliveryMetrics: realMetrics.deliveryMetrics || {
        upcomingDeliveries24h: 0,
        upcomingDeliveries7Days: 0,
        overdueOrders: 0,
        scheduledForToday: 0,
        scheduledForThisWeek: 0
      },
      transportJobMetrics: realMetrics.transportJobMetrics || {
        totalJobs: 0,
        activeJobs: 0,
        completedJobsToday: 0,
        pendingJobs: 0,
        inProgressJobs: 0
      },
      branchDistribution: realMetrics.branchDistribution || [],
      customerMetrics: realMetrics.customerMetrics || {
        totalUniqueCustomers: 0,
        customersWithActiveOrders: 0
      },
      performanceMetrics: realMetrics.performanceMetrics || {
        ordersCompletedToday: 0,
        totalOrders: 0,
        completionRate: 0
      },
      alertIndicators: realMetrics.alertIndicators || {
        overdueOrdersCount: 0,
        highPriorityPendingCount: 0,
        ordersRequiringAttention: 0
      },
      recentOrders: realMetrics.recentOrders || [], // Use real data if available
      notifications: mockData.notifications, // Keep mock data
      trends: mockData.trends, // Keep mock data
      alerts: mockData.alerts, // Keep mock data
      lastUpdated: new Date().toISOString(),
      dateRange: params.dateRange || '30d'
    };

    // Apply limit to recent orders if specified
    if (params.recentOrdersLimit && transformedData.recentOrders.length > 0) {
      transformedData.recentOrders = transformedData.recentOrders.slice(0, params.recentOrdersLimit);
    }

    console.log('Dashboard data fetched successfully - Real metrics + Mock data for unavailable fields');
    return transformedData;
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    // Return empty data structure instead of mock data when backend is down
    console.log('Backend unavailable - returning empty data structure');
    const emptyData = getEmptyDashboardData(params);
    return emptyData;
  }
};

/**
 * Refresh dashboard data (for real-time updates)
 * @param {string} tenantId - Tenant ID for multi-tenant support
 * @returns {Promise<Object>} Updated dashboard data
 */
export const refreshDashboardData = async (tenantId = null) => {
  try {
    const queryParams = {};
    
    if (tenantId) {
      queryParams.tenantId = tenantId;
    }

    const response = await adminApiClient.post('/dashboard/refresh', queryParams);
    
    return response.data;
  } catch (error) {
    console.error('Error refreshing dashboard data:', error);
    throw error;
  }
};
