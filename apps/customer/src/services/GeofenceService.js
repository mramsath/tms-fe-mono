import {
  adminApiClient,
  createPaginationParams,
  getPaginatedContent,
} from '@tms/shared';
import {
  normalizeGeofenceAbstract,
  parseGeofenceListResponse,
} from '../utils/geofenceUtils';

export const getGeofencesByCustomerId = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);

    if (params.customerId) {
      queryParams.customerId = params.customerId;
    }

    const response = await adminApiClient.get('/geo-fences/', {
      params: queryParams,
    });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all geofences:', error);
    throw error;
  }
};

/** GET /geo-fences/sync-from-wialon?customerId={id} → GeofenceAbstractOutputDTO[] */
export const syncGeofencesFromWialon = async (customerId) => {
  try {
    const response = await adminApiClient.get('/geo-fences/sync-from-wialon', {
      params: { customerId },
    });
    return parseGeofenceListResponse(response.data);
  } catch (error) {
    console.error('Error syncing geofences from Wialon:', error);
    throw error;
  }
};

/** GET /geo-fences/unassigned?customerId={id} */
export const getUnassignedGeofences = async (customerId, params = {}) => {
  try {
    const queryParams = createPaginationParams(params);
    queryParams.customerId = customerId;

    const response = await adminApiClient.get('/geo-fences/unassigned', {
      params: queryParams,
    });

    return parseGeofenceListResponse(response.data);
  } catch (error) {
    console.error('Error fetching unassigned geofences:', error);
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

    const response = await adminApiClient.get('/geo-fences/unassigned', {
      params: queryParams,
    });
    const data = response.data;

    if (data?.unassignedGeofences || data?.assignedGeofence) {
      return {
        unassignedGeofences: (data.unassignedGeofences || []).map(
          normalizeGeofenceAbstract
        ),
        assignedGeofence: data.assignedGeofence
          ? normalizeGeofenceAbstract(data.assignedGeofence)
          : null,
      };
    }

    return {
      unassignedGeofences: parseGeofenceListResponse(data),
      assignedGeofence: null,
    };
  } catch (error) {
    console.error('Error fetching geofences for branch:', error);
    throw error;
  }
};

export const createGeofenceByCustomerId = async (customerId, geofenceData) => {
  try {
    const response = await adminApiClient.post(
      `/geo-fences/create/${customerId}`,
      geofenceData
    );
    return response.data;
  } catch (error) {
    console.error('Error creating geofence:', error);
    throw error;
  }
};

export const createMultipleGeofencesFromKML = async (payload) => {
  try {
    const response = await adminApiClient.post(
      '/geo-fences/bulk-create-from-kml',
      payload
    );
    return response.data;
  } catch (error) {
    console.error('Error creating geofences from KML:', error);
    throw error;
  }
};

export const updateGeofence = async (geofenceId, geofenceData) => {
  try {
    const response = await adminApiClient.put(
      `/geo-fences/${geofenceId}`,
      geofenceData
    );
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
