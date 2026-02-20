/**
 * Utility functions for matching transport orders to route schedules based on branch IDs
 */

/**
 * Get transport orders that match the branch IDs of a route schedule
 * @param {Array} availableOrders - All available transport orders from outlets
 * @param {Array} routeBranches - Array of branch objects from the route
 * @returns {Array} Array of matching transport orders
 */

const getOrderScheduleTime = (order) => {
  if (!order?.earliestDeliveryDate) return null;

  const date = new Date(order.earliestDeliveryDate);
  const hour = date.getHours(); // local time (use getUTCHours if needed)

  if (hour < 12) return 'MORNING';
  return 'EVENING';
};

export const getOrdersForRouteBranches = (
  availableOrders,
  routeBranches,
  routeScheduleTime
) => {
  if (
    !Array.isArray(availableOrders) ||
    !Array.isArray(routeBranches) ||
    !routeScheduleTime
  ) {
    return [];
  }

  const routeBranchIds = routeBranches
    .map((b) => b.id || b.branchId)
    .filter(Boolean);

  if (!routeBranchIds.length) return [];

  return availableOrders.filter((order) => {
    const orderBranchId = order.branchId || order.deliveryLocationId;
    if (!routeBranchIds.includes(orderBranchId)) return false;

    const orderSchedule = getOrderScheduleTime(order);
    return orderSchedule === routeScheduleTime;
  });
};

/**
 * Get count of orders for each branch in a route
 * @param {Array} availableOrders - All available transport orders from outlets
 * @param {Array} routeBranches - Array of branch objects from the route
 * @returns {Object} Object with branch IDs as keys and order counts as values
 */
export const getOrderCountsByBranch = (availableOrders, routeBranches) => {
  if (
    !availableOrders ||
    !Array.isArray(availableOrders) ||
    !routeBranches ||
    !Array.isArray(routeBranches)
  ) {
    return {};
  }

  const branchOrderCounts = {};

  // Initialize all branch IDs with 0 count
  routeBranches.forEach((branch) => {
    const branchId = branch.id || branch.branchId;
    if (branchId) {
      branchOrderCounts[branchId] = 0;
    }
  });

  // Count orders for each branch
  availableOrders.forEach((order) => {
    const orderBranchId = order.branchId || order.deliveryLocationId;
    if (
      Object.prototype.hasOwnProperty.call(branchOrderCounts, orderBranchId)
    ) {
      branchOrderCounts[orderBranchId]++;
    }
  });

  return branchOrderCounts;
};

/**
 * Auto-populate route schedule with matching orders from outlets
 * @param {Object} route - Route schedule object
 * @param {Array} availableOrders - All available transport orders from outlets
 * @returns {Object} Updated route with matching transport orders
 */
export const populateRouteWithMatchingOrders = (route, availableOrders) => {
  if (!route || !availableOrders || !Array.isArray(availableOrders)) {
    return route;
  }

  const routeBranches = route.branches || route.branchLocations || [];
  const matchingOrders = getOrdersForRouteBranches(
    availableOrders,
    routeBranches
  );

  // Update the route with matching orders
  const updatedRoute = {
    ...route,
    transportOrderDTOS: matchingOrders,
    // Also update nested structure if present
    transportJobDTO: route.transportJobDTO
      ? {
          ...route.transportJobDTO,
          transportOrders: matchingOrders,
        }
      : undefined,
  };

  return updatedRoute;
};

/**
 * Get branch information with order counts for display
 * @param {Array} routeBranches - Array of branch objects from the route
 * @param {Array} availableOrders - All available transport orders from outlets
 * @returns {Array} Array of branch objects with order counts
 */
export const getBranchesWithOrderCounts = (routeBranches, availableOrders) => {
  if (!routeBranches || !Array.isArray(routeBranches)) {
    return [];
  }

  const orderCounts = getOrderCountsByBranch(availableOrders, routeBranches);

  return routeBranches.map((branch) => ({
    ...branch,
    orderCount: orderCounts[branch.id || branch.branchId] || 0,
  }));
};
