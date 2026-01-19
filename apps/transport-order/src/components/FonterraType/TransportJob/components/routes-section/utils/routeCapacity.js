import { calculateTotalPackageQty } from '../../../../../../utils/transportOrderUtils';

/**
 * Helper functions for checking route capacity
 */

/**
 * Helper function to check if a route is overloaded (capacity exceeded)
 */
export const isRouteOverloaded = (route) => {
  // Get transport orders from the route
  let transportOrders = [];
  if (route.transportJobDTO?.transportOrders) {
    transportOrders = route.transportJobDTO.transportOrders;
  } else if (route.transportOrderDTOS) {
    transportOrders = route.transportOrderDTOS;
  } else if (route.transportOrders) {
    transportOrders = route.transportOrders;
  }

  // Calculate total package quantity for this route
  const totalItems = calculateTotalPackageQty(transportOrders);

  // Get route capacity (same logic as RouteScheduleCard component)
  const capacity =
    route.vehicleCapacity ??
    route.transportJobDTO?.vehicleCapacity ??
    route.capacity ??
    route.vehicle?.capacity;

  // Check if route is overloaded (capacity exceeded)
  // Only check if we have valid capacity data and it's not 'N/A'
  if (
    capacity !== undefined &&
    capacity !== null &&
    capacity !== 'N/A' &&
    capacity > 0
  ) {
    const filledPercentage = (totalItems / capacity) * 100;
    return filledPercentage > 100;
  }

  return false; // If no valid capacity data, assume not overloaded
};

/**
 * Helper function to check if any route is overloaded (capacity exceeded)
 */
export const hasOverloadedRoutes = (routes, tempRoutes) => {
  // Check both permanent routes and temporary routes
  const allRoutesToCheck = [
    ...(Array.isArray(routes) ? routes : []),
    ...(Array.isArray(tempRoutes) ? tempRoutes : []),
  ];

  return allRoutesToCheck.some((route) => isRouteOverloaded(route));
};

/**
 * Helper function to check if any selected route is overloaded (capacity exceeded)
 */
export const hasSelectedOverloadedRoutes = (routes, selectedScheduleIds, getScheduleId) => {
  if (selectedScheduleIds.size === 0) {
    return false;
  }

  // Check only selected permanent routes (not temporary routes)
  const selectedRoutesToCheck = routes.filter((route) => {
    const scheduleId = getScheduleId(route);
    return scheduleId !== null && selectedScheduleIds.has(scheduleId);
  });

  return selectedRoutesToCheck.some((route) => isRouteOverloaded(route));
};

