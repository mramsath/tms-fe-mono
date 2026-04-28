// import apiClient from 'mfe_host/apiClient'; // Import the apiClient from the host

import {
  createPaginationParams,
  // getPaginatedContent,
  adminApiClient,
  coreApiClient,
} from '@tms/shared';

export const getPaginatedContent = (response) => {
  const data = response.data || {};
  return {
    content: data.content || [],
    totalElements: data.totalElements || 0,
    currentPage: data.number || 0,
    totalPages: data.totalPages || 0,
    first: data.first || false,
    last: data.last || false,
  };
};

export const getPaginatedContentV2 = (data = {}) => {
  return {
    content: data.content || [],
    totalElements: data.totalElements || 0,
    currentPage: data.number || 0,
    totalPages: data.totalPages || 0,
    first: data.first || false,
    last: data.last || false,
  };
};

export const getTransportOrder = async (id) => {
  try {
    const response = await coreApiClient.get(`/transport-orders/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching transport order:', error);
    throw error;
  }
};

export const getAllTransportOrders = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);

    // Add search parameter
    if (params.search) {
      queryParams.search = params.search;
    }

    // Add date range parameters
    if (params.startDate) {
      queryParams.startDate = params.startDate;
    }

    if (params.endDate) {
      queryParams.endDate = params.endDate;
    }

    // Add status filter
    if (params.status && params.status !== 'All') {
      queryParams.status = params.status;
    }

    const response = await coreApiClient.get('/transport-orders', {
      params: queryParams,
    });

    // Return both paginated content and status counts
    return {
      ...getPaginatedContent(response),
      statusCounts: response.data.statusCounts || [],
    };
  } catch (error) {
    console.error('Error fetching all transport orders:', error);
    throw error;
  }
};

export const getAllTransportOrderData = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);

    // Add search parameter
    if (params.search) {
      queryParams.search = params.search;
    }

    // Add date range parameters
    if (params.fromDate) {
      queryParams.fromDate = params.fromDate;
    }

    if (params.toDate) {
      queryParams.toDate = params.toDate;
    }

    // Add status filter
    if (params.status && params.status !== 'All') {
      queryParams.status = params.status;
    }

    const response = await coreApiClient.get('/transport-orders/filter', {
      params: queryParams,
    });

    // Return both paginated content and status counts
    return {
      ...getPaginatedContent(response),
      statusCounts: response.data.statusCount || [],
    };
  } catch (error) {
    console.error('Error fetching all transport orders:', error);
    throw error;
  }
};

export const getAllTransportOrdersByFilter = async (filterData, params) => {
  try {
    const queryParams = createPaginationParams(params);
    console.log({ queryParams, filterData });

    const response = await coreApiClient.post(
      '/transport-orders/filter',
      filterData,
      { params: queryParams }
    );
    // Return both paginated content and status counts
    return {
      ...getPaginatedContent(response),
      statusCounts: response.data.statusCounts || [],
    };
  } catch (error) {
    console.error('Error fetching all transport orders:', error);
    throw error;
  }
};

export const createTransportOrder = async (transportOrderData) => {
  try {
    const response = await coreApiClient.post(
      '/transport-orders',
      transportOrderData
    );
    return response.data;
  } catch (error) {
    console.error('Error creating transport order:', error);
    throw error;
  }
};

export const updateTransportOrder = async (id, transportOrderData) => {
  try {
    const response = await coreApiClient.put(
      `/transport-orders/${id}`,
      transportOrderData
    );
    return response.data;
  } catch (error) {
    console.error('Error updating transport order:', error);
    throw error;
  }
};

export const updateTransportOrderItemQuantities = async (
  id,
  itemQuantitiesData
) => {
  try {
    const response = await coreApiClient.patch(
      `/transport-orders/${id}/item-quantities`,
      itemQuantitiesData
    );
    return response.data;
  } catch (error) {
    console.error('Error updating transport order item quantities:', error);
    throw error;
  }
};

export const deleteTransportOrder = async (id) => {
  try {
    const response = await coreApiClient.delete(`/transport-orders/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting transport order:', error);
    throw error;
  }
};

export const searchTransportOrders = async (query) => {
  try {
    const response = await coreApiClient.get('/transport-orders/search', {
      params: { q: query },
    });
    return response.data;
  } catch (error) {
    console.error('Error searching transport orders:', error);
    throw error;
  }
};

export const getAllCustomers = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);
    const response = await adminApiClient.get('/customers', {
      params: queryParams,
    });
    return getPaginatedContentV2(response.data);
  } catch (error) {
    console.error('Error fetching all customers:', error);
    throw error;
  }
};

export const getAllDrivers = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);
    const response = await adminApiClient.get('/drivers', {
      params: queryParams,
    });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all drivers:', error);
    throw error;
  }
};

export const getAllVehicles = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);
    const response = await adminApiClient.get('/vehicles', {
      params: queryParams,
    });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all vehicles:', error);
    throw error;
  }
};

export const filterDrivers = async (params = {}, payload = {}) => {
  try {
    const queryParams = createPaginationParams(params);

    // Add status filter if provided
    if (params.status && params.status !== 'All') {
      queryParams.status = params.status;
    }

    const response = await adminApiClient.post('/drivers/filter', payload, {
      params: queryParams,
    });
    return response.data.driverDTOS;
  } catch (error) {
    console.error('Error filtering drivers:', error);
    throw error;
  }
};

export const updateAssignDriver = async (payload = {}) => {
  try {
    const response = await adminApiClient.put(
      '/vehicles/vehicle-driver-assignment',
      payload
    );
    return response.data;
  } catch (error) {
    console.error('Error filtering drivers:', error);
    throw error;
  }
};

export const getOrderStatusCount = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);

    // Add date range parameters
    if (params.fromDate) {
      queryParams.fromDate = params.fromDate;
    }

    if (params.toDate) {
      queryParams.toDate = params.toDate;
    }
    const response = await coreApiClient.get('/transport-orders/status-count', {
      params: queryParams,
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching all customers:', error);
    throw error;
  }
};

export const getAllTransportOrdersByDateRange = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);

    // Add search parameter
    if (params.search) {
      queryParams.search = params.search;
    }

    // Add date range parameters
    if (params.fromDate) {
      queryParams.fromDate = params.fromDate;
    }

    if (params.toDate) {
      queryParams.toDate = params.toDate;
    }

    // Add status filter
    if (params.status && params.status !== 'All') {
      queryParams.status = params.status;
    }

    const response = await coreApiClient.get(
      '/transport-orders/filter-by-delivery-date',
      {
        params: queryParams,
      }
    );

    // Return both paginated content and status counts
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all transport orders:', error);
    throw error;
  }
};

export const searchTransportOrder = async (params, transportOrderData) => {
  try {
    const queryParams = createPaginationParams(params);
    const response = await coreApiClient.post(
      '/transport-orders/filter/searchAPI',
      transportOrderData,
      {
        params: queryParams,
      }
    );

    // Return the complete response structure including orderCountByStatusDTOS
    return {
      ...getPaginatedContentV2(response.data.orderDTOS),
      orderCountByStatusDTOS: response.data.orderCountByStatusDTOS || [],
    };
  } catch (error) {
    console.error('Error creating transport order:', error);
    throw error;
  }
};

export const createBulkTransportOrders = async (transportOrderData) => {
  try {
    const response = await coreApiClient.post(
      '/transport-orders/bulk-creation',
      transportOrderData
    );
    return { status: response.status, data: response.data };
  } catch (error) {
    console.error('Error creating bulk transport orders:', error);
    throw error;
  }
};

export const createBulkTransportOrdersERP = async (transportOrderData) => {
  try {
    const response = await coreApiClient.post(
      '/transport-orders/erp-order-bulk-insertion?returnResponse=false',
      transportOrderData,
      {
        timeout: 120000, // ⏱️ 120 seconds (change as needed)
      }
    );
    return { status: response.status, data: response.data };
  } catch (error) {
    console.error('Error creating bulk transport orders:', error);
    throw error;
  }
};

export const createBulkTransportOrdersERPV2 = async (transportOrderData) => {
  try {
    const response = await coreApiClient.post(
      '/transport-orders/bulk-creation-v2',
      transportOrderData
    );
    return response.data;
  } catch (error) {
    console.error('Error creating bulk transport orders:', error);
    throw error;
  }
};

export const updateBulkTransportOrders = async (transportOrderData) => {
  try {
    const response = await coreApiClient.put(
      '/transport-orders/bulk',
      transportOrderData
    );
    return { status: response.status, data: response.data };
  } catch (error) {
    console.error('Error updating bulk transport orders:', error);
    throw error;
  }
};

export const deleteBulkTransportOrders = async (orderIds) => {
  try {
    const response = await coreApiClient.delete('/transport-orders/bulk', {
      data: orderIds,
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting bulk transport orders:', error);
    throw error;
  }
};

// Order-level distance and duration
// Expects API to accept POST /transport-orders/distance-time with body:
// { vehicleId: number, orders: [{ orderId: number, geofenceId?: number }] }
// and return: [{ orderId, distanceInMeters, durationInSeconds }]
export const getOrderDistancesTimes = async (vehicleId, orderIds = []) => {
  try {
    const response = await coreApiClient.post(
      '/transport-orders/distance-time',
      orderIds,
      { params: { vehicleId } }
    );
    return response.data || [];
  } catch (error) {
    console.error('Error fetching order-level distance/time:', error);
    throw error;
  }
};

export const searchBranchManagerOrders = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);
    const response = await coreApiClient.post(
      '/mobile/branch-manager/orders/search',
      queryParams
    );
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching branch manager orders:', error);
    throw error;
  }
};
export const confirmOrders = async (orderIds = []) => {
  try {
    const response = await coreApiClient.post(
      '/mobile/confirm-orders',
      orderIds
    );
    return response.data;
  } catch (error) {
    console.error('Error confirming orders:', error);
    throw error;
  }
};
