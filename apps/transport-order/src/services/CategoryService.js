import { createPaginationParams, getPaginatedContent } from '@tms/shared';
import apiClient from './apiClient';

export const getCategory = async (id) => {
    try {
        const response = await apiClient.get(`/categories/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching category:', error);
        throw error;
    }
};

export const getAllCategories = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);
        const response = await apiClient.get('/categories', { params: queryParams });
        return getPaginatedContent(response);
    } catch (error) {
        console.error('Error fetching all categories:', error);
        throw error;
    }
};

export const createCategory = async (categoryData) => {
    try {
        const response = await apiClient.post('/categories', categoryData);
        return response.data;
    } catch (error) {
        console.error('Error creating category:', error);
        throw error;
    }
};

export const updateCategory = async (id, categoryData) => {
    try {
        const response = await apiClient.put(`/categories/${id}`, categoryData);
        return response.data;
    } catch (error) {
        console.error('Error updating category:', error);
        throw error;
    }
};

export const deleteCategory = async (id) => {
    try {
        const response = await apiClient.delete(`/categories/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting category:', error);
        throw error;
    }
};

export const searchCategories = async (query) => {
    try {
        const response = await apiClient.get('/categories/search', { params: { q: query } });
        return response.data;
    } catch (error) {
        console.error('Error searching categories:', error);
        throw error;
    }
};