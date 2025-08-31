import { fieldConfig } from '../constants/branchOptions';

// Helper function to get field configuration
export const getFieldConfig = (fieldName) => {
  return fieldConfig[fieldName] || { type: 'text', label: fieldName };
};

// Helper function to get display value for dropdown fields
export const getDisplayValue = (value, options) => {
  if (!value && value !== false) return '';
  const option = options?.find(opt => {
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

// Convert Excel data to JSON format
export const convertExcelDataToJson = (tableData) => {
  if (!tableData || tableData.length < 2) return [];
  
  const headers = tableData[0];
  const jsonData = tableData.slice(1).map((row) => {
    const obj = {};
    headers.forEach((header, idx) => {
      obj[header] = row[idx];
    });
    
    return normalizeBranchData(obj);
  });
  
  return jsonData;
};

// Format branch data for display
export const formatBranchForDisplay = (branch) => {
  return {
    ...branch,
    displayAddress: branch.addressDTO ? 
      `${branch.addressDTO.street || ''}, ${branch.addressDTO.city || ''}, ${branch.addressDTO.state || ''}`.replace(/^,\s*|,\s*$/g, '') : 
      'N/A',
    displayContact: branch.primaryContactDTO ? 
      `${branch.primaryContactDTO.firstName || ''} ${branch.primaryContactDTO.lastName || ''}`.trim() || 'N/A' : 
      'N/A',
    displayPhone: branch.primaryContactDTO?.phoneNumber || 'N/A',
    displayEmail: branch.primaryContactDTO?.email || 'N/A',
  };
};
