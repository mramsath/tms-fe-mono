import {
  adminApiClient,
  createPaginationParams,
  getPaginatedContent,
} from '@tms/shared';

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

    const response = await adminApiClient.get('/drivers', { params: queryParams });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all drivers:', error);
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

export const updateDriver = async (id, driverData) => {
  try {
    const response = await adminApiClient.put(`/drivers/${id}`, driverData);
    return response.data;
  } catch (error) {
    console.error('Error updating driver:', error);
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
    const response = await adminApiClient.post(`/drivers/${driverId}/assign-vehicle/${vehicleId}`);
    return response.data;
  } catch (error) {
    console.error('Error assigning vehicle to driver:', error);
    throw error;
  }
};
