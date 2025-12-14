import { createPaginationParams } from '../utils/paginationUtils';
import authApiClient from './authApiClient';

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

export const createUser = async (userData) => {
  try {
    const response = await authApiClient.post('/create', userData);
    return response.data;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

export const changePassword = async (userId, newPassword) => {
  try {
    const response = await authApiClient.post('/changePassword', {
      userId,
      newPassword,
    });
    return response.data;
  } catch (error) {
    console.error('Error changing password:', error);
    throw error;
  }
};

export const editUser = async (userData) => {
  try {
    const response = await authApiClient.post('/edit', userData);
    return response.data;
  } catch (error) {
    console.error('Error editing user:', error);
    throw error;
  }
};

export const disableUser = async (userId) => {
  try {
    const response = await authApiClient.post('/auth/api/v1/disableUser', {
      userId,
    });
    return response.data;
  } catch (error) {
    console.error('Error disabling user:', error);
    throw error;
  }
};

export const getUserByEmail = async (email) => {
  try {
    const response = await authApiClient.get(
      `/auth/api/v1/getUserByEmail?email=${email}`
    );
    return response.data;
  } catch (error) {
    console.error('Error getting user by email:', error);
    throw error;
  }
};

export const getUserById = async (userId) => {
  try {
    const response = await authApiClient.get(
      `/auth/api/v1/getUserById?userId=${userId}`
    );
    return response.data;
  } catch (error) {
    console.error('Error getting user by ID:', error);
    throw error;
  }
};

export const signup = async (userData) => {
  try {
    const response = await authApiClient.post('/auth/api/v1/create', userData);
    // Store the token in local storage or a cookie
    localStorage.setItem('authToken', response.data.token);
    return response.data;
  } catch (error) {
    console.error('Error signing up:', error);
    throw error;
  }
};

export const searchByUsername = async (username) => {
  try {
    const response = await authApiClient.get(
      `/auth/api/v1/searchByUsername?username=${username}`
    );
    return response.data;
  } catch (error) {
    console.error('Error searching by username:', error);
    throw error;
  }
};

export const getUserByUsername = async (username) => {
  try {
    const response = await authApiClient.get(
      `/auth/api/v1/getUserByUsername?username=${username}`
    );
    return response.data;
  } catch (error) {
    console.error('Error getting user by username:', error);
    throw error;
  }
};

export const getUsersByTenantId = async (tenantId) => {
  try {
    const response = await authApiClient.get('/usersByTenantId', {
      params: { tenantId },
    });
    return response.data;
  } catch (error) {
    console.error('Error getting users by tenant ID:', error);
    throw error;
  }
};

/**
 * Update user information
 * @param {object} userData - User data object containing:
 *   - userId: string (required)
 *   - email: string
 *   - firstName: string
 *   - lastName: string
 *   - roles: array of strings
 *   - enabled: boolean
 * @returns {Promise} Response data from the API
 */
export const updateUser = async (userData) => {
  try {
    const response = await authApiClient.put('/update', userData);
    return response.data;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

/**
 * Delete a user by userId
 * @param {string} userId - The user ID to delete
 * @returns {Promise} Response data from the API
 */
export const deleteUser = async (userId) => {
  try {
    const response = await authApiClient.delete(`/delete/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};
