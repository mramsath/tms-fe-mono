import {
  authApiClient,
  createPaginationParams,
  getPaginatedContent,
} from '@tms/shared';

export const getAllUsers = async (params = {}) => {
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

    const response = await authApiClient.get('/allUsers', {
      params: queryParams,
    });
    // console.log('Response from getAllUsers:', response);
    return response;
    // return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all users:', error);
    throw error;
  }
};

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

export const createUser = async (userData) => {
  try {
    const response = await authApiClient.post('/create', userData);
    return response.data;
  } catch (error) {
    console.error('Error creating user:', error);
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
