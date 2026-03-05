
import adminApiClient from './adminApiClient';

/**
 * Get all branches
 * @param {Object} params - Query parameters
 * @returns {Promise<Array>} List of branches
 */
export const getAllBranches = async (params = {}) => {
  try {
    console.log('Fetching branches with params:', params);
    const response = await adminApiClient.get('/branch-location', { params });
    console.log('Branches response:', response);
    // Handle both array and paginated response
    const data = response.data;
    if (Array.isArray(data)) {
        return data;
    } else if (data && Array.isArray(data.content)) {
        return data.content;
    }
    return data;
  } catch (error) {
    console.error('Error fetching branches:', error);
    throw error;
  }
};
