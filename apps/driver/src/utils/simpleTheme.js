/**
 * Simple theme utility for driver app - checks email and returns colors
 * No hooks, no complex logic, just conditional colors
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
  // Additional properties components expect
  backgroundTertiary: '#F7F7F7',
  shadowLight: 'rgba(0, 0, 0, 0.1)',
  textMuted: '#CACACA',
  hover: '#DDEDFF',
  borderLight: '#cacaca',
  // New property for cards container background
  cardsContainerBackground: '#ffffff', // White background for default theme
};

// Caravan admin colors
const caravanColors = {
  primary: '#007719',
  background: '#f8f3e0', // Main page background (light cream)
  headerBackground: '#e0eee3', // Header background (light green)
  cardBackground: '#ffffff', // Card background (white) - different from page background
  textPrimary: '#007719',
  borderColor: '#6cd682',
  shadow: 'rgba(0, 119, 25, 0.15)',
  // Additional properties components expect
  backgroundTertiary: '#f0f8f2', // Light green background for caravan admin theme
  shadowLight: 'rgba(0, 119, 25, 0.1)', // Use caravan shadow
  textMuted: '#6cd682', // Use caravan light green
  hover: 'rgba(108, 214, 130, 0.08)', // Use caravan hover
  borderLight: '#e0eee3', // Use caravan light border
  // New property for cards container background
  cardsContainerBackground: '#f0f8f2', // Light green background for cards container
};

// Simple function to get colors based on email
export const getSimpleColors = (email) => {
  if (email === 'caravanadmin@gmail.com') {
    return caravanColors;
  }
  return defaultColors;
};

// Simple function to get background color
export const getBackgroundColor = (email) => {
  return getSimpleColors(email).background;
};

// Simple function to get card background color
export const getCardBackgroundColor = (email) => {
  return getSimpleColors(email).cardBackground;
};

// Simple function to get primary color
export const getPrimaryColor = (email) => {
  return getSimpleColors(email).primary;
};
