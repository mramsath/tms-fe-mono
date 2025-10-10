import { fieldConfig } from '../constants/driverOptions';

// Helper function to get field configuration
export const getFieldConfig = (fieldName) => {
  return fieldConfig[fieldName] || { type: 'text', label: fieldName };
};

// Helper function to get option label
export const getOptionLabel = (options, value) => {
  if (!value) return 'N/A';
  const found = options.find(
    (opt) => String(opt.value).toLowerCase() === String(value).toLowerCase()
  );
  return found ? found.label : value;
};

// Helper function to get display value for dropdown fields
export const getDisplayValue = (value, options) => {
  if (!value && value !== false) return '';
  const option = options.find(opt => {
    const optValue = String(opt.value).toLowerCase();
    const optLabel = String(opt.label).toLowerCase();
    const inputValue = String(value).toLowerCase();
    return optValue === inputValue || optLabel === inputValue;
  });
  return option ? option.value : value;
};

// Helper function to normalize values to their correct format
export const normalizeValue = (value, options) => {
  // Handle null, undefined, empty string, or falsy values (but allow false and 0)
  if (!value && value !== false && value !== 0) return value;
  
  // Convert to string for trimming and comparison
  const stringValue = String(value).trim();
  if (stringValue === '') return value;
  
  const validValues = options.map(option => option.value);
  const validLabels = options.map(option => option.label);
  
  // Check if value matches any valid label (case-insensitive)
  const matchingLabel = validLabels.find(label => 
    label.toLowerCase() === stringValue.toLowerCase()
  );
  
  if (matchingLabel) {
    // Find the corresponding value for this label
    const matchingOption = options.find(option => 
      option.label.toLowerCase() === stringValue.toLowerCase()
    );
    return matchingOption ? matchingOption.value : value;
  }
  
  // Check if value already matches a valid value (case-insensitive)
  const matchingValue = validValues.find(validValue => 
    String(validValue).toLowerCase() === stringValue.toLowerCase()
  );
  
  return matchingValue || value;
};

// Helper function to normalize driver data for backend submission
export const normalizeDriverData = (driverData) => {
  const normalized = { ...driverData };
  
  // Normalize predefined values to their correct format
  if (normalized.gender) {
    normalized.gender = normalizeValue(normalized.gender, fieldConfig.gender.options);
  }
  if (normalized.bloodGroup) {
    normalized.bloodGroup = normalizeValue(normalized.bloodGroup, fieldConfig.bloodGroup.options);
  }
  if (normalized.licenseType) {
    normalized.licenseType = normalizeValue(normalized.licenseType, fieldConfig.licenseType.options);
  }
  if (normalized.vehicleCategories) {
    const normalizedVehicleCategory = normalizeValue(normalized.vehicleCategories, fieldConfig.vehicleCategories.options);
    // Convert string to array as required by API
    normalized.vehicleCategories = [normalizedVehicleCategory];
  }
  if (normalized.active !== undefined && normalized.active !== null && normalized.active !== '') {
    const normalizedStatus = normalizeValue(normalized.active, fieldConfig.active.options);
    // Convert string 'true'/'false' to boolean
    if (normalizedStatus === 'true') {
      normalized.active = true;
    } else if (normalizedStatus === 'false') {
      normalized.active = false;
    } else {
      normalized.active = normalizedStatus;
    }
  }
  if (normalized.healthCondition) {
    normalized.healthCondition = normalizeValue(normalized.healthCondition, fieldConfig.healthCondition.options);
  }
  
  return normalized;
};

// Clean data before validation - convert empty strings to undefined
export const cleanDataForValidation = (data) => {
  const cleanData = {};
  Object.keys(data).forEach(key => {
    const value = data[key];
    if (value === '' || value === null || value === undefined) {
      cleanData[key] = undefined;
    } else {
      cleanData[key] = value;
    }
  });
  return cleanData;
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
    
    return normalizeDriverData(obj);
  });
  
  return jsonData;
};

// Format driver data for display
export const formatDriverForDisplay = (driver) => {
  return {
    ...driver,
    displayName: (() => {
      const first = (driver.firstName || '').trim();
      const last = (driver.lastName || '').trim();
      if (first && last) return `${first} ${last}`;
      if (first) return first;
      if (last) return last;
      return 'N/A';
    })(),
    displayLicenseNumber: driver.licenseNumber || 'N/A',
    displayLicenseValidity: driver.licenseValidity ? new Date(driver.licenseValidity).toISOString().split("T")[0] : 'N/A',
    displayPhoneNumber: driver.primaryPhoneNumber || 'N/A',
    displayEmail: driver.email || 'N/A',
    displayAddress: driver.address || 'N/A',
    displayHealthCondition: driver.healthCondition || 'N/A',
    displayStatus: driver.active ? 'Active' : 'Inactive',
  };
};
