// Vehicle module color constants
// Centralized color definitions for consistent styling across components

export const VEHICLE_COLORS = {
  // Duty colors
  DUTY: {
    LIGHT_DUTY: {
      backgroundColor: '#4A4A4A',
      color: '#EBFFF8',
    },
    MEDIUM_DUTY: {
      backgroundColor: '#F39426',
      color: '#EBFFF8',
    },
    HEAVY_DUTY: {
      backgroundColor: '#8B322C',
      color: '#EBFFF8',
    },
    DEFAULT: {
      backgroundColor: '#4A4A4A',
      color: '#EBFFF8',
    },
  },

  // Vehicle category colors
  VEHICLE_CATEGORY: {
    WITH_CATEGORY: {
      backgroundColor: '#DDEDFF',
      color: '#053E7F',
    },
    WITHOUT_CATEGORY: {
      backgroundColor: '#F5F5F5',
      color: '#666666',
    },
  },

  // Service status colors
  SERVICE_STATUS: {
    ACTIVE: {
      backgroundColor: '#006355',
      color: '#F7F7F7',
    },
    NEED_SERVICE: {
      backgroundColor: '#FFD041',
      color: '#573300',
    },
    SERVICE_IS_NEAR: {
      backgroundColor: '#DDEDFF',
      color: '#053E7F',
    },
    EXPIRED: {
      backgroundColor: '#8B322C',
      color: '#F7F7F7',
    },
    NOT_SET: {
      backgroundColor: '#F5F5F5',
      color: '#666666',
    },
  },

  // Text colors
  TEXT: {
    PRIMARY: '#1F1E1E',
    SECONDARY: '#4A4A4A',
    MUTED: '#666666',
    LINK: '#276CB9',
  },

  // Dialog colors
  DIALOG: {
    TITLE_BG: '#f5f7fa',
    CONTENT_BG: '#f9fbfd',
  },

  // Overlay colors
  OVERLAY: {
    EXPIRED: '#1F1E1E80', // dark overlay with 50% opacity
  },
};

/**
 * Get duty chip colors based on duty type
 * @param {string} duty - The duty type (light_duty, medium_duty, heavy_duty, LIGHT_DUTY, MEDIUM_DUTY, HEAVY_DUTY)
 * @returns {Object} Object with backgroundColor and color properties
 */
export const getDutyColors = (duty) => {
  if (!duty) return VEHICLE_COLORS.DUTY.DEFAULT;

  const dutyLower = String(duty).toLowerCase();
  if (dutyLower === 'light_duty') return VEHICLE_COLORS.DUTY.LIGHT_DUTY;
  if (dutyLower === 'medium_duty') return VEHICLE_COLORS.DUTY.MEDIUM_DUTY;
  if (dutyLower === 'heavy_duty') return VEHICLE_COLORS.DUTY.HEAVY_DUTY;

  return VEHICLE_COLORS.DUTY.DEFAULT;
};

/**
 * Get vehicle category chip colors
 * @param {string} vehicleCategory - The vehicle category value
 * @returns {Object} Object with backgroundColor and color properties
 */
export const getVehicleCategoryColors = (vehicleCategory) => {
  return vehicleCategory
    ? VEHICLE_COLORS.VEHICLE_CATEGORY.WITH_CATEGORY
    : VEHICLE_COLORS.VEHICLE_CATEGORY.WITHOUT_CATEGORY;
};

/**
 * Get service status chip colors based on status label
 * @param {string} statusLabel - The status label (Active, Need service, Service is near, Expired, Not set)
 * @returns {Object} Object with backgroundColor and color properties
 */
export const getServiceStatusColors = (statusLabel) => {
  if (!statusLabel) return VEHICLE_COLORS.SERVICE_STATUS.NOT_SET;

  switch (statusLabel) {
    case 'Active':
      return VEHICLE_COLORS.SERVICE_STATUS.ACTIVE;
    case 'Need service':
      return VEHICLE_COLORS.SERVICE_STATUS.NEED_SERVICE;
    case 'Service is near':
      return VEHICLE_COLORS.SERVICE_STATUS.SERVICE_IS_NEAR;
    case 'Expired':
      return VEHICLE_COLORS.SERVICE_STATUS.EXPIRED;
    case 'Not set':
      return VEHICLE_COLORS.SERVICE_STATUS.NOT_SET;
    default:
      return VEHICLE_COLORS.SERVICE_STATUS.NOT_SET;
  }
};
