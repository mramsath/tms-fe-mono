import {
  authApiClient,
  createPaginationParams,
  getPaginatedContent,
} from '@tms/shared';

// Get all UI Components (with optional search and status filter)
export const getAllUIComponents = async (params = {}) => {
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

    const response = await authApiClient.get('/ui-component', {
      params: queryParams,
    });
    return response.data;
    // return getPaginatedContent(response);
  } catch (error) {
    console.error('Error fetching all UI Components:', error);
    throw error;
  }
};

// Create a new UI Component
export const createUIComponent = async (uiComponentData) => {
  try {
    const response = await authApiClient.post('/ui-component', uiComponentData);
    return response.data;
  } catch (error) {
    console.error('Error creating UI Component:', error);
    throw error;
  }
};

// Get UI Component by ID
export const getUIComponent = async (id) => {
  try {
    const response = await authApiClient.get(`/ui-component/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching UI Component:', error);
    throw error;
  }
};

// Update UI Component by ID
export const updateUIComponent = async (id, uiComponentData) => {
  try {
    const response = await authApiClient.put(
      `/ui-component/${id}`,
      uiComponentData
    );
    return response.data;
  } catch (error) {
    console.error('Error updating UI Component:', error);
    throw error;
  }
};

// Delete UI Component by ID
export const deleteUIComponent = async (id) => {
  try {
    const response = await authApiClient.delete(`/ui-component/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting UI Component:', error);
    throw error;
  }
};
