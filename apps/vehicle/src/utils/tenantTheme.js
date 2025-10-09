/**
 * Tenant-based theme utility for vehicle app - checks email and returns colors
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
  hover: '#DDEDFF',
  borderLight: '#cacaca',
  cardsContainerBackground: '#ffffff',
};

// Caravan admin colors
const caravanColors = {
  primary: '#007719',
  background: '#f8f3e0',
  headerBackground: '#e0eee3',
  cardBackground: '#ffffff',
  textPrimary: '#007719',
  borderColor: '#6cd682',
  shadow: 'rgba(0, 119, 25, 0.15)',
  backgroundTertiary: '#e0eee3',
  shadowLight: 'rgba(0, 119, 25, 0.1)',
  textMuted: '#6cd682',
  hover: 'rgba(108, 214, 130, 0.08)',
  borderLight: '#e0eee3',
  cardsContainerBackground: '#e0eee3',
};

export const getTenantColors = (email) => {
  if (email === 'caravanadmin@gmail.com') return caravanColors;
  return defaultColors;
};

export const getTenantBackgroundColor = (email) => getTenantColors(email).background;
export const getTenantCardBackgroundColor = (email) => getTenantColors(email).cardBackground;
export const getTenantPrimaryColor = (email) => getTenantColors(email).primary;


