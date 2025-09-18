import {
  authApiClient,
  createPaginationParams,
  getPaginatedContent,
} from '@tms/shared';

// Get all UI Types (with optional search and status filter)
export const getAllUITypes = async (params = {}) => {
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

    const response = await authApiClient.get('/ui-type', {
      params: queryParams,
    });
    return response.data;
    // return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all UI Types:', error);
    throw error;
  }
};

// Get UI Types for a specific UI Component
export const getUITypesByComponentId = async (componentId) => {
  try {
    const response = await authApiClient.get(`/ui-type/by-component/${componentId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching UI Types by component id:', error);
    throw error;
  }
};

// Create a new UI Type
export const createUIType = async (uiTypeData) => {
  try {
    const response = await authApiClient.post('/ui-type', uiTypeData);
    return response.data;
  } catch (error) {
    console.error('Error creating UI Type:', error);
    throw error;
  }
};

// Get UI Type by ID
export const getUIType = async (id) => {
  try {
    const response = await authApiClient.get(`/ui-type/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching UI Type:', error);
    throw error;
  }
};

// Update UI Type by ID
export const updateUIType = async (id, uiTypeData) => {
  try {
    const response = await authApiClient.put(`/ui-type/${id}`, uiTypeData);
    return response.data;
  } catch (error) {
    console.error('Error updating UI Type:', error);
    throw error;
  }
};

// Delete UI Type by ID
export const deleteUIType = async (id) => {
  try {
    const response = await authApiClient.delete(`/ui-type/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting UI Type:', error);
    throw error;
  }
};
