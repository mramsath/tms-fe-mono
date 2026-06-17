// import apiClient from 'mfe_host/apiClient'; // Import the apiClient from the host

import { coreApiClient } from '@tms/shared';

export const getItem = async (id) => {
    try {
        const response = await coreApiClient.get(`/transport-items/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching item:', error);
        throw error;
    }
};

export const getAllItems = async () => {
    try {
        const response = await coreApiClient.get('/transport-items');
        console.log('response', response);
        return response.data;
    } catch (error) {
        console.error('Error fetching all items:', error);
        throw error;
    }
};

export const createItem = async (itemData) => {
    try {
        const response = await coreApiClient.post('/transport-items', itemData);
        return response.data;
    } catch (error) {
        console.error('Error creating item:', error);
        throw error;
    }
};

export const updateItem = async (id, itemData) => {
    try {
        const response = await coreApiClient.put(`/transport-items/${id}`, itemData);
        return response.data;
    } catch (error) {
        console.error('Error updating item:', error);
        throw error;
    }
};

export const deleteItem = async (id) => {
    try {
        const response = await coreApiClient.delete(`/transport-items/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting item:', error);
        throw error;
    }
};

export const searchItems = async (query) => {
    try {
        const response = await coreApiClient.get('/transport-items/search', { params: { q: query } });
        return response.data;
    } catch (error) {
        console.error('Error searching items:', error);
        throw error;
    }
};

export const getTransportItemsByOrderId = async (orderId) => {
    try {
        const response = await coreApiClient.get(`/transport-items/order/${orderId}`);
        const data = response.data;

        if (Array.isArray(data)) {
            return data;
        }
        if (Array.isArray(data?.content)) {
            return data.content;
        }
        if (Array.isArray(data?.data)) {
            return data.data;
        }

        return [];
    } catch (error) {
        console.error('Error fetching transport items for order:', orderId, error);
        throw error;
    }
};