/**
 * Helper functions for route operations
 */

/**
 * Helper function to check if a route is executed (from API response)
 */
export const isRouteExecuted = (route) => {
  return route.isExecuted === true || route.executed === true;
};

/**
 * Helper function to get schedule ID from route
 */
export const getScheduleId = (route) => {
  if (route.isTemporary && route.tempId) {
    return route.tempId; // Use tempId for temporary routes
  }
  return route.id || route.scheduleId || null;
};

/**
 * Helper function to check if date is today
 */
export const isToday = (date) => {
  const today = new Date();
  return date.toDateString() === today.toDateString();
};

/**
 * Helper function to check if the current date is a past date
 */
export const isPastDate = (date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const compareDate = new Date(date);
  compareDate.setHours(0, 0, 0, 0);

  return compareDate < today;
};

/**
 * Helper function to check if the current date is a future date
 */
export const isFutureDate = (date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const compareDate = new Date(date);
  compareDate.setHours(0, 0, 0, 0);

  return compareDate > today;
};

/**
 * Helper function to check if date is tomorrow
 */
export const isTomorrow = (date) => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  const compareDate = new Date(date);
  compareDate.setHours(0, 0, 0, 0);

  return compareDate.getTime() === tomorrow.getTime();
};

/**
 * Get route name helper
 */
export const getRouteName = (route) => {
  const routeId =
    route.routeId ||
    route.transportJobDTO?.routeId ||
    route.transportJobDTO?.id ||
    route.id;
  return (
    route.routeDTO?.routeName ||
    route.name ||
    route.routeName ||
    `Route ${routeId}`
  );
};

/**
 * Helper function to get previous week's date (same day of week, 7 days ago)
 */
export const getPreviousWeekDate = (date) => {
  const previousWeek = new Date(date);
  previousWeek.setDate(previousWeek.getDate() - 7);
  return previousWeek;
};

/**
 * Helper function to format date for display (e.g., "Nov 5th")
 */
export const formatDateForDisplay = (date) => {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = monthNames[date.getMonth()];
  const day = date.getDate();
  
  // Add ordinal suffix (st, nd, rd, th)
  const getOrdinalSuffix = (day) => {
    if (day > 3 && day < 21) return 'th';
    switch (day % 10) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  };
  
  return `${month} ${day}${getOrdinalSuffix(day)}`;
};

