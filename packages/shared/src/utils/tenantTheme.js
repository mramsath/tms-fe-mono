/**
 * Tenant-based theme utility - shared across all micro-frontend apps
 * Theme colors and logos are determined by tenantId, not by role or email
 */

import { TENANT_IDS } from '../constants/tenantConfig';
import logo from '../logo.png';
import caravanLogo from '../caravan-logo.png';

// Default colors
const defaultColors = {
  primary: '#0e4e97',
  background: '#ffffff',
  headerBackground: '#f8f9fa',
  cardBackground: '#ffffff',
  textPrimary: '#333333',
  borderColor: '#e0e0e0',
  shadow: 'rgba(0, 0, 0, 0.1)',
  backgroundTertiary: '#F7F7F7',
  shadowLight: 'rgba(0, 0, 0, 0.1)',
  textMuted: '#CACACA',
  hover: 'rgba(33, 150, 243, 0.08)', // Better blue hover effect
  borderLight: '#cacaca',
  cardsContainerBackground: '#ffffff',
};

// Caravan tenant colors - Enhanced with sophisticated green tones
// All users of Caravan tenant (ID: 24) get these colors regardless of role
const caravanColors = {
  primary: '#2E7D32', // Deeper, more professional green
  primaryLight: '#4CAF50', // Lighter green for accents
  primaryDark: '#1B5E20', // Darker green for contrast
  background: '#F1F8E9', // Soft green-tinted background
  headerBackground: '#E8F5E8', // Light green header
  cardBackground: '#FFFFFF', // Clean white cards
  textPrimary: '#2E7D32', // Primary green text
  textSecondary: '#4CAF50', // Secondary green text
  borderColor: '#81C784', // Soft green borders
  shadow: 'rgba(46, 125, 50, 0.12)', // Green-tinted shadows
  backgroundTertiary: '#E8F5E8', // Tertiary green background
  shadowLight: 'rgba(46, 125, 50, 0.08)', // Light green shadows
  textMuted: '#81C784', // Muted green text
  hover: 'rgba(33, 150, 243, 0.08)', // Better blue hover effect for consistency
  borderLight: '#C8E6C9', // Light green borders
  cardsContainerBackground: '#F1F8E9', // Container background
  success: '#4CAF50', // Success green
  warning: '#FF9800', // Orange warning
  error: '#F44336', // Red error
  info: '#2196F3', // Blue info
  // Additional colors for smooth transitions
  gradientStart: '#E8F5E8',
  gradientEnd: '#F1F8E9',
  accent: '#66BB6A', // Accent green
  surface: '#FAFAFA', // Surface color
};

// Tenant ID to theme colors mapping
const tenantThemeMap = {
  [TENANT_IDS.CARAVAN]: caravanColors,
  // Add more tenant theme mappings here as needed
  // [TENANT_IDS.TMS_ADMIN]: tmsAdminColors,
  // [TENANT_IDS.SUPER_ADMIN]: superAdminColors,
};

/**
 * Get theme colors for a tenant based on tenantId
 * All users of the same tenant get the same theme colors regardless of role
 * @param {number|string} tenantIdOrEmail - The tenant ID (number) or email (for backward compatibility, will get tenantId from localStorage)
 * @returns {object} Theme colors object
 */
export const getTenantColors = (tenantIdOrEmail) => {
  // If it's a number, treat it as tenantId
  let tenantId = typeof tenantIdOrEmail === 'number' ? tenantIdOrEmail : null;
  
  // If not a number, try to get tenantId from localStorage
  if (!tenantId) {
    const storedTenantId = localStorage.getItem('tenantId');
    if (storedTenantId) {
      tenantId = parseInt(storedTenantId, 10);
    }
  }
  
  if (tenantId && tenantThemeMap[tenantId]) {
    return tenantThemeMap[tenantId];
  }
  return defaultColors;
};

export const getTenantBackgroundColor = (tenantId) => getTenantColors(tenantId).background;
export const getTenantCardBackgroundColor = (tenantId) => getTenantColors(tenantId).cardBackground;
export const getTenantPrimaryColor = (tenantId) => getTenantColors(tenantId).primary;

// Tenant ID to logo mapping
const tenantLogoMap = {
  [TENANT_IDS.CARAVAN]: caravanLogo,
  // Add more tenant logo mappings here as needed
  // [TENANT_IDS.TMS_ADMIN]: tmsAdminLogo,
  // [TENANT_IDS.SUPER_ADMIN]: superAdminLogo,
};

/**
 * Get logo for a tenant based on tenantId
 * All users of the same tenant get the same logo regardless of role
 * @param {number|string} tenantIdOrEmail - The tenant ID (number) or email (for backward compatibility, will get tenantId from localStorage)
 * @returns {string} Logo image path
 */
export const getTenantLogo = (tenantIdOrEmail) => {
  // If it's a number, treat it as tenantId
  let tenantId = typeof tenantIdOrEmail === 'number' ? tenantIdOrEmail : null;
  
  // If not a number, try to get tenantId from localStorage
  if (!tenantId) {
    const storedTenantId = localStorage.getItem('tenantId');
    if (storedTenantId) {
      tenantId = parseInt(storedTenantId, 10);
    }
  }
  
  if (tenantId && tenantLogoMap[tenantId]) {
    return tenantLogoMap[tenantId];
  }
  return logo; // Default logo
};


// Tenant ID to name mapping
const tenantNameMap = {
  [TENANT_IDS.CARAVAN]: 'Caravan Fresh',
  [TENANT_IDS.TMS_ADMIN]: 'TMS Admin',
  [TENANT_IDS.SUPER_ADMIN]: 'Super Admin', 
};

/**
 * Get name for a tenant based on tenantId
 * All users of the same tenant get the same Name regardless of role
 * @param {number|string} tenantIdOrEmail - The tenant ID (number) or email (for backward compatibility, will get tenantId from localStorage)
 * @returns {string} Tenant Name
 */
export const getTenantName = (tenantIdOrEmail) => {
  // If it's a number, treat it as tenantId
  let tenantId = typeof tenantIdOrEmail === 'number' ? tenantIdOrEmail : null;
  
  // If not a number, try to get tenantId from localStorage
  if (!tenantId) {
    const storedTenantId = localStorage.getItem('tenantId');
    if (storedTenantId) {
      tenantId = parseInt(storedTenantId, 10);
    }
  }
  
  if (tenantId && tenantNameMap[tenantId]) {
    return tenantNameMap[tenantId];
  }
  return 'TMS'; // Default Name
};


