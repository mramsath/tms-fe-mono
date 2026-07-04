// import apiClient from 'mfe_host/apiClient'; // Import the apiClient from the host

import {
  createPaginationParams,
  // getPaginatedContent,
  adminApiClient,
  coreApiClient,
} from '@tms/shared';
import { createRouteSchedulesFromOrders } from './CaravanFreshType/RouteService';
import { formatDateForAPI } from '../utils/dateUtils';

const groupTransportOrdersForRouteCreation = (orders) => {
  const groups = new Map();

  for (const order of orders) {
    const orderId = order?.id ?? order?.orderId;
    if (!orderId) continue;

    const scheduleDate = formatDateForAPI(order.earliestDeliveryDate);
    const routeScheduleTime = (order.routeScheduleTime || '')
      .toString()
      .trim()
      .toUpperCase();

    if (!scheduleDate || !routeScheduleTime) {
      throw new Error(
        `Order ${orderId} is missing order date or route schedule time (MORNING/EVENING).`
      );
    }

    const key = `${scheduleDate}|${routeScheduleTime}`;
    if (!groups.has(key)) {
      groups.set(key, { scheduleDate, routeScheduleTime, orderIds: [] });
    }
    groups.get(key).orderIds.push(orderId);
  }

  return [...groups.values()];
};

/** One allocation call per date/shift so vehicles are shared across all orders (batched calls exhaust the fleet). */
const createRouteSchedulesForOrders = async (orders, onProgress) => {
  const groups = groupTransportOrdersForRouteCreation(orders);
  if (!groups.length) {
    return [];
  }

  const routeSchedules = [];
  const totalGroups = groups.length;
  let groupIndex = 0;

  for (const group of groups) {
    groupIndex += 1;
    const orderCount = group.orderIds.length;
    onProgress?.({
      phase: 'routes',
      message:
        totalGroups > 1
          ? `Creating route schedules for ${orderCount} orders (${group.routeScheduleTime}, group ${groupIndex} of ${totalGroups})… (step 2 of 2)`
          : `Creating route schedules for ${orderCount} orders… (step 2 of 2)`,
      batchIndex: groupIndex,
      batchTotal: totalGroups,
    });

    const created = await createRouteSchedulesFromOrders(
      group.orderIds,
      group.scheduleDate,
      group.routeScheduleTime
    );
    if (Array.isArray(created)) {
      routeSchedules.push(...created);
    }
  }
  return routeSchedules;
};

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

export const getAllTransportOrdersByFilter = async (filterData, params = {}) => {
  try {
    const queryParams = createPaginationParams({
      page: params.page,
      size: params.size,
      sort: params.sort || 'createdAt,desc',
    });

    const response = await coreApiClient.post(
      '/transport-orders/filter',
      filterData,
      { params: queryParams }
    );

    const orderDTOS = response.data?.orderDTOS ?? response.data;
    const orderCountByStatusDTOS = (
      response.data?.orderCountByStatusDTOS || []
    ).map((item) => ({
      status: item.orderStatus || item.status,
      count: item.count ?? 0,
    }));

    return {
      ...getPaginatedContentV2(orderDTOS),
      orderCountByStatusDTOS,
    };
  } catch (error) {
    console.error('Error fetching filtered transport orders:', error);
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

export const updateTransportOrderStatus = async (orderId, orderStatus) => {
  try {
    const response = await coreApiClient.patch(
      `/transport-orders/${orderId}/status`,
      { orderStatus }
    );
    return response.data;
  } catch (error) {
    console.error('Error updating transport order status:', error);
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

/** Branches per erp-order-bulk-insertion request (step 1) to avoid gateway timeouts. */
export const ERP_ORDER_BATCH_SIZE = 10;

const chunkTransportOrders = (orders, size) => {
  if (!Array.isArray(orders) || !orders.length) return [];
  const chunks = [];
  for (let i = 0; i < orders.length; i += size) {
    chunks.push(orders.slice(i, i + size));
  }
  return chunks;
};

const insertErpOrderBatch = async (batch) => {
  const response = await coreApiClient.post(
    '/transport-orders/erp-order-bulk-insertion?returnResponse=true&skipRouteCreation=true',
    batch,
    { timeout: 120000 }
  );
  return {
    status: response.status,
    data: Array.isArray(response.data) ? response.data : [],
  };
};

/**
 * ERP bulk insert (batched) then route schedule creation (two API steps).
 * Step A: POST erp-order-bulk-insertion per batch with skipRouteCreation=true.
 * Step B: create route schedules once from all returned order IDs.
 * @param {object[]} transportOrderData
 * @param {{ onProgress?: (event: { phase?: string, message?: string, batchIndex?: number, batchTotal?: number, orderCount?: number }) => void, batchSize?: number }} [options]
 */
export const createBulkTransportOrdersERP = async (transportOrderData, options = {}) => {
  const { onProgress, batchSize = ERP_ORDER_BATCH_SIZE } = options;
  const orders = Array.isArray(transportOrderData) ? transportOrderData : [];
  const orderCount = orders.length;
  let createdOrders = [];
  let lastStatus = 201;

  try {
    if (!orderCount) {
      return { status: 201, data: [], routeSchedules: [] };
    }

    const batches = chunkTransportOrders(orders, batchSize);
    const batchTotal = batches.length;

    for (let batchIndex = 0; batchIndex < batches.length; batchIndex += 1) {
      const batch = batches[batchIndex];
      const batchNumber = batchIndex + 1;

      onProgress?.({
        phase: 'orders',
        message:
          batchTotal > 1
            ? `Saving batch ${batchNumber} of ${batchTotal} (${batch.length} branch${batch.length === 1 ? '' : 'es'})… (step 1 of 2)`
            : `Saving ${batch.length} transport order${batch.length === 1 ? '' : 's'}… (step 1 of 2)`,
        batchIndex: batchNumber,
        batchTotal,
        orderCount,
      });

      try {
        const batchResult = await insertErpOrderBatch(batch);
        lastStatus = batchResult.status;
        createdOrders = createdOrders.concat(batchResult.data);
      } catch (batchError) {
        const message =
          batchError.response?.data?.message ||
          batchError.message ||
          `Batch ${batchNumber} of ${batchTotal} failed.`;
        const err = new Error(
          createdOrders.length
            ? `${message} ${createdOrders.length} order(s) from earlier batches were saved; do not retry the full file or duplicates may be created. Open Job Planning to finish route setup or contact support.`
            : message
        );
        err.ordersCreated = createdOrders.length > 0;
        err.createdOrders = createdOrders;
        err.response = batchError.response;
        err.failedBatchIndex = batchNumber;
        err.batchTotal = batchTotal;
        throw err;
      }
    }

    if (!createdOrders.length) {
      return { status: lastStatus, data: createdOrders, routeSchedules: [] };
    }

    let routeSchedules = [];
    try {
      routeSchedules = await createRouteSchedulesForOrders(createdOrders, onProgress);
      onProgress?.({
        phase: 'done',
        message: 'Finishing…',
        batchIndex: batchTotal,
        batchTotal,
      });
    } catch (routeError) {
      const message =
        routeError.response?.data?.message ||
        routeError.message ||
        'Route creation failed after orders were saved.';
      const err = new Error(
        `${message} Orders were saved; open route planning to retry or contact support.`
      );
      err.ordersCreated = true;
      err.createdOrders = createdOrders;
      err.response = routeError.response;
      throw err;
    }

    return {
      status: lastStatus,
      data: createdOrders,
      routeSchedules,
    };
  } catch (error) {
    if (!error.ordersCreated) {
      console.error('Error creating bulk transport orders:', error);
    } else {
      console.error('ERP orders saved but import/route step failed:', error);
    }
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

/** Hard delete all orders, jobs, and route schedules for a calendar date (YYYY-MM-DD). */
export const deleteOrdersAndJobsByDate = async (date) => {
  try {
    const response = await coreApiClient.delete('/transport-orders/by-date', {
      params: { date },
      timeout: 300000,
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting orders and jobs by date:', error);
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

export const getOrderAuditHistory = async (orderId) => {
  try {
    const response = await coreApiClient.get(
      `/transport-orders/${orderId}/audit-history`
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching order audit history:', error);
    throw error;
  }
};
