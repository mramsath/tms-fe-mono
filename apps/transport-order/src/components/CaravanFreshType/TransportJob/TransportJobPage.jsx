import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { DndContext, DragOverlay } from '@dnd-kit/core';
import {
  Box,
  Typography,
  Paper,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Chip,
  IconButton,
  Tooltip,
  Popover,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  CalendarToday,
  AccessTime,
} from '@mui/icons-material';
import { Calendar } from 'primereact/calendar';
// import { vehicles } from './data'; // Commented out - no longer using dummy data
import OutletsSection from './components/OutletsSection';
import RoutesSection from './components/RoutesSection';
import { SnackbarComponentMUI, PageLoader } from '@tms/shared';
import { useTranslation } from 'react-i18next';
import {
  deleteRoute,
  deleteRouteSchedule,
  getAllOutlets,
  getRouteSchedulesByDate,
  updateRouteSchedule,
  createFromPreviousWeek,
  processJobInBulk,
  processJobInBulkForTemp,
} from '../../../services/CaravanFreshType/RouteService';
import { getAllVehicles } from '../../../services/TransportOrderService';
import { formatDateForAPI } from '../../../utils/dateUtils';
import { getOrdersForRouteBranches } from '../../../utils/routeOrderMatching';
import {
  getTempRoutes,
  updateTempRouteTransportIds,
} from '../../../utils/tempRouteStorage';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '@keyframes pulse': {
          '0%': {
            opacity: 1,
          },
          '50%': {
            opacity: 0.5,
          },
          '100%': {
            opacity: 1,
          },
        },
      },
    },
  },
});

export default function TransportJobPage({ onNavigateToJobStatus, userEmail }) {
  const { t } = useTranslation('transportOrder');

  // State for outlets section visibility
  const [showOutletsSection, setShowOutletsSection] = useState(false);
  const [assignedVehicleIds, setAssignedVehicleIds] = useState(new Set());
  // Helper functions
  const formatTime = (time) => {
    return time.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Initialize routes and outlets as empty arrays, will be populated via API only
  const [routes, setRoutes] = useState([]);
  const [outlets, setOutlets] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [routesLoading, setRoutesLoading] = useState(true);
  const [outletsLoading, setOutletsLoading] = useState(true);
  const [vehiclesLoading, setVehiclesLoading] = useState(true);
  const [routesDateLoading, setRoutesDateLoading] = useState(false); // Loading state for route date filtering
  const [outletsDateLoading, setOutletsDateLoading] = useState(false); // Loading state for outlet date filtering
  const [apiFailures, setApiFailures] = useState({
    routes: false,
    outlets: false,
  });
  const [activeId, setActiveId] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'error',
  });

  // Main date filter state (shared with routes section)
  const [selectedDate, setSelectedDate] = useState(new Date()); // Current selected date

  // Left panel date and time filter state (independent)
  const [leftPanelDate, setLeftPanelDate] = useState(new Date());
  const [leftPanelTime, setLeftPanelTime] = useState(() => {
    const defaultTime = new Date();
    defaultTime.setHours(0, 0, 0, 0); // Set to 12:00 AM (midnight)
    return defaultTime;
  });

  // Left panel date filter component state
  const [leftPanelAnchorEl, setLeftPanelAnchorEl] = useState(null);
  const openLeftPanelCalendar = Boolean(leftPanelAnchorEl);

  // Force refresh counter for temporary routes
  const [tempRouteRefreshCounter, setTempRouteRefreshCounter] = useState(0);

  // Track if we've already attempted to auto-fetch from previous week (to prevent infinite loops)
  const hasAttemptedAutoFetch = useRef(false);
  const autoFetchDateRef = useRef(null);

  // Track if we've already fetched today's assignments to avoid duplicate API calls
  const hasFetchedTodayAssignments = useRef(false);

  // Add this function to handle snackbar from child components
  const handleShowSnackbar = useCallback((snackbarData) => {
    setSnackbar(snackbarData);
  }, []);

  // Helper function to get current vehicle capacity for a vehicle ID
  const getCurrentVehicleCapacity = useCallback(
    (vehicleId) => {
      if (!vehicleId || !vehicles.length) {
        return null;
      }

      const vehicle = vehicles.find((v) => v.id === vehicleId);
      return vehicle ? vehicle.capacity : null;
    },
    [vehicles]
  );

  // Generate hourly options for dropdown (00:00 to 23:00)
  const generateHourlyOptions = () => {
    const options = [];
    for (let i = 0; i < 24; i++) {
      const hour = i.toString().padStart(2, '0');
      options.push({
        value: `${hour}:00`,
        label: `${hour}:00`,
      });
    }
    return options;
  };

  const hourlyOptions = generateHourlyOptions();

  // Handle dropdown time selection
  const handleDropdownTimeSelection = (selectedValue) => {
    // Parse the selected time (e.g., "14:00") and create a new Date object
    const [hours] = selectedValue.split(':').map(Number);
    const newTime = new Date(leftPanelTime);
    newTime.setHours(hours);
    newTime.setMinutes(0);
    newTime.setSeconds(0);
    newTime.setMilliseconds(0);

    // Update the time state
    setLeftPanelTime(newTime);

    // Set loading state before fetching outlets with the new time filter
    setOutletsDateLoading(true);

    // Refetch outlets with the new time filter - pass the new time directly to avoid stale closure
    handleFetchOutletsByDate(leftPanelDate, newTime);
  };

  // Function to fetch outlets by specific date (for outlet date filter)
  const handleFetchOutletsByDate = useCallback(
    async (date, timeOverride = null) => {
      try {
        setOutletsDateLoading(true);
        // Use the provided time override, or fall back to current state
        const timeToUse = timeOverride || leftPanelTime;
        // console.log('Fetching outlets by date:', date);
        // console.log('Current left panel time:', timeToUse);

        // Helper to normalize API response shapes into an array of outlets
        const normalizeOutlets = (data) => {
          if (!data) return [];
          if (Array.isArray(data)) return data;
          if (Array.isArray(data.content)) return data.content;
          if (Array.isArray(data.data)) return data.data;
          if (Array.isArray(data.outlets)) return data.outlets;
          return [];
        };

        // Format date as YYYY-MM-DD using timezone-safe formatting
        const formattedDate = formatDateForAPI(date);

        // Try both single date and date range parameters, plus include time filtering
        const outletsData = await getAllOutlets({
          selectedDate: date,
          selectedTime: timeToUse,
        });
        // console.log('Fetched outlets by date (raw):', formattedDate, outletsData);

        // Filter the data on frontend if backend filtering is not working properly
        let filteredOutletsData = normalizeOutlets(outletsData);
        if (Array.isArray(filteredOutletsData)) {
          filteredOutletsData = filteredOutletsData
            .map((outlet) => {
              const normalizedOrders = (outlet.transportOrderDTOS || [])
                .map((order) => {
                  const deliveryDateFrom =
                    order.deliveryDateFrom ||
                    order.earliestDeliveryDate ||
                    order.deliveryDate ||
                    order.orderDate;
                  return { ...order, deliveryDateFrom };
                })
                .filter((order) => {
                  if (!order.deliveryDateFrom) return false;
                  const orderDeliveryDate =
                    order.deliveryDateFrom.split('T')[0];
                  return orderDeliveryDate === formattedDate;
                });

              return {
                ...outlet,
                transportOrderDTOS: normalizedOrders,
              };
            })
            .filter(
              (outlet) =>
                outlet.transportOrderDTOS &&
                outlet.transportOrderDTOS.length > 0
            );
        }

        // console.log('Filtered outlets by deliveryDateFrom:', filteredOutletsData);
        setOutlets(filteredOutletsData);
        setApiFailures((prev) => ({ ...prev, outlets: false }));
      } catch (error) {
        console.error('Failed to fetch outlets by date:', error);
        handleShowSnackbar({
          open: true,
          message:
            t('jobPlanner.outletsApiError') ||
            'Failed to load outlets by date. Please check your connection and try again.',
          severity: 'error',
        });
      } finally {
        setOutletsDateLoading(false);
      }
    },
    [t, handleShowSnackbar, leftPanelTime]
  );

  // Function to fetch routes by specific date (for route date filter)
  const handleFetchRoutesByDate = useCallback(
    async (date) => {
      try {
        setRoutesDateLoading(true);
        // console.log('Fetching routes by date:', date);

        // Clear routes immediately when starting fetch to prevent stale data
        setRoutes([]);

        const routeSchedulesData = await getRouteSchedulesByDate(date);
        // console.log('Fetched route schedules by date:', routeSchedulesData);

        // Handle both direct array response and paginated response
        let routesArray = []; // Default to empty array

        if (Array.isArray(routeSchedulesData)) {
          routesArray = routeSchedulesData;
        } else if (routeSchedulesData && routeSchedulesData.content) {
          routesArray = Array.isArray(routeSchedulesData.content)
            ? routeSchedulesData.content
            : [];
        } else if (
          routeSchedulesData &&
          Array.isArray(routeSchedulesData.data)
        ) {
          routesArray = routeSchedulesData.data;
        } else if (
          routeSchedulesData === null ||
          routeSchedulesData === undefined
        ) {
          // Explicitly handle null/undefined responses
          routesArray = [];
        } else {
          // For any other response structure, default to empty
          console.warn(
            'Unexpected route schedules response structure:',
            routeSchedulesData
          );
          routesArray = [];
        }

        // console.log('Routes array to set (by date):', routesArray);
        // console.log('Routes array length:', routesArray.length);
        const assigneduniqueVehicleIds = [
          ...new Set(
            routesArray.map((r) => r.transportJobDTO?.vehicleId).filter(Boolean)
          ),
        ];
        // console.log('Unique vehicle ids:', assigneduniqueVehicleIds);
        // Always set the routes state, even if empty
        setRoutes(routesArray);
        setAssignedVehicleIds(assigneduniqueVehicleIds);
      } catch (error) {
        console.error('Failed to fetch route schedules by date:', error);
        // On error, set routes to empty array to clear previous data
        setRoutes([]);
        setAssignedVehicleIds(new Set());
        handleShowSnackbar({
          open: true,
          message:
            t('jobPlanner.routesApiError') ||
            'Failed to load routes by date. Please check your connection and try again.',
          severity: 'error',
        });
      } finally {
        setRoutesDateLoading(false);
      }
    },
    [t, handleShowSnackbar]
  );

  // Date filter navigation functions (for main date filter)
  const navigateDate = useCallback(
    (direction, customDate) => {
      // If a specific date is provided, use that
      if (customDate) {
        setSelectedDate(new Date(customDate));
        return;
      }

      // Otherwise navigate by direction
      const newDate = new Date(selectedDate);

      if (direction === 'left') {
        newDate.setDate(newDate.getDate() - 1);
      } else {
        newDate.setDate(newDate.getDate() + 1);
      }
      setSelectedDate(newDate);
    },
    [selectedDate]
  );

  // Left panel date navigation functions (independent)
  const navigateLeftPanelDate = useCallback(
    (direction, customDate) => {
      // If a specific date is provided, use that
      if (customDate) {
        setLeftPanelDate(new Date(customDate));
        // Fetch outlets by the new date
        handleFetchOutletsByDate(new Date(customDate));
        return;
      }

      // Otherwise navigate by direction
      const newDate = new Date(leftPanelDate);

      if (direction === 'left') {
        newDate.setDate(newDate.getDate() - 1);
      } else {
        newDate.setDate(newDate.getDate() + 1);
      }
      setLeftPanelDate(newDate);
      // Fetch outlets by the new date
      handleFetchOutletsByDate(newDate);
    },
    [leftPanelDate, handleFetchOutletsByDate]
  );

  // Left panel calendar handler functions
  const handleLeftPanelCalendarClick = (event) => {
    setLeftPanelAnchorEl(event.currentTarget);
  };

  const handleLeftPanelCalendarClose = () => {
    setLeftPanelAnchorEl(null);
  };

  const handleLeftPanelDateSelect = (date) => {
    setLeftPanelDate(date);
    handleLeftPanelCalendarClose();
    // Fetch outlets by the new date
    handleFetchOutletsByDate(date);
  };

  // Comprehensive effect to clear routes immediately when selectedDate changes
  // This prevents any cross-date contamination in the UI
  useEffect(() => {
    // console.log('=== AGGRESSIVE CACHE CLEARING ===');
    // console.log('Selected date changed to:', formatDateForAPI(selectedDate));
    // console.log('Clearing routes immediately to prevent cache contamination');

    // Reset auto-fetch tracking when date changes
    const currentDateStr = formatDateForAPI(selectedDate);
    if (autoFetchDateRef.current !== currentDateStr) {
      hasAttemptedAutoFetch.current = false;
      autoFetchDateRef.current = currentDateStr;
    }

    // Force immediate route clearing to prevent any stale data
    setRoutes([]);
    setRoutesDateLoading(true); // Use date loading instead of main loading

    // Small delay to ensure state is cleared before fetching new data
    const timer = setTimeout(() => {
      handleFetchRoutesByDate(selectedDate);
    }, 50);

    return () => clearTimeout(timer);
  }, [selectedDate, handleFetchRoutesByDate]); // Include all dependencies

  // Automatically fetch from previous week if there are no routes for today
  // DISABLED: Auto-fetch functionality removed per user request
  // useEffect(() => {
  //   const isToday = () => {
  //     const today = formatDateForAPI(new Date());
  //     const selectedDateStr = formatDateForAPI(selectedDate);
  //     return today === selectedDateStr;
  //   };

  //   const shouldAutoFetch = () => {
  //     // Only auto-fetch if:
  //     // 1. It's today's date
  //     // 2. Routes have finished loading (both initial and date-specific loading)
  //     // 3. There are no routes
  //     // 4. We haven't already attempted to auto-fetch for today
  //     // 5. No temporary routes exist for today
  //     const today = new Date();
  //     const todaysTempRoutes = getTempRoutes(today) || [];

  //     return (
  //       isToday() &&
  //       !routesLoading &&
  //       !routesDateLoading &&
  //       routes.length === 0 &&
  //       todaysTempRoutes.length === 0 &&
  //       !hasAttemptedAutoFetch.current
  //     );
  //   };

  //   if (shouldAutoFetch()) {
  //     // console.log('=== AUTO-FETCHING FROM PREVIOUS WEEK ===');
  //     // console.log('No routes found for today, automatically fetching from previous week...');

  //     hasAttemptedAutoFetch.current = true;

  //     const autoFetchFromPreviousWeek = async () => {
  //       try {
  //         // Call the API to create routes from previous week
  //         await createFromPreviousWeek();

  //         // console.log('Successfully created routes from previous week');

  //         // Show success message
  //         setSnackbar({
  //           open: true,
  //           message: 'Successfully loaded previous week schedule automatically',
  //           severity: 'success',
  //         });

  //         // Refresh the routes to show the newly created routes
  //         await handleFetchRoutesByDate(selectedDate);
  //       } catch (error) {
  //         console.error('Error auto-fetching previous week schedule:', error);

  //         // Show error message (but don't block the UI)
  //         setSnackbar({
  //           open: true,
  //           message:'Failed to automatically load previous week schedule. You can manually create routes.',
  //           severity: 'warning',
  //         });
  //       }
  //     };

  //     // Call the auto-fetch function
  //     autoFetchFromPreviousWeek();
  //   }
  // }, [selectedDate, routes, routesLoading, routesDateLoading, handleFetchRoutesByDate, t]);

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === 'ArrowLeft') {
        navigateDate('left');
      } else if (event.key === 'ArrowRight') {
        navigateDate('right');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [selectedDate, navigateDate]);

  const formatDate = (date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    // Reset time to compare only dates
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    const compareToday = new Date(today);
    compareToday.setHours(0, 0, 0, 0);
    const compareYesterday = new Date(yesterday);
    compareYesterday.setHours(0, 0, 0, 0);
    const compareTomorrow = new Date(tomorrow);
    compareTomorrow.setHours(0, 0, 0, 0);

    if (compareDate.getTime() === compareToday.getTime()) {
      return 'Today';
    } else if (compareDate.getTime() === compareYesterday.getTime()) {
      return 'Yesterday';
    } else if (compareDate.getTime() === compareTomorrow.getTime()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    }
  };

  // Helper function to get branches from route (handles both data structures)
  const getRouteBranches = (route) => {
    // console.log(`Getting branches for route: ${route.routeName || route.name || route.id}`, route);

    // Try different locations for branch data (enhanced to handle detailed route data)
    if (
      route.branches &&
      Array.isArray(route.branches) &&
      route.branches.length > 0
    ) {
      // console.log('Found branches in route.branches:', route.branches);
      return route.branches;
    } else if (
      route.routeDetails?.branches &&
      Array.isArray(route.routeDetails.branches) &&
      route.routeDetails.branches.length > 0
    ) {
      // console.log('Found branches in route.routeDetails.branches:', route.routeDetails.branches);
      return route.routeDetails.branches;
    } else if (
      route.branchLocations &&
      Array.isArray(route.branchLocations) &&
      route.branchLocations.length > 0
    ) {
      // console.log('Found branches in route.branchLocations:', route.branchLocations);
      return route.branchLocations;
    } else if (
      route.routeDetails?.branchLocations &&
      Array.isArray(route.routeDetails.branchLocations) &&
      route.routeDetails.branchLocations.length > 0
    ) {
      // console.log('Found branches in route.routeDetails.branchLocations:', route.routeDetails.branchLocations);
      return route.routeDetails.branchLocations;
    } else if (
      route.transportJobDTO?.branches &&
      Array.isArray(route.transportJobDTO.branches) &&
      route.transportJobDTO.branches.length > 0
    ) {
      // console.log('Found branches in route.transportJobDTO.branches:', route.transportJobDTO.branches);
      return route.transportJobDTO.branches;
    } else if (
      route.transportJobDTO?.branchIDs &&
      Array.isArray(route.transportJobDTO.branchIDs) &&
      route.transportJobDTO.branchIDs.length > 0
    ) {
      // If we have branch IDs but no branch objects, create minimal branch objects
      const branches = route.transportJobDTO.branchIDs.map(
        (branchId, index) => ({
          id: branchId,
          branchId: branchId,
          branchName:
            route.transportJobDTO.branchNames?.[index] || `Branch ${branchId}`,
        })
      );
      // console.log('Created branches from branchIDs:', branches);
      return branches;
    } else if (
      route.branchIds &&
      Array.isArray(route.branchIds) &&
      route.branchIds.length > 0
    ) {
      // Handle enhanced branchIds from detailed route fetching
      const branches = route.branchIds.map((branchId, index) => ({
        id: branchId,
        branchId: branchId,
        branchName: `Branch ${branchId}`, // Minimal branch object
      }));
      // console.log('Created branches from route.branchIds:', branches);
      return branches;
    }

    // console.log('No branches found for route:', route.routeName || route.name || route.id);
    return [];
  };

  // Helper function to get transport orders from route (handles both data structures including getAllRouteSchedules)
  const getRouteTransportOrders = (route) => {
    // From getAllRouteSchedules API response: transportJobDTO.transportOrders
    return (
      route.transportJobDTO?.transportOrders ||
      route.transportOrderDTOS ||
      route.transportOrders ||
      []
    );
  };

  // Helper function to get route name (handles both data structures including getAllRouteSchedules)
  const getRouteName = (route) => {
    // From getAllRouteSchedules API response: routeDTO.routeName
    return (
      route.routeDTO?.routeName ||
      route.name ||
      route.routeName ||
      `Route ${route.id}`
    );
  };

  // Get all transport orders from all outlets
  const allTransportOrders = useMemo(() => {
    return outlets.flatMap((outlet) => outlet.transportOrderDTOS || []);
  }, [outlets]);

  // Track routes that have been manually modified by the user to prevent auto-population
  const [manuallyModifiedRoutes, setManuallyModifiedRoutes] = useState(
    new Set()
  );

  // Track today's assigned transport order IDs (permanent + temporary)
  // This ensures that when viewing past dates to use templates, we still subtract
  // the orders already assigned to today's plan from the available orders list
  const [todaysAssignedTransportOrderIds, setTodaysAssignedTransportOrderIds] =
    useState(new Set());

  // Track routes that have been auto-populated to trigger API updates
  const processedAutoRoutesRef = useRef(new Set());

  const existingRouteOrderIds = new Set(
    (routes || []).flatMap((r) =>
      (r.transportJobDTO?.transportOrders || r.transportOrderDTOS || []).map(
        (order) => order.id
      )
    )
  );

  // Auto-populate routes with matching orders from outlets when outlets change
  const { routes: routesWithAutoOrders, modifiedRoutes } = useMemo(() => {
    const modifiedRoutesSet = new Set();

    // Load temporary routes and combine with permanent routes
    const tempRoutes = getTempRoutes(selectedDate);

    // Enhance temporary routes with current vehicle capacity
    const enhancedTempRoutes = tempRoutes.map((tempRoute) => {
      if (tempRoute.vehicleId || tempRoute.transportJobDTO?.vehicleId) {
        const vehicleId =
          tempRoute.vehicleId || tempRoute.transportJobDTO?.vehicleId;
        const currentCapacity = getCurrentVehicleCapacity(vehicleId);

        if (currentCapacity !== null) {
          // console.log(`Updating capacity for temp route ${tempRoute.routeName}: ${tempRoute.capacity} → ${currentCapacity}`);

          // Update the capacity in the temporary route object
          const updatedTempRoute = {
            ...tempRoute,
            capacity: currentCapacity,
            vehicleCapacity: currentCapacity,
          };

          // Also update in transportJobDTO if it exists
          if (updatedTempRoute.transportJobDTO) {
            updatedTempRoute.transportJobDTO = {
              ...updatedTempRoute.transportJobDTO,
              vehicleCapacity: currentCapacity,
            };

            // Update vehicleDTO if it exists
            if (updatedTempRoute.transportJobDTO.vehicleDTO) {
              updatedTempRoute.transportJobDTO.vehicleDTO = {
                ...updatedTempRoute.transportJobDTO.vehicleDTO,
                capacity: currentCapacity,
              };
            }
          }

          return updatedTempRoute;
        }
      }
      return tempRoute;
    });

    const allRoutes = [...(routes || []), ...enhancedTempRoutes];

    // If a temporary route exists for the same route name and date,
    // hide the corresponding permanent route to avoid duplicate cards.
    const tempRouteKeys = new Set();
    const normalizeDateKey = (route) => {
      const rawDate =
        route.routeDate ||
        route.transportJobDTO?.routeDate ||
        route.routeDTO?.routeDate ||
        route.date ||
        selectedDate;
      try {
        return formatDateForAPI(new Date(rawDate));
      } catch {
        return formatDateForAPI(selectedDate);
      }
    };

    enhancedTempRoutes.forEach((tempRoute) => {
      const name = getRouteName(tempRoute);
      const dateKey = normalizeDateKey(tempRoute);
      tempRouteKeys.add(`${name}__${dateKey}`);
    });

    const dedupedRoutes = allRoutes.filter((route) => {
      if (route.isTemporary || route.tempId) return true;
      const name = getRouteName(route);
      const dateKey = normalizeDateKey(route);
      const key = `${name}__${dateKey}`;
      // If a temp route exists for this name/date, hide the permanent one
      return !tempRouteKeys.has(key);
    });

    // console.log('=== AUTO-POPULATION DEBUG ===');
    // console.log('Permanent routes:', routes?.length || 0);
    // console.log('Temporary routes loaded:', tempRoutes.length);
    // console.log('Total routes (permanent + temporary):', allRoutes.length);
    // console.log('Total routes after de-duplication:', dedupedRoutes.length);
    // console.log('Available transport orders:', allTransportOrders.length);
    // console.log('Manually modified routes:', Array.from(manuallyModifiedRoutes));

    // Log temporary routes details
    if (tempRoutes.length > 0) {
      // console.log('Temporary routes details:');
      tempRoutes.forEach((tempRoute) => {
        const branches = tempRoute.branches || [];
        const branchIds = branches.map((b) => b.id || b.branchId);
        // console.log(`  - ${tempRoute.routeName}: branches = ${branchIds.join(', ')}, orders = ${tempRoute.transportOrderDTOS?.length || 0}`);
      });
    }

    if (
      !dedupedRoutes ||
      dedupedRoutes.length === 0 ||
      !allTransportOrders ||
      allTransportOrders.length === 0
    ) {
      // console.log('Skipping auto-population: no routes or orders');
      return { routes: dedupedRoutes, modifiedRoutes: modifiedRoutesSet };
    }

    // console.log('Starting auto-population process...');

    const result = dedupedRoutes.map((route) => {
      // Check if this is today's date
      const isToday = () => {
        const today = formatDateForAPI(new Date());
        const routeDate =
          route.routeDate ||
          (route.transportJobDTO &&
            formatDateForAPI(new Date(route.transportJobDTO.routeDate))) ||
          today;
        return routeDate === today;
      };

      // Get route identifier for tracking manual modifications
      const routeId = route.id || route.routeId || route.tempId;
      const isManuallyModified = manuallyModifiedRoutes.has(routeId);

      // Check if route has existing orders
      const existingOrders = getRouteTransportOrders(route);
      const hasExistingOrders = existingOrders && existingOrders.length > 0;

      const routeName = route.routeName || route.name || `Route ${route.id}`;
      // console.log(`Checking route "${routeName}" for auto-population...`);
      // console.log(`  - Is temporary: ${route.isTemporary}`);
      // console.log(`  - Is today: ${isToday()}`);
      // console.log(`  - Has existing orders: ${hasExistingOrders} (${existingOrders?.length || 0} orders)`);
      // console.log(`  - Is manually modified: ${isManuallyModified}`);

      // Skip auto-population for past routes (unless temporary)
      if (!isToday() && !route.isTemporary) {
        // console.log(`  - Skipping past route "${routeName}"`);
        return route; // Leave past routes unchanged
      }

      // Skip auto-population for routes that have been manually modified by the user
      if (isManuallyModified) {
        // console.log(`  - Skipping route "${routeName}" - manually modified by user`);
        return route; // Don't auto-populate routes that user has manually modified
      }

      // Skip auto-population for routes that already have orders
      if (hasExistingOrders) {
        // console.log(`  - Skipping route "${routeName}" with existing orders (temporary: ${route.isTemporary})`);
        return route; // Don't override existing orders for any route that has them
      }

      // Auto-populate with matching orders
      const routeBranches = getRouteBranches(route);

      if (!routeBranches || routeBranches.length === 0) {
        // console.log(`  - No branches found for route "${routeName}", skipping auto-population`);
        return route;
      }

      const matchingOrders = getOrdersForRouteBranches(
        allTransportOrders,
        routeBranches
      );

      // console.log(`  - Auto-populating route "${routeName}" with ${matchingOrders.length} matching orders`);
      // console.log(`  - Route branches:`, routeBranches.map(b => ({ id: b.id || b.branchId, name: b.branchName || b.name })));

      if (matchingOrders.length > 0) {
        // console.log(`  - Matching orders:`, matchingOrders.map(o => ({
        //   id: o.id,
        //   branchId: o.deliveryLocationId || o.branchId,
        //   branchName: o.deliveryLocationName || o.branchName
        // })));

        // Mark this route as modified for API update
        modifiedRoutesSet.add(routeId);
      }

      const filteredMatchingOrders = matchingOrders.filter(
        (order) => !existingRouteOrderIds.has(order.id)
      );

      const updatedRoute = {
        ...route,
        transportOrderDTOS: filteredMatchingOrders,
        transportJobDTO: route.transportJobDTO
          ? {
              ...route.transportJobDTO,
              transportOrders: filteredMatchingOrders,
            }
          : route.transportJobDTO,
      };

      // If this is a temporary route, update localStorage with the new assignments
      if (route.isTemporary && filteredMatchingOrders.length > 0) {
        const orderIds = filteredMatchingOrders.map((order) => order.id);
        // console.log(`Updating localStorage for temporary route "${routeName}" with ${orderIds.length} order IDs and transport orders`);
        updateTempRouteTransportIds(
          route.tempId || route.id,
          orderIds,
          selectedDate,
          filteredMatchingOrders
        );
      }

      return updatedRoute;
    });

    return { routes: result, modifiedRoutes: modifiedRoutesSet };
  }, [
    routes,
    allTransportOrders,
    selectedDate,
    tempRouteRefreshCounter,
    getCurrentVehicleCapacity,
    manuallyModifiedRoutes,
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  // Call API for auto-populated routes
  useEffect(() => {
    const toProcess = [];
    modifiedRoutes.forEach((routeId) => {
      if (!processedAutoRoutesRef.current.has(routeId)) {
        toProcess.push(routeId);
        processedAutoRoutesRef.current.add(routeId);
      }
    });

    if (toProcess.length > 0) {
      const updateRoutes = async () => {
        for (const routeId of toProcess) {
          const route = routesWithAutoOrders.find(
            (r) => (r.id || r.routeId || r.tempId) === routeId
          );
          if (route) {
            const transportOrders = getRouteTransportOrders(route);
            const payload = {
              routeId: route.routeId || route.id,
              routeDate: formatDateForAPI(selectedDate),
              vehicleId: route.vehicleId || route.transportJobDTO?.vehicleId,
              transportIds: transportOrders.map((to) => to.id),
              branchIds: route.branchIds || [],
              branchIDs: route.branchIds || [],
              branches: route.branches || [],
              active: route.active !== undefined ? route.active : true,
              scheduleId: route.id || route.scheduleId,
            };
            try {
              if (route.isTemporary || route.tempId) {
                await processJobInBulkForTemp([payload]);
              } else {
                await processJobInBulk([payload]);
              }
              // console.log(`Auto-updated route ${routeId} with API after auto-population`);
            } catch (error) {
              console.error(
                'Error auto-updating route after auto-population:',
                error
              );
            }
          }
        }
      };
      updateRoutes();
    }
  }, [modifiedRoutes, routesWithAutoOrders, selectedDate]);

  // Track transport orders assigned on the currently selected routes date
  // (today or any other date shown in the Routes section).
  const assignedTransportOrderIdsForSelectedDate = useMemo(() => {
    const ids = new Set();

    (routesWithAutoOrders || [])
      .flatMap((route) => getRouteTransportOrders(route))
      .forEach((to) => {
        if (to && to.id) {
          ids.add(to.id);
        }
      });

    return ids;
  }, [routesWithAutoOrders]);

  // Calculate available transport orders (not assigned to any route) without date filtering
  const availableTransportOrders = useMemo(() => {
    // console.log("=== AVAILABLE ORDERS CALCULATION (USING TODAY'S + SELECTED DATE ASSIGNMENTS) ===");
    const availableOrders = allTransportOrders.filter(
      (transportOrder) =>
        !todaysAssignedTransportOrderIds.has(transportOrder.id) &&
        !assignedTransportOrderIdsForSelectedDate.has(transportOrder.id)
    );

    // console.log(
    //   `Available orders: ${availableOrders.length} out of ${allTransportOrders.length} total (after subtracting today's assignments)`
    // );

    return availableOrders;
  }, [
    allTransportOrders,
    todaysAssignedTransportOrderIds,
    assignedTransportOrderIdsForSelectedDate,
  ]);

  // Keep today's assigned transport order IDs in sync
  useEffect(() => {
    const today = new Date();
    const isSameDay = (d1, d2) => formatDateForAPI(d1) === formatDateForAPI(d2);

    const updateFromRoutesInMemory = () => {
      const ids = new Set(
        (routesWithAutoOrders || [])
          .flatMap((route) => getRouteTransportOrders(route))
          .map((to) => to.id)
          .filter(Boolean)
      );
      setTodaysAssignedTransportOrderIds(ids);
    };

    const fetchAndComputeTodayAssignments = async () => {
      try {
        const routeSchedulesData = await getRouteSchedulesByDate(today);
        let routesArray = [];
        if (Array.isArray(routeSchedulesData)) {
          routesArray = routeSchedulesData;
        } else if (routeSchedulesData && routeSchedulesData.content) {
          routesArray = Array.isArray(routeSchedulesData.content)
            ? routeSchedulesData.content
            : [];
        } else if (
          routeSchedulesData &&
          Array.isArray(routeSchedulesData.data)
        ) {
          routesArray = routeSchedulesData.data;
        } else {
          routesArray = [];
        }

        // Merge with temporary routes stored for today
        const todaysTempRoutes = getTempRoutes(today) || [];
        const allTodayRoutes = [...routesArray, ...todaysTempRoutes];

        const ids = new Set(
          allTodayRoutes
            .flatMap((route) => getRouteTransportOrders(route))
            .map((to) => to.id)
            .filter(Boolean)
        );
        setTodaysAssignedTransportOrderIds(ids);
        hasFetchedTodayAssignments.current = true;
      } catch (e) {
        console.error(
          "Failed to compute today's assigned transport orders:",
          e
        );
        setTodaysAssignedTransportOrderIds(new Set());
      }
    };

    if (isSameDay(selectedDate, today)) {
      // When viewing today, derive from the currently loaded routes (permanent + temp)
      updateFromRoutesInMemory();
      // Reset the flag when viewing today since we're using in-memory data
      hasFetchedTodayAssignments.current = false;
    } else {
      // When viewing a different date, only fetch today's assignments if we haven't fetched them yet
      // or if temp routes have changed (to keep assignments up-to-date)
      if (!hasFetchedTodayAssignments.current || tempRouteRefreshCounter > 0) {
        fetchAndComputeTodayAssignments();
      }
    }
    // Recompute when temp routes change to keep assignments up-to-date
  }, [selectedDate, routesWithAutoOrders, tempRouteRefreshCounter]);

  // Use routes with auto-populated orders
  const filteredRoutes = useMemo(() => {
    // console.log('TransportJobPage - filteredRoutes calculation, routes state:', routesWithAutoOrders);
    // console.log('TransportJobPage - routes length:', Array.isArray(routesWithAutoOrders) ? routesWithAutoOrders.length : 'Not an array');
    // console.log('TransportJobPage - routes data:', routesWithAutoOrders);
    return routesWithAutoOrders || []; // Ensure we always return an array
  }, [routesWithAutoOrders]);

  const onDragStart = ({ active }) => {
    setActiveId(active.id);
  };

  const normalizeDateOnly = (value) => {
    if (!value) return null;
    const date = new Date(value);
    if (isNaN(date.getTime())) return null;
    date.setHours(0, 0, 0, 0);
    return date;
  };

  const formatFriendlyDate = (value) => {
    if (!value) return 'unknown date';
    try {
      return value.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return 'unknown date';
    }
  };

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) {
      setActiveId(null);
      return;
    }

    const { data } = active;

    // Check if dragging a transport order
    if (data.current?.type === 'transportOrder') {
      const transportOrder = data.current.transportOrder;
      // console.log('Dragging transport order:', transportOrder);
      const routeId = over.id;

      // Find all routes currently containing this order (could be more than one due to prior issues)
      const routesContainingOrder = routesWithAutoOrders.filter((route) =>
        getRouteTransportOrders(route).some((to) => to.id === transportOrder.id)
      );
      // First match (if any) considered as original source for backwards compatibility
      const sourceRoute =
        routesContainingOrder.length > 0 ? routesContainingOrder[0] : null;

      // Find target route - handle both route.id and route.routeId - use auto-populated routes
      const targetRoute = routesWithAutoOrders.find((route) => {
        const currentRouteId =
          route.routeId ||
          route.transportJobDTO?.routeId ||
          route.transportJobDTO?.id ||
          route.id;
        return currentRouteId === routeId;
      });

      if (!targetRoute) {
        setSnackbar({
          open: true,
          message: 'Unable to identify target route for this assignment.',
          severity: 'error',
        });
        setActiveId(null);
        return;
      }

      const orderDate = normalizeDateOnly(transportOrder.deliveryDateFrom);
      const routeDate = normalizeDateOnly(
        targetRoute.routeDate ||
          targetRoute.transportJobDTO?.routeDate ||
          targetRoute.routeDTO?.routeDate ||
          selectedDate
      );

      if (
        orderDate &&
        routeDate &&
        orderDate.getTime() !== routeDate.getTime()
      ) {
        setSnackbar({
          open: true,
          message: `Order dated ${formatFriendlyDate(
            orderDate
          )} can only be assigned to routes scheduled for the same day (route date is ${formatFriendlyDate(
            routeDate
          )}).`,
          severity: 'warning',
        });
        setActiveId(null);
        return;
      }

      // If source and target are the same route, don't do anything
      if (sourceRoute && targetRoute) {
        const sourceRouteId =
          sourceRoute.routeId ||
          sourceRoute.transportJobDTO?.routeId ||
          sourceRoute.transportJobDTO?.id ||
          sourceRoute.id;
        const targetRouteId =
          targetRoute.routeId ||
          targetRoute.transportJobDTO?.routeId ||
          targetRoute.transportJobDTO?.id ||
          targetRoute.id;
        if (sourceRouteId === targetRouteId) {
          setActiveId(null);
          return;
        }
      }

      // Check if transport order already exists in target route
      const targetTransportOrders = getRouteTransportOrders(targetRoute);
      const transportOrderExists = targetTransportOrders.some(
        (to) => to.id === transportOrder.id
      );

      if (transportOrderExists) {
        setSnackbar({
          open: true,
          message: `Transport order "${transportOrder.branchName}" is already in this route!`,
          severity: 'warning',
        });
        setActiveId(null);
        return;
      }

      // Handle temporary route updates in local storage
      let tempRouteUpdated = false;

      // Calculate updated transport orders for the target route
      const currentTransportOrders = getRouteTransportOrders(targetRoute);
      const updatedTransportOrders = [
        ...currentTransportOrders,
        transportOrder,
      ];
      // Deduplicate by ID
      const seen = new Set();
      const dedupTransportOrders = updatedTransportOrders.filter((to) => {
        if (seen.has(to.id)) return false;
        seen.add(to.id);
        return true;
      });
      const updatedTransportIds = dedupTransportOrders.map((to) => to.id);

      // Check if it's a temporary route
      const isTempRoute = targetRoute?.isTemporary || targetRoute?.tempId;

      // Get branch information
      const branches = targetRoute.branches || [];
      const branchIds =
        targetRoute.branchIds || branches.map((b) => b.id || b.branchId) || [];

      // Prepare payload
      const routePayload = {
        routeId:
          targetRoute.routeId ||
          targetRoute.transportJobDTO?.routeId ||
          targetRoute.id,
        routeDate: formatDateForAPI(selectedDate),
        vehicleId:
          targetRoute.vehicleId || targetRoute.transportJobDTO?.vehicleId,
        transportIds: updatedTransportIds,
        branchIds: branchIds,
        branchIDs: branchIds,
        branches: branches,
        active: targetRoute.active !== undefined ? targetRoute.active : true,
      };

      // Add scheduleId for permanent routes
      if (!isTempRoute) {
        routePayload.scheduleId = targetRoute.id || targetRoute.scheduleId;
      }

      // Call API first before updating state
      (async () => {
        try {
          // Call appropriate API based on route type
          if (isTempRoute) {
            await processJobInBulkForTemp([routePayload]);
          } else {
            await processJobInBulk([routePayload]);
          }

          // If API succeeds, proceed with state updates
          // STEP 1: First, remove the order from ALL temporary routes (comprehensive cleanup)
          // This ensures no duplicate orders across temporary routes
          try {
            const allTempRoutes = getTempRoutes(selectedDate) || [];
            for (const tr of allTempRoutes) {
              if (!tr?.tempId) continue;
              const containsOrder = getRouteTransportOrders(tr).some(
                (to) => to.id === transportOrder.id
              );
              if (containsOrder) {
                const remainingOrders = getRouteTransportOrders(tr).filter(
                  (to) => to.id !== transportOrder.id
                );
                const remainingIds = remainingOrders.map((to) => to.id);
                updateTempRouteTransportIds(
                  tr.tempId,
                  remainingIds,
                  selectedDate,
                  remainingOrders
                );
                tempRouteUpdated = true;
                // console.log(`Removed order ${transportOrder.id} from temp route ${tr.tempId}`);
              }
            }
          } catch (e) {
            console.warn('Comprehensive temp routes cleanup failed:', e);
          }

          // STEP 2: If target is temporary, add the order to target route (after cleanup above)
          if (targetRoute?.isTemporary || targetRoute?.tempId) {
            updateTempRouteTransportIds(
              targetRoute.tempId,
              updatedTransportIds,
              selectedDate,
              dedupTransportOrders
            );
            tempRouteUpdated = true;
            // console.log(`Added order ${transportOrder.id} to temp target route ${targetRoute.tempId}`);
          }

          // Force a re-render to pick up temporary route changes immediately
          if (tempRouteUpdated) {
            // Increment counter to trigger routesWithAutoOrders useMemo recalculation
            setTempRouteRefreshCounter((prev) => prev + 1);
          }

          // Update routes - either move from source route or add from outlets
          // Use a two-pass approach: first remove from all routes, then add to target
          setRoutes((prev) => {
            // PASS 1: Remove the order from ALL routes first (comprehensive cleanup)
            const cleanedRoutes = prev.map((r) => {
              const currentTransportOrders = getRouteTransportOrders(r);
              const hasOrder = currentTransportOrders.some(
                (to) => to.id === transportOrder.id
              );

              if (hasOrder) {
                const updatedTransportOrders = currentTransportOrders.filter(
                  (to) => to.id !== transportOrder.id
                );
                const updatedTransportIds = updatedTransportOrders.map(
                  (to) => to.id
                );
                // console.log(`Removing order ${transportOrder.id} from permanent route ${r.id || r.routeId}`);

                if (r.transportJobDTO) {
                  return {
                    ...r,
                    transportJobDTO: {
                      ...r.transportJobDTO,
                      transportOrders: updatedTransportOrders,
                    },
                    transportIds: updatedTransportIds,
                  };
                } else {
                  return {
                    ...r,
                    transportOrderDTOS: updatedTransportOrders,
                    transportIds: updatedTransportIds,
                  };
                }
              }
              return r;
            });

            // PASS 2: Add the order to the target route (if target is permanent)
            return cleanedRoutes.map((r) => {
              const currentRouteId =
                r.routeId ||
                r.transportJobDTO?.routeId ||
                r.transportJobDTO?.id ||
                r.id;

              if (currentRouteId === routeId) {
                // console.log(`Adding order ${transportOrder.id} to permanent target route ${currentRouteId}`);

                // Handle both data structures
                if (r.transportJobDTO) {
                  return {
                    ...r,
                    transportJobDTO: {
                      ...r.transportJobDTO,
                      transportOrders: dedupTransportOrders,
                    },
                    transportIds: updatedTransportIds,
                  };
                } else {
                  return {
                    ...r,
                    transportOrderDTOS: dedupTransportOrders,
                    transportIds: updatedTransportIds,
                  };
                }
              }
              return r;
            });
          });

          // Mark both source and target routes as manually modified to prevent auto-population
          if (sourceRoute) {
            const sourceRouteIdentifier =
              sourceRoute.id || sourceRoute.routeId || sourceRoute.tempId;
            if (sourceRouteIdentifier) {
              setManuallyModifiedRoutes(
                (prev) => new Set([...prev, sourceRouteIdentifier])
              );
              // console.log(`Marking source route ${sourceRouteIdentifier} as manually modified`);
            }
          }

          if (targetRoute) {
            const targetRouteIdentifier =
              targetRoute.id || targetRoute.routeId || targetRoute.tempId;
            if (targetRouteIdentifier) {
              setManuallyModifiedRoutes(
                (prev) => new Set([...prev, targetRouteIdentifier])
              );
              // console.log(`Marking target route ${targetRouteIdentifier} as manually modified`);
            }
          }

          setSnackbar({
            open: true,
            message: `Transport order "${transportOrder.branchName}" assigned to route successfully!`,
            severity: 'success',
          });
        } catch (error) {
          console.error('Error saving route after drag and drop:', error);

          // Extract meaningful error message from API response
          let errorMessage = 'Failed to save route changes. Please try again.';

          if (error.response?.data) {
            const errorData = error.response.data;
            // Check for specific error messages
            if (errorData.message) {
              errorMessage = errorData.message;
            } else if (errorData.error) {
              errorMessage = errorData.error;
            } else if (typeof errorData === 'string') {
              errorMessage = errorData;
            } else if (Array.isArray(errorData) && errorData.length > 0) {
              // Handle array of errors
              errorMessage = errorData.map((e) => e.message || e).join(', ');
            }

            // Check for specific error patterns
            if (
              errorMessage.toLowerCase().includes('no eligible branch') ||
              errorMessage.toLowerCase().includes('no eligible') ||
              errorMessage.toLowerCase().includes('branch')
            ) {
              errorMessage = 'This branch is not eligible for this route.';
            }
          } else if (error.message) {
            errorMessage = error.message;
          }

          setSnackbar({
            open: true,
            message: errorMessage,
            severity: 'error',
          });

          // Do not update state if API fails
          setActiveId(null);
          return;
        }

        setActiveId(null);
      })();
    } else {
      setActiveId(null);

      if (!over) return;

      const routeId = over.id;
      const data = active.data.current;

      if (data?.type === 'branch') {
        const targetRoute = routes.find((r) => r.id === routeId);

        if (!targetRoute) {
          // console.log('Target route not found:', routeId);
          return;
        }

        const targetBranches = getRouteBranches(targetRoute);

        // Check if branch already exists in the target route
        const branchExists = targetBranches.some(
          (b) => b.id === data.branch.id
        );
        if (branchExists) {
          setSnackbar({
            open: true,
            message: t('jobPlanner.alreadyAssigned', {
              branch: data.branch.name,
            }),
            severity: 'warning',
          });
          return;
        }

        // Check if the branch is currently in another route (for move operation)
        const sourceRoute = routes.find((route) =>
          getRouteBranches(route).some((branch) => branch.id === data.branch.id)
        );

        // Calculate current capacity usage
        const currentItems = targetBranches.reduce(
          (sum, branch) => sum + (branch.itemCount || 0),
          0
        );
        const newTotalItems = currentItems + (data.branch.itemCount || 0);

        // Update routes - either move from source route or add from outlets
        setRoutes((prev) =>
          prev.map((r) => {
            if (r.id === routeId) {
              // Add to target route - handle both data structures
              const currentBranches = getRouteBranches(r);
              const updatedBranches = [...currentBranches, data.branch];

              // Update both branches and branchIds arrays
              const updatedBranchIds = updatedBranches.map(
                (branch) => branch.id
              );

              return {
                ...r,
                branches: updatedBranches,
                branchIds: updatedBranchIds, // Ensure branchIds is always updated
              };
            } else if (sourceRoute && r.id === sourceRoute.id) {
              // Remove from source route if this is a move operation
              const currentBranches = getRouteBranches(r);
              const updatedBranches = currentBranches.filter(
                (b) => b.id !== data.branch.id
              );

              // Update both branches and branchIds arrays
              const updatedBranchIds = updatedBranches.map(
                (branch) => branch.id
              );

              return {
                ...r,
                branches: updatedBranches,
                branchIds: updatedBranchIds, // Ensure branchIds is always updated
              };
            }
            return r;
          })
        );

        // Show appropriate message based on operation type and capacity
        const targetRouteName = getRouteName(targetRoute);

        if (newTotalItems > targetRoute.capacity) {
          const overCapacity = newTotalItems - targetRoute.capacity;
          setSnackbar({
            open: true,
            message:
              t('jobPlanner.addedToRouteOverCapacity', {
                branch: data.branch.name,
                route: targetRouteName,
                overCapacity: overCapacity,
              }) ||
              `${data.branch.name} added to ${targetRouteName} (${overCapacity} items over capacity)`,
            severity: 'warning',
          });
        } else {
          setSnackbar({
            open: true,
            message: t('jobPlanner.addedToRoute', {
              branch: data.branch.name,
              count: data.branch.itemCount || 0,
              route: targetRouteName,
            }),
            severity: 'success',
          });
        }
      }
    }
  };

  const removeTransportOrder = async (routeId, transportOrderId) => {
    // Find route in both permanent routes and auto-populated routes (which include temporary routes)
    const route = routesWithAutoOrders.find((r) => {
      const currentRouteId =
        r.routeId ||
        r.transportJobDTO?.routeId ||
        r.transportJobDTO?.id ||
        r.id;
      return currentRouteId === routeId;
    });

    const routeTransportOrders = getRouteTransportOrders(route);
    const transportOrder = routeTransportOrders?.find(
      (to) => to.id === transportOrderId
    );

    // Mark this route as manually modified to prevent auto-population
    const routeIdentifier = routeId || route?.id || route?.tempId;
    if (routeIdentifier) {
      setManuallyModifiedRoutes((prev) => new Set([...prev, routeIdentifier]));
      // console.log(`Marking route ${routeIdentifier} as manually modified to prevent auto-population`);
    }

    // Handle temporary route updates in local storage
    if (route?.isTemporary || route?.tempId) {
      const currentTransportOrders = getRouteTransportOrders(route);
      const updatedTransportOrders = currentTransportOrders.filter(
        (to) => to.id !== transportOrderId
      );
      const updatedTransportIds = updatedTransportOrders.map((to) => to.id);

      updateTempRouteTransportIds(
        route.tempId,
        updatedTransportIds,
        selectedDate,
        updatedTransportOrders
      );

      // Force a re-render to pick up temporary route changes immediately
      setTempRouteRefreshCounter((prev) => prev + 1);
    } else {
      // For permanent routes, update via API immediately
      try {
        const currentTransportOrders = getRouteTransportOrders(route);
        const updatedTransportOrders = currentTransportOrders.filter(
          (to) => to.id !== transportOrderId
        );
        const updatedTransportIds = updatedTransportOrders.map((to) => to.id);

        // Get route branches for the API call
        const routeBranches = route.branches || [];
        const branchIds =
          route.branchIds || routeBranches.map((b) => b.id || b.branchId) || [];

        // Prepare the route schedule payload for the API
        const routeSchedulePayload = {
          scheduleId: route.id || route.scheduleId,
          routeId: route.routeId || route.transportJobDTO?.routeId || route.id,
          routeDate: formatDateForAPI(selectedDate),
          vehicleId: route.vehicleId || route.transportJobDTO?.vehicleId,
          transportIds: updatedTransportIds,
          branchIds: branchIds,
          branches: routeBranches,
          active: route.active !== undefined ? route.active : true,
        };

        // console.log('Updating route schedule via API:', routeSchedulePayload);

        // Call the API to update the route schedule
        await updateRouteSchedule(routeSchedulePayload);

        // console.log('Route schedule updated successfully via API');
      } catch (error) {
        console.error('Error updating route schedule via API:', error);
        setSnackbar({
          open: true,
          message: 'Failed to update route. Please try again.',
          severity: 'error',
        });
        return; // Don't update local state if API call failed
      }
    }

    setRoutes((prev) =>
      prev.map((r) => {
        const currentRouteId =
          r.routeId ||
          r.transportJobDTO?.routeId ||
          r.transportJobDTO?.id ||
          r.id;

        if (currentRouteId === routeId) {
          const currentTransportOrders = getRouteTransportOrders(r);
          const updatedTransportOrders = currentTransportOrders.filter(
            (to) => to.id !== transportOrderId
          );
          const updatedTransportIds = updatedTransportOrders.map((to) => to.id);

          // Handle both data structures
          if (r.transportJobDTO) {
            // For getAllRouteSchedules structure
            return {
              ...r,
              transportJobDTO: {
                ...r.transportJobDTO,
                transportOrders: updatedTransportOrders,
              },
              transportIds: updatedTransportIds,
            };
          } else {
            // For regular route structure
            return {
              ...r,
              transportOrderDTOS: updatedTransportOrders,
              transportIds: updatedTransportIds,
            };
          }
        }
        return r;
      })
    );

    if (transportOrder) {
      setSnackbar({
        open: true,
        message: `Transport order "${transportOrder.branchName}" removed from route successfully!`,
        severity: 'info',
      });

      // Also, prevent duplicate auto-population: mark all routes with the same name/date as manually modified
      try {
        const routeNameKey = (route && (route.routeName || route.name)) || '';
        const routeDateKey = formatDateForAPI(
          (route && (route.routeDate || route.transportJobDTO?.routeDate)) ||
            selectedDate
        );

        // Add all duplicate route identifiers (same name & date) to manuallyModifiedRoutes
        setManuallyModifiedRoutes((prev) => {
          const newSet = new Set(prev);
          (routesWithAutoOrders || []).forEach((r) => {
            const rName = r.routeName || r.name || '';
            const rDate = formatDateForAPI(
              r.routeDate || r.transportJobDTO?.routeDate || selectedDate
            );
            if (rName === routeNameKey && rDate === routeDateKey) {
              const id = r.id || r.routeId || r.tempId;
              if (id) newSet.add(id);
            }
          });
          return newSet;
        });

        // Remove the transport order from any other routes where it may exist (frontend state)
        const otherRoutesWithOrder = (routesWithAutoOrders || []).filter((r) =>
          getRouteTransportOrders(r).some((to) => to.id === transportOrderId)
        );

        if (otherRoutesWithOrder.length > 0) {
          // Update local state to remove the transport order everywhere
          setRoutes((prev) =>
            prev.map((r) => {
              const currentTransportOrders = getRouteTransportOrders(r);
              if (
                !currentTransportOrders ||
                currentTransportOrders.length === 0
              )
                return r;

              const hasOrder = currentTransportOrders.some(
                (to) => to.id === transportOrderId
              );
              if (!hasOrder) return r;

              const updatedTransportOrders = currentTransportOrders.filter(
                (to) => to.id !== transportOrderId
              );
              const updatedIds = updatedTransportOrders.map((to) => to.id);

              if (r.transportJobDTO) {
                return {
                  ...r,
                  transportJobDTO: {
                    ...r.transportJobDTO,
                    transportOrders: updatedTransportOrders,
                  },
                  transportIds: updatedIds,
                  transportOrderDTOS: updatedTransportOrders,
                };
              }

              return {
                ...r,
                transportOrderDTOS: updatedTransportOrders,
                transportIds: updatedIds,
              };
            })
          );

          // Persist removals for permanent routes (call API) and update temp routes storage
          for (const otherRoute of otherRoutesWithOrder) {
            const identifier =
              otherRoute.routeId || otherRoute.id || otherRoute.tempId;
            if (identifier === routeIdentifier) continue; // skip already-processed original route

            // Build updated arrays
            const currentTransportOrders = getRouteTransportOrders(otherRoute);
            const updatedTransportOrders = currentTransportOrders.filter(
              (to) => to.id !== transportOrderId
            );
            const updatedTransportIds = updatedTransportOrders.map(
              (to) => to.id
            );

            if (otherRoute.isTemporary || otherRoute.tempId) {
              // Update local storage for temporary route
              try {
                updateTempRouteTransportIds(
                  otherRoute.tempId || otherRoute.id,
                  updatedTransportIds,
                  selectedDate,
                  updatedTransportOrders
                );
                setTempRouteRefreshCounter((prev) => prev + 1);
              } catch (e) {
                console.error('Failed to update temp route storage:', e);
              }
            } else {
              // Persist change via API for permanent routes
              try {
                const routeBranches = otherRoute.branches || [];
                const branchIds =
                  otherRoute.branchIds ||
                  routeBranches.map((b) => b.id || b.branchId) ||
                  [];

                const routeSchedulePayload = {
                  scheduleId: otherRoute.id || otherRoute.scheduleId,
                  routeId:
                    otherRoute.routeId ||
                    otherRoute.transportJobDTO?.routeId ||
                    otherRoute.id,
                  routeDate: formatDateForAPI(selectedDate),
                  vehicleId:
                    otherRoute.vehicleId ||
                    otherRoute.transportJobDTO?.vehicleId,
                  transportIds: updatedTransportIds,
                  branchIds: branchIds,
                  branches: routeBranches,
                  active:
                    otherRoute.active !== undefined ? otherRoute.active : true,
                };

                await updateRouteSchedule(routeSchedulePayload);
              } catch (e) {
                console.error('Failed to persist removal for other route:', e);
                // Non-blocking: user already saw the removed state in UI; show info
                setSnackbar({
                  open: true,
                  message:
                    'Removed transport order locally. Failed to persist change for some routes. Please refresh.',
                  severity: 'warning',
                });
              }
            }
          }
        }
      } catch (e) {
        console.error(
          'Error while ensuring order removal across duplicates:',
          e
        );
      }
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Add this new function to handle route creation
  const handleRouteCreated = (newRoute) => {
    // Show success message immediately for better UX
    setSnackbar({
      open: true,
      message:
        t('jobPlanner.routeCreatedSuccessfully', {
          routeName: newRoute.routeName || newRoute.name,
        }) ||
        `Route "${newRoute.routeName || newRoute.name}" created successfully`,
      severity: 'success',
    });

    // Trigger complete route reload with proper loading state (same as page navigation)
    // This ensures the new route is properly displayed with all its data
    if (handleFetchRoutesByDate) {
      // console.log('Reloading routes after route creation with loading state...');
      handleFetchRoutesByDate(selectedDate);
    }
  };
  // Add this function to handle restoring initial state
  const handleRestoreInitialState = (initialRoutesData) => {
    // Restore routes based on initial routes data
    setRoutes((prevRoutes) => {
      return prevRoutes.map((route) => {
        const initialRoute = initialRoutesData.find(
          (initial) => initial.routeId === (route.id || route.routeId)
        );

        if (initialRoute) {
          // Find all transport orders that should be in this route
          const targetTransportOrders = allTransportOrders.filter((to) =>
            initialRoute.transportIds.includes(to.id)
          );

          return {
            ...route,
            transportOrderDTOS: targetTransportOrders,
            transportIds: initialRoute.transportIds,
          };
        }

        return route;
      });
    });
  };

  // Handle auto-assignment of orders to routes based on branch IDs
  const handleAutoAssignOrders = useCallback(
    (routeId, branchesWithCounts) => {
      // console.log('Auto-assigning orders to route:', routeId, branchesWithCounts);

      // Find the target route
      const targetRoute = routesWithAutoOrders.find((route) => {
        const currentRouteId =
          route.routeId ||
          route.transportJobDTO?.routeId ||
          route.transportJobDTO?.id ||
          route.id ||
          route.tempId;
        return currentRouteId === routeId;
      });

      if (!targetRoute) {
        console.error('Target route not found for auto-assignment:', routeId);
        return;
      }

      // Get all orders that match the route's branches
      const ordersToAssign = [];
      branchesWithCounts.forEach((branch) => {
        if (branch.orderCount > 0) {
          const branchOrders = availableTransportOrders.filter(
            (order) =>
              (order.branchId || order.deliveryLocationId) === branch.id
          );
          ordersToAssign.push(...branchOrders);
        }
      });

      if (ordersToAssign.length === 0) {
        if (handleShowSnackbar) {
          handleShowSnackbar({
            open: true,
            message:
              t('jobPlanner.noOrdersToAssign') ||
              'No available orders to assign to this route',
            severity: 'info',
          });
        }
        return;
      }

      // Update routes state to assign the orders with deduplication and global uniqueness
      setRoutes((prev) =>
        prev.map((r) => {
          const currentRouteId =
            r.routeId ||
            r.transportJobDTO?.routeId ||
            r.transportJobDTO?.id ||
            r.id ||
            r.tempId;

          if (currentRouteId === routeId) {
            const currentTransportOrders = getRouteTransportOrders(r);
            const combined = [...currentTransportOrders, ...ordersToAssign];
            const seen = new Set();
            const updatedTransportOrders = combined.filter((to) => {
              if (seen.has(to.id)) return false;
              seen.add(to.id);
              return true;
            });
            const updatedTransportIds = updatedTransportOrders.map(
              (to) => to.id
            );

            // console.log(`Assigning ${ordersToAssign.length} orders to route ${routeId}`);

            // Handle both data structures
            if (r.transportJobDTO) {
              // For getAllRouteSchedules structure
              return {
                ...r,
                transportJobDTO: {
                  ...r.transportJobDTO,
                  transportOrders: updatedTransportOrders,
                },
                transportIds: updatedTransportIds,
                transportOrderDTOS: updatedTransportOrders, // Also update this for consistency
              };
            } else {
              // For regular route structure and temporary routes
              return {
                ...r,
                transportOrderDTOS: updatedTransportOrders,
                transportIds: updatedTransportIds,
              };
            }
          }

          return r;
        })
      );

      // Also remove assigned orders from all other routes to enforce uniqueness across routes
      setRoutes((prev) =>
        prev.map((r) => {
          const currentRouteId =
            r.routeId ||
            r.transportJobDTO?.routeId ||
            r.transportJobDTO?.id ||
            r.id ||
            r.tempId;
          if (currentRouteId === routeId) return r; // already updated above
          const currentTransportOrders = getRouteTransportOrders(r);
          if (currentTransportOrders.length === 0) return r;
          const ordersToAssignIds = new Set(ordersToAssign.map((o) => o.id));
          const filtered = currentTransportOrders.filter(
            (to) => !ordersToAssignIds.has(to.id)
          );
          if (filtered.length === currentTransportOrders.length) return r;
          const updatedIds = filtered.map((to) => to.id);
          if (r.transportJobDTO) {
            return {
              ...r,
              transportJobDTO: {
                ...r.transportJobDTO,
                transportOrders: filtered,
              },
              transportIds: updatedIds,
              transportOrderDTOS: filtered,
            };
          }
          return {
            ...r,
            transportOrderDTOS: filtered,
            transportIds: updatedIds,
          };
        })
      );

      if (handleShowSnackbar) {
        handleShowSnackbar({
          open: true,
          message:
            t('jobPlanner.planUpdated') ||
            `Updated plan: ${ordersToAssign.length} orders assigned to route`,
          severity: 'success',
        });
      }

      // Trigger refresh of temp routes if the target route is temporary
      if (targetRoute.tempId) {
        setTempRouteRefreshCounter((prev) => prev + 1);
      }
    },
    [routesWithAutoOrders, availableTransportOrders, handleShowSnackbar, t]
  );

  // Find the active dragging item for overlay
  const activeTransportOrder = activeId
    ? allTransportOrders.find(
        (transportOrder) => `transportOrder-${transportOrder.id}` === activeId
      )
    : null;

  // Fetch routes on component mount only (for initial load)
  useEffect(() => {
    const fetchInitialRoutes = async () => {
      try {
        setRoutesLoading(true);
        // Use today's date for initial load instead of selectedDate
        const today = new Date();
        const routeSchedulesData = await getRouteSchedulesByDate(today);
        // console.log('Fetched route schedules for initial load:', routeSchedulesData);
        // console.log('Route schedules data type:', typeof routeSchedulesData);
        // console.log('Route schedules data content:', routeSchedulesData.content);
        // console.log('Route schedules data length:', Array.isArray(routeSchedulesData) ? routeSchedulesData.length : 'Not an array');

        // Handle both direct array response and paginated response
        let routesArray;
        if (Array.isArray(routeSchedulesData)) {
          routesArray = routeSchedulesData;
        } else if (routeSchedulesData && routeSchedulesData.content) {
          routesArray = routeSchedulesData.content;
        } else if (
          routeSchedulesData &&
          Array.isArray(routeSchedulesData.data)
        ) {
          routesArray = routeSchedulesData.data;
        } else {
          routesArray = [];
        }

        // console.log('Routes array to set:', routesArray);
        // console.log('Routes array length:', Array.isArray(routesArray) ? routesArray.length : 'Not an array');

        setRoutes(routesArray);
        setApiFailures((prev) => ({ ...prev, routes: false }));
      } catch (error) {
        console.error('Failed to fetch route schedules:', error);
        // Comment out fallback to vehicles data - show error instead
        // setRoutes(vehicles);
        setApiFailures((prev) => ({ ...prev, routes: true }));
        setSnackbar({
          open: true,
          message:
            t('jobPlanner.routesApiError') ||
            'Failed to load routes from server. Please check your connection and try again.',
          severity: 'error',
        });
      } finally {
        setRoutesLoading(false);
      }
    };

    fetchInitialRoutes();
  }, [t]); // Only run on mount, not when selectedDate changes

  // Fetch outlets on component mount only (for initial load)
  useEffect(() => {
    const fetchInitialOutlets = async () => {
      try {
        setOutletsLoading(true);

        const normalizeOutlets = (data) => {
          if (!data) return [];
          if (Array.isArray(data)) return data;
          if (Array.isArray(data.content)) return data.content;
          if (Array.isArray(data.data)) return data.data;
          if (Array.isArray(data.outlets)) return data.outlets;
          return [];
        };

        // Format today's date as YYYY-MM-DD using timezone-safe formatting
        const today = new Date();
        const formattedDate = formatDateForAPI(today);

        // Try both single date and date range parameters, plus include default time for initial load
        // Use a default time of 12:00 AM (midnight) for initial load to avoid dependency on leftPanelTime
        const defaultTime = new Date();
        defaultTime.setHours(0, 0, 0, 0);
        const outletsData = await getAllOutlets({
          selectedDate: today,
          selectedTime: defaultTime,
        });
        // console.log('Fetched outlets for initial load:', formattedDate, outletsData);

        // Filter the data on frontend if backend filtering is not working properly
        let filteredOutletsData = normalizeOutlets(outletsData);
        if (Array.isArray(filteredOutletsData)) {
          filteredOutletsData = filteredOutletsData
            .map((outlet) => {
              const normalizedOrders = (outlet.transportOrderDTOS || [])
                .map((order) => {
                  const deliveryDateFrom =
                    order.deliveryDateFrom ||
                    order.earliestDeliveryDate ||
                    order.deliveryDate ||
                    order.orderDate;
                  return { ...order, deliveryDateFrom };
                })
                .filter((order) => {
                  if (!order.deliveryDateFrom) return false;
                  const orderDeliveryDate =
                    order.deliveryDateFrom.split('T')[0];
                  return orderDeliveryDate === formattedDate;
                });

              return {
                ...outlet,
                transportOrderDTOS: normalizedOrders,
              };
            })
            .filter(
              (outlet) =>
                outlet.transportOrderDTOS &&
                outlet.transportOrderDTOS.length > 0
            );
        }

        // console.log('Filtered outlets by deliveryDateFrom (initial):', filteredOutletsData);
        setOutlets(filteredOutletsData);
        setApiFailures((prev) => ({ ...prev, outlets: false }));
      } catch (error) {
        console.error('Failed to fetch outlets (initial load):', error);
        setApiFailures((prev) => ({ ...prev, outlets: true }));
        setSnackbar((prev) => ({
          open: true,
          message: prev.open
            ? `${prev.message}. Also failed to load outlets from server. Please check your connection and try again.`
            : t('jobPlanner.outletsApiError') ||
              'Failed to load outlets from server. Please check your connection and try again.',
          severity: 'error',
        }));
      } finally {
        setOutletsLoading(false);
      }
    };

    fetchInitialOutlets();
  }, [t]); // Only run on mount, leftPanelTime handled by handleDropdownTimeSelection

  // Fetch vehicles on component mount only (for vehicle capacity lookup)
  useEffect(() => {
    const fetchInitialVehicles = async () => {
      try {
        setVehiclesLoading(true);

        const response = await getAllVehicles({ size: 1000 }); // Load all vehicles
        // console.log('Vehicles API response (initial load):', response);

        if (response && Array.isArray(response.content)) {
          setVehicles(response.content);
          // console.log('Vehicles loaded successfully (initial load):', response.content.length, 'vehicles');
        } else if (Array.isArray(response)) {
          setVehicles(response);
          // console.log('Vehicles loaded successfully (initial load):', response.length, 'vehicles');
        } else {
          console.warn(
            'Unexpected vehicles response format (initial load):',
            response
          );
          setVehicles([]);
        }
      } catch (error) {
        console.error('Error fetching vehicles (initial load):', error);
        // Don't show error for vehicles as it's not critical for basic functionality
        setVehicles([]);
      } finally {
        setVehiclesLoading(false);
      }
    };

    fetchInitialVehicles();
  }, []);

  // Check if either API failed
  const hasApiFailures = apiFailures.routes || apiFailures.outlets;

  // Show loading state while fetching routes, outlets, and vehicles (initial load only, not date filtering)
  const isLoading = routesLoading || outletsLoading || vehiclesLoading;

  if (isLoading) {
    const loadingMessages = [];
    if (routesLoading) loadingMessages.push('routes');
    if (outletsLoading) loadingMessages.push('outlets');
    if (vehiclesLoading) loadingMessages.push('vehicles');

    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <PageLoader
          message={`Loading ${loadingMessages.join(' and ')}...`}
          height="85vh"
        />
      </ThemeProvider>
    );
  }

  // Show error component if either API failed
  if (hasApiFailures) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            height: '85vh',
            p: 3,
            textAlign: 'center',
          }}
        >
          <Typography variant="h5" color="error" gutterBottom>
            {t('jobPlanner.apiFailureTitle') || 'Service Unavailable'}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            {apiFailures.routes && apiFailures.outlets
              ? t('jobPlanner.bothApisFailedMessage') ||
                'Both routes and outlets services are currently unavailable. Please check your connection and try again.'
              : apiFailures.routes
              ? t('jobPlanner.routesApiFailedMessage') ||
                'Routes service is currently unavailable. Please check your connection and try again.'
              : t('jobPlanner.outletsApiFailedMessage') ||
                'Outlets service is currently unavailable. Please check your connection and try again.'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: '8px 16px',
                backgroundColor: '#1976d2',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              {t('jobPlanner.retryButton') || 'Retry'}
            </button>
            {/* Comment out fallback button - no longer using dummy data */}
            {/* <button
              onClick={() => {
                setApiFailures({ routes: false, outlets: false });
                // Continue with fallback data
              }}
              style={{
                padding: '8px 16px',
                backgroundColor: '#f57c00',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              {t('jobPlanner.continueWithFallbackButton') || 'Continue with Default Data'}
            </button> */}
          </Box>
        </Box>
      </ThemeProvider>
    );
  }

  const handleDeleteRoute = async (route) => {
    try {
      // console.log('Deleting route:', route);

      // Get the route schedule ID for the API call
      const scheduleId = route.id || route.scheduleId;

      // Get the unique identifier for filtering from state
      const routeId =
        route.routeId ||
        route.transportJobDTO?.routeId ||
        route.transportJobDTO?.id ||
        route.id;

      // Immediately update the UI state to show instant deletion
      setRoutes((prevRoutes) => {
        const filtered = prevRoutes.filter((r) => {
          const currentRouteId =
            r.routeId ||
            r.transportJobDTO?.routeId ||
            r.transportJobDTO?.id ||
            r.id;
          return currentRouteId !== routeId;
        });
        // console.log('Routes after deletion filter:', filtered);
        return filtered;
      });

      // API call happens in background - don't wait for it
      // Use scheduleId if available (for route schedules), otherwise use routeId (for regular routes)
      if (scheduleId) {
        deleteRouteSchedule(scheduleId).catch((error) => {
          console.error('Error deleting route schedule from server:', error);
          // If the server deletion fails, we could revert the UI state here
          // but for now we'll keep the UI optimistic
        });
      } else if (routeId) {
        deleteRoute(routeId).catch((error) => {
          console.error('Error deleting route from server:', error);
          // If the server deletion fails, we could revert the UI state here
          // but for now we'll keep the UI optimistic
        });
      }

      // Note: Success snackbar will be shown by RouteCard component
      // Don't show snackbar here to avoid duplicate messages
    } catch (error) {
      console.error('Error deleting route:', error);
      // Error snackbar will be shown by RouteCard component
      throw error; // Re-throw to let RouteCard handle the error snackbar
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <DndContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            p: { xs: 0.5, sm: 0.75, md: 1 },
            gap: { xs: 0.125, sm: 0.25, md: 0.375 },
            height: '100%', // Take full height of parent container
            // bgcolor: '#f7f7f7',
            position: 'relative',
            overflow: 'hidden', // Prevent page scrolling
            // Ensure proper height calculation
            minHeight: 0,
            maxHeight: '100%',
          }}
        >
          {/* Main Content */}
          <Box
            display={'flex'}
            gap={{ xs: 0.25, sm: 0.5, md: 0.5 }}
            flex={1}
            sx={{
              pt: { xs: 0.5, sm: 0.75, md: 1 },
              overflow: 'hidden',
              minHeight: 0,
              // Responsive flex direction for mobile
              flexDirection: { xs: 'column', md: 'row' },
            }}
          >
            {/* Left Panel: Outlets with Transport Orders - Conditionally rendered */}
            {showOutletsSection && (
              <Box
                display={'flex'}
                flexDirection={'column'}
                sx={{
                  minHeight: 0,
                  flex: { xs: '1 1 auto', md: '0 0 auto' },
                  width: { xs: '100%', sm: '280px', md: '240px' },
                  maxWidth: { xs: '100%', sm: '280px', md: '240px' },
                  minWidth: { xs: 'auto', sm: '280px', md: '240px' },
                }}
              >
                <Box sx={{ mb: 0.5 }}>
                  {/* Date and Time Filter Component - Independent from Routes Section */}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.25,
                      bgcolor: 'white',
                      borderRadius: 1,
                      border: '1px solid',
                      borderColor: 'grey.300',
                      p: 0.25,
                      width: { xs: '100%', sm: '280px', md: '240px' },
                      minWidth: { xs: 'auto', sm: '280px', md: '240px' },
                      maxWidth: { xs: '100%', sm: '280px', md: '240px' },
                      overflow: 'hidden',
                      '&:hover': { borderColor: 'primary.main' },
                    }}
                  >
                    {/* Date Filter Section */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        flex: '1 1 auto',
                        minWidth: 0,
                      }}
                    >
                      <Tooltip title="Previous Day">
                        <IconButton
                          onClick={() => {
                            navigateLeftPanelDate('left');
                            const newDate = new Date(leftPanelDate);
                            newDate.setDate(newDate.getDate() - 1);
                            handleFetchOutletsByDate(newDate);
                          }}
                          size="small"
                          sx={{
                            color: 'primary.main',
                            p: 0.25,
                            minWidth: '20px',
                            width: '20px',
                            height: '20px',
                          }}
                        >
                          <ChevronLeft sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Select Date">
                        <Box
                          onClick={handleLeftPanelCalendarClick}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            px: 1,
                            py: 0.5,
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'grey.100' },
                            flex: 1,
                            minWidth: 0,
                            justifyContent: 'flex-start',
                            borderRadius: 0.5,
                            gap: 0.5,
                          }}
                        >
                          <CalendarToday
                            sx={{
                              color: 'primary.main',
                              fontSize: { xs: 18, sm: 16, md: 14 },
                              mr: { xs: 0.5, sm: 0.375, md: 0.25 },
                              flexShrink: 0,
                            }}
                          />
                          <Typography
                            variant="body2"
                            color="primary"
                            fontWeight="medium"
                            sx={{
                              fontSize: {
                                xs: '0.875rem',
                                sm: '0.8rem',
                                md: '0.75rem',
                              },
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              flexGrow: 1,
                            }}
                          >
                            {formatDate(leftPanelDate)}
                          </Typography>
                        </Box>
                      </Tooltip>

                      <Tooltip title="Next Day">
                        <IconButton
                          onClick={() => {
                            navigateLeftPanelDate('right');
                            const newDate = new Date(leftPanelDate);
                            newDate.setDate(newDate.getDate() + 1);
                            handleFetchOutletsByDate(newDate);
                          }}
                          size="small"
                          sx={{
                            color: 'primary.main',
                            p: 0.25,
                            minWidth: '20px',
                            width: '20px',
                            height: '20px',
                          }}
                        >
                          <ChevronRight sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>

                    {/* Divider */}
                    <Box
                      sx={{
                        width: '1px',
                        height: '24px',
                        bgcolor: 'grey.300',
                        flexShrink: 0,
                      }}
                    />

                    {/* Time Selection Section */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        flex: '0 0 auto',
                        minWidth: 0,
                        px: 0.5,
                      }}
                    >
                      <AccessTime
                        sx={{
                          color: 'primary.main',
                          fontSize: { xs: 18, sm: 16, md: 14 },
                          flexShrink: 0,
                        }}
                      />
                      {/* <Tooltip title="Select Time"> */}
                      <FormControl size="small" sx={{ minWidth: 0 }}>
                        <Select
                          value=""
                          onChange={(e) =>
                            handleDropdownTimeSelection(e.target.value)
                          }
                          displayEmpty
                          size="small"
                          sx={{
                            '& .MuiSelect-select': {
                              padding: '4px 6px',
                              fontSize: {
                                xs: '0.75rem',
                                sm: '0.7rem',
                                md: '0.65rem',
                              },
                              color: 'primary.main',
                              fontWeight: 'medium',
                              width: { xs: '65px', sm: '60px', md: '55px' },
                              minWidth: { xs: '65px', sm: '60px', md: '55px' },
                              border: 'none',
                              textAlign: 'center',
                              '&:focus': {
                                backgroundColor: 'transparent',
                              },
                            },
                            '& .MuiOutlinedInput-notchedOutline': {
                              border: 'none',
                            },
                            '& .MuiSelect-icon': {
                              display: 'none',
                            },
                            maxHeight: '28px',
                            height: '28px',
                          }}
                          MenuProps={{
                            PaperProps: {
                              sx: {
                                maxHeight: '200px',
                                '& .MuiMenuItem-root': {
                                  fontSize: '0.75rem',
                                  minHeight: '32px',
                                  justifyContent: 'center',
                                },
                              },
                            },
                          }}
                          renderValue={() => formatTime(leftPanelTime)}
                        >
                          {hourlyOptions.map((option) => (
                            <MenuItem
                              key={option.value}
                              value={option.value}
                              sx={{
                                fontSize: '0.75rem',
                                minHeight: '32px',
                                justifyContent: 'center',
                              }}
                            >
                              {option.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      {/* </Tooltip> */}
                    </Box>

                    {/* Date Calendar Popover */}
                    <Popover
                      open={openLeftPanelCalendar}
                      anchorEl={leftPanelAnchorEl}
                      onClose={handleLeftPanelCalendarClose}
                      anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'center',
                      }}
                      transformOrigin={{
                        vertical: 'top',
                        horizontal: 'center',
                      }}
                    >
                      <Box sx={{ p: 2 }}>
                        <Calendar
                          value={leftPanelDate}
                          onChange={(e) => handleLeftPanelDateSelect(e.value)}
                          inline
                          showButtonBar
                        />
                      </Box>
                    </Popover>
                  </Box>
                </Box>

                <OutletsSection
                  outlets={outlets}
                  availableTransportOrders={availableTransportOrders}
                  outletsLoading={outletsDateLoading}
                  selectedDate={leftPanelDate}
                  selectedTime={leftPanelTime}
                  routeSelectedDate={selectedDate}
                  userEmail={userEmail}
                  sx={{ flex: 1, minHeight: 0 }}
                />
              </Box>
            )}

            {/* Right Panel: Vehicle Routes */}
            <Box
              sx={{
                flex: 1.2,
                minHeight: 0,
                width: { xs: '100%', md: 'auto' },
                minWidth: 0, // Allow shrinking
                overflow: 'hidden', // Prevent horizontal overflow
              }}
            >
              <RoutesSection
                routes={filteredRoutes}
                onDeleteRoute={handleDeleteRoute}
                onRouteCreated={handleRouteCreated}
                onRemoveTransportOrder={removeTransportOrder}
                onShowSnackbar={handleShowSnackbar}
                onRestoreInitialState={handleRestoreInitialState}
                selectedDate={selectedDate}
                formatDate={formatDate}
                availableTransportOrders={availableTransportOrders}
                onDateChange={setSelectedDate}
                manuallyModifiedRoutes={manuallyModifiedRoutes}
                onManuallyModifiedRoutesChange={setManuallyModifiedRoutes}
                routesLoading={routesDateLoading}
                userEmail={userEmail}
                onFetchRoutesByDate={handleFetchRoutesByDate}
                onAutoAssignOrders={handleAutoAssignOrders}
                onNavigateToJobStatus={onNavigateToJobStatus}
                showOutletsSection={showOutletsSection}
                onToggleOutletsSection={() =>
                  setShowOutletsSection(!showOutletsSection)
                }
                vehicles={vehicles}
                todaysAssignedTransportOrderIds={
                  todaysAssignedTransportOrderIds
                }
                outletSelectedDate={leftPanelDate}
                assignedVehicleIds={assignedVehicleIds}
              />
            </Box>
          </Box>
        </Box>

        <DragOverlay>
          {activeTransportOrder ? (
            <Paper
              elevation={6}
              sx={{
                p: 1.5,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                borderRadius: 1.5,
                opacity: 0.9,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span role="img" aria-label="truck">
                  🚚
                </span>
                <Typography variant="body2" fontWeight="medium">
                  {activeTransportOrder.branchName}
                </Typography>
                <Chip
                  label={activeTransportOrder.packageQty}
                  size="small"
                  sx={{
                    bgcolor: 'background.paper',
                    color: 'primary.main',
                    fontWeight: 'bold',
                  }}
                />
              </Box>
            </Paper>
          ) : null}
        </DragOverlay>

        <SnackbarComponentMUI
          open={snackbar.open}
          handleClose={handleCloseSnackbar}
          message={snackbar.message}
          severity={snackbar.severity}
        />
      </DndContext>
    </ThemeProvider>
  );
}
