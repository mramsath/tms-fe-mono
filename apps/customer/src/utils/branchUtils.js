import { fieldConfig } from '../constants/branchOptions';

// Helper function to get field configuration
export const getFieldConfig = (fieldName) => {
  return fieldConfig[fieldName] || { type: 'text', label: fieldName };
};

// Helper function to get display value for dropdown fields
export const getDisplayValue = (value, options) => {
  if (!value && value !== false) return '';
  const option = options?.find((opt) => {
    const optValue = String(opt.value).toLowerCase();
    const optLabel = String(opt.label).toLowerCase();
    const inputValue = String(value).toLowerCase();
    return optValue === inputValue || optLabel === inputValue;
  });
  return option ? option.value : value;
};

// Helper function to normalize branch data for backend submission
export const normalizeBranchData = (branchData) => {
  const normalized = { ...branchData };

  // Ensure geofenceId is a number
  if (normalized.geofenceId && typeof normalized.geofenceId === 'string') {
    normalized.geofenceId = parseInt(normalized.geofenceId, 10);
  }

  return normalized;
};

// Convert Excel data to JSON format for backend payload
export const convertExcelDataToJson = (tableData) => {
  if (!tableData || tableData.length < 2) return [];

  const headers = tableData[0];
  const jsonData = tableData.slice(1).map((row) => {
    const obj = {};
    headers.forEach((header, idx) => {
      obj[header] = row[idx];
    });

    // Helper function to check if value is empty
    const isEmpty = (value) =>
      value === '' || value === null || value === undefined;

    // Transform to backend payload structure
    const payload = {
      branchName: obj.branchName,
    };

    // Include id when id (preferred) or branchId (back-compat) provided for update flows
    const candidateId =
      obj.id !== undefined && obj.id !== null && obj.id !== ''
        ? obj.id
        : obj.branchId;
    if (
      candidateId !== undefined &&
      candidateId !== null &&
      candidateId !== ''
    ) {
      const parsedId = parseInt(candidateId, 10);
      if (!Number.isNaN(parsedId)) {
        payload.id = parsedId;
      }
    }

    // Only add addressDTO if at least one field is provided
    if (
      !isEmpty(obj.branchAddressLine1) ||
      !isEmpty(obj.branchAddressLine2) ||
      !isEmpty(obj.branchCity) ||
      !isEmpty(obj.branchProvince) ||
      !isEmpty(obj.branchCountry) ||
      !isEmpty(obj.branchZipCode)
    ) {
      payload.addressDTO = {
        street: obj.branchAddressLine1 || '',
        area: obj.branchAddressLine2 || '',
        city: obj.branchCity || '',
        state: obj.branchProvince || '',
        country: obj.branchCountry || '',
        postalCode: obj.branchZipCode || '',
        latitude: obj.branchLatitude || '',
        longitude: obj.branchLongitude || '',
      };

      // Include addressId if provided for updates
      if (
        obj.addressId !== undefined &&
        obj.addressId !== null &&
        obj.addressId !== ''
      ) {
        const parsedAddressId = parseInt(obj.addressId, 10);
        if (!Number.isNaN(parsedAddressId)) {
          payload.addressDTO.id = parsedAddressId;
        }
      }
    }

    // Only add geofenceId if provided
    if (!isEmpty(obj.geofenceId)) {
      payload.geofenceId = parseInt(obj.geofenceId);
    }

    // Only add geofenceName if provided
    if (!isEmpty(obj.geofenceName)) {
      payload.geofenceName = obj.geofenceName;
    }

    // Only add primaryContactDTO if at least one field is provided
    if (
      !isEmpty(obj.branchFirstName) ||
      !isEmpty(obj.branchLastName) ||
      !isEmpty(obj.branchEmail) ||
      !isEmpty(obj.branchPhone) ||
      !isEmpty(obj.branchAltPhone)
    ) {
      payload.primaryContactDTO = {
        firstName: obj.branchFirstName || '',
        lastName: obj.branchLastName || '',
        email: obj.branchEmail || '',
        phoneNumber: obj.branchPhone || '',
        altPhoneNumber: obj.branchAltPhone || '',
      };

      // Include contactId if provided for updates
      if (
        obj.contactId !== undefined &&
        obj.contactId !== null &&
        obj.contactId !== ''
      ) {
        const parsedContactId = parseInt(obj.contactId, 10);
        if (!Number.isNaN(parsedContactId)) {
          payload.primaryContactDTO.id = parsedContactId;
        }
      }
    }

    return payload;
  });

  return jsonData;
};

// Format branch data for display
export const formatBranchForDisplay = (branch) => {
  return {
    ...branch,
    displayAddress: branch.addressDTO
      ? `${branch.addressDTO.street || ''}, ${branch.addressDTO.city || ''}, ${
          branch.addressDTO.state || ''
        }`.replace(/^,\s*|,\s*$/g, '')
      : 'N/A',
    displayContact: branch.primaryContactDTO
      ? `${branch.primaryContactDTO.firstName || ''} ${
          branch.primaryContactDTO.lastName || ''
        }`.trim() || 'N/A'
      : 'N/A',
    displayPhone: branch.primaryContactDTO?.phoneNumber || 'N/A',
    displayEmail: branch.primaryContactDTO?.email || 'N/A',
  };
};
