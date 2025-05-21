import apiClient from './apiClient';

export const getTransportJob = async (id) => {
    try {
        const response = await apiClient.get(`/transport-jobs/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching transport job:', error);
        throw error;
    }
};

export const getAllTransportJobs = async () => {
    try {
        const response = await apiClient.get('/transport-jobs');
        console.log('response', response);
        return response.data;
    } catch (error) {
        console.error('Error fetching all transport jobs:', error);
        throw error;
    }
};

export const createTransportJob = async (transportJobData) => {
    try {
        const response = await apiClient.post('/transport-jobs', transportJobData);
        return response.data;
    } catch (error) {
        console.error('Error creating transport job:', error);
        throw error;
    }
};

export const updateTransportJob = async (id, transportJobData) => {
    try {
        const response = await apiClient.put(`/transport-jobs/${id}`, transportJobData);
        return response.data;
    } catch (error) {
        console.error('Error updating transport job:', error);
        throw error;
    }
};

export const deleteTransportJob = async (id) => {
    try {
        const response = await apiClient.delete(`/transport-jobs/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting transport job:', error);
        throw error;
    }
};

export const searchTransportJobs = async (query) => {
    try {
        const response = await apiClient.get('/transport-jobs/search', { params: { q: query } });
        return response.data;
    } catch (error) {
        console.error('Error searching transport jobs:', error);
        throw error;
    }
};