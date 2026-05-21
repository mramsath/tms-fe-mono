import { useState, useEffect, useMemo } from 'react';
import { formatDateForAPI } from '../../../../../../utils/dateUtils';
import { set } from 'date-fns';

/**
 * Custom hook for route filtering and pagination
 */
export function useRouteFilters(
  routes,
  tempRoutes,
  selectedDate,
  formatDate,
  isToday,
  scheduleTime
) {
  const [routeSearch, setRouteSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Get route name helper
  const getRouteName = (route) => {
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

  // Filter routes by route name AND validate they belong to the selected date
  const filteredRoutes = useMemo(() => {
    // If routes is null, undefined, or empty, return empty array immediately
    if (!routes || !Array.isArray(routes) || routes.length === 0) {
      return [];
    }

    // Combine permanent routes with temporary routes
    let allRoutes = [];

    // First filter permanent routes by date
    let dateFilteredRoutes = [];
    if (Array.isArray(routes)) {
      const selectedDateString = formatDateForAPI(selectedDate);

      dateFilteredRoutes = routes.filter((route) => {
        // Extract route date from various possible fields
        let routeDate = null;

        // Try different route date fields
        if (route.routeDate) {
          routeDate = route.routeDate;
        } else if (route.transportJobDTO?.routeDate) {
          routeDate = route.transportJobDTO.routeDate;
        } else if (route.routeDTO?.routeDate) {
          routeDate = route.routeDTO.routeDate;
        } else if (route.date) {
          routeDate = route.date;
        } else if (route.createdDate) {
          routeDate = route.createdDate;
        }

        // STRICT DATE FILTERING: If no date found, EXCLUDE the route
        if (!routeDate) {
          return false;
        }

        // Extract date part only (YYYY-MM-DD)
        const routeDateString = routeDate.split('T')[0];
        const matches = routeDateString === selectedDateString;

        return matches;
      });
    } else {
      dateFilteredRoutes = [];
    }

    // Add permanent routes to allRoutes
    allRoutes = [...dateFilteredRoutes];

    // Check if temporary routes are already included in the routes prop from parent
    const tempRoutesInProps = routes.filter((route) => {
      if (!route.isTemporary) return false;

      // Validate temp routes from parent also have correct date
      const selectedDateString = formatDateForAPI(selectedDate);
      if (route.routeDate) {
        const routeDateString = route.routeDate.split('T')[0];
        const isValidDate = routeDateString === selectedDateString;
        if (!isValidDate) {
          console.warn(
            `Parent temp route ${
              route.tempId || route.id
            } has wrong date: ${routeDateString} vs ${selectedDateString}`
          );
          return false;
        }
      }
      return true;
    });
    const tempRoutesAlreadyIncluded = tempRoutesInProps.length > 0;

    if (
      isToday(selectedDate) &&
      Array.isArray(tempRoutes) &&
      !tempRoutesAlreadyIncluded
    ) {
      // Additional validation: ensure temp routes are for the correct date
      const selectedDateString = formatDateForAPI(selectedDate);
      const validTempRoutes = tempRoutes.filter((tempRoute) => {
        if (!tempRoute.routeDate) {
          console.warn(
            `Temp route ${tempRoute.tempId} missing routeDate, excluding`
          );
          return false;
        }
        const tempRouteDateString = tempRoute.routeDate.split('T')[0];
        const isValidDate = tempRouteDateString === selectedDateString;
        if (!isValidDate) {
          console.warn(
            `Temp route ${tempRoute.tempId} has wrong date: ${tempRouteDateString} vs ${selectedDateString}`
          );
        }
        return isValidDate;
      });

      allRoutes = [...allRoutes, ...validTempRoutes];
    }

    // Then filter by search term
    // const term = (routeSearch || '').toLowerCase().trim();
    // if (!term) {
    //   return allRoutes;
    // }
    // Filter by schedule type first
    let scheduleFilteredRoutes = allRoutes;

    if (scheduleTime) {
      scheduleFilteredRoutes = allRoutes.filter((route) => {
        const routeSchedule =
          route.routeScheduleTime ||
          route.transportJobDTO?.routeScheduleTime ||
          route.routeDTO?.routeScheduleTime;

        return routeSchedule === scheduleTime;
      });
    }

    const term = (routeSearch || '').toLowerCase().trim();

    if (!term) {
      return scheduleFilteredRoutes;
    }

    const getVehicleLabel = (route) => {
      return (
        route.transportJobDTO?.vehicleRegistration ||
        route.vehicleNumber ||
        route.vehicle?.registrationPlate ||
        route.vehicle?.registrationNo ||
        route.transportJobDTO?.vehicleName ||
        route.vehicle?.name ||
        route.vehicle?.vehicleName ||
        ''
      );
    };

    const getDriverLabel = (route) => {
      return (
        route.transportJobDTO?.driverName ||
        route.driverName ||
        route.driver?.name ||
        route.driver?.driverName ||
        ''
      );
    };

    const filtered = scheduleFilteredRoutes.filter((r) => {
      const routeName = getRouteName(r).toLowerCase();
      const vehicleLabel = getVehicleLabel(r).toLowerCase();
      const driverLabel = getDriverLabel(r).toLowerCase();

      return (
        routeName.includes(term) ||
        vehicleLabel.includes(term) ||
        driverLabel.includes(term)
      );
    });

    return filtered;
  }, [
    routes,
    tempRoutes,
    routeSearch,
    selectedDate,
    formatDate,
    isToday,
    scheduleTime,
  ]);

  // Paginate filtered routes
  const visibleRoutes = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const visible = filteredRoutes.slice(startIndex, endIndex);
    return visible;
  }, [filteredRoutes, currentPage, pageSize]);

  // Reset pagination when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [routeSearch]);

  // Reset pagination when date changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedDate, formatDate]);

  // Pagination handlers
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newPageSize) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  return {
    routeSearch,
    setRouteSearch,
    filteredRoutes,
    visibleRoutes,
    currentPage,
    pageSize,
    handlePageChange,
    handlePageSizeChange,
  };
}
