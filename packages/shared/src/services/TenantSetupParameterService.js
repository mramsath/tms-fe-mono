import adminApiClient from './adminApiClient.js';

/**
 * Fetch resolved tenant setup parameters from the backend.
 * Tenant is resolved from JWT when tenantId is omitted.
 */
export const fetchTenantSetupParameters = async ({ resolved = true } = {}) => {
  const response = await adminApiClient.get('/tenant-setup-parameters', {
    params: { resolved },
  });
  return response.data;
};

/**
 * Fetch a single setup parameter with override metadata.
 */
export const fetchTenantSetupParameter = async (paramKey) => {
  const response = await adminApiClient.get(
    `/tenant-setup-parameters/${encodeURIComponent(paramKey)}`
  );
  return response.data;
};

/**
 * Bulk merge-save setup parameters for the current tenant.
 */
export const saveTenantSetupParameters = async (parameters = {}) => {
  const response = await adminApiClient.put('/tenant-setup-parameters', {
    parameters,
  });
  return response.data;
};

/**
 * Update a single setup parameter for the current tenant.
 */
export const patchTenantSetupParameter = async (paramKey, value) => {
  const response = await adminApiClient.patch(
    `/tenant-setup-parameters/${encodeURIComponent(paramKey)}`,
    { value }
  );
  return response.data;
};

/**
 * Reset setup parameters to system defaults for the current tenant.
 */
export const resetTenantSetupParameters = async (paramKeys = []) => {
  const response = await adminApiClient.post('/tenant-setup-parameters/reset', {
    paramKeys,
  });
  return response.data;
};

/**
 * Paginated audit history for setup parameter changes.
 */
export const fetchTenantSetupParameterAuditHistory = async ({
  paramKey,
  page = 0,
  size = 20,
} = {}) => {
  const response = await adminApiClient.get(
    '/tenant-setup-parameters/audit-history',
    {
      params: {
        ...(paramKey ? { paramKey } : {}),
        page,
        size,
      },
    }
  );
  return response.data;
};
