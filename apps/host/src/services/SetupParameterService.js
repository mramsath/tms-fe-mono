import { coreApiClient } from '@tms/shared';

/**
 * Get all setup parameters for a tenant
 */
export const getSetupParameters = async (tenantId) => {
  try {
    const response = await coreApiClient.get('/config-parameter-attributes', {
      params: { size: 1000 }
    });
    return response.data.content.map(param => ({
      categoryId: param.categoryId,
      id: param.keyId,
      paramKey: param.keyId != null ? String(param.keyId) : '',
      paramDescription: param.keyDescription || '',
      paramValue: param.keyValue || '',
      enabled: param.enabled ?? true,
      isSensitive: param.isSensitive ?? false,
    }));
  } catch (error) {
    console.error('Error fetching setup parameters:', error);
    throw error;
  }
};

/**
 * Get a specific setup parameter for a tenant
 */
export const getSetupParameter = async (tenantId, paramKey) => {
  return null;
};

/**
 * Create or update a setup parameter for a tenant
 */
export const upsertSetupParameter = async (tenantId, data) => {
  try {
    const dto = {
      keyId: parseInt(data.paramKey, 10) || null, // ensure it's an integer for the backend
      keyDescription: data.paramDescription,
      keyValue: data.paramValue,
      tenantId: tenantId,
    };

    if (data.categoryId) {
      const response = await coreApiClient.put(`/config-parameter-attributes/${data.categoryId}`, dto);
      return response.data;
    } else {
      const response = await coreApiClient.post('/config-parameter-attributes', dto);
      return response.data;
    }
  } catch (error) {
    console.error('Error saving setup parameter:', error);
    throw error;
  }
};
