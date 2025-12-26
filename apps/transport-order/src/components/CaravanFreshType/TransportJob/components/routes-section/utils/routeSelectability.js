import { isRouteExecuted, isToday, isPastDate } from './routeHelpers';

/**
 * Helper functions for determining route selectability
 */

/**
 * Helper function to check if a route is selectable for template creation (past dates only)
 */
export const isRouteSelectableForTemplate = (route, selectedDate) => {
  // Only past date routes can be selected for template creation
  if (!isPastDate(selectedDate)) {
    return false;
  }

  // For past dates: all routes are selectable for template creation, including executed ones
  return true;
};

/**
 * Helper function to check if a permanent route is selectable (considers date context)
 */
export const isPermanentRouteSelectable = (route, selectedDate) => {
  // Don't allow selection of temporary routes
  if (route.isTemporary || route.tempId) {
    return false;
  }

  // Check if route has been executed using API response
  const isExecuted = isRouteExecuted(route);

  // For TODAY, TOMORROW, and FUTURE dates: executed routes cannot be selected (for execution/deletion)
  // For PAST dates: executed routes CAN be selected (for template use)
  if (isExecuted && !isPastDate(selectedDate)) {
    return false;
  }

  return true;
};

/**
 * Get selectable route schedule IDs for template creation (past dates)
 */
export const getSelectableRouteScheduleIdsForTemplate = (routes, selectedDate) => {
  return routes
    .filter((route) => isRouteSelectableForTemplate(route, selectedDate))
    .map((route) => {
      if (route.isTemporary && route.tempId) {
        return route.tempId;
      }
      return route.id || route.scheduleId || null;
    })
    .filter((scheduleId) => scheduleId !== null);
};

/**
 * Get permanent route schedule IDs that can be selected for execution/deletion
 */
export const getSelectablePermanentRouteIds = (routes, selectedDate) => {
  return routes
    .filter((route) => isPermanentRouteSelectable(route, selectedDate))
    .map((route) => {
      if (route.isTemporary && route.tempId) {
        return route.tempId;
      }
      return route.id || route.scheduleId || null;
    })
    .filter((scheduleId) => scheduleId !== null);
};

/**
 * Get selectable temporary route IDs
 */
export const getSelectableTempRouteIds = (tempRoutes) => {
  return tempRoutes
    .filter((tempRoute) => tempRoute.tempId) // Only temporary routes with tempId
    .map((tempRoute) => tempRoute.tempId)
    .filter((tempId) => tempId !== null);
};

/**
 * Check if all selectable routes are selected (for template creation)
 */
export const isAllTemplateSelected = (routes, selectedScheduleIds, selectedDate) => {
  const selectableIds = getSelectableRouteScheduleIdsForTemplate(routes, selectedDate);
  return (
    selectableIds.length > 0 &&
    selectableIds.every((id) => selectedScheduleIds.has(id))
  );
};

/**
 * Check if all permanent routes are selected
 */
export const isAllPermanentSelected = (routes, selectedScheduleIds, selectedDate) => {
  const selectableIds = getSelectablePermanentRouteIds(routes, selectedDate);
  return (
    selectableIds.length > 0 &&
    selectableIds.every((id) => selectedScheduleIds.has(id))
  );
};

/**
 * Check if all temporary routes are selected
 */
export const isAllTempSelected = (tempRoutes, selectedTempRouteIds) => {
  const selectableIds = getSelectableTempRouteIds(tempRoutes);
  return (
    selectableIds.length > 0 &&
    selectableIds.every((id) => selectedTempRouteIds.has(id))
  );
};

