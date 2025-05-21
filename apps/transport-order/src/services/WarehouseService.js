import apiClient from './apiClient';

// Fetch a single warehouse by ID
export const getWarehouse = async (id) => {
  try {
    const response = await apiClient.get(`/warehouses/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching warehouse:', error);
    throw error;
  }
};

// Fetch all warehouses
export const getAllWarehouses = async () => {
  try {
    const response = await apiClient.get('/warehouses');
    return response.data;
  } catch (error) {
    console.error('Error fetching all warehouses:', error);
    throw error;
  }
};

// Create a new warehouse
export const createWarehouse = async (warehouseData) => {
  try {
    const response = await apiClient.post('/warehouses', warehouseData);
    return response.data;
  } catch (error) {
    console.error('Error creating warehouse:', error);
    throw error;
  }
};

// Update an existing warehouse
export const updateWarehouse = async (id, warehouseData) => {
  try {
    const response = await apiClient.put(`/warehouses/${id}`, warehouseData);
    return response.data;
  } catch (error) {
    console.error('Error updating warehouse:', error);
    throw error;
  }
};

// Delete a warehouse by ID
export const deleteWarehouse = async (id) => {
  try {
    const response = await apiClient.delete(`/warehouses/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting warehouse:', error);
    throw error;
  }
};

// Search warehouses by query
export const searchWarehouses = async (query) => {
  try {
    const response = await apiClient.get('/warehouses/search', { params: { q: query } });
    return response.data;
  } catch (error) {
    console.error('Error searching warehouses:', error);
    throw error;
  }
};