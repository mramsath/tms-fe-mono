import { useEffect } from 'react';

/**
 * Custom hook to manage all useEffect side effects for RoutesSection
 */
export const useRouteEffects = ({
  selectedDate,
  isToday,
  isPostUpdateReload,
  setIsPostUpdateReload,
  onManuallyModifiedRoutesChange,
  clearSelections,
  setTempRoutes,
  routes,
  setTodaysRoutes,
  initialRoutesData,
  setInitialRoutesData,
  setHasModifications,
  hasModifications,
  tempRoutes,
  lastUpdateSuccess,
  setLastUpdateSuccess,
  setHasPendingChanges,
  checkForModifications,
}) => {
  // Clear selection when date changes and reset plan saved status
  useEffect(() => {
    clearSelections();

    // Clear manually modified routes when date changes to prevent cross-date contamination
    if (onManuallyModifiedRoutesChange) {
      onManuallyModifiedRoutesChange(new Set());
    }

    // Don't reset success states if this is a post-update reload
    if (!isPostUpdateReload) {
      // Reset modifications tracking and pending changes when date changes
      setInitialRoutesData(null);
      setHasModifications(false);
      setLastUpdateSuccess(false);
      setHasPendingChanges(false);
    } else {
      // Reset the flag after handling the post-update reload
      setIsPostUpdateReload(false);
    }

    // AGGRESSIVE: Clear temp routes state if we're not on today to prevent cross-date contamination
    if (!isToday(selectedDate)) {
      setTempRoutes([]);
    }
  }, [
    selectedDate,
    isToday,
    isPostUpdateReload,
    onManuallyModifiedRoutesChange,
    clearSelections,
    setInitialRoutesData,
    setHasModifications,
    setLastUpdateSuccess,
    setHasPendingChanges,
    setTempRoutes,
  ]);

  // AGGRESSIVE: Clear all internal state when routes prop changes to prevent stale data
  useEffect(() => {
    // Clear any cached route data that might be stale
    if (!routes || routes.length === 0) {
      if (!isToday(selectedDate)) {
        setTempRoutes([]);
      }
    }
  }, [routes, selectedDate, isToday, setTempRoutes]);

  // Cache today's routes for duplicate detection when viewing today
  useEffect(() => {
    if (isToday(selectedDate) && Array.isArray(routes)) {
      // Cache today's permanent routes for duplicate detection
      const permanentRoutes = routes.filter((route) => !route.isTemporary);
      setTodaysRoutes(permanentRoutes);
    }
  }, [selectedDate, routes, isToday, setTodaysRoutes]);

  // Initialize and track initial routes data
  useEffect(() => {
    if (routes && routes.length > 0) {
      const routesSnapshot = routes.map((route) => {
        const routeId =
          route.routeId ||
          route.transportJobDTO?.routeId ||
          route.transportJobDTO?.id ||
          route.id;
        let transportIds = [];

        // Handle different data structures
        if (route.transportJobDTO?.transportOrders) {
          transportIds = route.transportJobDTO.transportOrders.map(
            (transportOrder) => transportOrder.id
          );
        } else if (route.transportOrderDTOS) {
          transportIds = route.transportOrderDTOS.map(
            (transportOrder) => transportOrder.id
          );
        } else if (route.transportIds) {
          transportIds = route.transportIds;
        }

        return {
          routeId,
          transportIds,
        };
      });

      // Only set initial data if it hasn't been set yet, or if we reset it after a successful save
      if (!initialRoutesData) {
        setInitialRoutesData(JSON.parse(JSON.stringify(routesSnapshot)));
      }
    }
  }, [routes, initialRoutesData, setInitialRoutesData]);

  // Check for modifications whenever routes change
  useEffect(() => {
    if (initialRoutesData && routes) {
      const currentRoutesData = routes.map((route) => {
        const routeId =
          route.routeId ||
          route.transportJobDTO?.routeId ||
          route.transportJobDTO?.id ||
          route.id;
        let transportIds = [];

        // Handle different data structures
        if (route.transportJobDTO?.transportOrders) {
          transportIds = route.transportJobDTO.transportOrders.map(
            (transportOrder) => transportOrder.id
          );
        } else if (route.transportOrderDTOS) {
          transportIds = route.transportOrderDTOS.map(
            (transportOrder) => transportOrder.id
          );
        } else if (route.transportIds) {
          transportIds = route.transportIds;
        }

        return {
          routeId,
          transportIds,
        };
      });

      const hasChanges = checkForModifications(
        initialRoutesData,
        currentRoutesData
      );
      setHasModifications(hasChanges);
    }
  }, [routes, initialRoutesData, checkForModifications, setHasModifications]);

  // Reset success state when new changes are detected (temp routes or modifications)
  useEffect(() => {
    const hasChanges = hasModifications || tempRoutes.length > 0;
    if (hasChanges && lastUpdateSuccess) {
      setLastUpdateSuccess(false);
    }
  }, [hasModifications, tempRoutes.length, lastUpdateSuccess, setLastUpdateSuccess]);

  // Track pending changes based on actual modifications or temporary routes
  useEffect(() => {
    // Special case: If last update was successful, button should stay disabled
    // until new changes are made (regardless of hasModifications state)
    if (lastUpdateSuccess) {
      // Only enable button if there are new changes after the successful update
      const hasNewChanges = tempRoutes.length > 0;
      setHasPendingChanges(hasNewChanges);
      return;
    }

    // Special case: If both permanent routes and temporary routes are empty,
    // consider it as "no changes needed" regardless of modifications
    const isPermanentRoutesEmpty = !routes || routes.length === 0;
    const isTempRoutesEmpty = tempRoutes.length === 0;
    const isCompletelyEmpty = isPermanentRoutesEmpty && isTempRoutesEmpty;

    let pendingChanges;
    if (isCompletelyEmpty) {
      // When route section is completely empty, no changes are needed
      pendingChanges = false;
    } else {
      // Normal logic: check for modifications or temporary routes
      pendingChanges = hasModifications || tempRoutes.length > 0;
    }

    setHasPendingChanges(pendingChanges);
  }, [
    hasModifications,
    tempRoutes.length,
    routes,
    lastUpdateSuccess,
    setHasPendingChanges,
  ]);
};

