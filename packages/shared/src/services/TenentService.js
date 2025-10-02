import { createPaginationParams } from "../utils/paginationUtils";
import authApiClient from "./authApiClient";


export const countUsersByTenantId = async (tenantId) => {
  try {
    const response = await authApiClient.get('/countUsersByTenantId', {
      params: { tenantId },
    });
    return response.data;
  } catch (error) {
    console.error('Error counting users by tenant ID:', error);
    throw error;
  }
};

export const createTenant = async (tenantData) => {
  try {
    const response = await authApiClient.post('/tenant', tenantData);
    return response.data;
  } catch (error) {
    console.error('Error creating tenant:', error);
    throw error;
  }
};

export const updateTenant = async (id, tenantData) => {
  try {
    const response = await authApiClient.put(`/tenant/${id}`, tenantData);
    return response.data;
  } catch (error) {
    console.error('Error updating tenant:', error);
    throw error;
  }
};
export const getTenantById = async (tenantId) => {
  try {
    const response = await authApiClient.get(`/tenant/${tenantId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching tenant by ID:', error);
    throw error;
  }
};

export const getAllTenants = async (params = {}) => {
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

    const response = await authApiClient.get('/tenant', {
      params: queryParams,
    });

    return response;
  } catch (error) {
    console.error('Error fetching all tenants:', error);
    throw error;
  }
};
