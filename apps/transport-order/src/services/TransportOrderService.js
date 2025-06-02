// import apiClient from 'mfe_host/apiClient'; // Import the apiClient from the host

import { createPaginationParams, getPaginatedContent, apiClient as adminApiClient } from '@tms/shared';
import apiClient from './apiClient';



export const getTransportOrder = async (id) => {
    try {
        const response = await apiClient.get(`/transport-orders/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching transport order:', error);
        throw error;
    }
};

export const getAllTransportOrders = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);
        const response = await apiClient.get('/transport-orders', { params: queryParams });
        return getPaginatedContent(response);
    } catch (error) {
        console.error('Error fetching all transport orders:', error);
        throw error;
    }
};

export const createTransportOrder = async (transportOrderData) => {
    try {
        const response = await apiClient.post('/transport-orders', transportOrderData);
        return response.data;
    } catch (error) {
        console.error('Error creating transport order:', error);
        throw error;
    }
};

export const updateTransportOrder = async (id, transportOrderData) => {
    try {
        const response = await apiClient.put(`/transport-orders/${id}`, transportOrderData);
        return response.data;
    } catch (error) {
        console.error('Error updating transport order:', error);
        throw error;
    }
};

export const deleteTransportOrder = async (id) => {
    try {
        const response = await apiClient.delete(`/transport-orders/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting transport order:', error);
        throw error;
    }
};

export const searchTransportOrders = async (query) => {
    try {
        const response = await apiClient.get('/transport-orders/search', { params: { q: query } });
        return response.data;
    } catch (error) {
        console.error('Error searching transport orders:', error);
        throw error;
    }
};

export const getAllCustomers = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);
        const response = await adminApiClient.get('/customers', { params: queryParams });
        return getPaginatedContent(response);
    } catch (error) {
        console.error('Error fetching all customers:', error);
        throw error;
    }
};

export const getAllDrivers = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);
        const response = await adminApiClient.get('/drivers', { params: queryParams });
        return getPaginatedContent(response);
    } catch (error) {
        console.error('Error fetching all drivers:', error);
        throw error;
    }
};

export const getAllVehicles = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);
        const response = await adminApiClient.get('/vehicles', { params: queryParams });
        return getPaginatedContent(response);
    } catch (error) {
        console.error('Error fetching all vehicles:', error);
        throw error;
    }
};
