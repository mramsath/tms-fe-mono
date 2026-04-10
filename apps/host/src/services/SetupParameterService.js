import { adminApiClient } from '@tms/shared';

// ===== CATEGORY (Module) APIs =====

/**
 * Get all config parameter categories (modules)
 */
export const getCategories = async () => {
  try {
    const response = await adminApiClient.get('/config-parameter-categories', {
      params: { size: 1000, sort: 'categoryName,asc' },
    });
    return (response.data.content || []).map((cat) => ({
      id: cat.id,
      categoryName: cat.categoryName || '',
      description: cat.description || '',
    }));
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};

/**
 * Create a new config parameter category
 */
export const createCategory = async (data) => {
  try {
    const response = await adminApiClient.post('/config-parameter-categories', {
      categoryName: data.categoryName,
      description: data.description || '',
    });
    return response.data;
  } catch (error) {
    console.error('Error creating category:', error);
    throw error;
  }
};

/**
 * Update a config parameter category
 */
export const updateCategory = async (id, data) => {
  try {
    const response = await adminApiClient.put(`/config-parameter-categories/${id}`, {
      categoryName: data.categoryName,
      description: data.description || '',
    });
    return response.data;
  } catch (error) {
    console.error('Error updating category:', error);
    throw error;
  }
};

/**
 * Delete a config parameter category
 */
export const deleteCategory = async (id) => {
  try {
    await adminApiClient.delete(`/config-parameter-categories/${id}`);
  } catch (error) {
    console.error('Error deleting category:', error);
    throw error;
  }
};

// ===== ATTRIBUTE (Parameter) APIs =====

/**
 * Get all setup parameters (attributes) for a tenant
 */
export const getSetupParameters = async (tenantId) => {
  try {
    const response = await adminApiClient.get('/config-parameter-attributes', {
      params: { size: 1000 },
    });
    return (response.data.content || []).map((param) => ({
      id: param.id,
      categoryId: param.categoryId,
      paramKey: param.keyId || '',
      paramDescription: param.keyDescription || '',
      paramValue: param.keyValue || '',
    }));
  } catch (error) {
    console.error('Error fetching setup parameters:', error);
    throw error;
  }
};

/**
 * Get a specific setup parameter by key or ID
 */
export const getSetupParameter = async (tenantId, paramKey) => {
  try {
    const parameters = await getSetupParameters(tenantId);
    return (
      parameters.find(
        (p) => p.paramKey === String(paramKey) || p.id === Number(paramKey)
      ) || null
    );
  } catch (error) {
    console.error('Error fetching setup parameter:', error);
    return null;
  }
};

/**
 * Create or update a setup parameter (attribute)
 */
export const upsertSetupParameter = async (tenantId, data) => {
  try {
    const dto = {
      categoryId: Number(data.categoryId),
      keyId: data.paramKey,
      keyDescription: data.paramDescription,
      keyValue: data.paramValue,
    };

    if (data.id) {
      const response = await adminApiClient.put(
        `/config-parameter-attributes/${data.id}`,
        dto
      );
      return response.data;
    } else {
      const response = await adminApiClient.post(
        '/config-parameter-attributes',
        dto
      );
      return response.data;
    }
  } catch (error) {
    console.error('Error saving setup parameter:', error);
    throw error;
  }
};

/**
 * Delete a setup parameter (attribute)
 */
export const deleteAttribute = async (id) => {
  try {
    await adminApiClient.delete(`/config-parameter-attributes/${id}`);
  } catch (error) {
    console.error('Error deleting attribute:', error);
    throw error;
  }
};
