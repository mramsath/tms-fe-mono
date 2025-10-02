/**
 * Utility functions for managing temporary route schedules in local storage
 */

const TEMP_ROUTES_KEY = 'tms_temp_route_schedules';

// Generate a unique temporary ID for routes
const generateTempId = () => {
  return `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Store temporary route schedules for a specific date (replaces all existing routes for that date)
 * @param {Array} routes - Array of route schedule objects
 * @param {Date} date - Target date for the routes
 */
export const storeTempRoutes = (routes, date) => {
  try {
    const dateString = date.toISOString().split('T')[0];
    const existingData = getTempRoutesData();
    
    // Add temp IDs and mark as temporary
    const routesWithTempIds = routes.map(route => ({
      ...route,
      tempId: generateTempId(),
      isTemporary: true,
      routeDate: dateString
    }));
    
    existingData[dateString] = routesWithTempIds;
    
    localStorage.setItem(TEMP_ROUTES_KEY, JSON.stringify(existingData));
    console.log('Stored temporary routes for date:', dateString, routesWithTempIds);
    
    return routesWithTempIds;
  } catch (error) {
    console.error('Error storing temporary routes:', error);
    return [];
  }
};

/**
 * Append temporary route schedules to existing ones for a specific date
 * @param {Array} routes - Array of route schedule objects to add
 * @param {Date} date - Target date for the routes
 * @param {Array} duplicateRouteNames - Array of route names that should be replaced if they exist
 * @returns {Array} All temporary routes for the date after appending
 */
export const appendTempRoutes = (routes, date, duplicateRouteNames = []) => {
  try {
    const dateString = date.toISOString().split('T')[0];
    const existingData = getTempRoutesData();
    const existingRoutes = existingData[dateString] || [];
    
    console.log('Appending temporary routes for date:', dateString);
    console.log('New routes to add:', routes.length);
    console.log('Existing routes before append:', existingRoutes.length);
    console.log('Duplicates to replace:', duplicateRouteNames);
    
    // Add temp IDs and mark as temporary for new routes
    const newRoutesWithTempIds = routes.map(route => ({
      ...route,
      tempId: generateTempId(),
      isTemporary: true,
      routeDate: dateString
    }));
    
    // If duplicates specified, remove existing routes with those names
    let filteredExistingRoutes = existingRoutes;
    if (duplicateRouteNames.length > 0) {
      filteredExistingRoutes = existingRoutes.filter(existingRoute => {
        const routeName = existingRoute.routeName || existingRoute.name;
        const shouldRemove = duplicateRouteNames.includes(routeName);
        if (shouldRemove) {
          console.log(`Removing existing duplicate route: ${routeName}`);
        }
        return !shouldRemove;
      });
      console.log(`Removed ${existingRoutes.length - filteredExistingRoutes.length} duplicate routes`);
    }
    
    // Combine filtered existing routes with new routes
    const allRoutes = [...filteredExistingRoutes, ...newRoutesWithTempIds];
    
    // Store the combined routes
    existingData[dateString] = allRoutes;
    localStorage.setItem(TEMP_ROUTES_KEY, JSON.stringify(existingData));
    
    console.log('Successfully appended temporary routes:');
    console.log(`- Previous count: ${existingRoutes.length}`);
    console.log(`- New routes added: ${newRoutesWithTempIds.length}`);
    console.log(`- Final count: ${allRoutes.length}`);
    
    return allRoutes;
  } catch (error) {
    console.error('Error appending temporary routes:', error);
    return [];
  }
};

/**
 * Get temporary route schedules for a specific date
 * @param {Date} date - Date to get routes for
 * @returns {Array} Array of temporary route schedules
 */
export const getTempRoutes = (date) => {
  try {
    const dateString = date.toISOString().split('T')[0];
    const data = getTempRoutesData();
    return data[dateString] || [];
  } catch (error) {
    console.error('Error getting temporary routes:', error);
    return [];
  }
};

/**
 * Get all temporary routes data from localStorage
 * @returns {Object} Object with date strings as keys and route arrays as values
 */
const getTempRoutesData = () => {
  try {
    const data = localStorage.getItem(TEMP_ROUTES_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error parsing temporary routes data:', error);
    return {};
  }
};

/**
 * Clear temporary route schedules for a specific date
 * @param {Date} date - Date to clear routes for
 */
export const clearTempRoutes = (date) => {
  try {
    const dateString = date.toISOString().split('T')[0];
    const existingData = getTempRoutesData();
    
    delete existingData[dateString];
    
    localStorage.setItem(TEMP_ROUTES_KEY, JSON.stringify(existingData));
    console.log('Cleared temporary routes for date:', dateString);
  } catch (error) {
    console.error('Error clearing temporary routes:', error);
  }
};

/**
 * Clear all temporary route schedules
 */
export const clearAllTempRoutes = () => {
  try {
    localStorage.removeItem(TEMP_ROUTES_KEY);
    console.log('Cleared all temporary routes');
  } catch (error) {
    console.error('Error clearing all temporary routes:', error);
  }
};

/**
 * Check if there are temporary routes for today
 * @returns {boolean} True if there are temporary routes for today
 */
export const hasTempRoutesForToday = () => {
  const todayRoutes = getTempRoutes(new Date());
  return todayRoutes.length > 0;
};

/**
 * Get temporary routes for today
 * @returns {Array} Array of temporary route schedules for today
 */
export const getTempRoutesForToday = () => {
  return getTempRoutes(new Date());
};

/**
 * Update a temporary route's transport orders
 * @param {string} tempId - Temporary route ID
 * @param {Array} transportIds - New transport order IDs
 * @param {Date} date - Date of the route
 */
export const updateTempRouteTransportIds = (tempId, transportIds, date, transportOrders = null) => {
  try {
    const dateString = date.toISOString().split('T')[0];
    const existingData = getTempRoutesData();
    
    if (existingData[dateString]) {
      const routeIndex = existingData[dateString].findIndex(route => route.tempId === tempId);
      if (routeIndex !== -1) {
        console.log(`Updating temp route ${tempId} with transport IDs:`, transportIds);
        console.log(`Transport orders provided:`, transportOrders?.length || 'none');
        
        // Update transportIds array directly
        existingData[dateString][routeIndex].transportIds = transportIds;
        
        // Update transport orders in both possible locations
        if (transportOrders && Array.isArray(transportOrders)) {
          // If transport order objects are provided, use them
          existingData[dateString][routeIndex].transportOrderDTOS = transportOrders;
          
          if (existingData[dateString][routeIndex].transportJobDTO) {
            existingData[dateString][routeIndex].transportJobDTO.transportOrders = transportOrders;
            existingData[dateString][routeIndex].transportJobDTO.transportIds = transportIds;
          }
        } else {
          // If only IDs are provided, just update the ID arrays
          if (existingData[dateString][routeIndex].transportJobDTO) {
            existingData[dateString][routeIndex].transportJobDTO.transportIds = transportIds;
          }
        }
        
        localStorage.setItem(TEMP_ROUTES_KEY, JSON.stringify(existingData));
        console.log('Successfully updated temporary route transport data:', {
          tempId,
          transportIds,
          hasTransportOrders: !!transportOrders
        });
      } else {
        console.error('Temporary route not found for update:', tempId);
      }
    } else {
      console.error('No temporary routes found for date:', dateString);
    }
  } catch (error) {
    console.error('Error updating temporary route transport IDs:', error);
  }
};

/**
 * Remove a temporary route
 * @param {string} tempId - Temporary route ID
 * @param {Date} date - Date of the route
 */
export const removeTempRoute = (tempId, date) => {
  try {
    const dateString = date.toISOString().split('T')[0];
    const existingData = getTempRoutesData();
    
    if (existingData[dateString]) {
      existingData[dateString] = existingData[dateString].filter(route => route.tempId !== tempId);
      localStorage.setItem(TEMP_ROUTES_KEY, JSON.stringify(existingData));
      console.log('Removed temporary route:', tempId);
    }
  } catch (error) {
    console.error('Error removing temporary route:', error);
  }
};

/**
 * Replace specific temporary routes by route names with new routes
 * @param {Array} newRoutes - Array of new route schedule objects
 * @param {Array} routeNamesToReplace - Array of route names to replace
 * @param {Date} date - Target date for the routes
 * @returns {Array} All temporary routes for the date after replacement
 */
export const replaceTempRoutesByName = (newRoutes, routeNamesToReplace, date) => {
  try {
    const dateString = date.toISOString().split('T')[0];
    const existingData = getTempRoutesData();
    const existingRoutes = existingData[dateString] || [];
    
    console.log('Replacing specific temporary routes by name for date:', dateString);
    console.log('Route names to replace:', routeNamesToReplace);
    console.log('New routes:', newRoutes.length);
    
    // Filter out routes with names to be replaced
    const filteredExistingRoutes = existingRoutes.filter(existingRoute => {
      const routeName = existingRoute.routeName || existingRoute.name;
      const shouldRemove = routeNamesToReplace.includes(routeName);
      if (shouldRemove) {
        console.log(`Replacing existing route: ${routeName}`);
      }
      return !shouldRemove;
    });
    
    // Add temp IDs and mark as temporary for new routes
    const newRoutesWithTempIds = newRoutes.map(route => ({
      ...route,
      tempId: generateTempId(),
      isTemporary: true,
      routeDate: dateString
    }));
    
    // Combine filtered existing routes with new routes
    const allRoutes = [...filteredExistingRoutes, ...newRoutesWithTempIds];
    
    // Store the updated routes
    existingData[dateString] = allRoutes;
    localStorage.setItem(TEMP_ROUTES_KEY, JSON.stringify(existingData));
    
    console.log('Successfully replaced temporary routes:');
    console.log(`- Routes replaced: ${routeNamesToReplace.length}`);
    console.log(`- New routes added: ${newRoutesWithTempIds.length}`);
    console.log(`- Final count: ${allRoutes.length}`);
    
    return allRoutes;
  } catch (error) {
    console.error('Error replacing temporary routes by name:', error);
    return [];
  }
};