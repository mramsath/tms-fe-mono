import {
  adminApiClient,
  createPaginationParams,
  getPaginatedContent,
} from '@tms/shared';

export const getCustomer = async (id) => {
  try {
    const response = await adminApiClient.get(`/customers/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching customer:', error);
    throw error;
  }
};

export const getAllCustomers = async (params = {}) => {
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

    const response = await adminApiClient.get('/customers', { params: queryParams });
    return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all customers:', error);
    throw error;
  }
};

export const createCustomer = async (customerData) => {
  try {
    const response = await adminApiClient.post('/customers/create', customerData);
    return response.data;
  } catch (error) {
    console.error('Error creating customer:', error);
    throw error;
  }
};

export const createBulkCustomers = async (customersData) => {
  try {
    const response = await adminApiClient.post('/customers/bulk', customersData);
    return response.data;
  } catch (error) {
    console.error('Error creating bulk customers:', error);
    throw error;
  }
};

export const updateCustomer = async (id, customerData) => {
  try {
    const response = await adminApiClient.put(`/customers/${id}`, customerData);
    return response.data;
  } catch (error) {
    console.error('Error updating customer:', error);
    throw error;
  }
};

export const patchCustomer = async (id, customerData) => {
  try {
    const response = await adminApiClient.patch(`/customers/${id}`, customerData);
    return response.data;
  } catch (error) {
    console.error('Error patching customer:', error);
    throw error;
  }
};

export const deleteCustomer = async (id) => {
  try {
    const response = await adminApiClient.delete(`/customers/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting customer:', error);
    throw error;
  }
};


export const getWialonCustomers = async () => {
  try {
    const response = await adminApiClient.get('/customers/wialon');
    return response.data;
  } catch (error) {
    console.error('Error fetching Wialon customers:', error);
    throw error;
  }
};

