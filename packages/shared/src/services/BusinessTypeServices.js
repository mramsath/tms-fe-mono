// BusinessTypeServices

import authApiClient from "./authApiClient";

// Get all business types (optionally paginated)
export const getAllBusinessTypes = async () => {
  const response = await authApiClient.get('/business-type/all');
  return response.data; // The API returns an array directly
};

// Get a single business type by ID
export const getBusinessTypeById = async (id) => {
  const response = await authApiClient.get('/business-type/get', {
    params: { id },
  });
  return response.data;
};

// Create a new business type
export const createBusinessType = async (data) => {
  // Map frontend fields to backend fields
  const payload = {
    name: data.businessTypeName,
    description: data.businessTypeDescription,
  };
  const response = await authApiClient.post('/business-type', payload);
  return response.data;
};

// Update an existing business type
export const updateBusinessType = async (id, data) => {
  const payload = {
    name: data.businessTypeName,
    description: data.businessTypeDescription,
  };
  const response = await authApiClient.put('/business-type/update', payload, {
    params: { id },
  });
  return response.data;
};


// Delete a business type
export const deleteBusinessType = async (id) => {
  const response = await authApiClient.delete('/business-type/delete', {
    params: { id },
  });
  return response.data;
};


// Get business type ID by tenant ID
export const getBusinessTypeByTenantId = async (tenantId) => {
  const response = await authApiClient.get('/business-type/by-tenant-id', {
    params: { tenantId },
  });
  return response.data;
};