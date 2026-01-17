import { formatDateForAPI } from '../../../../../../utils/dateUtils';
import {
  getTempRoutes,
  removeTempRoute,
} from '../../../../../../utils/tempRouteStorage';
import {
  deleteRouteSchedulesInBatch,
  createRouteScheduleTemplates,
  processJobInBulkForTemp,
} from '../../../../../../services/CaravanFreshType/RouteService';
import { isRouteExecuted, isToday } from '../utils/routeHelpers';
import { getOrdersForRouteBranches } from '../../../../../../utils/routeOrderMatching';
import { debugBranchExtraction } from '../../../../../../utils/debugBranchExtraction';

/**
 * Check for duplicate routes for a target date
 * @param {Array} selectedRoutes - Routes selected for template creation
 * @param {Date} targetDate - Target date to check for duplicates
 * @param {Date} outletSelectedDate - Outlet section's selected date
 * @param {Date} selectedDate - Currently selected date in routes section
 * @param {Array} routes - Current routes array
 * @param {Array} tempRoutes - Current temporary routes array
 * @param {Array} todaysRoutes - Cached today's routes
 * @returns {Object} Duplicate check result
 */
export const checkForDuplicateRoutes = (
  selectedRoutes,
  targetDate = null,
  outletSelectedDate,
  selectedDate,
  routes,
  tempRoutes,
  todaysRoutes
) => {
  // Use outlet section's date if provided, otherwise fall back to today
  const target = targetDate || outletSelectedDate || new Date();

  // Get route names from selected routes for comparison
  const selectedRouteNames = selectedRoutes.map((route) => {
    const routeName =
      route.routeDTO?.routeName ||
      route.name ||
      route.routeName ||
      `Route ${route.id}`;
    return routeName;
  });

  // Get all existing route names for target date (both temp routes and permanent routes)
  const targetDateString = formatDateForAPI(target);
  let existingRouteNames = [];
  const executedRouteNames = []; // Track executed routes separately

  // 1. Check existing temporary routes stored in localStorage for target date
  const existingTempRoutesFromStorage = getTempRoutes(target);
  const tempRouteNamesFromStorage = existingTempRoutesFromStorage.map(
    (tempRoute) => {
      const routeName =
        tempRoute.routeDTO?.routeName ||
        tempRoute.name ||
        tempRoute.routeName ||
        `Route ${tempRoute.id}`;
      return routeName;
    }
  );

  // 2. Check current temporary routes state if we're viewing the target date
  let tempRouteNamesFromState = [];
  const selectedDateString = formatDateForAPI(selectedDate);
  if (selectedDateString === targetDateString && Array.isArray(tempRoutes)) {
    tempRouteNamesFromState = tempRoutes.map((tempRoute) => {
      const routeName =
        tempRoute.routeDTO?.routeName ||
        tempRoute.name ||
        tempRoute.routeName ||
        `Route ${tempRoute.id}`;
      return routeName;
    });
  }

  // 3. Check permanent routes for target date
  let permanentRouteNames = [];

  // Get routes for the target date
  let targetDatePermanentRoutes = [];
  if (selectedDateString === targetDateString && Array.isArray(routes)) {
    // We're currently viewing the target date, use current routes
    targetDatePermanentRoutes = routes.filter((route) => !route.isTemporary);
  } else if (isToday(target) && todaysRoutes && Array.isArray(todaysRoutes)) {
    // We're viewing a different date but target is today, use cached today's routes
    targetDatePermanentRoutes = todaysRoutes;
  } else {
    // Need to filter routes by target date from current routes
    targetDatePermanentRoutes = (routes || []).filter((route) => {
      if (route.isTemporary) return false;
      const routeDate =
        route.routeDate ||
        route.transportJobDTO?.routeDate ||
        route.routeDTO?.routeDate ||
        route.date;
      if (!routeDate) return false;
      const routeDateString = formatDateForAPI(new Date(routeDate));
      return routeDateString === targetDateString;
    });
  }

  // Extract route names from target date's permanent routes and check for executed routes
  if (targetDatePermanentRoutes.length > 0) {
    permanentRouteNames = targetDatePermanentRoutes.map((route) => {
      const routeName =
        route.routeDTO?.routeName ||
        route.name ||
        route.routeName ||
        `Route ${route.id}`;
      return routeName;
    });

    // Check for executed routes among permanent routes
    targetDatePermanentRoutes.forEach((route) => {
      if (isRouteExecuted(route)) {
        const routeName =
          route.routeDTO?.routeName ||
          route.name ||
          route.routeName ||
          `Route ${route.id}`;
        executedRouteNames.push(routeName);
      }
    });
  }

  // Combine all existing route names for target date (remove duplicates)
  const allTempNames = [
    ...tempRouteNamesFromStorage,
    ...tempRouteNamesFromState,
  ];
  const uniqueTempNames = [...new Set(allTempNames)];
  existingRouteNames = [...uniqueTempNames, ...permanentRouteNames];

  // Find duplicates
  const duplicateNames = existingRouteNames.filter((existingName) =>
    selectedRouteNames.includes(existingName)
  );

  // Check if any duplicates are executed routes
  const executedDuplicates = duplicateNames.filter((duplicateName) =>
    executedRouteNames.includes(duplicateName)
  );

  // Get non-executed duplicates (regular duplicates that can be overridden)
  const nonExecutedDuplicates = duplicateNames.filter(
    (duplicateName) => !executedRouteNames.includes(duplicateName)
  );

  return {
    hasDuplicates: duplicateNames.length > 0,
    duplicateNames: nonExecutedDuplicates, // Only show non-executed duplicates in regular section
    duplicateCount: nonExecutedDuplicates.length,
    hasExecutedDuplicates: executedDuplicates.length > 0,
    executedDuplicates: executedDuplicates,
  };
};

/**
 * Delete existing duplicate routes for a target date and capture their transport orders
 * @param {Array} duplicateRouteNames - Names of duplicate routes to delete
 * @param {Date} targetDate - Target date
 * @param {Date} selectedDate - Currently selected date
 * @param {Array} routes - Current routes array
 * @param {Array} todaysRoutes - Cached today's routes
 * @param {Function} setRoutes - State setter for routes
 * @param {Function} setTodaysRoutes - State setter for today's routes
 * @param {Function} setTempRoutes - State setter for temp routes
 * @returns {Object} Captured transport orders keyed by route name
 */
export const deleteDuplicateRoutesForTargetDate = async (
  duplicateRouteNames,
  targetDate,
  selectedDate,
  routes,
  todaysRoutes,
  setRoutes,
  setTodaysRoutes,
  setTempRoutes
) => {
  try {
    const target = new Date(targetDate);

    // Object to store captured transport orders from deleted routes, keyed by route name
    const capturedTransportOrders = {};

    // 1. Delete permanent route schedules that match the duplicate names for the target date
    const permanentRoutesToDelete = [];

    // Get routes for the target date
    const targetDateString = formatDateForAPI(target);
    let targetDatePermanentRoutes = [];

    // Check if we're currently viewing the target date
    const selectedDateString = formatDateForAPI(selectedDate);
    if (selectedDateString === targetDateString && Array.isArray(routes)) {
      targetDatePermanentRoutes = routes.filter((route) => !route.isTemporary);
    } else {
      // Need to fetch routes for the target date
      // For now, we'll check routes that match the target date from current routes
      targetDatePermanentRoutes = (routes || []).filter((route) => {
        if (route.isTemporary) return false;
        const routeDate =
          route.routeDate ||
          route.transportJobDTO?.routeDate ||
          route.routeDTO?.routeDate ||
          route.date;
        if (!routeDate) return false;
        const routeDateString = formatDateForAPI(new Date(routeDate));
        return routeDateString === targetDateString;
      });
    }

    // Find permanent routes to delete by matching route names (but exclude executed routes)
    // Also capture their transport orders before deletion
    for (const route of targetDatePermanentRoutes) {
      const routeName =
        route.routeDTO?.routeName ||
        route.name ||
        route.routeName ||
        `Route ${route.id}`;
      if (duplicateRouteNames.includes(routeName)) {
        // Don't delete executed routes
        if (!isRouteExecuted(route)) {
          const scheduleId = route.id || route.scheduleId;
          if (scheduleId) {
            permanentRoutesToDelete.push(scheduleId);

            // Capture transport orders from this route before deletion
            const transportOrders =
              route.transportJobDTO?.transportOrders ||
              route.transportOrderDTOS ||
              route.transportOrders ||
              [];
            if (transportOrders.length > 0) {
              capturedTransportOrders[routeName] = transportOrders;
            }
          }
        }
      }
    }

    // Delete permanent route schedules using bulk delete API
    if (permanentRoutesToDelete.length > 0) {
      await deleteRouteSchedulesInBatch(permanentRoutesToDelete);

      // Update local routes state by removing deleted routes if we're viewing the target date
      if (selectedDateString === targetDateString && setRoutes) {
        setRoutes((prevRoutes) =>
          prevRoutes.filter((route) => {
            const scheduleId = route.id || route.scheduleId;
            return !permanentRoutesToDelete.includes(scheduleId);
          })
        );
      }

      // Update cached today's routes if available and target is today
      if (isToday(target) && todaysRoutes && setTodaysRoutes) {
        setTodaysRoutes((prevTodaysRoutes) =>
          prevTodaysRoutes.filter((route) => {
            const scheduleId = route.id || route.scheduleId;
            return !permanentRoutesToDelete.includes(scheduleId);
          })
        );
      }
    }

    // 2. Delete temporary routes from localStorage that match the duplicate names
    // Also capture their transport orders before deletion
    const existingTempRoutes = getTempRoutes(target);
    const tempRoutesToKeep = existingTempRoutes.filter((tempRoute) => {
      const routeName =
        tempRoute.routeDTO?.routeName ||
        tempRoute.name ||
        tempRoute.routeName ||
        `Route ${tempRoute.id}`;

      // Capture transport orders from temporary routes being deleted
      if (duplicateRouteNames.includes(routeName)) {
        const transportOrders =
          tempRoute.transportJobDTO?.transportOrders ||
          tempRoute.transportOrderDTOS ||
          tempRoute.transportOrders ||
          [];
        if (transportOrders.length > 0) {
          // If we already captured orders from a permanent route with same name, merge them
          if (capturedTransportOrders[routeName]) {
            // Merge and deduplicate by order ID
            const existingIds = new Set(
              capturedTransportOrders[routeName].map((o) => o.id)
            );
            const newOrders = transportOrders.filter(
              (o) => !existingIds.has(o.id)
            );
            capturedTransportOrders[routeName] = [
              ...capturedTransportOrders[routeName],
              ...newOrders,
            ];
          } else {
            capturedTransportOrders[routeName] = transportOrders;
          }
        }
        return false; // Exclude this temp route
      }
      return true; // Keep this temp route
    });

    if (existingTempRoutes.length > tempRoutesToKeep.length) {
      // Store the filtered temporary routes back to localStorage
      const dateKey = formatDateForAPI(target);
      if (tempRoutesToKeep.length > 0) {
        localStorage.setItem(
          `tempRoutes_${dateKey}`,
          JSON.stringify(tempRoutesToKeep)
        );
      } else {
        localStorage.removeItem(`tempRoutes_${dateKey}`);
      }

      // Update local temporary routes state if we're viewing the target date
      if (selectedDateString === targetDateString && setTempRoutes) {
        setTempRoutes(tempRoutesToKeep);
      }
    }

    // Return the captured transport orders to be used by the calling function
    return capturedTransportOrders;
  } catch (error) {
    console.error('Error deleting duplicate routes for target date:', error);
    throw error; // Re-throw to be handled by the calling function
  }
};

/**
 * Execute template creation - creates templates and permanent routes
 * @param {Array} selectedRoutes - Selected routes to use as templates
 * @param {Array} duplicateNamesToReplace - Names of duplicate routes to replace
 * @param {Object} params - Configuration parameters
 * @returns {Promise<void>}
 */
export const executeTemplateCreation = async (
  selectedRoutes,
  duplicateNamesToReplace = [],
  params
) => {
  const {
    outletSelectedDate,
    selectedScheduleIds,
    selectedDate,
    availableTransportOrders,
    todaysAssignedTransportOrderIds,
    isToday,
    formatDate,
    formatDateForAPI,
    onDateChange,
    onFetchRoutesByDate,
    onShowSnackbar,
    t,
    setIsUsingTemplate,
    setSelectedScheduleIds,
    existingTargetDateRoutes,
  } = params;

  try {
    // Use outlet section's date if available, otherwise fall back to today
    const targetDate = outletSelectedDate || new Date();
    const targetDateString = formatDateForAPI(targetDate);

    const selectedScheduleIdsArray = Array.from(selectedScheduleIds);

    // Step 1: Create route schedule templates from selected schedules
    await createRouteScheduleTemplates(selectedScheduleIdsArray);

    // Step 2: Delete existing duplicate routes for target date and capture their transport orders
    let capturedTransportOrders = {};
    if (duplicateNamesToReplace.length > 0) {
      // When creating for a future date, we may have an explicit set of
      // existing route schedules for that target date (fetched from backend).
      // Prefer those over the current in-memory routes when deleting duplicates.
      const routesForDeletion = existingTargetDateRoutes || params.routes;

      capturedTransportOrders = await deleteDuplicateRoutesForTargetDate(
        duplicateNamesToReplace,
        targetDate,
        // For deletion, treat the "selected" date as the actual target date
        // so internal logic considers we are operating on that date's context.
        targetDate,
        routesForDeletion,
        params.todaysRoutes,
        params.setRoutes,
        params.setTodaysRoutes,
        params.setTempRoutes
      );
    }

    // Step 3: Enhance selected routes with detailed route information that includes branches
    const routesWithDetails = await Promise.all(
      selectedRoutes.map(async (routeSchedule) => {
        try {
          // Try to get the route ID from the route schedule
          const routeId =
            routeSchedule.routeId ||
            routeSchedule.route?.id ||
            routeSchedule.id;

          if (routeId) {
            // Import getRoute service dynamically
            const { getRoute } = await import(
              '../../../../../../services/CaravanFreshType/RouteService'
            );
            const detailedRoute = await getRoute(routeId);

            // Merge route schedule with detailed route information
            return {
              ...routeSchedule,
              routeDetails: detailedRoute,
              // Ensure we have branch data from detailed route
              branches:
                detailedRoute?.branches ||
                detailedRoute?.branchLocations ||
                routeSchedule.branches ||
                [],
              branchIds:
                detailedRoute?.branchIds ||
                detailedRoute?.branchIDs ||
                (detailedRoute?.branches &&
                  detailedRoute.branches.map((b) => b.id || b.branchId)) ||
                routeSchedule.branchIds ||
                [],
            };
          } else {
            console.warn(
              'No route ID found for route schedule:',
              routeSchedule
            );
            return routeSchedule;
          }
        } catch (error) {
          console.error(
            'Error fetching detailed route info for route schedule:',
            routeSchedule,
            error
          );
          return routeSchedule; // Return original if fetch fails
        }
      })
    );

    // Step 4: Create permanent route schedules directly for target date with auto-populated orders
    // Use outlet section's already-fetched orders (availableTransportOrders) filtered by target date
    const targetDateAvailableOrders = (availableTransportOrders || [])
      .filter((order) => {
        if (!order.deliveryDateFrom) return false;
        const orderDate = new Date(order.deliveryDateFrom);
        const orderDateString = formatDateForAPI(orderDate);
        return orderDateString === targetDateString;
      })
      .filter((order) => {
        // Only exclude already-assigned orders when target date is today
        if (isToday(targetDate)) {
          return !todaysAssignedTransportOrderIds.has(order.id);
        }
        return true;
      });
    console.log(
      `Using ${targetDateAvailableOrders.length} available orders for target date ${targetDateString} from outlet section data`
    );

    const permanentRoutesData = routesWithDetails.map((route) => {
      // Debug branch extraction
      debugBranchExtraction(route);

      // Get route name for matching with captured orders
      const routeName =
        route.routeDTO?.routeName ||
        route.name ||
        route.routeName ||
        `Route ${route.id}`;

      // Get route branches - now should be available from detailed route data
      let routeBranches = [];
      let branchIds = [];

      // First try to use branches that were enhanced from detailed route
      if (
        route.branches &&
        Array.isArray(route.branches) &&
        route.branches.length > 0
      ) {
        routeBranches = route.branches;
      }
      // Fallback to routeDetails if available
      else if (
        route.routeDetails?.branches &&
        Array.isArray(route.routeDetails.branches) &&
        route.routeDetails.branches.length > 0
      ) {
        routeBranches = route.routeDetails.branches;
      }
      // Fallback to branchLocations
      else if (
        route.routeDetails?.branchLocations &&
        Array.isArray(route.routeDetails.branchLocations) &&
        route.routeDetails.branchLocations.length > 0
      ) {
        routeBranches = route.routeDetails.branchLocations;
      }

      // Try enhanced branchIds if branches array is not available
      if (
        route.branchIds &&
        Array.isArray(route.branchIds) &&
        route.branchIds.length > 0
      ) {
        branchIds = route.branchIds;
      }
      // Fallback to extracting from branches
      else if (routeBranches.length > 0) {
        branchIds = routeBranches
          .map((branch) => {
            return branch.id || branch.branchId || branch.deliveryLocationId;
          })
          .filter(Boolean);
      }
      // Last resort: check routeDetails for branchIds
      else if (
        route.routeDetails?.branchIds &&
        Array.isArray(route.routeDetails.branchIds)
      ) {
        branchIds = route.routeDetails.branchIds.filter(Boolean);
      }

      // Auto-populate with matching orders - prioritize captured orders from deleted routes
      let matchingOrders = [];

      // First, try to use captured orders from the deleted route with the same name
      if (
        capturedTransportOrders[routeName] &&
        capturedTransportOrders[routeName].length > 0
      ) {
        // Filter captured orders to only include target date's orders (safety check)
        const capturedTargetDateOrders = capturedTransportOrders[
          routeName
        ].filter((order) => {
          if (!order.deliveryDateFrom) return false;
          const orderDate = new Date(order.deliveryDateFrom);
          const orderDateString = formatDateForAPI(orderDate);
          return orderDateString === targetDateString;
        });

        // Use captured orders - these are the same orders that were in the deleted duplicate route
        matchingOrders = [...capturedTargetDateOrders];
        console.log(
          `Using ${matchingOrders.length} captured orders for route "${routeName}" from deleted duplicate (filtered from ${capturedTransportOrders[routeName].length} total)`
        );
      } else {
        // No captured orders, auto-populate with matching orders from target date's available transport orders
        if (routeBranches.length > 0 && targetDateAvailableOrders) {
          // Use full branch objects if available
          matchingOrders = getOrdersForRouteBranches(
            targetDateAvailableOrders,
            routeBranches
          );
        } else if (branchIds.length > 0 && targetDateAvailableOrders) {
          // Fallback: create branch objects from IDs and match orders
          const branchObjects = branchIds.map((id) => ({ id, branchId: id }));
          routeBranches = branchObjects; // Update routeBranches for consistency
          matchingOrders = getOrdersForRouteBranches(
            targetDateAvailableOrders,
            branchObjects
          );
        }
        console.log(
          `Auto-populated ${matchingOrders.length} orders for route "${routeName}" from target date's available orders`
        );
      }

      // Extract transport order IDs for the API
      const transportIds = matchingOrders.map((order) => order.id);

      return {
        // Basic route info for permanent route schedule
        routeId: route.routeId || route.transportJobDTO?.routeId || route.id,
        routeDate: targetDateString,
        vehicleId: route.transportJobDTO?.vehicleId || route.vehicleId,
        transportIds: transportIds,
        branchIds: branchIds,
        branches: routeBranches,
        active: true,
      };
    });

    // Step 5: Process all routes in bulk with auto-populated orders using the temp API
    const seenTransportIds = new Set();

    const bulkPayload = permanentRoutesData.map((routeData) => {
      // Filter out any transportId that was already used in a previous route
      const uniqueTransportIds = routeData.transportIds.filter((id) => {
        if (seenTransportIds.has(id)) {
          return false; // skip duplicates
        }
        seenTransportIds.add(id);
        return true;
      });

      return {
        routeId: routeData.routeId,
        routeDate: routeData.routeDate,
        vehicleId: routeData.vehicleId,
        transportIds: uniqueTransportIds,
        branchIds: routeData.branchIds,
        branches: routeData.branches,
        active: routeData.active,
      };
    });

    // Use the bulk temp API to create and process all routes with auto-populated orders
    await processJobInBulkForTemp(bulkPayload);

    if (onShowSnackbar) {
      // Check if we used any captured orders
      const usedCapturedOrders = Object.keys(capturedTransportOrders).length > 0;

      let actionMessage;
      const targetDateFormatted = formatDate(targetDate);
      if (duplicateNamesToReplace.length > 0) {
        if (usedCapturedOrders) {
          actionMessage = `Templates created and ${permanentRoutesData.length} permanent routes created for ${targetDateFormatted} (${duplicateNamesToReplace.length} duplicates overridden with their existing orders preserved)`;
        } else {
          actionMessage = `Templates created and ${permanentRoutesData.length} permanent routes created for ${targetDateFormatted} (${duplicateNamesToReplace.length} duplicates overridden)`;
        }
      } else {
        actionMessage = `Templates created and ${permanentRoutesData.length} permanent routes created for ${targetDateFormatted}`;
      }

      onShowSnackbar({
        open: true,
        message:
          t('jobPlanner.templatesCreatedAndPermanentRoutesCreated') ||
          actionMessage,
        severity: 'success',
      });
    }

    // Clear selection
    if (setSelectedScheduleIds) {
      setSelectedScheduleIds(new Set());
    }

    // Step 6: Automatically navigate to target date and reload routes
    // First navigate to target date (this will trigger route clearing in parent component)
    if (onDateChange) {
      onDateChange(targetDate);
    }

    // Reload routes to show the newly created permanent routes
    if (onFetchRoutesByDate) {
      await onFetchRoutesByDate(targetDate);
    }
  } catch (error) {
    console.error('Error creating templates and permanent routes:', error);

    if (onShowSnackbar) {
      onShowSnackbar({
        open: true,
        message:
          t('jobPlanner.createTemplatesFailed') ||
          'Failed to create templates and permanent routes',
        severity: 'error',
      });
    }
    throw error;
  } finally {
    // Always clear loading state
    if (setIsUsingTemplate) {
      setIsUsingTemplate(false);
    }
  }
};

