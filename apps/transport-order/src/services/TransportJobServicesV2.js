import {
  createPaginationParams,
  getPaginatedContent,
  coreApiClient,
  adminApiClient,
} from '@tms/shared';

export const getTransportJob = async (id) => {
  try {
    const response = await coreApiClient.get(`/transport-jobs/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching transport job:', error);
    throw error;
  }
};

const buildTransportJobQueryParams = (params = {}) => {
  const queryParams = createPaginationParams(params);

  if (params.search) {
    queryParams.search = params.search;
  }

  if (params.startDate) {
    queryParams.startDate = params.startDate;
  }

  if (params.endDate) {
    queryParams.endDate = params.endDate;
  }

  if (params.status && params.status !== 'All') {
    queryParams.status = params.status;
  }

  return queryParams;
};

export const getAllTransportJobs = async (params = {}) => {
  try {
    const queryParams = buildTransportJobQueryParams(params);
    const response = await coreApiClient.get('/transport-jobs', {
      params: queryParams,
    });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all transport jobs:', error);
    throw error;
  }
};

export const getAllTransportJobsByFilter = async (
  filterData = {},
  params = {}
) => {
  try {
    const queryParams = buildTransportJobQueryParams(params);
    const response = await coreApiClient.post(
      '/transport-jobs/filter',
      filterData,
      { params: queryParams }
    );
    const data = response?.data;
    if (Array.isArray(data)) {
      return {
        content: data,
        totalElements: data.length,
        currentPage: filterData.page ?? 0,
        totalPages: 1,
        first: true,
        last: true,
      };
    }
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching filtered transport jobs:', error);
    throw error;
  }
};

export const getAllTransportJobsByFilterLite = async (
  filterData = {},
  params = {}
) => {
  try {
    const queryParams = buildTransportJobQueryParams(params);
    const response = await coreApiClient.post(
      '/transport-jobs/filter/lite',
      filterData,
      { params: queryParams }
    );
    const data = response?.data;
    if (Array.isArray(data)) {
      return {
        content: data,
        totalElements: data.length,
        currentPage: filterData.page ?? 0,
        totalPages: 1,
        first: true,
        last: true,
      };
    }
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching filtered transport jobs (lite):', error);
    throw error;
  }
};

export const createTransportJob = async (transportJobData) => {
  try {
    const response = await coreApiClient.post(
      '/transport-jobs',
      transportJobData
    );
    return response.data;
  } catch (error) {
    console.error('Error creating transport job:', error);
    throw error;
  }
};

export const updateTransportJob = async (id, transportJobData) => {
  try {
    const response = await coreApiClient.put(
      `/transport-jobs/${id}`,
      transportJobData
    );
    return response.data;
  } catch (error) {
    console.error('Error updating transport job:', error);
    throw error;
  }
};

export const deleteTransportJob = async (id) => {
  try {
    const response = await coreApiClient.delete(`/transport-jobs/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting transport job:', error);
    throw error;
  }
};

export const searchTransportJobs = async (query) => {
  try {
    const response = await coreApiClient.get('/transport-jobs/search', {
      params: { q: query },
    });
    return response.data;
  } catch (error) {
    console.error('Error searching transport jobs:', error);
    throw error;
  }
};

export const confirmTransportJob = async (orderIds) => {
  try {
    const orderIdArray = Array.isArray(orderIds) ? orderIds : [orderIds];
    const response = await coreApiClient.post('/transport-jobs/confirm', {
      orderIds: orderIdArray,
    });
    return response.data;
  } catch (error) {
    console.error('Error confirming transport job:', error);
    throw error;
  }
};

export const confirmTransportJobLoad = async (payload) => {
  try {
    const response = await coreApiClient.post(
      '/transport-jobs/load/confirm',
      payload
    );
    return response.data;
  } catch (error) {
    console.error('Error confirming transport job load with adjustments:', error);
    throw error;
  }
};

export const getDistanceToGeofence = async (unitName, geofenceId) => {
  try {
    const response = await adminApiClient.post(
      `/wialon-tracking/distance-between-unit-and-geofence/${encodeURIComponent(
        unitName
      )}/${geofenceId}`
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching distance to geofence:', error);
    throw error;
  }
};

export const searchBranchManagerJobs = async (filterData) => {
  try {
    const response = await coreApiClient.post(
      '/mobile/branch-manager/jobs/search',
      filterData
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching branch manager jobs:', error);
    throw error;
  }
};
