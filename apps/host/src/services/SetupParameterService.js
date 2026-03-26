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
      id: param.Id, // Using the new Long ID
      moduleId: param.categoryId,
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
 * Get a specific setup parameter for a tenant by key or ID
 */
export const getSetupParameter = async (tenantId, paramKey) => {
  try {
    const parameters = await getSetupParameters(tenantId);
    // Find by ID or string key
    return parameters.find(p => 
      p.paramKey === String(paramKey) || 
      p.id === Number(paramKey)
    ) || null;
  } catch (error) {
    console.error('Error fetching setup parameter:', error);
    return null;
  }
};

/**
 * Create or update a setup parameter for a tenant
 */
export const upsertSetupParameter = async (tenantId, data) => {
  try {
    const dto = {
      keyId: data.paramKey,
      keyDescription: data.paramDescription,
      keyValue: data.paramValue,
      categoryId: data.moduleId,
      tenantId: tenantId,
    };

    if (data.id) {
      const response = await coreApiClient.put(`/config-parameter-attributes/${data.id}`, dto);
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

