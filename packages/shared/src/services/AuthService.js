import authApiClient from './authApiClient';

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

export const editUser = async (userData) => {
  try {
    const response = await authApiClient.post('/auth/api/v1/edit', userData);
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

export const getAllUsers = async () => {
  try {
    const response = await authApiClient.get('/auth/api/v1/allUsers');
    return response.data;
  } catch (error) {
    console.error('Error getting all users:', error);
    throw error;
  }
};

export const getCurrentUser = async () => {
  try {
    const response = await authApiClient.get('/auth/current-user');
    return response.data;
  } catch (error) {
    console.error('Error fetching current user:', error);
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
