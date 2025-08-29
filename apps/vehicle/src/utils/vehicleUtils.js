import {
  dutyOptions,
  vehicleCategoryOptions,
  unitTypeOptions,
  deviceTypeOptions,
  vehicleTypeOptions,
  brandOptions,
  modelOptions,
  fuelTypeOptions,
  cargoTypeOptions,
} from '../constants/vehicleOptions';
import { normalizeValue } from './validationUtils';

// Helper function to get option label
export const getOptionLabel = (options, value) => {
  if (!value) return 'N/A';
  const found = options.find(
    (opt) => String(opt.value).toLowerCase() === String(value).toLowerCase()
  );
  return found ? found.label : value;
};

// Service status calculation
export const getServiceStatus = (serviceDate) => {
  if (!serviceDate) return 'N/A';
  const now = new Date();
  const date = new Date(serviceDate);

  // Remove time part for accurate day difference
  now.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  const diffTime = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'Expired';
  if (diffDays <= 7) return 'Need service';
  if (diffDays <= 30) return 'Service is near';
  return 'Active';
};

// Get statuses with counts for filtering
export const getStatusesWithCounts = (orderStatuses, vehicleCountByDuty) => {
  const statusesWithCounts = [...orderStatuses];
  
  // Update counts for each duty type
  vehicleCountByDuty.forEach(countItem => {
    const statusIndex = statusesWithCounts.findIndex(s => s.status === countItem.duty);
    if (statusIndex !== -1) {
      statusesWithCounts[statusIndex] = {
        ...statusesWithCounts[statusIndex],
        count: countItem.size
      };
    }
  });
  
  // Calculate total count for "All" status
  const totalCount = vehicleCountByDuty.reduce((sum, item) => sum + item.size, 0);
  const allStatusIndex = statusesWithCounts.findIndex(s => s.status === 'All');
  if (allStatusIndex !== -1) {
    statusesWithCounts[allStatusIndex] = {
      ...statusesWithCounts[allStatusIndex],
      count: totalCount
    };
  }
  
  return statusesWithCounts;
};

// Normalize vehicle data for backend submission
export const normalizeVehicleData = (vehicleData) => {
  const normalized = { ...vehicleData };
  
  // Set default duty value if empty
  if (!normalized.duty || normalized.duty.trim() === '') {
    normalized.duty = 'LIGHT_DUTY';
  }
  
  // Normalize predefined values to their correct format
  if (normalized.duty) {
    normalized.duty = normalizeValue(normalized.duty, dutyOptions);
  }
  if (normalized.unitType) {
    normalized.unitType = normalizeValue(normalized.unitType, unitTypeOptions);
  }
  if (normalized.deviceType) {
    normalized.deviceType = normalizeValue(normalized.deviceType, deviceTypeOptions);
  }
  if (normalized.vehicleType) {
    normalized.vehicleType = normalizeValue(normalized.vehicleType, vehicleTypeOptions);
  }
  if (normalized.brand) {
    normalized.brand = normalizeValue(normalized.brand, brandOptions);
  }
  if (normalized.model) {
    normalized.model = normalizeValue(normalized.model, modelOptions);
  }
  if (normalized.fuelType) {
    normalized.fuelType = normalizeValue(normalized.fuelType, fuelTypeOptions);
  }
  if (normalized.cargoType) {
    normalized.cargoType = normalizeValue(normalized.cargoType, cargoTypeOptions);
  }
  if (normalized.vehicleCategory) {
    normalized.vehicleCategory = normalizeValue(normalized.vehicleCategory, vehicleCategoryOptions);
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
    
    return normalizeVehicleData(obj);
  });
  
  return jsonData;
};

// Get field configuration for a specific field
export const getFieldConfig = (fieldName) => {
  const fieldConfig = {
    name: { type: 'text', label: 'Name' },
    unitType: { type: 'dropdown', options: unitTypeOptions, label: 'Unit Type' },
    deviceType: { type: 'dropdown', options: deviceTypeOptions, label: 'Device Type' },
    uniqueId: { type: 'text', label: 'Unique ID' },
    phoneNumber: { type: 'text', label: 'Phone Number' },
    registrationPlate: { type: 'text', label: 'Registration Plate' },
    duty: { type: 'dropdown', options: dutyOptions, label: 'Duty' },
    chassisNumber: { type: 'text', label: 'Chassis Number' },
    serviceDate: { type: 'date', label: 'Service Date' },
    capacity: { type: 'number', label: 'Capacity' },
    averageCO2Emission: { type: 'number', label: 'Average CO2 Emission' },
    mileageCounterValue: { type: 'number', label: 'Mileage Counter Value' },
    engineHoursCounterValue: { type: 'number', label: 'Engine Hours Counter Value' },
    gprsTrafficCounter: { type: 'number', label: 'GPRS Traffic Counter' },
    vnCode: { type: 'text', label: 'VN Code' },
    vehicleType: { type: 'dropdown', options: vehicleTypeOptions, label: 'Vehicle Type' },
    brand: { type: 'dropdown', options: brandOptions, label: 'Brand' },
    model: { type: 'dropdown', options: modelOptions, label: 'Model' },
    yearOfManufactor: { type: 'number', label: 'Year of Manufacture' },
    color: { type: 'text', label: 'Color' },
    engineModel: { type: 'text', label: 'Engine Model' },
    enginePower: { type: 'text', label: 'Engine Power' },
    engineDisplacement: { type: 'text', label: 'Engine Displacement' },
    fuelType: { type: 'dropdown', options: fuelTypeOptions, label: 'Fuel Type' },
    cargoType: { type: 'dropdown', options: cargoTypeOptions, label: 'Cargo Type' },
    vehicleCategory: { type: 'dropdown', options: vehicleCategoryOptions, label: 'Vehicle Category' },
  };
  
  return fieldConfig[fieldName] || { type: 'text', label: fieldName };
};

// Get display value for dropdown fields
export const getDisplayValue = (value, options) => {
  if (!value) return '';
  const option = options.find(opt => 
    opt.value.toLowerCase() === value.toLowerCase() || 
    opt.label.toLowerCase() === value.toLowerCase()
  );
  return option ? option.value : value;
};

// Check if vehicle status is expired
export const isVehicleExpired = (status) => {
  return status === 'expired' || status === 'Expired';
};

// Format vehicle data for display
export const formatVehicleForDisplay = (vehicle) => {
  return {
    ...vehicle,
    displayName: vehicle.name || 'N/A',
    displayRegistrationPlate: vehicle.registrationPlate || 'N/A',
    displayModel: vehicle.model || 'N/A',
    displayBrand: vehicle.brand || 'N/A',
    displayChassisNumber: vehicle.chassisNumber || 'N/A',
    displayModelYear: vehicle.modelYear || vehicle.yearOfManufactor || 'N/A',
    displayServiceDate: vehicle.serviceDate ? new Date(vehicle.serviceDate).toLocaleDateString() : 'N/A',
    displayPhoneNumber: vehicle.phoneNumber || 'N/A',
    displayColor: vehicle.color || 'N/A',
    displayFuelType: vehicle.fuelType || 'N/A',
    displayCargoType: vehicle.cargoType || 'N/A',
    serviceStatus: getServiceStatus(vehicle.serviceDate),
    isExpired: isVehicleExpired(vehicle.status),
  };
};
