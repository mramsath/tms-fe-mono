import { createPaginationParams, coreApiClient } from '@tms/shared';

const getPaginatedContent = (response) => {
  const data = response?.data || {};
  const paginationData = data.packageTypeDTOs || {};

  return {
    content: paginationData.content || [],
    totalElements: paginationData.totalElements || 0,
    currentPage: paginationData.number || 0,
    totalPages: paginationData.totalPages || 0,
    first: paginationData.first || false,
    last: paginationData.last || false,
  };
};

export const getPackageType = async (id) => {
  try {
    const response = await coreApiClient.get(`/package-types/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching package:', error);
    throw error;
  }
};

export const getAllPackageTypes = async (params = {}) => {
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

    const response = await coreApiClient.get('/package-types', {
      params: queryParams,
    });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all packages:', error);
    throw error;
  }
};

export const createPackageType = async (packageData) => {
  try {
    const response = await coreApiClient.post('/package-types', packageData);
    return response.data;
  } catch (error) {
    console.error('Error creating package:', error);
    throw error;
  }
};

export const updatePackageType = async (id, packageData) => {
  try {
    console.log('id:', id);
    const response = await coreApiClient.put(
      `/package-types/${id}`,
      packageData
    );
    return response.data;
  } catch (error) {
    console.error('Error updating package:', error);
    throw error;
  }
};

export const deletePackageType = async (id) => {
  try {
    console.log('Deleting package with id:', id);
    const response = await coreApiClient.delete(`/package-types/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting package:', error);
    throw error;
  }
};

export const createBulkPackageTypes = async (packagesData) => {
  try {
    const response = await coreApiClient.post(
      '/package-types/bulk',
      packagesData
    );
    return response.data;
  } catch (error) {
    console.error('Error creating bulk packages:', error);
    throw error;
  }
};
