import {
  adminApiClient,
  createPaginationParams,
  getPaginatedContent,
} from '@tms/shared';

export const getGeofencesByCustomerId = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);

    if (params.customerId) {
      queryParams.customerId = params.customerId;
    }

    const response = await adminApiClient.get('/geo-fences/', { params: queryParams });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all geofences:', error);
    throw error;
  }
};


export const getGeofencesByCustomerIdAndBranchId = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);

    if (params.customerId) {
      queryParams.customerId = params.customerId;
    }

    if (params.branchId) {
      queryParams.branchId = params.branchId;
    }

    if (params.geofenceId) {
      queryParams.geofenceId = params.geofenceId;
    }

    const response = await adminApiClient.get('/geo-fences/unassigned', { params: queryParams });
    // return getPaginatedContent(response);
    return response.data;
  } catch (error) {
    console.error('Error fetching all geofences:', error);
    throw error;
  }
};


export const createGeofenceByCustomerId = async (customerId, geofenceData) => {
  try {
    const response = await adminApiClient.post(`/geo-fences/create/${customerId}`, geofenceData);
    return response.data;
  } catch (error) {
    console.error('Error creating geofence:', error);
    throw error;
  }
};

export const createMultipleGeofencesFromKML = async (payload) => {
  try {
    const response = await adminApiClient.post('/geo-fences/bulk-create-from-kml', payload);
    return response.data;
  } catch (error) {
    console.error('Error creating geofences from KML:', error);
    throw error;
  }
};

export const updateGeofence = async (geofenceId, geofenceData) => {
  try {
    const response = await adminApiClient.put(`/geo-fences/${geofenceId}`, geofenceData);
    return response.data;
  } catch (error) {
    console.error('Error updating geofence:', error);
    throw error;
  }
};

export const deleteGeofence = async (geofenceId) => {
  try {
    const response = await adminApiClient.delete(`/geo-fences/${geofenceId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting geofence:', error);
    throw error;
  }
};