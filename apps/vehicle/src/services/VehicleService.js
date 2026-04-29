import {
  adminApiClient,
  createPaginationParams,
  getPaginatedContent,
} from '@tms/shared';

export const getVehicle = async (id) => {
  try {
    const response = await adminApiClient.get(`/vehicles/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching vehicle:', error);
    throw error;
  }
};

export const getAllVehicles = async (params = {}) => {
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

    const response = await adminApiClient.get('/vehicles', {
      params: queryParams,
    });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all vehicles:', error);
    throw error;
  }
};

export const getAllWialonVehicles = async (params = {}) => {
  try {
    const queryParams = createPaginationParams(params);

    // Add search parameter for Wialon vehicles as well
    if (params.search) {
      queryParams.search = params.search;
    }

    const response = await adminApiClient.get('/vehicles/wiolon-vehicles', {
      params: queryParams,
    });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all wialon vehicles:', error);
    throw error;
  }
};

export const createVehicle = async (vehicleData) => {
  try {
    const response = await adminApiClient.post('/vehicles', vehicleData);
    return response.data;
  } catch (error) {
    console.error('Error creating vehicle:', error);
    throw error;
  }
};

export const createBulkVehicles = async (vehiclesData) => {
  try {
    const response = await adminApiClient.post(
      '/vehicles/bulk-creation',
      vehiclesData
    );
    return response.data;
  } catch (error) {
    console.error('Error creating bulk vehicles:', error);
    throw error;
  }
};

export const updateBulkVehicles = async (vehiclesData) => {
  try {
    console.log('Updating bulk vehicles');
    console.log('Vehicles data:', vehiclesData);

    const response = await adminApiClient.put('/vehicles/bulk', vehiclesData);

    console.log('Bulk vehicles updated successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error updating bulk vehicles:', error);
    console.error('Error response:', error.response?.data);
    throw error;
  }
};

export const updateVehicle = async (id, vehicleData) => {
  try {
    const response = await adminApiClient.put(`/vehicles/${id}`, vehicleData);
    return response.data;
  } catch (error) {
    console.error('Error updating vehicle:', error);
    throw error;
  }
};

export const patchVehicle = async (id, vehicleData) => {
  try {
    const response = await adminApiClient.patch(`/vehicles/${id}`, vehicleData);
    return response.data;
  } catch (error) {
    console.error('Error patching vehicle:', error);
    throw error;
  }
};

export const deleteVehicle = async (id) => {
  try {
    const response = await adminApiClient.delete(`/vehicles/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting vehicle:', error);
    throw error;
  }
};

export const bulkDeleteVehicles = async (vehicleIds) => {
  try {
    const response = await adminApiClient.delete('/vehicles/bulk', {
      data: vehicleIds,
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting vehicles in bulk:', error);
    throw error;
  }
};

export const searchVehicles = async (query) => {
  try {
    const response = await adminApiClient.get('/vehicles/search', {
      params: { q: query },
    });
    return response.data;
  } catch (error) {
    console.error('Error searching vehicles:', error);
    throw error;
  }
};

export const deleteClearVehicleLog = async () => {
  try {
    const response = await adminApiClient.delete(
      `/vehicles/allocation-logs/clear`
    );
    return response.data;
  } catch (error) {
    console.error('Error deleting clear vehicle log:', error);
    throw error;
  }
};

// export const bulkCreateVehicles = async (vehiclesData) => {
//   try {
//     const response = await adminApiClient.post(
//       '/admin/api/vehicles/bulk-creation',
//       vehiclesData
//     );
//     return response.data;
//   } catch (error) {
//     console.error('Error creating vehicles in bulk:', error);
//     throw error;
//   }
// };

export const filterVehicles = async (vehiclesData) => {
  try {
    const response = await adminApiClient.post(
      '/vehicles/filter',
      vehiclesData
    );
    const data = response?.data ?? {};

    return {
      ...data,
      lastWialonSync: data.lastWialonSync ?? null,
    };
  } catch (error) {
    console.error('Error creating vehicles in bulk:', error);
    throw error;
  }
};

export const assignDriverToVehicle = async (
  vehicleId,
  driverId,
  isAssigned
) => {
  try {
    const response = await adminApiClient.put(
      `/vehicles/${vehicleId}/assign-driver/${driverId}/assign/${isAssigned}`
    );
    return response.data;
  } catch (error) {
    console.error('Error assigning driver to vehicle:', error);
    throw error;
  }
};
