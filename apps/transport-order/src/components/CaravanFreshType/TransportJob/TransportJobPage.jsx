import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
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
  FormatListBulleted as FormatListBulletedIcon,
  GridView as GridViewIcon,
} from '@mui/icons-material';
import { Calendar } from 'primereact/calendar';
// import { vehicles } from './data'; // Commented out - no longer using dummy data
import OutletsSection from './components/OutletsSection';
import RoutesSection from './components/RoutesSection';
import { SnackbarComponentMUI, PageLoader, getTenantColors } from '@tms/shared';
import { useTranslation } from 'react-i18next';
import {
  deleteRoute,
  deleteRouteSchedule,
  getAllOutlets,
  getRouteSchedulesByDateLite,
  updateRouteSchedule,
  createFromPreviousWeek,
  processJobInBulk,
  processJobInBulkForTemp,
} from '../../../services/CaravanFreshType/RouteService';
import { getAllVehicles } from '../../../services/TransportOrderService';
import { formatDateForAPI } from '../../../utils/dateUtils';
import { getOrdersForRouteBranches } from '../../../utils/routeOrderMatching';
import {
  getCrateColorStyle,
  getTransportOrderCrateCounts,
} from '../../../utils/transportOrderUtils';
import {
  getTempRoutes,
  updateTempRouteTransportIds,
} from '../../../utils/tempRouteStorage';

const theme = (tenantColors) =>
  createTheme({
    palette: {
      primary: {
        main: tenantColors?.primary || '#1976d2',
      },
      secondary: {
        main: tenantColors?.secondary || '#dc004e',
      },
      background: {
        default: tenantColors?.backgroundSecondary || '#f4f7fa',
        paper: tenantColors?.cardBackground || '#ffffff',
      },
      // Let text colors be default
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
  const [outletsDateLoading, setOutletsDateLoading] = useState(false); // Loading state for date filtering
  const [apiFailures, setApiFailures] = useState({
    routes: false,
    outlets: false,
  });
  const [activeId, setActiveId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'error',
  });

  // Main date filter state (shared with routes section)
  const [selectedDate, setSelectedDate] = useState(new Date()); // Current selected date
  const [selectedScheduleTime, setSelectedScheduleTime] = useState('ALL');
  const [manuallyRemovedOrderIds, setManuallyRemovedOrderIds] = useState(
    () => new Set()
  );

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
  const [isSavingRoute, setIsSavingRoute] = useState(false);
  const [savingOrderId, setSavingOrderId] = useState(null);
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

  const normalizeOutlets = (data) => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.content)) return data.content;
    if (Array.isArray(data.data)) return data.data;
    if (Array.isArray(data.outlets)) return data.outlets;
    return [];
  };

  const filterOutletsByDate = (outlets, formattedDate) => {
    return outlets
      .map((outlet) => {
        const filteredOrders = (outlet.transportOrderDTOS || [])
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
            return order.deliveryDateFrom.split('T')[0] === formattedDate;
          });

        return {
          ...outlet,
          transportOrderDTOS: filteredOrders,
        };
      })
      .filter(
        (outlet) =>
          outlet.transportOrderDTOS && outlet.transportOrderDTOS.length > 0
      );
  };

  const fetchOutlets = useCallback(
    async ({ status = 'PENDING', date, time, setLoading, onError }) => {
      try {
        setLoading(true);

        const formattedDate = formatDateForAPI(date);

        const outletsData = await getAllOutlets({
          status,
          selectedDate: date,
          selectedTime: time,
        });

        const normalized = normalizeOutlets(outletsData);
        const filtered = filterOutletsByDate(normalized, formattedDate);

        setOutlets(filtered);
        setApiFailures((prev) => ({ ...prev, outlets: false }));
      } catch (error) {
        console.error('Failed to fetch outlets:', error);
        onError?.(error);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const handleFetchOutletsByDate = useCallback(
    async (date, timeOverride = null) => {
      const timeToUse = timeOverride || leftPanelTime;

      await fetchOutlets({
        date,
        time: timeToUse,
        setLoading: setOutletsDateLoading,
        onError: () =>
          handleShowSnackbar({
            open: true,
            message:
              t('jobPlanner.outletsApiError') ||
              'Failed to load outlets by date. Please try again.',
            severity: 'error',
          }),
      });
    },
    [leftPanelTime, t, handleShowSnackbar, fetchOutlets]
  );

  const normalizeRoutes = (data) => {
    if (!data) return [];

    if (Array.isArray(data)) return data;
    if (Array.isArray(data.content)) return data.content;
    if (Array.isArray(data.data)) return data.data;

    console.warn('Unexpected route schedules response structure:', data);
    return [];
  };

  const fetchInitialVehicles = async () => {
    try {
      setVehiclesLoading(true);

      const response = await getAllVehicles({ page: 0, size: 1000 }); // Load all vehicles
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
  // Fetch vehicles on component mount only (for vehicle capacity lookup)
  useEffect(() => {
    fetchInitialVehicles();
  }, []);

  const fetchRoutes = useCallback(
    async ({
      date,
      scheduleTime,
      setLoading,
      clearBeforeFetch = false,
      onSuccess,
      onError,
    }) => {
      try {
        setLoading?.(true);

        if (clearBeforeFetch) {
          setRoutes([]);
          setAssignedVehicleIds([]);
        }

        const response = await getRouteSchedulesByDateLite(date, scheduleTime);
        const routesArray = normalizeRoutes(response);
        setRoutes(routesArray);

        // Extract assigned vehicle IDs (only when needed)
        if (onSuccess) {
          onSuccess(routesArray);
        }

        setApiFailures((prev) => ({ ...prev, routes: false }));
      } catch (error) {
        console.error('Failed to fetch route schedules:', error);

        setRoutes([]);
        setAssignedVehicleIds([]);

        onError?.(error);
      } finally {
        setLoading?.(false);
      }
    },
    []
  );

  const handleFetchRoutesByDate = useCallback(
    async (
      date,
      scheduleTime = selectedScheduleTime,
      suppressErrorSnackbar = false
    ) => {
      await fetchRoutes({
        date,
        scheduleTime,
        setLoading: setRoutesDateLoading,
        clearBeforeFetch: true,
        onSuccess: (routesArray) => {
          const assignedVehicleIds = [
            ...new Set(
              routesArray
                .map((r) => r.transportJobDTO?.vehicleId)
                .filter(Boolean)
            ),
          ];
          setAssignedVehicleIds(assignedVehicleIds);
        },
        onError: () => {
          if (!suppressErrorSnackbar) {
            handleShowSnackbar({
              open: true,
              message:
                t('jobPlanner.routesApiError') ||
                'Failed to load routes by date. Please try again.',
              severity: 'error',
            });
          }
        },
      });
    },
    [t, handleShowSnackbar, fetchRoutes, selectedScheduleTime]
  );

  const handleFetchRoutesByDateForDriverAssignment = useCallback(
    async (date, scheduleTime = selectedScheduleTime) => {
      await handleFetchRoutesByDate(date, scheduleTime);
      await fetchInitialVehicles();
    },
    [handleFetchRoutesByDate, fetchInitialVehicles]
  );

  // Handle refresh - refetch only transport job routes for current selected date
  const handleRefresh = useCallback(
    async () => {
      try {
        setRefreshing(true);
        await handleFetchRoutesByDate(
          selectedDate,
          selectedScheduleTime,
          true
        );
      } catch (error) {
        console.error('Error refreshing transport job routes:', error);
      } finally {
        setRefreshing(false);
      }
    },
    [selectedDate, selectedScheduleTime, handleFetchRoutesByDate]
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
      handleFetchRoutesByDate(selectedDate, selectedScheduleTime);
    }, 50);

    return () => clearTimeout(timer);
  }, [selectedDate, selectedScheduleTime, handleFetchRoutesByDate]); // Include all dependencies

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

  const getRouteId = (route) => route.id || route.routeId || route.tempId;

  const getRouteDateKey = (route, selectedDate) => {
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

  const isTodayRoute = (route, selectedDate) =>
    getRouteDateKey(route, selectedDate) === formatDateForAPI(new Date());

  const hasOrders = (route) => getRouteTransportOrders(route)?.length > 0;

  const enhanceTempRoutesWithCapacity = (
    tempRoutes,
    getCurrentVehicleCapacity
  ) =>
    tempRoutes.map((route) => {
      const vehicleId = route.vehicleId || route.transportJobDTO?.vehicleId;

      if (!vehicleId) return route;

      const capacity = getCurrentVehicleCapacity(vehicleId);
      if (capacity == null) return route;

      return {
        ...route,
        capacity,
        vehicleCapacity: capacity,
        transportJobDTO: route.transportJobDTO && {
          ...route.transportJobDTO,
          vehicleCapacity: capacity,
          vehicleDTO: route.transportJobDTO.vehicleDTO && {
            ...route.transportJobDTO.vehicleDTO,
            capacity,
          },
        },
      };
    });

  const dedupeRoutes = (routes, tempRoutes, selectedDate) => {
    const tempKeys = new Set(
      tempRoutes.map(
        (r) => `${getRouteName(r)}__${getRouteDateKey(r, selectedDate)}`
      )
    );

    return routes.filter((route) => {
      if (route.isTemporary || route.tempId) return true;

      const key = `${getRouteName(route)}__${getRouteDateKey(
        route,
        selectedDate
      )}`;

      return !tempKeys.has(key);
    });
  };

  const shouldAutoPopulateRoute = ({
    route,
    selectedDate,
    manuallyModifiedRoutes,
  }) => {
    if (!isTodayRoute(route, selectedDate) && !route.isTemporary) return false;

    // ✅ NEW — block executed routes
    if (route.isExecuted === true) return false;

    // Use schedule ID for manual modification tracking (consistent with drag-and-drop)
    const scheduleId = route.id || route.scheduleId || null;
    if (scheduleId && manuallyModifiedRoutes.has(scheduleId)) return false;

    if (hasOrders(route)) return false;

    return true;
  };

  const { routes: routesWithAutoOrders, modifiedRoutes } = useMemo(() => {
    const modified = new Set();

    // ✅ CREATE IT HERE
    const assignedOrderIds = new Set(existingRouteOrderIds);

    const tempRoutes = enhanceTempRoutesWithCapacity(
      getTempRoutes(selectedDate),
      getCurrentVehicleCapacity
    );

    const combined = dedupeRoutes(
      [...(routes || []), ...tempRoutes],
      tempRoutes,
      selectedDate
    );

    const updatedRoutes = combined.map((route) => {
      if (
        !shouldAutoPopulateRoute({
          route,
          selectedDate,
          manuallyModifiedRoutes,
        })
      ) {
        return route;
      }

      const branches = getRouteBranches(route);
      if (!branches?.length) return route;

      const matchingOrders = getOrdersForRouteBranches(
        allTransportOrders,
        branches,
        route.routeScheduleTime
      ).filter(
        (o) => !assignedOrderIds.has(o.id) && !manuallyRemovedOrderIds.has(o.id)
      );

      if (!matchingOrders.length) return route;

      // ✅ MARK ORDERS AS USED
      matchingOrders.forEach((o) => assignedOrderIds.add(o.id));

      // Use schedule ID for tracking auto-populated routes (consistent with schedule-based identification)
      const scheduleId = route.id || route.scheduleId || null;
      if (scheduleId) {
        modified.add(scheduleId);
      }
      return {
        ...route,
        transportOrderDTOS: matchingOrders,
        transportJobDTO: route.transportJobDTO && {
          ...route.transportJobDTO,
          transportOrders: matchingOrders,
        },
      };
    });

    return { routes: updatedRoutes, modifiedRoutes: modified };
  }, [
    routes,
    allTransportOrders,
    selectedDate,
    tempRouteRefreshCounter,
    getCurrentVehicleCapacity,
    manuallyModifiedRoutes,
    manuallyRemovedOrderIds,
  ]);

  useEffect(() => {
    routesWithAutoOrders.forEach((route) => {
      if (!route.isTemporary) return;

      const orders = getRouteTransportOrders(route);
      if (!orders?.length) return;

      updateTempRouteTransportIds(
        route.tempId || route.id,
        orders.map((o) => o.id),
        selectedDate,
        orders
      );
    });
  }, [routesWithAutoOrders, selectedDate]);

  // Call API for auto-populated routes
  useEffect(() => {
    const pending = [...modifiedRoutes].filter(
      (id) => !processedAutoRoutesRef.current.has(id)
    );

    if (!pending.length) return;

    pending.forEach((id) => processedAutoRoutesRef.current.add(id));

    const syncRoutes = async () => {
      for (const scheduleId of pending) {
        const route = routesWithAutoOrders.find(
          (r) => (r.id || r.scheduleId || null) === scheduleId
        );
        if (!route) continue;

        const orders = getRouteTransportOrders(route);

        const payload = {
          routeId: route.routeId || route.id,
          routeDate: formatDateForAPI(selectedDate),
          vehicleId: route.vehicleId || route.transportJobDTO?.vehicleId,
          transportIds: orders.map((o) => o.id),
          branchIds: route.branchIds || [],
          branches: route.branches || [],
          active: route.active ?? true,
          scheduleId: route.id || route.scheduleId,
        };

        try {
          route.isTemporary
            ? await processJobInBulkForTemp([payload])
            : await processJobInBulk([payload]);
        } catch (e) {
          console.error('Auto-update failed:', e);
        }
      }
    };

    // syncRoutes();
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
        const routeSchedulesData = await getRouteSchedulesByDateLite(today);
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

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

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
      const routeId = over.id;

      const targetRoute = routesWithAutoOrders.find((route) => {
        const currentRouteId =
          route.routeId ||
          route.transportJobDTO?.routeId ||
          route.transportJobDTO?.id ||
          route.id;

        const currentScheduleId = route.id || route.scheduleId || null;

        return currentRouteId === routeId || currentScheduleId === routeId;
      });

      if (!targetRoute) {
        setActiveId(null);
        return;
      }

      const isTempRoute = targetRoute?.isTemporary || targetRoute?.tempId;

      /* ---------------------------------------------------- */
      /* 🔥 1️⃣ TAKE SAFE SNAPSHOT FROM REAL STATE */
      /* ---------------------------------------------------- */

      let previousRoutesSnapshot;

      setRoutes((prevRoutes) => {
        previousRoutesSnapshot = structuredClone(prevRoutes);

        /* ---------------------------------------------------- */
        /* 🔥 2️⃣ OPTIMISTIC UPDATE (INSTANT UI ATTACH) */
        /* ---------------------------------------------------- */

        // Remove order from all routes first
        const cleanedRoutes = prevRoutes.map((r) => {
          const currentOrders = getRouteTransportOrders(r);
          const filteredOrders = currentOrders.filter(
            (to) => to.id !== transportOrder.id
          );

          if (r.transportJobDTO) {
            return {
              ...r,
              transportJobDTO: {
                ...r.transportJobDTO,
                transportOrders: filteredOrders,
              },
              transportIds: filteredOrders.map((o) => o.id),
            };
          }

          return {
            ...r,
            transportOrderDTOS: filteredOrders,
            transportIds: filteredOrders.map((o) => o.id),
          };
        });

        // Add order to target route
        return cleanedRoutes.map((r) => {
          const currentRouteId =
            r.routeId ||
            r.transportJobDTO?.routeId ||
            r.transportJobDTO?.id ||
            r.id;

          const currentScheduleId = r.id || r.scheduleId || null;

          if (currentRouteId === routeId || currentScheduleId === routeId) {
            const existingOrders = getRouteTransportOrders(r);
            const updatedOrders = [...existingOrders, transportOrder];

            const seen = new Set();
            const dedupOrders = updatedOrders.filter((o) => {
              if (seen.has(o.id)) return false;
              seen.add(o.id);
              return true;
            });

            const updatedIds = dedupOrders.map((o) => o.id);

            if (r.transportJobDTO) {
              return {
                ...r,
                transportJobDTO: {
                  ...r.transportJobDTO,
                  transportOrders: dedupOrders,
                },
                transportIds: updatedIds,
              };
            }

            return {
              ...r,
              transportOrderDTOS: dedupOrders,
              transportIds: updatedIds,
            };
          }

          return r;
        });
      });

      /* ---------------------------------------------------- */
      /* 🔥 3️⃣ BUILD API PAYLOAD (BASED ON TARGET ROUTE) */
      /* ---------------------------------------------------- */

      const currentOrders = getRouteTransportOrders(targetRoute);
      const updatedOrders = [...currentOrders, transportOrder];

      const seen = new Set();
      const dedupOrders = updatedOrders.filter((o) => {
        if (seen.has(o.id)) return false;
        seen.add(o.id);
        return true;
      });

      const updatedTransportIds = dedupOrders.map((o) => o.id);

      const branches = targetRoute.branches || [];
      const branchIds =
        targetRoute.branchIds || branches.map((b) => b.id || b.branchId) || [];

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

      if (!isTempRoute) {
        routePayload.scheduleId = targetRoute.id || targetRoute.scheduleId;
      }

      /* ---------------------------------------------------- */
      /* 🔥 4️⃣ CALL API AFTER UI UPDATE */
      /* ---------------------------------------------------- */

      (async () => {
        try {
          setSavingOrderId(transportOrder.id); // ✅ track this card
          setIsSavingRoute(true); // 🔥 START LOADER
          if (isTempRoute) {
            await processJobInBulkForTemp([routePayload]);
          } else {
            await processJobInBulk([routePayload]);
          }

          setSnackbar({
            open: true,
            message: `Transport order "${transportOrder.branchName}" assigned successfully!`,
            severity: 'success',
          });
        } catch (error) {
          console.error('API failed — rolling back:', error);

          /* ---------------------------------------------------- */
          /* 🔥 5️⃣ ROLLBACK */
          /* ---------------------------------------------------- */

          if (previousRoutesSnapshot) {
            setRoutes(previousRoutesSnapshot);
          }

          const errorMessage =
            error.response?.data?.message ||
            error.message ||
            'Failed to save route changes.';

          setSnackbar({
            open: true,
            message: errorMessage,
            severity: 'error',
          });
        } finally {
          setIsSavingRoute(false); // 🔥 START LOADER
          setSavingOrderId(null); // ✅ remove loader
          setActiveId(null);
        }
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
    setSavingOrderId(transportOrderId); // Track which order is being removed for loading state
    setManuallyRemovedOrderIds((prev) => {
      const next = new Set(prev);
      next.add(transportOrderId);
      return next;
    });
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
        setSavingOrderId(transportOrderId);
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

        console.log('Updating route schedule via API:', routeSchedulePayload);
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
      } finally {
        setSavingOrderId(null);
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
            console.log({
              transportJobDTO: r.transportJobDTO,
              updatedTransportIds,
            });
            // For getAllRouteSchedules structure
            return {
              ...r,
              transportJobDTO: {
                ...r.transportJobDTO,
                transportOrders: updatedTransportOrders,
                transportIds: updatedTransportIds,
              },
              transportIds: updatedTransportIds,
            };
          } else {
            console.log({
              transportJobDTO: r.transportJobDTO,
              updatedTransportIds,
            });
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
        severity: 'success',
      });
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
      console.log(
        'Auto-assigning orders to route:',
        routeId,
        branchesWithCounts
      );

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
      console.log({ availableTransportOrders });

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
      console.log({ ordersToAssign });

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
      console.log('routes - 1');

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
      console.log('routes - 2');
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

  // Find the active dragging item for overlay (outlets + assigned route orders)
  const activeTransportOrder = useMemo(() => {
    if (!activeId) return null;

    const fromOutlets = allTransportOrders.find(
      (transportOrder) => `transportOrder-${transportOrder.id}` === activeId
    );
    if (fromOutlets) return fromOutlets;

    for (const route of routes) {
      const fromRoute = getRouteTransportOrders(route).find(
        (transportOrder) => `transportOrder-${transportOrder.id}` === activeId
      );
      if (fromRoute) return fromRoute;
    }

    return null;
  }, [activeId, allTransportOrders, routes]);

  useEffect(() => {
    const today = new Date();

    fetchRoutes({
      date: today,
      setLoading: setRoutesLoading,
      onError: () => {
        setApiFailures((prev) => ({ ...prev, routes: true }));
        setSnackbar({
          open: true,
          message:
            t('jobPlanner.routesApiError') ||
            'Failed to load routes from server. Please try again.',
          severity: 'error',
        });
      },
    });
  }, [t, fetchOutlets]);

  useEffect(() => {
    const today = new Date();

    const defaultTime = new Date();
    defaultTime.setHours(0, 0, 0, 0);

    fetchOutlets({
      date: today,
      time: defaultTime,
      setLoading: setOutletsLoading,
      onError: () => {
        setApiFailures((prev) => ({ ...prev, outlets: true }));
        setSnackbar((prev) => ({
          open: true,
          message: prev.open
            ? `${prev.message}. Also failed to load outlets from server.`
            : t('jobPlanner.outletsApiError') ||
              'Failed to load outlets from server.',
          severity: 'error',
        }));
      },
    });
  }, [t, fetchRoutes]);

  // Get tenant colors
  const tenantColors = getTenantColors(userEmail);
  const currentTheme = useMemo(() => theme(tenantColors), [tenantColors]);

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
      <ThemeProvider theme={currentTheme}>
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
      <ThemeProvider theme={currentTheme}>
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
            bgcolor: tenantColors.backgroundSecondary,
          }}
        >
          <Typography variant="h5" color="error" gutterBottom>
            {t('jobPlanner.apiFailureTitle') || 'Service Unavailable'}
          </Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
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
                backgroundColor: tenantColors.primary,
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              {t('jobPlanner.retryButton') || 'Retry'}
            </button>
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

      // Note: Success snackbar will be shown by RouteScheduleCard component
      // Don't show snackbar here to avoid duplicate messages
    } catch (error) {
      console.error('Error deleting route:', error);
      // Error snackbar will be shown by RouteScheduleCard component
      throw error; // Re-throw to let RouteScheduleCard handle the error snackbar
    }
  };

  return (
    <ThemeProvider theme={currentTheme}>
      <CssBaseline />
      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            p: { xs: 0.5, sm: 0.75, md: 1 },
            gap: { xs: 0.125, sm: 0.25, md: 0.375 },
            height: '100%', // Take full height of parent container
            bgcolor: tenantColors.backgroundSecondary,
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
              pt: { xs: 0.5, sm: 0.75, md: 0.5 },
              overflow: 'hidden',
              minHeight: 0,
              // Responsive flex direction for mobile
              flexDirection: { xs: 'column', sm: 'row' },
            }}
          >
            {/* Left Panel: Outlets with Transport Orders - Conditionally rendered */}
            {showOutletsSection && (
              <Box
                display={'flex'}
                flexDirection={'column'}
                sx={{
                  minHeight: 0,
                  flex: { xs: '1 1 auto', sm: '0 0 auto' },
                  width: { xs: '100%', sm: '260px', md: '260px' },
                  maxWidth: { xs: '100%', sm: '260px', md: '260px' },
                  minWidth: { xs: 'auto', sm: '260px', md: '260px' },
                }}
              >
                <Box sx={{ mb: 0.5 }}>
                  {/* Date and Time Filter Component - Independent from Routes Section */}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.25,
                      bgcolor: tenantColors.cardBackground,
                      borderRadius: '16px',
                      border: '1px solid',
                      borderColor: tenantColors.borderColor,
                      p: 1.25,
                      width: '100%',
                      overflow: 'hidden',
                      boxShadow: `0 2px 8px ${tenantColors.shadow}`,
                      '&:hover': { borderColor: tenantColors.primary },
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
                            color: tenantColors.primary,
                            p: 0.25,
                            minWidth: '24px',
                            width: '24px',
                            height: '24px',
                          }}
                        >
                          <ChevronLeft sx={{ fontSize: 18 }} />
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
                            '&:hover': {
                              bgcolor: tenantColors.backgroundTertiary,
                            },
                            flex: 1,
                            minWidth: 0,
                            justifyContent: 'center',
                            borderRadius: '8px',
                            gap: 0.5,
                          }}
                        >
                          <CalendarToday
                            sx={{
                              color: tenantColors.primary,
                              fontSize: { xs: 18, sm: 16, md: 14 },
                              mr: 0.25,
                              flexShrink: 0,
                            }}
                          />
                          <Typography
                            variant="body2"
                            fontWeight="600"
                            sx={{
                              fontSize: {
                                xs: '0.875rem',
                                sm: '0.8rem',
                                md: '0.75rem',
                              },
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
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
                            color: tenantColors.primary,
                            p: 0.25,
                            minWidth: '24px',
                            width: '24px',
                            height: '24px',
                          }}
                        >
                          <ChevronRight sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>

                    {/* Divider */}
                    <Box
                      sx={{
                        width: '1px',
                        height: '20px',
                        bgcolor: tenantColors.borderLight,
                        mx: 0.5,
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
                          color: tenantColors.primary,
                          fontSize: { xs: 18, sm: 16, md: 14 },
                          flexShrink: 0,
                        }}
                      />
                      {/* <Tooltip title="Select Time"> */}
                      <FormControl size="small" sx={{ minWidth: 60 }}>
                        <Select
                          value=""
                          onChange={(e) =>
                            handleDropdownTimeSelection(e.target.value)
                          }
                          displayEmpty
                          variant="standard"
                          disableUnderline
                          size="small"
                          sx={{
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            color: 'inherit',
                            '& .MuiSelect-select': {
                              py: 0,
                              pr: '20px !important',
                              textAlign: 'center',
                            },
                          }}
                          MenuProps={{
                            PaperProps: {
                              sx: {
                                bgcolor: tenantColors.cardBackground,
                                color: tenantColors.textPrimary,
                                borderRadius: '8px',
                                mt: 1,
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
                            <MenuItem key={option.value} value={option.value}>
                              {option.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      {/* </Tooltip> */}
                    </Box>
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
                  sx={{
                    borderRadius: '16px',
                    width: '100%',
                    maxWidth: '100%',
                    minWidth: '100%',
                    flex: 1,
                  }}
                />
              </Box>
            )}

            {/* Right Panel: Vehicle Routes */}
            <Box
              sx={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '16px',
                border: `1px solid ${tenantColors.borderColor}`,
                overflow: 'hidden',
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
                refreshing={refreshing}
                userEmail={userEmail}
                onFetchRoutesByDate={handleFetchRoutesByDate}
                onRefresh={handleRefresh}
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
                scheduleTime={selectedScheduleTime}
                setScheduleTime={setSelectedScheduleTime}
                isSavingRoute={isSavingRoute}
                savingOrderId={savingOrderId}
                handleFetchRoutesByDateForDriverAssignment={
                  handleFetchRoutesByDateForDriverAssignment
                }
              />
            </Box>
          </Box>
        </Box>

        <DragOverlay dropAnimation={null}>
          {activeTransportOrder ? (
            <Paper
              elevation={6}
              sx={{
                width: 'auto',
                minWidth: 180,
                height: 32,
                bgcolor: '#488DDA',
                color: 'primary.contrastText',
                px: 1,
                py: 0.25,
                borderRadius: '6px',
                cursor: 'grabbing',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                border: '1px solid rgb(255, 255, 255)',
                boxShadow: (theme) =>
                  `2px 4px 12px 0px ${theme.palette.primary.main}`,
                pointerEvents: 'none',
              }}
            >
              <Typography
                variant="body2"
                fontWeight="medium"
                sx={{
                  fontSize: '0.75rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  lineHeight: 1,
                  mr: 0.5,
                }}
              >
                {activeTransportOrder.name || activeTransportOrder.branchName}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                {getTransportOrderCrateCounts(activeTransportOrder).map(
                  (crate) => {
                    const style = getCrateColorStyle(crate.name);
                    return (
                      <Chip
                        key={crate.name}
                        label={crate.count}
                        size="small"
                        sx={{
                          bgcolor: style.backgroundColor,
                          color: style.color,
                          fontWeight: 'bold',
                          fontSize: '0.65rem',
                          height: 20,
                          minHeight: 20,
                          '& .MuiChip-label': {
                            px: 0.6,
                            py: 0,
                          },
                        }}
                      />
                    );
                  }
                )}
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
      <Popover
        open={openLeftPanelCalendar}
        anchorEl={leftPanelAnchorEl}
        onClose={handleLeftPanelCalendarClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        PaperProps={{
          sx: {
            borderRadius: '16px',
            boxShadow: `0 8px 32px ${tenantColors.shadow}`,
            mt: 1,
            p: 1,
            bgcolor: tenantColors.cardBackground,
          },
        }}
      >
        <Calendar
          value={leftPanelDate}
          onChange={(e) => handleLeftPanelDateSelect(e.value)}
          inline
          showIcon
        />
      </Popover>
    </ThemeProvider>
  );
}
