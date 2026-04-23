import { createPaginationParams } from '../utils/paginationUtils';
import authApiClient from './authApiClient';

/**
 * Filter out default/system roles that are not allowed by the API
 * API only accepts: admin, standard
 */
const filterAllowedRoles = (roles) => {
  if (!Array.isArray(roles)) {
    return roles;
  }
  const allowedRoles = ['admin', 'standard'];
  return roles.filter(role => allowedRoles.includes(role?.toLowerCase()));
};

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
    // Filter roles to only include allowed values (admin, standard)
    const filteredData = {
      ...userData,
      ...(userData.roles && { roles: userData.roles }),
    };
    const response = await authApiClient.post('/create', filteredData);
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

/**
 * Edit/Update user information
 * Uses PUT /auth/api/v1/update endpoint
 * @param {object} userData - User data object containing:
 *   - userId: string (required)
 *   - email: string
 *   - firstName: string
 *   - lastName: string
 *   - roles: array of strings (will be filtered to only include admin, standard)
 *   - enabled: boolean
 *   - userName: string (optional)
 *   - password: string (optional)
 *   - tenantId: number (optional)
 * @returns {Promise} Response data from the API
 */
export const editUser = async (userData) => {
  try {
    // Filter roles to only include allowed values (admin, standard)
    const filteredData = {
      ...userData,
      ...(userData.roles && { roles: userData.roles }),
    };
    const response = await authApiClient.put('/update', filteredData);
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

export const getUsersByTenantId = async (tenantId, params = {}) => {
  try {
    const queryParams = createPaginationParams(params);
    queryParams.tenantId = tenantId;

    if (params.search) {
      queryParams.search = params.search;
    }

    const response = await authApiClient.get('/usersByTenantId', {
      params: queryParams,
    });
    return response;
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
 *   - roles: array of strings (will be filtered to only include admin, standard)
 *   - enabled: boolean
 * @returns {Promise} Response data from the API
 */
export const updateUser = async (userData) => {
  try {
    // Filter roles to only include allowed values (admin, standard)
    const filteredData = {
      ...userData,
      ...(userData.roles && { roles: userData.roles }),
    };
    const response = await authApiClient.put('/update', filteredData);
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

export const getRoles = async () => {
  try {
    const response = await authApiClient.get('/roles');
    return response.data;
  } catch (error) {
    console.error('Error fetching roles:', error);
    throw error;
  }
};

export const getAvailablePermissions = async () => {
  try {
    const response = await authApiClient.get('/permissions/available');
    const data = response.data;
    let permissions = [];
    if (Array.isArray(data)) {
      permissions = data;
    } else if (data && Array.isArray(data.permissions)) {
      permissions = data.permissions;
    }

    return permissions.map(p => {
      if (typeof p === 'string') return p;
      if (p && typeof p === 'object') {
        return p.name || p.permission || p.code || p.value || String(p);
      }
      return String(p);
    });
  } catch (error) {
    console.error('Error fetching available permissions:', error);
    throw error;
  }
};
