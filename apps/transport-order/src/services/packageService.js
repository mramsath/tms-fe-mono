import { createPaginationParams, getPaginatedContent, coreApiClient } from '@tms/shared';

export const getPackage = async (id) => {
  try {
    const response = await coreApiClient.get(`/packages/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching package:', error);
    throw error;
  }
};

export const getAllPackages = async (params = {}) => {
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

    const response = await coreApiClient.get('/packages/package-type', { params: queryParams });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all packages:', error);
    throw error;
  }
};

export const createPackage = async (packageData) => {
  try {
    const response = await coreApiClient.post('/packages', packageData);
    return response.data;
  } catch (error) {
    console.error('Error creating package:', error);
    throw error;
  }
};

export const updatePackage = async (id, packageData) => {
  try {
    console.log('id:', id);
    const response = await coreApiClient.put(`/packages/${id}`, packageData);
    return response.data;
  } catch (error) {
    console.error('Error updating package:', error);
    throw error;
  }
};

export const deletePackage = async (id) => {
  try {
    console.log('Deleting package with id:', id);
    const response = await coreApiClient.delete(`/packages/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting package:', error);
    throw error;
  }
};

export const createBulkPackages = async (packagesData) => {
    try {
        const response = await coreApiClient.post('/packages/bulk', packagesData);
        return response.data;
    } catch (error) {
        console.error('Error creating bulk packages:', error);
        throw error;
    }
};

export const getPackagesByOrderId = async (orderId) => {
  try {
    const response = await coreApiClient.get(`/packages/order/${orderId}`);
    const data = response.data;

    if (Array.isArray(data)) {
      return data;
    }
    if (Array.isArray(data?.content)) {
      return data.content;
    }
    if (Array.isArray(data?.data)) {
      return data.data;
    }

    return [];
  } catch (error) {
    console.error('Error fetching packages for order:', orderId, error);
    throw error;
  }
};
