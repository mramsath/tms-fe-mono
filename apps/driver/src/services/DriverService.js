import {
  adminApiClient,
  createPaginationParams,
  getPaginatedContent,
} from '@tms/shared';

const getPaginatedContentV2 = (response) => {
  const data = response?.data.driverDTOS || {};
  const statusCounts = response?.data.driverCountByStatusDTOS || [];
  const lastWialonSync = response?.data?.lastWialonSync ?? null;

  return {
    content: data.content || [],
    totalElements: data.totalElements || 0,
    currentPage: data.number || 0,
    totalPages: data.totalPages || 0,
    first: data.first || false,
    last: data.last || false,
    statusCounts,
    lastWialonSync,
  };
};
export const getDriver = async (id) => {
  try {
    const response = await adminApiClient.get(`/drivers/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching driver:', error);
    throw error;
  }
};

export const getAllDrivers = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);

    // Add search parameter
    if (params.search) {
      queryParams.search = params.search;
    }

    // Add status filter
    if (params.status && params.status !== 'All') {
      queryParams.status = params.status;
    }

    const response = await adminApiClient.get('/drivers', {
      params: queryParams,
    });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all drivers:', error);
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
    return getPaginatedContentV2(response);
  } catch (error) {
    console.error('Error filtering drivers:', error);
    throw error;
  }
};

export const getAllWialonDrivers = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);

    // Add search parameter for Wialon drivers as well
    if (params.search) {
      queryParams.search = params.search;
    }

    const response = await adminApiClient.get('/drivers/wiolon-drivers', {
      params: queryParams,
    });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all wialon drivers:', error);
    throw error;
  }
};

export const createDriver = async (driverData) => {
  try {
    const response = await adminApiClient.post('/drivers', driverData);
    return response.data;
  } catch (error) {
    console.error('Error creating driver:', error);
    throw error;
  }
};

export const createBulkDrivers = async (driversData) => {
  try {
    const response = await adminApiClient.post(
      '/drivers/bulk-create/drivers',
      driversData
    );
    return response.data;
  } catch (error) {
    console.error('Error creating bulk drivers:', error);
    throw error;
  }
};

export const updateBulkDrivers = async (driversData) => {
  try {
    const response = await adminApiClient.put('/drivers/bulk', driversData);
    return response.data;
  } catch (error) {
    console.error('Error updating bulk drivers:', error);
    throw error;
  }
};

export const updateDriver = async (id, driverData) => {
  try {
    const response = await adminApiClient.put(`/drivers/${id}`, driverData);
    return response.data;
  } catch (error) {
    console.error('Error updating driver:', error);
    throw error;
  }
};

export const patchDriver = async (id, driverData) => {
  try {
    const response = await adminApiClient.patch(`/drivers/${id}`, driverData);
    return response.data;
  } catch (error) {
    console.error('Error patching driver:', error);
    throw error;
  }
};

export const deleteDriver = async (id) => {
  try {
    const response = await adminApiClient.delete(`/drivers/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting driver:', error);
    throw error;
  }
};

export const bulkDeleteDrivers = async (driverIds) => {
  try {
    const response = await adminApiClient.delete('/drivers/bulk', {
      data: driverIds,
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting drivers in bulk:', error);
    throw error;
  }
};

export const searchDrivers = async (query) => {
  try {
    const response = await adminApiClient.get('/drivers/search', {
      params: { q: query },
    });
    return response.data;
  } catch (error) {
    console.error('Error searching drivers:', error);
    throw error;
  }
};

export const assignVehicleToDriver = async (driverId, vehicleId) => {
  try {
    const response = await adminApiClient.post(
      `/drivers/${driverId}/assign-vehicle/${vehicleId}`
    );
    return response.data;
  } catch (error) {
    console.error('Error assigning vehicle to driver:', error);
    throw error;
  }
};

export const unassignVehicleFromDriver = async (driverId, vehicleId) => {
  try {
    const response = await adminApiClient.post(
      `/drivers/${driverId}/unassign-vehicle/${vehicleId}`
    );
    return response.data;
  } catch (error) {
    console.error('Error unassigning vehicle from driver:', error);
    throw error;
  }
};

export const uploadDriverImage = async (driverId, data) => {
  try {
    const response = await adminApiClient.post(
      `/drivers/${driverId}/upload-image`,
      data,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error generating pre-signed URL:', error);
    throw error;
  }
};
