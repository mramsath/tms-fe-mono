import { formatDateForAPI } from '../../../../../../utils/dateUtils';
import {
  processJobInBulk,
  processJobInBulkForTemp,
} from '../../../../../../services/CaravanFreshType/RouteService';
import {
  getTempRoutes,
  clearTempRoutes,
} from '../../../../../../utils/tempRouteStorage';
import { isRouteExecuted } from '../utils/routeHelpers';

/**
 * Update all routes (both permanent and temporary) for a given date
 * @param {Object} params - Configuration parameters
 * @returns {Promise<void>}
 */
export const updateAllRoutes = async (params) => {
  const {
    selectedDate,
    routes,
    hasModifications,
    isPastDate,
    isRouteExecuted: isRouteExecutedFn,
    formatDateForAPI: formatDateForAPIFn,
    setIsUpdatingPlan,
    setHasModifications,
    setInitialRoutesData,
    setLastUpdateSuccess,
    setHasPendingChanges,
    setIsPostUpdateReload,
    setTempRoutes,
    onFetchRoutesByDate,
    onShowSnackbar,
    t,
  } = params;

  try {
    // Set loading state to disable button during operation
    setIsUpdatingPlan(true);

    // This function now handles both permanent and temporary routes for today's and future dates
    // Disable for past dates only
    if (isPastDate(selectedDate)) {
      setIsUpdatingPlan(false);
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.cannotUpdatePastRoutes') ||
            'Cannot update routes for past dates',
          severity: 'warning',
        });
      }
      return;
    }

    let permanentRoutesProcessed = false;
    let tempRoutesProcessed = false;

    // Step 1: Process permanent route schedules if there are modifications
    if (hasModifications && routes.length > 0) {
      // Filter out executed routes before processing
      const nonExecutedRoutes = routes.filter(
        (route) => !isRouteExecutedFn(route)
      );
      const executedRoutesCount = routes.length - nonExecutedRoutes.length;

      if (executedRoutesCount > 0) {
        console.log(
          `Filtered out ${executedRoutesCount} executed route(s) from permanent routes`
        );
      }

      // Prepare bulk payload for permanent routes
      const permanentPayload = nonExecutedRoutes
        .map((route) => {
          const transportOrders =
            route.transportJobDTO?.transportOrders ||
            route.transportOrders ||
            route.transportOrderDTOS ||
            [];
          const transportIds = transportOrders
            .map((order) => order.id)
            .filter((id) => id);

          // Include branch information for permanent routes as well
          const branches = route.branches || [];
          const branchIds =
            route.branchIds || branches.map((b) => b.id || b.branchId) || [];

          return {
            scheduleId: route.id || route.scheduleId,
            routeId:
              route.routeId || route.transportJobDTO?.routeId || route.id,
            routeDate: formatDateForAPIFn(selectedDate),
            vehicleId: route.vehicleId || route.transportJobDTO?.vehicleId,
            transportIds: transportIds,
            branchIds: branchIds, // Include branch IDs for consistency
            branchIDs: branchIds, // Also include with capital IDs (backend might expect this)
            branches: branches, // Include branch objects for reference
            active: route.active !== undefined ? route.active : true,
          };
        })
        .filter(
          (item) => item.scheduleId && item.routeId && item.vehicleId
        ); // Only include valid entries

      if (permanentPayload.length > 0) {
        // Call permanent route processing API
        await processJobInBulk(permanentPayload);
        permanentRoutesProcessed = true;
      }
    }

    // Step 2: Process temporary route schedules if they exist
    // Always get fresh temporary routes from localStorage to ensure we have latest transport order assignments
    // This is critical for Update Plan functionality regardless of display deduplication
    const latestTempRoutes = getTempRoutes(selectedDate);

    if (latestTempRoutes.length > 0) {
      // Filter out executed routes before processing
      const nonExecutedTempRoutes = latestTempRoutes.filter(
        (route) => !isRouteExecutedFn(route)
      );
      const executedTempRoutesCount =
        latestTempRoutes.length - nonExecutedTempRoutes.length;

      if (executedTempRoutesCount > 0) {
        console.log(
          `Filtered out ${executedTempRoutesCount} executed route(s) from temporary routes`
        );
      }

      // Prepare bulk payload for temporary routes
      const tempPayload = nonExecutedTempRoutes
        .map((route) => {
          // Get transport orders from different possible locations
          const transportOrders =
            route.transportJobDTO?.transportOrders ||
            route.transportOrders ||
            route.transportOrderDTOS ||
            [];

          // More comprehensive transport ID extraction
          let transportIds = [];
          if (transportOrders.length > 0) {
            transportIds = transportOrders
              .map((order) => order.id)
              .filter((id) => id);
          } else if (
            route.transportIds &&
            Array.isArray(route.transportIds)
          ) {
            // Fallback to transportIds array if present
            transportIds = route.transportIds.filter((id) => id);
          }

          // Extract branch information from the temporary route
          let branches = route.branches || [];
          let branchIds =
            route.branchIds || branches.map((b) => b.id || b.branchId) || [];

          // If branches array is empty but branchIds exist, try to reconstruct branches from IDs
          if (branches.length === 0 && branchIds.length > 0) {
            branches = branchIds.map((branchId) => ({
              id: branchId,
              branchId: branchId,
              branchName: `Branch ${branchId}`, // Minimal branch object
            }));
          }

          // Ensure branchIds is populated from branches if needed
          if (branchIds.length === 0 && branches.length > 0) {
            branchIds = branches
              .map((b) => b.id || b.branchId)
              .filter(Boolean);
          }

          const payload = {
            routeId:
              route.routeId || route.transportJobDTO?.routeId || route.id,
            routeDate: formatDateForAPIFn(selectedDate),
            vehicleId: route.vehicleId || route.transportJobDTO?.vehicleId,
            transportIds: transportIds,
            branchIds: branchIds, // Include branch IDs in the payload
            branchIDs: branchIds, // Also include with capital IDs (backend might expect this)
            branches: branches, // Include full branch objects for reference
            active: route.active !== undefined ? route.active : true,
          };

          return payload;
        })
        .filter((item) => {
          const hasRequiredFields = item.routeId && item.vehicleId;
          const hasData =
            item.transportIds.length > 0 || item.branchIds.length > 0;

          if (!hasRequiredFields) {
            return false;
          }

          if (!hasData) {
            // Still proceed - the backend might handle this case
          }

          return hasRequiredFields;
        });

      if (tempPayload.length > 0) {
        // Call temporary route processing API
        await processJobInBulkForTemp(tempPayload);

        tempRoutesProcessed = true;

        // Clear temporary routes from local storage after successful processing
        clearTempRoutes(selectedDate);
        setTempRoutes([]);
      }
    }

    // Step 3: Show success message and update state
    if (permanentRoutesProcessed || tempRoutesProcessed) {
      let message = '';
      if (permanentRoutesProcessed && tempRoutesProcessed) {
        message =
          t('jobPlanner.permanentAndTempRoutesSaved') ||
          'Permanent and temporary routes saved successfully';
      } else if (permanentRoutesProcessed) {
        message =
          t('jobPlanner.planSavedSuccessfully') || 'Plan saved successfully';
      } else if (tempRoutesProcessed) {
        message =
          t('jobPlanner.tempRoutesSavedSuccessfully') ||
          'Temporary routes saved successfully';
      }

      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: message,
          severity: 'success',
        });
      }

      // Clear modifications tracking for permanent routes since they're now saved
      if (permanentRoutesProcessed) {
        setHasModifications(false);
        setInitialRoutesData(null); // Reset initial data to allow fresh tracking
      }

      // Mark success - button should stay disabled until new changes
      setLastUpdateSuccess(true);

      // Reset pending changes to ensure button stays disabled until new changes occur
      setHasPendingChanges(false);

      // Set flag before reload to prevent state reset
      setIsPostUpdateReload(true);

      // Trigger complete route reload with proper loading state (same as page navigation)
      if (onFetchRoutesByDate) {
        await onFetchRoutesByDate(selectedDate);
      }
    } else {
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.noChangesToSave') || 'No changes to save',
          severity: 'info',
        });
      }
      // Mark success for "no changes" case too
      setLastUpdateSuccess(true);
    }
  } catch {
    // Mark failure - button should be re-enabled for retry
    setLastUpdateSuccess(false);

    if (onShowSnackbar) {
      onShowSnackbar({
        open: true,
        message: t('jobPlanner.savePlanFailed') || 'Failed to save plan',
        severity: 'error',
      });
    }
  } finally {
    // Always clear loading state
    setIsUpdatingPlan(false);
  }
};

