import { createPaginationParams, getPaginatedContent, coreApiClient } from '@tms/shared';

export const getProduct = async (id) => {
    try {
        const response = await coreApiClient.get(`/products/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching product:', error);
        throw error;
    }
};

export const getAllProducts = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);
        
        // Add search parameter
        if (params.search) {
            queryParams.search = params.search;
        }
        
        // Add date range parameters
        if (params.startDate) {
            queryParams.startDate = params.startDate;
        }
        
        if (params.endDate) {
            queryParams.endDate = params.endDate;
        }
        queryParams.active = true;
        const response = await coreApiClient.get('/products/all', { params: queryParams });
        return getPaginatedContent(response);
    } catch (error) {
        console.error('Error fetching all products:', error);
        throw error;
    }
};

export const getProductsByCategory = async (categoryId) => {
    try {
        const response = await coreApiClient.get(`/products/category/${categoryId}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching products by category:', error);
        throw error;
    }
};

export const getProductsWithPagination = async (page, limit) => {
    try {
        const response = await coreApiClient.get('/products', { params: { page, limit } });
        return response.data;
    } catch (error) {
        console.error('Error fetching products with pagination:', error);
        throw error;
    }
}

export const createProduct = async (productData) => {
    try {
        const response = await coreApiClient.post('/products', productData);
        return response.data;
    } catch (error) {
        console.error('Error creating product:', error);
        throw error;
    }
};

export const updateProduct = async (id, productData) => {
    try {
        const response = await coreApiClient.put(`/products/${id}`, productData);
        return response.data;
    } catch (error) {
        console.error('Error updating product:', error);
        throw error;
    }
};

export const deleteProduct = async (id) => {
    try {
        const response = await coreApiClient.delete(`/products/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting product:', error);
        throw error;
    }
};

export const searchProducts = async (query) => {
    try {
        const response = await coreApiClient.get('/products/search', { params: { q: query } });
        return response.data;
    } catch (error) {
        console.error('Error searching products:', error);
        throw error;
    }
};

export const getProductMasterData = async () => {
    try {
        const response = await coreApiClient.get('/master-data');
        return response.data;
    } catch (error) {
        console.error('Error fetching product master data:', error);
        throw error;
    }
};

export const createBulkProducts = async (productsData) => {
    try {
        const response = await coreApiClient.post('/products/bulk', productsData);
        return response.data;
    } catch (error) {
        console.error('Error creating bulk products:', error);
        throw error;
    }
};

export const deleteBulkProducts = async (productIds) => {
    try {
        const response = await coreApiClient.delete('/products/bulk', {
            data: productIds,
        });
        return response.data;
    } catch (error) {
        console.error('Error deleting bulk products:', error);
        throw error;
    }
};