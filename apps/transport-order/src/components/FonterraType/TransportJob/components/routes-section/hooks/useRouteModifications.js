import { useState, useEffect } from 'react';

/**
 * Custom hook for tracking route modifications
 */
export function useRouteModifications(routes) {
  const [initialRoutesData, setInitialRoutesData] = useState(null);
  const [hasModifications, setHasModifications] = useState(false);

  // Function to compare initial and current routes data
  const checkForModifications = (initial, current) => {
    if (!initial || !current || initial.length !== current.length) {
      return true;
    }

    for (let i = 0; i < initial.length; i++) {
      const initialRoute = initial[i];
      const currentRoute = current.find(
        (r) => r.routeId === initialRoute.routeId
      );

      if (!currentRoute) {
        return true; // Route was removed
      }

      // Check if transportIds are different
      const initialTransportIds = [...(initialRoute.transportIds || [])].sort();
      const currentTransportIds = [...(currentRoute.transportIds || [])].sort();

      if (initialTransportIds.length !== currentTransportIds.length) {
        return true;
      }

      for (let j = 0; j < initialTransportIds.length; j++) {
        if (initialTransportIds[j] !== currentTransportIds[j]) {
          return true;
        }
      }
    }

    return false;
  };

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

      // Only set initial data if it hasn't been set yet
      if (!initialRoutesData) {
        setInitialRoutesData(JSON.parse(JSON.stringify(routesSnapshot)));
      }
    }
  }, [routes, initialRoutesData]);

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
  }, [routes, initialRoutesData]);

  const resetModifications = () => {
    setInitialRoutesData(null);
    setHasModifications(false);
  };

  return {
    hasModifications,
    resetModifications,
  };
}

