import { createPaginationParams, getPaginatedContent } from '@tms/shared';
import apiClient from './apiClient';

export const getPackage = async (id) => {
  try {
    const response = await apiClient.get(`/packages/${id}`);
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

    const response = await apiClient.get('/packages', { params: queryParams });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all packages:', error);
    throw error;
  }
};

export const createPackage = async (packageData) => {
  try {
    const response = await apiClient.post('/packages', packageData);
    return response.data;
  } catch (error) {
    console.error('Error creating package:', error);
    throw error;
  }
};

export const updatePackage = async (id, packageData) => {
  try {
    console.log('id:', id);
    const response = await apiClient.put(`/packages/${id}`, packageData);
    return response.data;
  } catch (error) {
    console.error('Error updating package:', error);
    throw error;
  }
};

export const deletePackage = async (id) => {
  try {
    console.log('Deleting package with id:', id);
    const response = await apiClient.delete(`/packages/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting package:', error);
    throw error;
  }
};

export const createBulkPackages = async (packagesData) => {
    try {
        const response = await apiClient.post('/packages/bulk', packagesData);
        return response.data;
    } catch (error) {
        console.error('Error creating bulk packages:', error);
        throw error;
    }
};
