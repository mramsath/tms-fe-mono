import { adminApiClient, createPaginationParams, getPaginatedContent } from "@tms/shared";



export const getBranchesByCustomerId = async (customerId, params = {}) => {
    try {
        const queryParams = createPaginationParams(params);

        // Add search parameter
        // Prefer explicit new API fields if provided
        if (params.globalSearch) {
            queryParams.globalSearch = params.globalSearch;
        } else if (params.search) {
            // Backward compatibility: map legacy 'search' to 'globalSearch'
            queryParams.globalSearch = params.search;
        }

        // Add status filter
        if (params.statusSearch && params.statusSearch !== 'All') {
            queryParams.statusSearch = params.statusSearch;
        } else if (params.status && params.status !== 'All') {
            // Backward compatibility: map legacy 'status' to 'statusSearch'
            queryParams.statusSearch = params.status;
        }

        const response = await adminApiClient.get(`/branch-location/by-customer/${customerId}`, { params: queryParams });

        // Normalize response to a consistent shape and add status counts support
        const raw = response?.data ?? {};

        // New backend shape wrapper
        const wrapper = raw.customerBranchLocationDTOs;
        if (wrapper) {
            const activeCount = Number.isFinite(raw.activeCount) ? raw.activeCount : 0;
            const inactiveCount = Number.isFinite(raw.inactiveCount) ? raw.inactiveCount : 0;
            const totalElements = Number.isFinite(wrapper.totalElements)
                ? wrapper.totalElements
                : activeCount + inactiveCount;

            return {
                content: wrapper.content || [],
                totalElements,
                totalPages: wrapper.totalPages ?? 0,
                number: wrapper.number ?? 0,
                size: wrapper.size ?? queryParams.size ?? 10,
                first: wrapper.first ?? true,
                last: wrapper.last ?? false,
                empty: wrapper.empty ?? (totalElements === 0),
                statusCounts: [
                    { status: 'All', count: totalElements },
                    { status: 'Active', count: activeCount },
                    { status: 'Inactive', count: inactiveCount },
                ],
                activeCount,
                inactiveCount,
                lastWialonSync: raw.lastWialonSync ?? null,
            };
        }

        // Fallback to existing util if server returns legacy format
        return getPaginatedContent(response);
    } catch (error) {
        console.error('Error fetching branches by customer ID:', error);
        throw error;
    }
};


export const createBranchLocation = async (customerId, branchData) => {
    try {
        const response = await adminApiClient.post(`/branch-location/create/${customerId}`, branchData);
        return response.data;
    } catch (error) {
        console.error('Error creating branch location:', error);
        throw error;
    }
};


export const updateBranchLocation = async (id, branchData) => {
    try {
        const response = await adminApiClient.put(`/branch-location/${id}`, branchData);
        return response.data;
    } catch (error) {
        console.error('Error updating branch location:', error);
        throw error;
    }
};


export const deleteBranchLocation = async (id) => {
    try {
        const response = await adminApiClient.delete(`/branch-location/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting branch location:', error);
        throw error;
    }
};


export const syncBranchesWithWialon = async (customerId) => {
    try {
        const response = await adminApiClient.get(`/branch-location/create-from-wialon`, {
            params: { customerId }
        });
        
        return response.data;
    } catch (error) {
        console.error('Error syncing branches with Wialon:', error);
        throw error;
    }
};

export const createBulkBranches = async (customerId, branchesData) => {
    try {
        console.log('Creating bulk branches for customer:', customerId);
        console.log('Branches data:', branchesData);
        
        const response = await adminApiClient.post(`/branch-location/create/bulk/${customerId}`, branchesData);
        
        console.log('Bulk branches created successfully:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error creating bulk branches:', error);
        console.error('Error response:', error.response?.data);
        throw error;
    }
};

export const updateBulkBranches = async (branchesData) => {
    try {
        console.log('Updating bulk branches');
        console.log('Branches data:', branchesData);

        const response = await adminApiClient.put(`/branch-location/bulk`, branchesData);

        console.log('Bulk branches updated successfully:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error updating bulk branches:', error);
        console.error('Error response:', error.response?.data);
        throw error;
    }
};

export const bulkDeleteBranches = async (branchIds) => {
    try {
        console.log('Deleting bulk branches:', branchIds);
        const response = await adminApiClient.delete(`/branch-location/bulk`, {
            data: branchIds
        });
        console.log('Bulk branches deleted successfully:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error deleting bulk branches:', error);
        console.error('Error response:', error.response?.data);
        throw error;
    }
};