import {
  apiClient,
  createPaginationParams,
  getPaginatedContent,
} from '@tms/shared';

export const getGeofencesByCustomerId = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);

    if (params.customerId) {
      queryParams.customerId = params.customerId;
    }

    const response = await apiClient.get('/geo-fences/', { params: queryParams });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all geofences:', error);
    throw error;
  }
};


export const createGeofencesByCustomerId = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);

    if (params.customerId) {
      queryParams.customerId = params.customerId;
    }

    const response = await apiClient.get('/geo-fences/', { params: queryParams });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all geofences:', error);
    throw error;
  }
};