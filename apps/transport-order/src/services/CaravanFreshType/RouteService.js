import { createPaginationParams, getPaginatedContent } from "@tms/shared";
import apiClient from "../apiClient";



export const getAllRoutes = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);
        
        // // Add search parameter
        // if (params.search) {
        //     queryParams.search = params.search;
        // }
        
        // // Add date range parameters
        // if (params.startDate) {
        //     queryParams.startDate = params.startDate;
        // }
        
        // if (params.endDate) {
        //     queryParams.endDate = params.endDate;
        // }
        
        const response = await apiClient.get('/routes', { params: queryParams });
        return getPaginatedContent(response);
    } catch (error) {
        console.error('Error fetching all routes:', error);
        throw error;
    }
};


export const getRoute = async (id) => {
    try {
        const response = await apiClient.get(`/routes/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching route:', error);
        throw error;
    }
}

export const updateBranchesOfRoute = async (routeId, branches) => {
    try {
        const response = await apiClient.patch(`/routes/${routeId}/branches`, { branches });
        return response.data;
    } catch (error) {
        console.error('Error updating branches of route:', error);
        throw error;
    }
}


export const getAllOutlets = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);
        
        // // Add search parameter
        // if (params.search) {
        //     queryParams.search = params.search;
        // }
        
        // // Add date range parameters
        // if (params.startDate) {
        //     queryParams.startDate = params.startDate;
        // }
        
        // if (params.endDate) {
        //     queryParams.endDate = params.endDate;
        // }
        
        const response = await apiClient.get('/outlets', { params: queryParams });
        return getPaginatedContent(response);
    } catch (error) {
        console.error('Error fetching all outlets:', error);
        throw error;
    }
}