/**
 * Tenant-based theme utility - shared across all micro-frontend apps
 */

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

// Caravan admin colors - Enhanced with sophisticated green tones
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

export const getTenantColors = (email) => {
  if (email === 'caravanadmin@gmail.com') return caravanColors;
  return defaultColors;
};

export const getTenantBackgroundColor = (email) => getTenantColors(email).background;
export const getTenantCardBackgroundColor = (email) => getTenantColors(email).cardBackground;
export const getTenantPrimaryColor = (email) => getTenantColors(email).primary;


