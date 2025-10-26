import { coreApiClient } from '@tms/shared';

/**
 * Transport Order Service
 * Handles all transport order-related API calls with pagination support
 */

/**
 * Get transport orders with pagination
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number (0-based, default: 0)
 * @param {number} params.size - Number of items per page (default: 10)
 * @param {string} params.sort - Sort field and direction (default: 'id,asc')
 * @param {string} params.status - Filter by order status
 * @param {string} params.customerId - Filter by customer ID
 * @param {string} params.dateFrom - Filter orders from date
 * @param {string} params.dateTo - Filter orders to date
 * @returns {Promise<Object>} Paginated transport orders data
 */
export const getTransportOrders = async (params = {}) => {
  try {
    const queryParams = {
      page: params.page || 0,
      size: params.size || 10,
      sort: params.sort || 'createdAt,desc', // Default to createdAt desc as requested
      ...params
    };

    // Remove undefined values
    Object.keys(queryParams).forEach(key => {
      if (queryParams[key] === undefined) {
        delete queryParams[key];
      }
    });

    const response = await coreApiClient.get('/transport-orders', { 
      params: queryParams 
    });
    
    return response.data;
  } catch (error) {
    console.error('Error fetching transport orders:', error);
    throw error;
  }
};

/**
 * Get transport order by ID
 * @param {string|number} orderId - Order ID
 * @returns {Promise<Object>} Transport order details
 */
export const getTransportOrderById = async (orderId) => {
  try {
    const response = await coreApiClient.get(`/transport-orders/${orderId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching transport order:', error);
    throw error;
  }
};

/**
 * Get recent transport orders for dashboard (optimized endpoint)
 * @param {Object} params - Parameters for recent orders
 * @param {number} params.page - Page number (default: 0)
 * @param {number} params.size - Number of orders per page (default: 10)
 * @param {string} params.sort - Sort field and direction (default: 'createdAt,desc')
 * @returns {Promise<Object>} Recent orders data
 */
export const getRecentTransportOrders = async (params = {}) => {
  try {
    const queryParams = {
      page: params.page || 0,
      size: params.size || 10,
      sort: params.sort || 'createdAt,desc',
      ...params
    };

    // Remove undefined values
    Object.keys(queryParams).forEach(key => {
      if (queryParams[key] === undefined) {
        delete queryParams[key];
      }
    });

    const response = await coreApiClient.get('/dashboard/recent-orders', { 
      params: queryParams 
    });
    
    return response.data;
  } catch (error) {
    console.error('Error fetching recent transport orders:', error);
    throw error;
  }
};

/**
 * Update transport order status
 * @param {string|number} orderId - Order ID
 * @param {string} status - New status
 * @param {Object} additionalData - Additional data to update
 * @returns {Promise<Object>} Updated order data
 */
export const updateTransportOrderStatus = async (orderId, status, additionalData = {}) => {
  try {
    const updateData = {
      status,
      ...additionalData
    };

    const response = await coreApiClient.put(`/transport-orders/${orderId}`, updateData);
    return response.data;
  } catch (error) {
    console.error('Error updating transport order status:', error);
    throw error;
  }
};

/**
 * Create new transport order
 * @param {Object} orderData - Order data
 * @returns {Promise<Object>} Created order data
 */
export const createTransportOrder = async (orderData) => {
  try {
    const response = await coreApiClient.post('/transport-orders', orderData);
    return response.data;
  } catch (error) {
    console.error('Error creating transport order:', error);
    throw error;
  }
};

/**
 * Delete transport order
 * @param {string|number} orderId - Order ID
 * @returns {Promise<Object>} Deletion confirmation
 */
export const deleteTransportOrder = async (orderId) => {
  try {
    const response = await coreApiClient.delete(`/transport-orders/${orderId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting transport order:', error);
    throw error;
  }
};
