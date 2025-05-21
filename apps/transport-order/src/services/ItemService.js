// import apiClient from 'mfe_host/apiClient'; // Import the apiClient from the host

import apiClient from './apiClient';

export const getItem = async (id) => {
    try {
        const response = await apiClient.get(`/transport-items/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching item:', error);
        throw error;
    }
};

export const getAllItems = async () => {
    try {
        const response = await apiClient.get('/transport-items');
        console.log('response', response);
        return response.data;
    } catch (error) {
        console.error('Error fetching all items:', error);
        throw error;
    }
};

export const createItem = async (itemData) => {
    try {
        const response = await apiClient.post('/transport-items', itemData);
        return response.data;
    } catch (error) {
        console.error('Error creating item:', error);
        throw error;
    }
};

export const updateItem = async (id, itemData) => {
    try {
        const response = await apiClient.put(`/transport-items/${id}`, itemData);
        return response.data;
    } catch (error) {
        console.error('Error updating item:', error);
        throw error;
    }
};

export const deleteItem = async (id) => {
    try {
        const response = await apiClient.delete(`/transport-items/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting item:', error);
        throw error;
    }
};

export const searchItems = async (query) => {
    try {
        const response = await apiClient.get('/transport-items/search', { params: { q: query } });
        return response.data;
    } catch (error) {
        console.error('Error searching items:', error);
        throw error;
    }
};