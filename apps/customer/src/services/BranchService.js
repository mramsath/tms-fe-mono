import { apiClient } from "@tms/shared";


export const createBranchLocation = async (customerId, branchData) => {
    try {
        const response = await apiClient.post(`/branch-location/create/${customerId}`, branchData);
        return response.data;
    } catch (error) {
        console.error('Error creating branch location:', error);
        throw error;
    }
};


export const updateBranchLocation = async (id, branchData) => {
    try {
        const response = await apiClient.put(`/branch-location/${id}`, branchData);
        return response.data;
    } catch (error) {
        console.error('Error updating branch location:', error);
        throw error;
    }
};


export const deleteBranchLocation = async (id) => {
    try {
        const response = await apiClient.delete(`/branch-location/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting branch location:', error);
        throw error;
    }
};