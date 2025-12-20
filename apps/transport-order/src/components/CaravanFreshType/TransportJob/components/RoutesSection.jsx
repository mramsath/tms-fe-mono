import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Grid,
  Typography,
  Paper,
  Box,
  Button,
  IconButton,
  Tooltip,
  Popover,
  Backdrop,
  Checkbox,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  CalendarToday,
  Menu,
  Close,
} from '@mui/icons-material';
import {
  GenericSearch,
  PaginationComponent,
  SplitButton,
  LoadingSpinner,
  LoadingButton,
} from '@tms/shared';
import RouteCard from './RouteCard';
import { getTenantColors } from '@tms/shared';
import AddRouteModal from './AddRouteModal';
import { Calendar } from 'primereact/calendar';
import { useTranslation } from 'react-i18next';
import {
  createRouteScheduleTemplates,
  processJobInBulk,
  processJobInBulkForTemp,
  executeTodayRouteSchedules,
  deleteRouteSchedulesInBatch,
  updateRouteSchedule,
  createFromPreviousWeek,
} from '../../../../services/CaravanFreshType/RouteService';
import { formatDateForAPI } from '../../../../utils/dateUtils';
import {
  getTempRoutes,
  clearTempRoutes,
  updateTempRouteTransportIds,
  removeTempRoute,
  appendTempRoutes,
} from '../../../../utils/tempRouteStorage';
import { calculateTotalPackageQty } from '../../../../utils/transportOrderUtils';
import { debugBranchExtraction } from '../../../../utils/debugBranchExtraction';
import { getOrdersForRouteBranches } from '../../../../utils/routeOrderMatching';

export default function RoutesSection({
  routes,
  onRemoveTransportOrder,
  onRouteCreated,
  onDeleteRoute,
  onShowSnackbar,
  onRestoreInitialState, // Add this prop to handle restoration from parent
  selectedDate,
  // navigateDate,
  formatDate,
  availableTransportOrders,
  onDateChange,
  routesLoading, // Add loading state for routes date filtering
  onFetchRoutesByDate, // Add callback to fetch routes by date
  onAutoAssignOrders, // Add callback to handle auto-assignment of orders to routes
  userEmail,
  onNavigateToJobStatus, // Add callback to navigate to job status page
  showOutletsSection, // Add prop for outlets section visibility
  onToggleOutletsSection, // Add callback to toggle outlets section
  manuallyModifiedRoutes, // Add prop for manually modified routes tracking
  onManuallyModifiedRoutesChange, // Add callback to update manually modified routes
  vehicles = [], // Add vehicles list for vehicle change functionality
  todaysAssignedTransportOrderIds = new Set(), // Add today's assigned transport order IDs to filter out assigned orders
  outletSelectedDate, // Add outlet section's selected date for template creation
  assignedVehicleIds = new Set(), // Add assigned vehicle IDs to filter out assigned vehicles
}) {
  const { t } = useTranslation('transportOrder');
  const containerRef = useRef(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [routeSearch, setRouteSearch] = useState('');

  // Track initial routes data and modifications
  const [initialRoutesData, setInitialRoutesData] = useState(null);
  const [hasModifications, setHasModifications] = useState(false);

  // Temporary routes state
  const [tempRoutes, setTempRoutes] = useState([]);

  // Flag to track when we're doing a post-update reload (to prevent state reset)
  const [isPostUpdateReload, setIsPostUpdateReload] = useState(false);

  // Cache today's routes for duplicate detection
  const [todaysRoutes, setTodaysRoutes] = useState(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Calendar popover state
  const [anchorEl, setAnchorEl] = useState(null);

  // Duplication confirmation dialog state
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    duplicateRoutes: [],
    selectedRoutes: [],
    onConfirm: null,
  });

  // Clear temporary routes confirmation dialog state
  const [clearTempRoutesDialog, setClearTempRoutesDialog] = useState({
    open: false,
    routeCount: 0,
  });

  // Bulk delete permanent routes confirmation dialog state
  const [bulkDeleteDialog, setBulkDeleteDialog] = useState({
    open: false,
    routeCount: 0,
  });

  const [selectedScheduleIds, setSelectedScheduleIds] = useState(new Set());

  // Selection state for temporary routes
  const [selectedTempRouteIds, setSelectedTempRouteIds] = useState(new Set());

  // Track when Update Plan is currently being processed
  const [isUpdatingPlan, setIsUpdatingPlan] = useState(false);

  // Track if last update plan operation was successful
  const [lastUpdateSuccess, setLastUpdateSuccess] = useState(false);

  // Track if there are pending changes that need to be saved (starts as false, only becomes true when actual changes are made)
  const [hasPendingChanges, setHasPendingChanges] = useState(false);

  // Execute confirmation dialog state
  const [executeConfirmDialog, setExecuteConfirmDialog] = useState({
    open: false,
  });

  // Loading state for executing routes
  const [isExecutingRoutes, setIsExecutingRoutes] = useState(false);

  // Loading state for Use Template functionality
  const [isUsingTemplate, setIsUsingTemplate] = useState(false);

  // Previous week schedule confirmation dialog state
  const [previousWeekDialog, setPreviousWeekDialog] = useState({
    open: false,
  });

  // Loading state for fetching previous week schedule
  const [isLoadingPreviousWeek, setIsLoadingPreviousWeek] = useState(false);

  // Labels for Use Template button and its loading state
  const useTemplateLabel =
    'Use Template';
  const useTemplateLoadingText =
    'Using Template...';

  // Helper function to check if a route is executed (from API response)
  const isRouteExecuted = (route) => {
    return route.isExecuted === true || route.executed === true;
  };

  // Helper function to get schedule ID from route
  const getScheduleId = (route) => {
    if (route.isTemporary && route.tempId) {
      return route.tempId; // Use tempId for temporary routes
    }
    return route.id || route.scheduleId || null;
  };

  // Helper function to check if date is today
  const isToday = useCallback((date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }, []);

  // Helper function to check if the current date is a past date
  const isPastDate = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);

    return compareDate < today;
  };

  // Helper function to check if the current date is a future date
  const isFutureDate = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);

    return compareDate > today;
  };

  // Helper function to check if a route is selectable for template creation (past dates only, executed routes from today excluded)
  const isRouteSelectableForTemplate = useCallback(
    (route) => {
      // Only past date routes can be selected for template creation
      if (!isPastDate(selectedDate)) {
        return false;
      }

      // For past dates: all routes are selectable for template creation, including executed ones
      // Only TODAY's executed routes should be non-selectable (which won't apply here since this is for past dates)
      return true;
    },
    [selectedDate]
  );

  // Helper function to check if a permanent route is selectable (considers date context)
  const isPermanentRouteSelectable = useCallback(
    (route) => {
      // Don't allow selection of temporary routes
      if (route.isTemporary || route.tempId) {
        return false;
      }

      // Check if route has been executed using API response
      const isExecuted = isRouteExecuted(route);

      // For TODAY: executed routes cannot be selected (for execution/deletion)
      // For PAST dates: executed routes CAN be selected (for template use)
      if (isExecuted && isToday(selectedDate)) {
        return false;
      }

      return true;
    },
    [selectedDate, isToday]
  );

  // Handle route selection toggle
  const handleToggleRouteSelection = (scheduleId) => {
    // Check if temporary routes are selected - prevent mixing selections
    if (selectedTempRouteIds.size > 0) {
      onShowSnackbar?.({
        open: true,
        message:
          'Cannot select permanent routes while temporary routes are selected. Please clear temporary route selection first.',
        severity: 'error',
      });
      return;
    }

    setSelectedScheduleIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(scheduleId)) {
        newSet.delete(scheduleId);
      } else {
        newSet.add(scheduleId);
      }
      return newSet;
    });
  };

  // Handle temporary route selection toggle
  const handleToggleTempRouteSelection = (tempId) => {
    // Check if permanent routes are selected - prevent mixing selections
    if (selectedScheduleIds.size > 0) {
      onShowSnackbar?.({
        open: true,
        message:
          'Cannot select temporary routes while permanent routes are selected. Please clear permanent route selection first.',
        severity: 'error',
      });
      return;
    }

    setSelectedTempRouteIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(tempId)) {
        newSet.delete(tempId);
      } else {
        newSet.add(tempId);
      }
      return newSet;
    });
  };

  // Get selectable route schedule IDs for template creation (past dates)
  const getSelectableRouteScheduleIdsForTemplate = useCallback(() => {
    return routes
      .filter((route) => isRouteSelectableForTemplate(route))
      .map((route) => getScheduleId(route))
      .filter((scheduleId) => scheduleId !== null);
  }, [routes, isRouteSelectableForTemplate]);

  // Get permanent route schedule IDs that can be selected for execution/deletion
  const getSelectablePermanentRouteIds = useCallback(() => {
    return routes
      .filter((route) => isPermanentRouteSelectable(route))
      .map((route) => getScheduleId(route))
      .filter((scheduleId) => scheduleId !== null);
  }, [routes, isPermanentRouteSelectable]);

  // Check if all selectable routes are selected (for template creation)
  const isAllTemplateSelected = useCallback(() => {
    const selectableIds = getSelectableRouteScheduleIdsForTemplate();
    return (
      selectableIds.length > 0 &&
      selectableIds.every((id) => selectedScheduleIds.has(id))
    );
  }, [getSelectableRouteScheduleIdsForTemplate, selectedScheduleIds]);

  // Check if all permanent routes are selected
  const isAllPermanentSelected = useCallback(() => {
    const selectableIds = getSelectablePermanentRouteIds();
    return (
      selectableIds.length > 0 &&
      selectableIds.every((id) => selectedScheduleIds.has(id))
    );
  }, [getSelectablePermanentRouteIds, selectedScheduleIds]);

  // Helper functions for temporary route selection
  const getSelectableTempRouteIds = useCallback(() => {
    return tempRoutes
      .filter((tempRoute) => tempRoute.tempId) // Only temporary routes with tempId
      .map((tempRoute) => tempRoute.tempId)
      .filter((tempId) => tempId !== null);
  }, [tempRoutes]);

  // Check if all temporary routes are selected
  const isAllTempSelected = useCallback(() => {
    const selectableIds = getSelectableTempRouteIds();
    return (
      selectableIds.length > 0 &&
      selectableIds.every((id) => selectedTempRouteIds.has(id))
    );
  }, [getSelectableTempRouteIds, selectedTempRouteIds]);

  // Helper function to check if any route is overloaded (capacity exceeded)
  const hasOverloadedRoutes = useCallback(() => {
    // Check both permanent routes and temporary routes
    const allRoutesToCheck = [
      ...(Array.isArray(routes) ? routes : []),
      ...(Array.isArray(tempRoutes) ? tempRoutes : []),
    ];

    return allRoutesToCheck.some((route) => {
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

      // Get route capacity (same logic as RouteCard component)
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
    });
  }, [routes, tempRoutes]);

  // Helper function to check if any selected route is overloaded (capacity exceeded)
  const hasSelectedOverloadedRoutes = useCallback(() => {
    if (selectedScheduleIds.size === 0) {
      return false;
    }

    // Check only selected permanent routes (not temporary routes)
    const selectedRoutesToCheck = routes.filter((route) => {
      const scheduleId = getScheduleId(route);
      return scheduleId !== null && selectedScheduleIds.has(scheduleId);
    });

    return selectedRoutesToCheck.some((route) => {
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

      // Get route capacity (same logic as RouteCard component)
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
    });
  }, [routes, selectedScheduleIds]);

  // Handle select all toggle for template creation (past dates)
  const handleTemplateSelectAllToggle = () => {
    const selectableIds = getSelectableRouteScheduleIdsForTemplate();

    if (isAllTemplateSelected()) {
      // Deselect all
      setSelectedScheduleIds(new Set());
    } else {
      // Select all selectable routes for template
      setSelectedScheduleIds(new Set(selectableIds));
    }
  };

  // Handle select all toggle for permanent routes (execution/deletion)
  const handlePermanentSelectAllToggle = () => {
    const selectableIds = getSelectablePermanentRouteIds();

    if (isAllPermanentSelected()) {
      // Deselect all
      setSelectedScheduleIds(new Set());
    } else {
      // Select all selectable permanent routes
      setSelectedScheduleIds(new Set(selectableIds));
    }
  };

  // Handle select all toggle for temporary routes
  const handleTempSelectAllToggle = () => {
    const selectableIds = getSelectableTempRouteIds();

    if (isAllTempSelected()) {
      // Deselect all temporary routes
      setSelectedTempRouteIds(new Set());
    } else {
      // Select all temporary routes
      setSelectedTempRouteIds(new Set(selectableIds));
    }
  };

  // Clear selection when date changes and reset plan saved status
  useEffect(() => {
    // console.log('=== CHILD COMPONENT STATE CLEARING ===');
    // console.log(
    //   'Date changed, clearing selections to prevent cross-date contamination'
    // );

    setSelectedScheduleIds(new Set());
    setSelectedTempRouteIds(new Set()); // Clear temporary route selection too

    // Clear manually modified routes when date changes to prevent cross-date contamination
    if (onManuallyModifiedRoutesChange) {
      onManuallyModifiedRoutesChange(new Set());
      // console.log('Cleared manually modified routes due to date change');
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
      // console.log(
      //   'Not today, clearing temp routes state to prevent cross-date contamination'
      // );
      setTempRoutes([]);
    }

    // No need to load executed routes from localStorage - using API response directly
  }, [
    selectedDate,
    isToday,
    isPostUpdateReload,
    onManuallyModifiedRoutesChange,
  ]);

  // Load temporary routes when component mounts or date changes
  useEffect(() => {
    const loadedTempRoutes = getTempRoutes(selectedDate);
    setTempRoutes(loadedTempRoutes);
  }, [selectedDate, formatDate]);

  // AGGRESSIVE: Clear all internal state when routes prop changes to prevent stale data
  useEffect(() => {
    // console.log('=== ROUTES PROP CHANGED - CLEARING INTERNAL STATE ===');
    // console.log('New routes count:', routes?.length || 0);
    // console.log('Selected date:', formatDateForAPI(selectedDate));

    // Clear any cached route data that might be stale
    if (!routes || routes.length === 0) {
      // console.log('Routes are empty, clearing temp routes for non-today dates');
      if (!isToday(selectedDate)) {
        setTempRoutes([]);
      }
    }
  }, [routes, selectedDate, isToday]);

  // Refresh temporary routes periodically to get latest transport order assignments
  // This ensures that when Update Plan is clicked, we have the most recent data
  // Allow refresh for today and future dates (not past dates)
  useEffect(() => {
    if (!isPastDate(selectedDate)) {
      const refreshTempRoutes = () => {
        const currentTempRoutes = getTempRoutes(selectedDate);
        setTempRoutes(currentTempRoutes);
      };

      // Set up interval to refresh temporary routes every few seconds
      const interval = setInterval(refreshTempRoutes, 3000);

      return () => clearInterval(interval);
    }
  }, [selectedDate]);

  // Cache today's routes for duplicate detection when viewing today
  useEffect(() => {
    if (isToday(selectedDate) && Array.isArray(routes)) {
      // Cache today's permanent routes for duplicate detection
      const permanentRoutes = routes.filter((route) => !route.isTemporary);
      setTodaysRoutes(permanentRoutes);
    }
  }, [selectedDate, routes, isToday]);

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

  // Reset success state when new changes are detected (temp routes or modifications)
  useEffect(() => {
    const hasChanges = hasModifications || tempRoutes.length > 0;
    if (hasChanges && lastUpdateSuccess) {
      setLastUpdateSuccess(false);
    }
  }, [hasModifications, tempRoutes.length, lastUpdateSuccess]);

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
  }, [hasModifications, tempRoutes.length, routes, lastUpdateSuccess]);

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

  const handleCalendarClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCalendarClose = () => {
    setAnchorEl(null);
  };

  // Function to navigate dates (prev/next day)
  const navigateDate = (direction) => {
    const newDate = new Date(selectedDate);

    if (direction === 'left') {
      newDate.setDate(newDate.getDate() - 1);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }

    // Only call the date change handler - parent's useEffect will handle API fetch
    onDateChange(newDate);
  };

  // Calendar date selection
  const handleDateSelect = (date) => {
    // Only call the date change handler - parent's useEffect will handle API fetch
    onDateChange(date);
    handleCalendarClose();
  };

  const executeRoutesLabel = isExecutingRoutes
    ? t('jobPlanner.executingRoutes') || 'Executing...'
    : selectedScheduleIds.size > 0
    ? `${t('jobPlanner.executeRoutesLabel') || 'Execute Routes'} (${selectedScheduleIds.size})`
    : t('jobPlanner.executeRoutesLabel') || 'Execute Routes';

  // Handle execute routes action - show confirmation dialog first
  const handleExecuteRoutes = () => {
    if (isExecutingRoutes) {
      return;
    }
    // Allow execution for today and future dates, but not past dates
    if (isPastDate(selectedDate)) {
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.cannotExecutePastRoutes') || 'Cannot execute routes for past dates',
          severity: 'warning',
        });
      }
      return;
    }

    // Show confirmation dialog
    setExecuteConfirmDialog({ open: true });
  };

  // Handle confirmed execution
  const handleConfirmedExecuteRoutes = async () => {
    if (isExecutingRoutes) {
      return;
    }

    setIsExecutingRoutes(true);

    try {
      // Close the confirmation dialog
      setExecuteConfirmDialog({ open: false });

      // Use only the selected schedule IDs instead of all routes
      const selectedScheduleIdsArray = Array.from(selectedScheduleIds);

      if (selectedScheduleIdsArray.length === 0) {
        if (onShowSnackbar) {
          onShowSnackbar({
            open: true,
            message:
              t('jobPlanner.noRoutesToExecute') ||
              'No routes selected to execute',
            severity: 'warning',
          });
        }
        return;
      }

      // Call the execute-today API with only selected routes
      const response = await executeTodayRouteSchedules(
        selectedScheduleIdsArray
      );

      // Clear selections for executed routes
      setSelectedScheduleIds(new Set());

      // Navigate to job status page after execution
      if (onNavigateToJobStatus) {
        onNavigateToJobStatus();
      }

      // Show success message after navigation
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.routesExecutedSuccessfully') ||
            `Successfully executed ${response.length} routes`,
          severity: 'success',
        });
      }

      // Clear any stale state before reload
      setHasModifications(false);
      setLastUpdateSuccess(false);

      // Trigger complete route reload with proper loading state (same as page navigation)
      if (onFetchRoutesByDate) {
        await onFetchRoutesByDate(selectedDate);
      }
    } catch (error) {
      console.error('Error executing routes:', error);

      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.routeExecutionError') ||
            'Failed to execute routes. Please try again.',
          severity: 'error',
        });
      }
    } finally {
      setIsExecutingRoutes(false);
    }
  };

  // Handle cancel execution confirmation
  const handleCancelExecuteConfirmation = () => {
    setExecuteConfirmDialog({ open: false });
  };

  // Helper function to get previous week's date (same day of week, 7 days ago)
  const getPreviousWeekDate = () => {
    const previousWeek = new Date(selectedDate);
    previousWeek.setDate(previousWeek.getDate() - 7);
    return previousWeek;
  };

  // Helper function to format date for display (e.g., "Nov 5th")
  const formatDateForDisplay = (date) => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[date.getMonth()];
    const day = date.getDate();
    
    // Add ordinal suffix (st, nd, rd, th)
    const getOrdinalSuffix = (day) => {
      if (day > 3 && day < 21) return 'th';
      switch (day % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
      }
    };
    
    return `${month} ${day}${getOrdinalSuffix(day)}`;
  };

  // Handle opening previous week schedule confirmation dialog
  const handleGetPreviousWeekSchedule = () => {
    setPreviousWeekDialog({ open: true });
  };

  // Handle cancel previous week dialog
  const handleCancelPreviousWeekDialog = () => {
    setPreviousWeekDialog({ open: false });
  };

  // Handle confirmed previous week schedule fetch
  const handleConfirmedPreviousWeekSchedule = async () => {
    try {
      // Close the dialog
      setPreviousWeekDialog({ open: false });
      
      // Set loading state
      setIsLoadingPreviousWeek(true);

      // Call the API to create routes from previous week
      await createFromPreviousWeek();

      // Show success message
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.previousWeekScheduleSuccess') || 'Successfully loaded previous week schedule',
          severity: 'success',
        });
      }

      // Refresh the routes to show the newly created routes
      if (onFetchRoutesByDate) {
        await onFetchRoutesByDate(selectedDate);
      }
    } catch (error) {
      console.error('Error fetching previous week schedule:', error);

      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.previousWeekScheduleError') || 'Failed to load previous week schedule. Please try again.',
          severity: 'error',
        });
      }
    } finally {
      setIsLoadingPreviousWeek(false);
    }
  };

  // Helper function to check for duplicate routes for a target date
  const checkForDuplicateRoutes = (selectedRoutes, targetDate = null) => {
    // Use outlet section's date if provided, otherwise fall back to today
    const target = targetDate || outletSelectedDate || new Date();

    // Get route names from selected routes for comparison
    const selectedRouteNames = selectedRoutes.map((route, index) => {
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
      (tempRoute, index) => {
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
      tempRouteNamesFromState = tempRoutes.map((tempRoute, index) => {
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
        const routeDate = route.routeDate || route.transportJobDTO?.routeDate || route.routeDTO?.routeDate || route.date;
        if (!routeDate) return false;
        const routeDateString = formatDateForAPI(new Date(routeDate));
        return routeDateString === targetDateString;
      });
    }

    // Extract route names from target date's permanent routes and check for executed routes
    if (targetDatePermanentRoutes.length > 0) {
      permanentRouteNames = targetDatePermanentRoutes.map((route, index) => {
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

  const handleDeleteRoute = (route) => {
    // Check if it's a temporary route
    if (route.isTemporary && route.tempId) {
      // Handle temporary route deletion
      removeTempRoute(route.tempId, selectedDate);

      // Update local state
      setTempRoutes((prevTempRoutes) =>
        prevTempRoutes.filter((tempRoute) => tempRoute.tempId !== route.tempId)
      );

      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.tempRouteDeleted') || 'Temporary route removed',
          severity: 'success',
        });
      }
    } else {
      // Call the parent component's delete handler for permanent routes
      onDeleteRoute?.(route);
    }
  };

  // Handle vehicle change for a route
  const handleVehicleChanged = (route, vehicleId, selectedVehicle) => {
    console.log('Vehicle changed for route:', route, vehicleId, selectedVehicle);
    
    // Reload routes to reflect the vehicle change
    if (onFetchRoutesByDate) {
      onFetchRoutesByDate(selectedDate);
    }
  };

  // Handle transport order removal for both permanent and temporary routes
  const handleRemoveTransportOrder = async (route, transportOrderId) => {
    // Mark this route as manually modified to prevent auto-population
    const routeIdentifier = route.id || route.routeId || route.tempId;
    if (routeIdentifier && onManuallyModifiedRoutesChange) {
      onManuallyModifiedRoutesChange(
        (prev) => new Set([...prev, routeIdentifier])
      );
      // console.log(
      //   `Marking route ${routeIdentifier} as manually modified to prevent auto-population`
      // );
    }

    if (route.isTemporary && route.tempId) {
      // Handle temporary route transport order removal

      // Get current transport IDs
      let currentTransportIds = [];
      if (route.transportJobDTO?.transportOrders) {
        currentTransportIds = route.transportJobDTO.transportOrders.map(
          (order) => order.id
        );
      } else if (route.transportOrderDTOS) {
        currentTransportIds = route.transportOrderDTOS.map((order) => order.id);
      } else if (route.transportIds) {
        currentTransportIds = route.transportIds;
      }

      // Remove the transport order ID
      const updatedTransportIds = currentTransportIds.filter(
        (id) => id !== transportOrderId
      );

      // Update in local storage
      updateTempRouteTransportIds(
        route.tempId,
        updatedTransportIds,
        selectedDate
      );

      // Also update via API for temporary routes to ensure backend consistency
      try {
        // Get route branches for the API call
        const routeBranches = route.branches || [];
        const branchIds =
          route.branchIds || routeBranches.map((b) => b.id || b.branchId) || [];

        // Prepare the route schedule payload for the API
        const routeSchedulePayload = {
          routeId: route.routeId || route.transportJobDTO?.routeId || route.id,
          routeDate: formatDateForAPI(selectedDate),
          vehicleId: route.vehicleId || route.transportJobDTO?.vehicleId,
          transportIds: updatedTransportIds,
          branchIds: branchIds,
          branches: routeBranches,
          active: route.active !== undefined ? route.active : true,
        };

        // console.log(
        //  

        // Call the API to update the temporary route schedule
        // awai 'Updating temporary route schedule via API:',
        //   routeSchedulePayload
        // );t processJobInBulkForTemp([routeSchedulePayload]);

        // console.log('Temporary route schedule updated successfully via API');
      } catch (error) {
        console.error(
          'Error updating temporary route schedule via API:',
          error
        );
        if (onShowSnackbar) {
          onShowSnackbar({
            open: true,
            message: 'Failed to update temporary route. Please try again.',
            severity: 'error',
          });
        }
        return; // Don't update local state if API call failed
      }

      // Update local state
      setTempRoutes((prevTempRoutes) =>
        prevTempRoutes.map((tempRoute) => {
          if (tempRoute.tempId === route.tempId) {
            const updatedRoute = { ...tempRoute };

            if (updatedRoute.transportJobDTO?.transportOrders) {
              updatedRoute.transportJobDTO.transportOrders =
                updatedRoute.transportJobDTO.transportOrders.filter(
                  (order) => order.id !== transportOrderId
                );
            } else if (updatedRoute.transportOrderDTOS) {
              updatedRoute.transportOrderDTOS =
                updatedRoute.transportOrderDTOS.filter(
                  (order) => order.id !== transportOrderId
                );
            } else if (updatedRoute.transportIds) {
              updatedRoute.transportIds = updatedRoute.transportIds.filter(
                (id) => id !== transportOrderId
              );
            }

            return updatedRoute;
          }
          return tempRoute;
        })
      );

      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.transportOrderRemovedFromTempRoute') ||
            'Transport order removed from temporary route',
          severity: 'success',
        });
      }
    } else {
      // Call the parent component's handler for permanent routes
      onRemoveTransportOrder?.(route, transportOrderId);
    }
  };

  // Function to delete existing duplicate routes for a target date and capture their transport orders
  const deleteDuplicateRoutesForTargetDate = async (duplicateRouteNames, targetDate) => {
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
          const routeDate = route.routeDate || route.transportJobDTO?.routeDate || route.routeDTO?.routeDate || route.date;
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
              const transportOrders = route.transportJobDTO?.transportOrders || 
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
        const selectedDateString = formatDateForAPI(selectedDate);
        if (selectedDateString === targetDateString) {
          setRoutes((prevRoutes) =>
            prevRoutes.filter((route) => {
              const scheduleId = route.id || route.scheduleId;
              return !permanentRoutesToDelete.includes(scheduleId);
            })
          );
        }

        // Update cached today's routes if available and target is today
        if (isToday(target) && todaysRoutes) {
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
          const transportOrders = tempRoute.transportJobDTO?.transportOrders || 
                                tempRoute.transportOrderDTOS || 
                                tempRoute.transportOrders || 
                                [];
          if (transportOrders.length > 0) {
            // If we already captured orders from a permanent route with same name, merge them
            if (capturedTransportOrders[routeName]) {
              // Merge and deduplicate by order ID
              const existingIds = new Set(capturedTransportOrders[routeName].map(o => o.id));
              const newOrders = transportOrders.filter(o => !existingIds.has(o.id));
              capturedTransportOrders[routeName] = [...capturedTransportOrders[routeName], ...newOrders];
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
        const selectedDateString = formatDateForAPI(selectedDate);
        if (selectedDateString === targetDateString) {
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

  // Function to execute template creation (used both with and without confirmation)
  const executeTemplateCreation = async (
    selectedRoutes,
    duplicateNamesToReplace = []
  ) => {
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
        capturedTransportOrders = await deleteDuplicateRoutesForTargetDate(duplicateNamesToReplace, targetDate);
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
                '../../../../services/CaravanFreshType/RouteService'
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
      console.log(`Using ${targetDateAvailableOrders.length} available orders for target date ${targetDateString} from outlet section data`);
      
      const permanentRoutesData = routesWithDetails.map((route) => {
        // Debug branch extraction
        debugBranchExtraction(route);

        // Get route name for matching with captured orders
        const routeName = route.routeDTO?.routeName || 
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
        if (capturedTransportOrders[routeName] && capturedTransportOrders[routeName].length > 0) {
          // Filter captured orders to only include target date's orders (safety check)
          const capturedTargetDateOrders = capturedTransportOrders[routeName].filter((order) => {
            if (!order.deliveryDateFrom) return false;
            const orderDate = new Date(order.deliveryDateFrom);
            const orderDateString = formatDateForAPI(orderDate);
            return orderDateString === targetDateString;
          });
          
          // Use captured orders - these are the same orders that were in the deleted duplicate route
          matchingOrders = [...capturedTargetDateOrders];
          console.log(`Using ${matchingOrders.length} captured orders for route "${routeName}" from deleted duplicate (filtered from ${capturedTransportOrders[routeName].length} total)`);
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
          console.log(`Auto-populated ${matchingOrders.length} orders for route "${routeName}" from target date's available orders`);
        }
        // console.log({ matchingOrders });

        // Extract transport order IDs for the API
        const transportIds = matchingOrders.map((order) => order.id);
        // console.log({ transportIds });

        // console.log(`Auto-populating route ${route.routeId || route.id}:`, {
        //   routeBranches: routeBranches.length,
        //   availableOrders: availableTransportOrders?.length || 0,
        //   matchingOrders: matchingOrders.length,
        //   transportIds: transportIds,
        //   branchIds: branchIds,
        // });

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
      // const bulkPayload = permanentRoutesData.map((routeData) => {
      //   return {
      //     routeId: routeData.routeId,
      //     routeDate: routeData.routeDate,
      //     vehicleId: routeData.vehicleId,
      //     transportIds: routeData.transportIds, // Include the calculated transport IDs
      //     branchIds: routeData.branchIds,
      //     branches: routeData.branches,
      //     active: routeData.active,
      //   };
      // });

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

      // Debug: Log the payload being sent to the API
      // console.log('=== BULK PAYLOAD FOR TEMP API ===');
      // console.log('Payload:', bulkPayload);
      bulkPayload.forEach((route, index) => {
        // console.log(`Route ${index}:`, {
        //   routeId: route.routeId,
        //   branchIds: route.branchIds,
        //   branches: route.branches,
        //   transportIds: route.transportIds,
        // });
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
      setSelectedScheduleIds(new Set());

      // Step 6: Automatically navigate to target date and reload routes
      // First navigate to target date (this will trigger route clearing in parent component)
      onDateChange(targetDate);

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
    } finally {
      // Always clear loading state
      setIsUsingTemplate(false);
    }
  };

  // Handle use template action for past dates
  const handleUseTemplate = async () => {
    if (selectedScheduleIds.size === 0) {
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.selectRoutesToUseAsTemplate') ||
            'Please select routes to use as template',
          severity: 'warning',
        });
      }
      return;
    }

    // Set loading state to prevent multiple clicks
    setIsUsingTemplate(true);

    try {
      // Get the selected routes data
      const selectedRoutes = routes.filter((route) => {
        const scheduleId = route.id || route.scheduleId;
        return selectedScheduleIds.has(scheduleId);
      });

      // Log route IDs to verify we can fetch detailed route info

      // Use outlet section's date if available, otherwise fall back to today
      const targetDate = outletSelectedDate || new Date();

      // Check for duplicates on the target date
      const duplicateCheck = checkForDuplicateRoutes(selectedRoutes, targetDate);

      if (duplicateCheck.hasDuplicates) {
        // Show confirmation dialog for all duplicates (including executed routes)
        setConfirmDialog({
          open: true,
          duplicateRoutes: duplicateCheck.duplicateNames,
          executedDuplicates: duplicateCheck.executedDuplicates,
          hasExecutedDuplicates: duplicateCheck.hasExecutedDuplicates,
          selectedRoutes: selectedRoutes,
          onConfirm: () => {
            setConfirmDialog((prev) => ({ ...prev, open: false }));
            // Execute with duplicate replacement logic (only non-executed routes will be replaced)
            executeTemplateCreation(
              selectedRoutes,
              duplicateCheck.duplicateNames
            );
          },
        });
      } else {
        // No duplicates, proceed directly
        await executeTemplateCreation(selectedRoutes, []);
      }
    } catch (error) {
      console.error('Error in handleUseTemplate:', error);
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: 'Failed to use template. Please try again.',
          severity: 'error',
        });
      }
    } finally {
      // Always clear loading state
      setIsUsingTemplate(false);
    }
  };

  // Handle clearing temporary routes for today and future dates
  const handleClearTemporaryRoutes = () => {
    if (isPastDate(selectedDate)) {
      return;
    }

    const selectedCount = selectedTempRouteIds.size;
    if (selectedCount === 0) {
      return;
    }

    // Show confirmation dialog
    setClearTempRoutesDialog({
      open: true,
      routeCount: selectedCount,
    });
  };

  // Confirm clearing temporary routes
  const handleConfirmClearTemporaryRoutes = async () => {
    try {
      // Double-check that we're only clearing today's and future routes (not past)
      if (isPastDate(selectedDate)) {
        throw new Error('Cannot clear temporary routes for past dates');
      }

      const selectedTempIds = Array.from(selectedTempRouteIds);
      if (selectedTempIds.length === 0) {
        return;
      }

      // Get current temp routes before clearing for logging
      const currentTempRoutes = getTempRoutes(selectedDate);
      const tempRoutesToClear = currentTempRoutes.filter((route) =>
        selectedTempIds.includes(route.tempId)
      );

      // Remove only the selected temporary routes
      selectedTempIds.forEach((tempId) => {
        removeTempRoute(tempId, selectedDate);
      });

      // Update local state - remove only selected routes
      const remainingTempRoutes = tempRoutes.filter(
        (route) => !selectedTempIds.includes(route.tempId)
      );
      setTempRoutes(remainingTempRoutes);

      // Clear the selection of removed routes
      setSelectedTempRouteIds(new Set());

      // Also remove from permanent route selection if they were selected there
      setSelectedScheduleIds((prev) => {
        const newSet = new Set(prev);
        selectedTempIds.forEach((tempId) => newSet.delete(tempId));
        return newSet;
      });

      // Reset success state since clearing temp routes is a change
      setLastUpdateSuccess(false);

      // Close dialog
      setClearTempRoutesDialog({ open: false, routeCount: 0 });

      // Clear any stale state before reload
      setHasModifications(false);
      setLastUpdateSuccess(false);

      // Trigger complete route reload with proper loading state (same as page navigation)
      if (onFetchRoutesByDate) {
        await onFetchRoutesByDate(selectedDate);
      }

      // Show success message
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.tempRoutesCleared') ||
            `${tempRoutesToClear.length} temporary route${
              tempRoutesToClear.length === 1 ? '' : 's'
            } cleared successfully`,
          severity: 'success',
        });
      }
    } catch (error) {
      console.error('❌ Error clearing temporary routes:', error);

      // Close dialog even on error
      setClearTempRoutesDialog({ open: false, routeCount: 0 });

      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.clearTempRoutesFailed') ||
            'Failed to clear temporary routes',
          severity: 'error',
        });
      }
    }
  };

  // Handle closing clear confirmation dialog
  const handleCloseClearTemporaryRoutesDialog = () => {
    setClearTempRoutesDialog({ open: false, routeCount: 0 });
  };

  // Handle bulk delete of permanent routes
  const handleBulkDeletePermanentRoutes = () => {
    if (selectedScheduleIds.size === 0) {
      return;
    }

    setBulkDeleteDialog({
      open: true,
      routeCount: selectedScheduleIds.size,
    });
  };

  // Confirm bulk delete of permanent routes
  const handleConfirmBulkDeletePermanentRoutes = async () => {
    try {
      const selectedIds = Array.from(selectedScheduleIds);
      if (selectedIds.length === 0) {
        return;
      }

      // Close dialog first
      setBulkDeleteDialog({ open: false, routeCount: 0 });

      // Clear the selection
      setSelectedScheduleIds(new Set());

      // Call the bulk delete API
      await deleteRouteSchedulesInBatch(selectedIds);

      // Clear any stale state before reload
      setHasModifications(false);
      setLastUpdateSuccess(false);

      // Trigger complete route reload with proper loading state (same as page navigation)
      if (onFetchRoutesByDate) {
        await onFetchRoutesByDate(selectedDate);
      }

      onShowSnackbar?.({
        open: true,
        message:
          t('jobPlanner.routesDeleted') ||
          `${selectedIds.length} route(s) deleted successfully`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Error deleting selected permanent routes:', error);
      setBulkDeleteDialog({ open: false, routeCount: 0 });

      onShowSnackbar?.({
        open: true,
        message: error.message || 'Failed to delete routes',
        severity: 'error',
      });
    }
  };

  // Handle closing bulk delete confirmation dialog
  const handleCloseBulkDeleteDialog = () => {
    setBulkDeleteDialog({ open: false, routeCount: 0 });
  };

  const handleUpdateAllRoutes = async () => {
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
            message: t('jobPlanner.cannotUpdatePastRoutes') || 'Cannot update routes for past dates',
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
        const nonExecutedRoutes = routes.filter((route) => !isRouteExecuted(route));
        const executedRoutesCount = routes.length - nonExecutedRoutes.length;
        
        if (executedRoutesCount > 0) {
          console.log(`Filtered out ${executedRoutesCount} executed route(s) from permanent routes`);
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
              routeDate: formatDateForAPI(selectedDate),
              vehicleId: route.vehicleId || route.transportJobDTO?.vehicleId,
              transportIds: transportIds,
              branchIds: branchIds, // Include branch IDs for consistency
              branchIDs: branchIds, // Also include with capital IDs (backend might expect this)
              branches: branches, // Include branch objects for reference
              active: route.active !== undefined ? route.active : true,
            };
          })
          .filter((item) => item.scheduleId && item.routeId && item.vehicleId); // Only include valid entries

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
        const nonExecutedTempRoutes = latestTempRoutes.filter((route) => !isRouteExecuted(route));
        const executedTempRoutesCount = latestTempRoutes.length - nonExecutedTempRoutes.length;
        
        if (executedTempRoutesCount > 0) {
          console.log(`Filtered out ${executedTempRoutesCount} executed route(s) from temporary routes`);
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
              routeDate: formatDateForAPI(selectedDate),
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

  // Get route name helper - handle new getAllRouteSchedules structure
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
  const filteredRoutes = React.useMemo(() => {
    // console.log(
    //   '=== FILTERING ROUTES WITH DATE VALIDATION AND TEMP ROUTES ==='
    // );
    // console.log('Selected Date:', formatDate(selectedDate));
    // console.log('Selected Date ISO:', formatDateForAPI(selectedDate));
    // console.log(
    //   'RoutesSection - Input routes from parent:',
    //   routes?.length || 0
    // );
    // console.log('RoutesSection - Input routes data:', routes);
    // console.log('RoutesSection - Temporary routes:', tempRoutes);

    // AGGRESSIVE: If routes is null, undefined, or empty, return empty array immediately
    if (!routes || !Array.isArray(routes) || routes.length === 0) {
      // console.log('⚠️  No routes from parent, returning empty array');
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

        // STRICT DATE FILTERING: If no date found, EXCLUDE the route to prevent contamination
        // This prevents past routes without proper dates from appearing on today's view
        if (!routeDate) {
          // console.log(
          //   `Excluding route ${route.id || route.routeId} - no date found`
          // );
          return false;
        }

        // Extract date part only (YYYY-MM-DD)
        const routeDateString = routeDate.split('T')[0];
        const matches = routeDateString === selectedDateString;

        // console.log(
        //   `Permanent Route ${route.id || route.routeId}: ${routeDateString} ${
        //     matches ? '✓' : '✗'
        //   } ${selectedDateString}`
        // );

        return matches;
      });

      // console.log(
      //   'Permanent routes after date filtering:',
      //   dateFilteredRoutes.length,
      //   'out of',
      //   routes.length
      // );
    } else {
      // console.log('Routes is not an array:', routes);
      dateFilteredRoutes = [];
    }

    // Add permanent routes to allRoutes
    allRoutes = [...dateFilteredRoutes];

    // Check if temporary routes are already included in the routes prop from parent
    // to prevent duplication in display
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

    // console.log('=== DEDUPLICATION CHECK ===');
    // console.log(
    //   'Routes from props containing temporary routes:',
    //   tempRoutesInProps.length
    // );
    // console.log('Temporary routes from localStorage:', tempRoutes.length);
    // console.log(
    //   'Temporary routes already included in props?',
    //   tempRoutesAlreadyIncluded
    // );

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

      // console.log(
      //   '✅ Adding validated temporary routes for today:',
      //   validTempRoutes.length,
      //   'out of',
      //   tempRoutes.length
      // );
      allRoutes = [...allRoutes, ...validTempRoutes];
    } else if (tempRoutesAlreadyIncluded) {
      // console.log(
      //   '⚠️  Temporary routes already included in routes prop, preventing duplication'
      // );
      // console.log(
      //   'Temp routes in props:',
      //   tempRoutesInProps.map((r) => ({
      //     tempId: r.tempId,
      //     routeName: r.routeName,
      //   }))
      // );
    }

    // console.log('All routes (permanent + temporary):', allRoutes.length);

    // Then filter by search term
    const term = (routeSearch || '').toLowerCase().trim();
    if (!term) {
      // console.log(
      //   'RoutesSection - No search term, returning all routes:',
      //   allRoutes
      // );
      return allRoutes;
    }

    const filtered = allRoutes.filter((r) =>
      getRouteName(r).toLowerCase().includes(term)
    );
    // console.log(
    //   'RoutesSection - Final filtered routes (date + temp + search):',
    //   filtered
    // );
    return filtered;
  }, [routes, tempRoutes, routeSearch, selectedDate, formatDate, isToday]);

  // Paginate filtered routes
  const visibleRoutes = React.useMemo(() => {
    // console.log(
    //   'RoutesSection - Filtered routes for pagination:',
    //   filteredRoutes
    // );
    // console.log(
    //   'RoutesSection - Current page:',
    //   currentPage,
    //   'Page size:',
    //   pageSize
    // );

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const visible = filteredRoutes.slice(startIndex, endIndex);

    // console.log('RoutesSection - Visible routes:', visible);
    // console.log('RoutesSection - Visible routes length:', visible.length);

    return visible;
  }, [filteredRoutes, currentPage, pageSize]);

  // Pagination handlers
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newPageSize) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  // Reset pagination when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [routeSearch]);

  // Reset pagination when date changes to prevent cache contamination
  useEffect(() => {
    // console.log(
    //   'Date changed to:',
    //   formatDate(selectedDate),
    //   '- resetting pagination'
    // );
    setCurrentPage(1);
  }, [selectedDate, formatDate]);

  return (
    <Paper
      elevation={2}
      sx={{
        flex: 1,
        p: { xs: 0.75, sm: 1, md: 1.25 },
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        height: '100%',
        overflow: 'hidden',
      }}
      ref={containerRef}
    >
      {/* Conditional Layout: Responsive layout for outlets section */}
      {showOutletsSection ? (
        // Two-row layout when outlets section is open - optimized for iPad Air
        <Box
          sx={{
            mb: { xs: 0.5, sm: 0.75, md: 1 },
            flexShrink: 0,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'column', md: 'row', lg: 'row' },
            gap: { xs: 1, sm: 1, md: 0.5 },
          }}
        >
          {/* First Row: Toggle Button, Title, Select All, Today, Date Picker */}
          <Box
            display={'flex'}
            sx={{
              flex: { xs: 'auto', sm: 'auto', md: '1' },
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 1, sm: 0.5, md: 0.25 },
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'space-between',
              minWidth: 0, // Allow shrinking
            }}
          >
            <Box
              display={'flex'}
              alignItems={'center'}
              flexWrap={'nowrap'}
              gap={{ xs: 1, sm: 0.75, md: 0.5 }}
            >
              {/* Toggle Button for Outlets Section */}
              <Button
                variant="outlined"
                startIcon={showOutletsSection ? <Close /> : <Menu />}
                onClick={onToggleOutletsSection}
                sx={{
                  textTransform: 'none',
                  borderRadius: 2,
                  px: { xs: 1, sm: 1, md: 0.75 },
                  py: { xs: 0.25, sm: 0.375, md: 0.25 },
                  borderColor: 'primary.main',
                  color: 'primary.main',
                  fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.65rem' },
                  minWidth: 'auto',
                  height: { xs: '40px', sm: '40px', md: '36px' },
                  '&:hover': {
                    backgroundColor: 'primary.main',
                    color: 'white',
                  },
                }}
              >
                {showOutletsSection ? 'Hide' : 'Show'}
              </Button>

              <Typography
                fontWeight={600}
                sx={{
                  fontSize: { xs: '0.875rem', sm: '1rem', md: '1.125rem' },
                }}
              >
                {/* {t('jobPlanner.planYourRoute')} */}
              </Typography>

              {/* Select All Checkbox for Template Creation - Only show for past dates when routes are selectable */}
              {isPastDate(selectedDate) &&
                getSelectableRouteScheduleIdsForTemplate().length > 0 && (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={isAllTemplateSelected()}
                        onChange={handleTemplateSelectAllToggle}
                        size="small"
                        sx={{
                          color: 'primary.main',
                          '&.Mui-checked': {
                            color: 'primary.main',
                          },
                        }}
                      />
                    }
                    label={
                      <Typography
                        variant="body2"
                        sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                      >
                        {t('jobPlanner.selectAllRoutes') || 'Select All Routes'}
                      </Typography>
                    }
                  />
                )}

              {/* Select All Permanent Routes Checkbox - Only show for today when at least one permanent route is selectable */}
              {isToday(selectedDate) &&
                selectedScheduleIds.size > 0 &&
                getSelectablePermanentRouteIds().length > 0 && (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={isAllPermanentSelected()}
                        onChange={handlePermanentSelectAllToggle}
                        size="small"
                        sx={{
                          color: 'secondary.main',
                          '&.Mui-checked': {
                            color: 'secondary.main',
                          },
                        }}
                      />
                    }
                    label={
                      <Typography
                        variant="body2"
                        sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                      >
                        {t('jobPlanner.selectAllPermanentRoutes') ||
                          'Select All Permanent'}
                      </Typography>
                    }
                  />
                )}

              {/* Select All Temporary Routes Checkbox - Only show for today's date when at least one temp route is selected */}
              {isToday(selectedDate) &&
                selectedTempRouteIds.size > 0 &&
                getSelectableTempRouteIds().length > 0 && (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={isAllTempSelected()}
                        onChange={handleTempSelectAllToggle}
                        size="small"
                        sx={{
                          color: 'warning.main',
                          '&.Mui-checked': {
                            color: 'warning.main',
                          },
                        }}
                      />
                    }
                    label={
                      <Typography
                        variant="body2"
                        sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                      >
                        {t('jobPlanner.selectAllTempRoutes') ||
                          'Select All Temp'}
                      </Typography>
                    }
                  />
                )}
            </Box>

            <Box
              display={'flex'}
              alignItems={'center'}
              gap={{ xs: 1, sm: 0.75, md: 0.5 }}
            >
              {/* Quick Today Button - Only show when not on today's page */}
              {!isToday(selectedDate) && (
                <Tooltip title="Go to Today">
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => {
                      const today = new Date();
                      onDateChange(today);
                    }}
                    sx={{
                      minWidth: { xs: '60px', sm: '55px', md: '50px' },
                      height: { xs: '32px', sm: '30px', md: '28px' },
                      fontSize: { xs: '0.75rem', sm: '0.7rem', md: '0.65rem' },
                      color: 'primary.main',
                      borderColor: 'primary.main',
                      px: { xs: 1, sm: 0.75, md: 0.5 },
                      '&:hover': {
                        bgcolor: 'primary.50',
                        borderColor: 'primary.main',
                      },
                    }}
                  >
                    Today
                  </Button>
                </Tooltip>
              )}

              {/* Date Picker Component */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  bgcolor: 'white',
                  borderRadius: { xs: 1, sm: 1, md: 0.75 },
                  border: '1px solid',
                  borderColor: 'grey.300',
                  overflow: 'hidden',
                  height: { xs: '40px', sm: '38px', md: '36px' },
                  '&:hover': { borderColor: 'primary.main' },
                }}
              >
                <Tooltip title="Previous Day">
                  <IconButton
                    onClick={() => navigateDate('left')}
                    size="small"
                    sx={{
                      color: 'primary.main',
                      p: { xs: 0.5, sm: 0.375, md: 0.25 },
                    }}
                  >
                    <ChevronLeft
                      sx={{ fontSize: { xs: 20, sm: 18, md: 16 } }}
                    />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Select Date">
                  <Box
                    onClick={handleCalendarClick}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      px: { xs: 1, sm: 1, md: 0.75 },
                      py: { xs: 0.25, sm: 0.375, md: 0.25 },
                      height: { xs: '40px', sm: '40px', md: '36px' },
                      cursor: 'pointer',
                      '&:hover': { bgcolor: 'grey.100' },
                    }}
                  >
                    <CalendarToday
                      sx={{
                        color: 'primary.main',
                        fontSize: { xs: 18, sm: 16, md: 14 },
                        mr: { xs: 0.5, sm: 0.375, md: 0.25 },
                      }}
                    />
                    <Typography
                      variant="body2"
                      color="primary"
                      sx={{
                        fontSize: {
                          xs: '0.875rem',
                          sm: '0.8rem',
                          md: '0.75rem',
                        },
                      }}
                    >
                      {formatDate(selectedDate)}
                    </Typography>
                  </Box>
                </Tooltip>

                <Tooltip title="Next Day">
                  <IconButton
                    onClick={() => navigateDate('right')}
                    size="small"
                    sx={{
                      color: 'primary.main',
                      p: { xs: 0.5, sm: 0.375, md: 0.25 },
                    }}
                  >
                    <ChevronRight
                      sx={{ fontSize: { xs: 20, sm: 18, md: 16 } }}
                    />
                  </IconButton>
                </Tooltip>

                {/* Calendar Popover */}
                <Popover
                  open={Boolean(anchorEl)}
                  anchorEl={anchorEl}
                  onClose={handleCalendarClose}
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
                      value={selectedDate}
                      onChange={(e) => handleDateSelect(e.value)}
                      inline
                      showButtonBar
                    />
                  </Box>
                </Popover>
              </Box>
            </Box>
          </Box>

          {/* Second Row: Search, Use Template, Assign Route buttons */}
          <Box
            sx={{
              display: 'flex',
              gap: { xs: 0.5, sm: 0.75, md: 0.5 },
              alignItems: 'center',
              flexWrap: { xs: 'wrap', sm: 'nowrap', md: 'nowrap' },
              justifyContent: {
                xs: 'flex-start',
                sm: 'flex-end',
                md: 'flex-end',
              },
              flex: { xs: 'auto', sm: 'auto', md: '0 0 auto' },
              minWidth: 0,
            }}
          >
            {/* Route search */}
            <Box
              sx={{
                width: { xs: 160, sm: 180, md: 160 },
                height: { xs: '40px', sm: '40px', md: '36px' },
                // Target the GenericSearch container
                '& > div': {
                  height:
                    { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                },
                '& .MuiTextField-root': {
                  height:
                    { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                  width: '100% !important',
                },
                '& .MuiInputBase-root': {
                  height:
                    { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                  minHeight:
                    { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                },
                '& .MuiOutlinedInput-input': {
                  height: 'auto !important',
                  padding:
                    { xs: '8px 12px', sm: '8px 12px', md: '6px 12px' } +
                    ' !important',
                  fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.875rem' },
                },
                // Hide the filter icon section and make text field full width with proper borders
                '& > div > div:last-child': {
                  display: 'none',
                },
                '& > div > div:first-of-type': {
                  width: '100% !important',
                  height:
                    { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                },
                // Fix the right side border radius and styling
                '& .MuiOutlinedInput-root': {
                  height:
                    { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                  borderTopRightRadius: '4px !important',
                  borderBottomRightRadius: '4px !important',
                  '& fieldset': {
                    borderTopRightRadius: '4px !important',
                    borderBottomRightRadius: '4px !important',
                    borderRight: '1px solid rgba(0, 0, 0, 0.23) !important',
                  },
                  '&:hover fieldset': {
                    borderRight: '1px solid rgba(0, 0, 0, 0.23) !important',
                  },
                  '&.Mui-focused fieldset': {
                    borderRight: '2px solid #1976d2 !important',
                  },
                },
              }}
            >
              <GenericSearch
                placeholder={t('jobPlanner.searchRoutes') || 'Search...'}
                value={routeSearch}
                onSearch={setRouteSearch}
                isMobile={false}
              />
            </Box>

            {/* Conditional buttons based on selected date */}
            {!isPastDate(selectedDate) ? (
              // For today's and future dates: Show Save Plan button and Clear Temp Routes button
              <>
                <Tooltip
                  title={
                    hasOverloadedRoutes()
                      ? t('jobPlanner.cannotSaveOverloadedRoutes') ||
                        'Cannot save plan when routes are overloaded'
                      : lastUpdateSuccess && !hasPendingChanges
                      ? t('jobPlanner.planAlreadySaved') ||
                        'Plan successfully saved. Make changes to enable update again.'
                      : !hasPendingChanges
                      ? t('jobPlanner.noChangesToSave') || 'No changes to save'
                      : hasPendingChanges
                      ? t('jobPlanner.saveChangesTooltip') ||
                        'Save pending changes to routes and temporary routes'
                      : ''
                  }
                  disableHoverListener={
                    !hasOverloadedRoutes() &&
                    hasPendingChanges &&
                    !(lastUpdateSuccess && !hasPendingChanges)
                  }
                >
                  <span>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={handleUpdateAllRoutes}
                      disabled={
                        !hasPendingChanges || // No pending changes to save
                        hasOverloadedRoutes() || // Routes are overloaded
                        isUpdatingPlan || // Currently updating
                        (lastUpdateSuccess && !hasPendingChanges) // Last update was successful and no new changes
                      }
                      sx={{
                        minWidth: { xs: '140px', sm: '130px', md: '120px' },
                        height: { xs: '40px', sm: '38px', md: '36px' },
                        fontSize: { xs: '9px', sm: '10px', md: '11px' },
                        px: { xs: 2, sm: 1.5, md: 1.25 },
                        opacity:
                          !hasPendingChanges ||
                          hasOverloadedRoutes() ||
                          isUpdatingPlan ||
                          (lastUpdateSuccess && !hasPendingChanges)
                            ? 0.6
                            : 1,
                      }}
                    >
                      {isUpdatingPlan
                        ? 'Updating...'
                        : t('jobPlanner.saveRouteSchedule') || 'Update Plan'}
                    </Button>
                  </span>
                </Tooltip>

                {/* Clear Temporary Routes button - only show when temporary routes are selected */}
                {selectedTempRouteIds.size > 0 && (
                  <Tooltip
                    title={`Clear ${
                      selectedTempRouteIds.size
                    } selected temporary route${
                      selectedTempRouteIds.size > 1 ? 's' : ''
                    }`}
                  >
                    <Button
                      variant="outlined"
                      color="warning"
                      onClick={handleClearTemporaryRoutes}
                      sx={{
                        minWidth: { xs: '120px', sm: '110px', md: '100px' },
                        height: { xs: '40px', sm: '38px', md: '36px' },
                        fontSize: { xs: '9px', sm: '10px', md: '11px' },
                        px: { xs: 1.5, sm: 1.25, md: 1 },
                      }}
                    >
                      {`Clear Temp (${selectedTempRouteIds.size})`}
                    </Button>
                  </Tooltip>
                )}

                {/* Bulk Delete Permanent Routes button - only show when permanent routes are selected */}
                {selectedScheduleIds.size > 0 && (
                  <Tooltip
                    title={`Delete ${
                      selectedScheduleIds.size
                    } selected permanent route${
                      selectedScheduleIds.size > 1 ? 's' : ''
                    }`}
                  >
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={handleBulkDeletePermanentRoutes}
                      sx={{
                        minWidth: { xs: '120px', sm: '110px', md: '100px' },
                        height: { xs: '40px', sm: '38px', md: '36px' },
                        fontSize: { xs: '9px', sm: '10px', md: '11px' },
                        px: { xs: 1.5, sm: 1.25, md: 1 },
                      }}
                    >
                      {`Delete (${selectedScheduleIds.size})`}
                    </Button>
                  </Tooltip>
                )}
              </>
            ) : (
              // For past dates: Show Use Template button
              <LoadingButton
                variant="contained"
                color="secondary"
                onClick={handleUseTemplate}
                disabled={selectedScheduleIds.size === 0}
                loading={isUsingTemplate}
                loadingText={useTemplateLoadingText}
                sx={{
                  minWidth: { xs: '140px', sm: '130px', md: '120px' },
                  height: { xs: '40px', sm: '38px', md: '36px' },
                  fontSize: { xs: '9px', sm: '10px', md: '11px' },
                  px: { xs: 2, sm: 1.5, md: 1.25 },
                  opacity: selectedScheduleIds.size === 0 ? 0.6 : 1,
                }}
              >
                {useTemplateLabel}
              </LoadingButton>
            )}

            <SplitButton
              label={t('jobPlanner.createRoute') || 'Create Route'}
              onLabelClick={() => !isPastDate(selectedDate) && setIsModalOpen(true)}
              showDropdown={true}
              onExport={null}
              onImport={!isPastDate(selectedDate) ? handleExecuteRoutes : null}
              exportLabel=""
              importLabel={executeRoutesLabel}
              importDisabled={
                selectedScheduleIds.size === 0 ||
                hasSelectedOverloadedRoutes() ||
                isExecutingRoutes
              }
              importDisabledTooltip={
                isExecutingRoutes
                  ? t('jobPlanner.executingRoutesTooltip') ||
                    'Executing routes. Please wait...'
                  : hasSelectedOverloadedRoutes()
                  ? t('jobPlanner.cannotExecuteOverloadedRoutes') ||
                    'Cannot execute routes with overloaded capacity. Please fix the overloaded routes before executing.'
                  : t('jobPlanner.selectRoutesToExecute') ||
                    'Select routes and execute'
              }
              disabled={isPastDate(selectedDate)}
              sx={{
                minWidth: { xs: '150px', sm: '140px', md: '130px' },
                '& .MuiButton-root': {
                  textTransform: 'none',
                  height: {
                    xs: '40px !important',
                    sm: '38px !important',
                    md: '36px !important',
                  },
                  fontSize: { xs: '9px', sm: '10px', md: '11px' },
                  px: { xs: 1.5, sm: 1.25, md: 1 },
                  opacity: isPastDate(selectedDate) ? 0.6 : 1,
                },
              }}
            />
          </Box>
        </Box>
      ) : (
        // Single-row layout when outlets section is closed (original layout)
        <Box
          display={'flex'}
          sx={{
            mb: { xs: 1, sm: 1.5, md: 2 },
            flexShrink: 0,
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 1, sm: 0 },
            alignItems: { xs: 'stretch', sm: 'center' },
          }}
          justifyContent={'space-between'}
        >
          <Box display={'flex'} alignItems={'center'}>
            {/* Toggle Button for Outlets Section */}
            <Button
              variant="outlined"
              startIcon={showOutletsSection ? <Close /> : <Menu />}
              onClick={onToggleOutletsSection}
              sx={{
                textTransform: 'none',
                borderRadius: 2,
                px: { xs: 1, sm: 1, md: 0.75 },
                py: { xs: 0.25, sm: 0.375, md: 0.25 },
                height: { xs: '40px', sm: '40px', md: '36px' },
                mr: { xs: 1, sm: 1.5, md: 2 },
                borderColor: 'primary.main',
                color: 'primary.main',
                fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.75rem' },
                minWidth: 'auto',
                '&:hover': {
                  backgroundColor: 'primary.main',
                  color: 'white',
                },
              }}
            >
              {showOutletsSection ? 'Hide' : 'Show Outlets'}
            </Button>

            <Typography
              fontWeight={600}
              mr={{ xs: 1, sm: 1.5, md: 2 }}
              sx={{
                fontSize: { xs: '0.875rem', sm: '1rem', md: '1.125rem' },
              }}
            >
              {/* {t('jobPlanner.planYourRoute')} */}
            </Typography>

            {/* Select All Checkbox for Template Creation - Only show for past dates when routes are selectable */}
            {isPastDate(selectedDate) &&
              getSelectableRouteScheduleIdsForTemplate().length > 0 && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={isAllTemplateSelected()}
                      onChange={handleTemplateSelectAllToggle}
                      size="small"
                      sx={{
                        color: 'primary.main',
                        '&.Mui-checked': {
                          color: 'primary.main',
                        },
                      }}
                    />
                  }
                  label={
                    <Typography
                      variant="body2"
                      sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                    >
                      {t('jobPlanner.selectAllRoutes') || 'Select All Routes'}
                    </Typography>
                  }
                  sx={{ mr: 2 }}
                />
              )}

            {/* Select All Permanent Routes Checkbox - Only show for today when at least one permanent route is selectable */}
            {isToday(selectedDate) &&
              selectedScheduleIds.size > 0 &&
              getSelectablePermanentRouteIds().length > 0 && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={isAllPermanentSelected()}
                      onChange={handlePermanentSelectAllToggle}
                      size="small"
                      sx={{
                        color: 'secondary.main',
                        '&.Mui-checked': {
                          color: 'secondary.main',
                        },
                      }}
                    />
                  }
                  label={
                    <Typography
                      variant="body2"
                      sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                    >
                      {t('jobPlanner.selectAllPermanentRoutes') ||
                        'Select All Permanent'}
                    </Typography>
                  }
                  sx={{ mr: 2 }}
                />
              )}

            {/* Select All Temporary Routes Checkbox - Only show for today's date when at least one temp route is selected */}
            {isToday(selectedDate) &&
              selectedTempRouteIds.size > 0 &&
              getSelectableTempRouteIds().length > 0 && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={isAllTempSelected()}
                      onChange={handleTempSelectAllToggle}
                      size="small"
                      sx={{
                        color: 'warning.main',
                        '&.Mui-checked': {
                          color: 'warning.main',
                        },
                      }}
                    />
                  }
                  label={
                    <Typography
                      variant="body2"
                      sx={{ fontSize: '0.875rem', color: 'text.secondary' }}
                    >
                      {t('jobPlanner.selectAllTempRoutes') || 'Select All Temp'}
                    </Typography>
                  }
                  sx={{ mr: 2 }}
                />
              )}
          </Box>
          <Box
            sx={{
              width: { xs: '100%', sm: 'auto' },
              display: 'flex',
              gap: { xs: 0.5, sm: 0.75, md: 1 },
              alignItems: 'center',
              flexWrap: { xs: 'wrap', sm: 'nowrap' },
              justifyContent: { xs: 'flex-start', sm: 'flex-end' },
            }}
          >
            {/* Quick Today Button - Only show when not on today's page */}
            {!isToday(selectedDate) && (
              <Tooltip title="Go to Today">
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    const today = new Date();
                    onDateChange(today);
                  }}
                  sx={{
                    minWidth: '60px',
                    height: '32px',
                    fontSize: '0.75rem',
                    mr: 1,
                    color: 'primary.main',
                    borderColor: 'primary.main',
                    '&:hover': {
                      bgcolor: 'primary.50',
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  Today
                </Button>
              </Tooltip>
            )}

            {/* Date Picker Component - Now on the left side */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                mr: 1,
                bgcolor: 'white',
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'grey.300',
                overflow: 'hidden',
                height: { xs: '40px', sm: '38px', md: '36px' },
                '&:hover': { borderColor: 'primary.main' },
              }}
            >
              <Tooltip title="Previous Day">
                <IconButton
                  onClick={() => navigateDate('left')}
                  size="small"
                  sx={{ color: 'primary.main' }}
                >
                  <ChevronLeft />
                </IconButton>
              </Tooltip>

              <Tooltip title="Select Date">
                <Box
                  onClick={handleCalendarClick}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    px: { xs: 1, sm: 1, md: 0.75 },
                    py: { xs: 0.25, sm: 0.375, md: 0.25 },
                    height: { xs: '40px', sm: '40px', md: '36px' },
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'grey.100' },
                  }}
                >
                  <CalendarToday
                    sx={{ color: 'primary.main', fontSize: 18, mr: 0.5 }}
                  />
                  <Typography variant="body2" color="primary">
                    {formatDate(selectedDate)}
                  </Typography>
                </Box>
              </Tooltip>

              <Tooltip title="Next Day">
                <IconButton
                  onClick={() => navigateDate('right')}
                  size="small"
                  sx={{ color: 'primary.main' }}
                >
                  <ChevronRight />
                </IconButton>
              </Tooltip>

              {/* Calendar Popover */}
              <Popover
                open={Boolean(anchorEl)}
                anchorEl={anchorEl}
                onClose={handleCalendarClose}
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
                    value={selectedDate}
                    onChange={(e) => handleDateSelect(e.value)}
                    inline
                    showButtonBar
                  />
                </Box>
              </Popover>
            </Box>

            {/* Route search - Now on the right side */}
            <Box
              sx={{
                width: { xs: 160, md: 220 },
                height: { xs: '40px', sm: '40px', md: '36px' },
                // Target the GenericSearch container
                '& > div': {
                  height:
                    { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                },
                '& .MuiTextField-root': {
                  height:
                    { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                  width: '100% !important',
                },
                '& .MuiInputBase-root': {
                  height:
                    { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                  minHeight:
                    { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                },
                '& .MuiOutlinedInput-input': {
                  height: 'auto !important',
                  padding:
                    { xs: '8px 12px', sm: '8px 12px', md: '6px 12px' } +
                    ' !important',
                  fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.875rem' },
                },
                // Hide the filter icon section and make text field full width with proper borders
                '& > div > div:last-child': {
                  display: 'none',
                },
                '& > div > div:first-of-type': {
                  width: '100% !important',
                  height:
                    { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                },
                // Fix the right side border radius and styling
                '& .MuiOutlinedInput-root': {
                  height:
                    { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                  borderTopRightRadius: '4px !important',
                  borderBottomRightRadius: '4px !important',
                  '& fieldset': {
                    borderTopRightRadius: '4px !important',
                    borderBottomRightRadius: '4px !important',
                    borderRight: '1px solid rgba(0, 0, 0, 0.23) !important',
                  },
                  '&:hover fieldset': {
                    borderRight: '1px solid rgba(0, 0, 0, 0.23) !important',
                  },
                  '&.Mui-focused fieldset': {
                    borderRight: '2px solid #1976d2 !important',
                  },
                },
              }}
            >
              <GenericSearch
                placeholder={t('jobPlanner.searchRoutes') || 'Search routes...'}
                value={routeSearch}
                onSearch={setRouteSearch}
                isMobile={false}
              />
            </Box>

            {/* Conditional buttons based on selected date */}
            {!isPastDate(selectedDate) ? (
              // For today's and future dates: Show Save Plan button and Clear Temp Routes button
              <>
                <Tooltip
                  title={
                    hasOverloadedRoutes()
                      ? t('jobPlanner.cannotSaveOverloadedRoutes') ||
                        'Cannot save plan when routes are overloaded'
                      : lastUpdateSuccess && !hasPendingChanges
                      ? t('jobPlanner.planAlreadySaved') ||
                        'Plan successfully saved. Make changes to enable update again.'
                      : !hasPendingChanges
                      ? t('jobPlanner.noChangesToSave') || 'No changes to save'
                      : hasPendingChanges
                      ? t('jobPlanner.saveChangesTooltip') ||
                        'Save pending changes to routes and temporary routes'
                      : ''
                  }
                  disableHoverListener={
                    !hasOverloadedRoutes() &&
                    hasPendingChanges &&
                    !(lastUpdateSuccess && !hasPendingChanges)
                  }
                >
                  <span>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={handleUpdateAllRoutes}
                      disabled={
                        !hasPendingChanges || // No pending changes to save
                        hasOverloadedRoutes() || // Routes are overloaded
                        isUpdatingPlan || // Currently updating
                        (lastUpdateSuccess && !hasPendingChanges) // Last update was successful and no new changes
                      }
                      sx={{
                        minWidth: { xs: '140px', sm: '130px', md: '120px' },
                        height: { xs: '40px', sm: '38px', md: '36px' },
                        fontSize: { xs: '9px', sm: '10px', md: '11px' },
                        px: { xs: 2, sm: 1.5, md: 1.25 },
                        opacity:
                          !hasPendingChanges ||
                          hasOverloadedRoutes() ||
                          isUpdatingPlan ||
                          (lastUpdateSuccess && !hasPendingChanges)
                            ? 0.6
                            : 1,
                      }}
                    >
                      {isUpdatingPlan
                        ? 'Updating...'
                        : t('jobPlanner.saveRouteSchedule') || 'Update Plan'}
                    </Button>
                  </span>
                </Tooltip>

                {/* Clear Temporary Routes button - only show when temporary routes are selected */}
                {selectedTempRouteIds.size > 0 && (
                  <Tooltip
                    title={`Clear ${
                      selectedTempRouteIds.size
                    } selected temporary route${
                      selectedTempRouteIds.size > 1 ? 's' : ''
                    }`}
                  >
                    <Button
                      variant="outlined"
                      color="warning"
                      onClick={handleClearTemporaryRoutes}
                      sx={{
                        minWidth: { xs: '120px', sm: '110px', md: '100px' },
                        height: { xs: '40px', sm: '38px', md: '36px' },
                        fontSize: { xs: '9px', sm: '10px', md: '11px' },
                        px: { xs: 1.5, sm: 1.25, md: 1 },
                        ml: 1, // Add margin left for spacing
                      }}
                    >
                      {`Clear Temporary Routes (${selectedTempRouteIds.size})`}
                    </Button>
                  </Tooltip>
                )}

                {/* Bulk Delete Permanent Routes button - only show when permanent routes are selected */}
                {selectedScheduleIds.size > 0 && (
                  <Tooltip
                    title={`Delete ${
                      selectedScheduleIds.size
                    } selected permanent route${
                      selectedScheduleIds.size > 1 ? 's' : ''
                    }`}
                  >
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={handleBulkDeletePermanentRoutes}
                      sx={{
                        minWidth: { xs: '120px', sm: '110px', md: '100px' },
                        height: { xs: '40px', sm: '38px', md: '36px' },
                        fontSize: { xs: '9px', sm: '10px', md: '11px' },
                        px: { xs: 1.5, sm: 1.25, md: 1 },
                        ml: 1, // Add margin left for spacing
                      }}
                    >
                      {`Delete Routes (${selectedScheduleIds.size})`}
                    </Button>
                  </Tooltip>
                )}
              </>
            ) : (
              // For past dates: Show Use Template button
              <LoadingButton
                variant="contained"
                color="secondary"
                onClick={handleUseTemplate}
                disabled={selectedScheduleIds.size === 0}
                loading={isUsingTemplate}
                loadingText={useTemplateLoadingText}
                sx={{
                  minWidth: { xs: '140px', sm: '130px', md: '120px' },
                  height: { xs: '40px', sm: '38px', md: '36px' },
                  fontSize: { xs: '9px', sm: '10px', md: '11px' },
                  px: { xs: 2, sm: 1.5, md: 1.25 },
                  opacity: selectedScheduleIds.size === 0 ? 0.6 : 1,
                }}
              >
                {useTemplateLabel}
              </LoadingButton>
            )}

            <SplitButton
              label={t('jobPlanner.createRoute') || 'Create Route'}
              onLabelClick={() => !isPastDate(selectedDate) && setIsModalOpen(true)}
              showDropdown={true}
              onExport={null}
              onImport={!isPastDate(selectedDate) ? handleExecuteRoutes : null}
              exportLabel=""
              importLabel={executeRoutesLabel}
              importDisabled={
                selectedScheduleIds.size === 0 ||
                hasSelectedOverloadedRoutes() ||
                isExecutingRoutes
              }
              importDisabledTooltip={
                isExecutingRoutes
                  ? t('jobPlanner.executingRoutesTooltip') ||
                    'Executing routes. Please wait...'
                  : hasSelectedOverloadedRoutes()
                  ? 'Cannot execute routes with overloaded capacity. Please fix the overloaded routes before executing.'
                  : t('jobPlanner.selectRoutesToExecute') ||
                    'Select routes and execute'
              }
              disabled={isPastDate(selectedDate)}
              sx={{
                minWidth: { xs: '150px', sm: '140px', md: '130px' },
                '& .MuiButton-root': {
                  textTransform: 'none',
                  height: {
                    xs: '40px !important',
                    sm: '38px !important',
                    md: '36px !important',
                  },
                  fontSize: { xs: '9px', sm: '10px', md: '11px' },
                  px: { xs: 1.5, sm: 1.25, md: 1 },
                  opacity: isPastDate(selectedDate) ? 0.6 : 1,
                },
              }}
            />
          </Box>
        </Box>
      )}

      <Box
        sx={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          overflow: 'hidden', // Prevent double scrollbars
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        <Box
          sx={{
            flex: 1,
            overflow: 'auto', // Allow scrolling only in the grid container
            minHeight: 0,
            backgroundColor:
              getTenantColors(userEmail).cardsContainerBackground,
            borderRadius: 2,
            p: { xs: 1.5, sm: 2, md: 2.5 },
          }}
        >
          <Box
            sx={{
              display: 'grid',
              // Responsive grid columns for different screen sizes
              gridTemplateColumns: {
                xs: 'repeat(auto-fill, minmax(240px, 1fr))', // Mobile: smaller cards
                sm: 'repeat(auto-fill, minmax(260px, 1fr))', // Small tablets
                // When outlets section is shown, use 3 columns; when hidden, use 4 columns
                md: showOutletsSection ? 'repeat(3, 1fr)' : 'repeat(4, 1fr)', // iPad Air landscape: 3 or 4 columns based on outlets visibility
                lg: 'repeat(auto-fill, minmax(280px, 1fr))', // Larger screens: auto-fill
              },
              gap: { xs: 1.5, sm: 2, md: 2.5, lg: 3 },
              width: '100%',
              justifyItems: 'stretch',
              alignItems: 'start',
              // Remove maxHeight and overflowY to prevent scroll issues
              minHeight: 0,
            }}
          >
            {/* Empty state for today's routes */}
            {isToday(selectedDate) && visibleRoutes.length === 0 && !routesLoading && (
              <Box
                sx={{
                  gridColumn: '1 / -1',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '400px',
                  p: 4,
                  textAlign: 'center',
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    mb: 2,
                    color: 'text.secondary',
                    fontWeight: 600,
                  }}
                >
                  { 'No route plans found for today'}
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: 'text.secondary',
                    maxWidth: 520,
                  }}
                >
                  {
                    `You can view and copy plans from any past date using the calendar.`}
                </Typography>
              </Box>
            )}

            {visibleRoutes.map((route) => {
              const routeId =
                route.routeId ||
                route.transportJobDTO?.routeId ||
                route.transportJobDTO?.id ||
                route.id;
              const scheduleId = getScheduleId(route);

              // Handle selection differently for temporary vs permanent routes
              let isSelectable, isSelected, onToggleSelection;

              if (route.isTemporary) {
                // For temporary routes: always selectable when on today's date
                isSelectable = isToday(selectedDate);
                isSelected = selectedTempRouteIds.has(route.tempId);
                onToggleSelection = () =>
                  handleToggleTempRouteSelection(route.tempId);
              } else {
                // For permanent routes: selectable if not executed and not temporary
                isSelectable = isPermanentRouteSelectable(route);
                isSelected = selectedScheduleIds.has(scheduleId);
                onToggleSelection = () =>
                  handleToggleRouteSelection(scheduleId);
              }

              return (
                <RouteCard
                  key={routeId}
                  route={route}
                  onRemoveTransportOrder={handleRemoveTransportOrder}
                  onDeleteRoute={handleDeleteRoute}
                  onShowSnackbar={onShowSnackbar}
                  width="100%"
                  isSelectable={isSelectable}
                  isSelected={isSelected}
                  onToggleSelection={onToggleSelection}
                  availableTransportOrders={availableTransportOrders}
                  onAutoAssignOrders={onAutoAssignOrders}
                  isExecuted={isRouteExecuted(route)}
                  vehicles={vehicles}
                  onVehicleChanged={handleVehicleChanged}
                  selectedDate={selectedDate}
                  assignedVehicleIds={assignedVehicleIds}
                />
              );
            })}
          </Box>
        </Box>

        {/* Loading overlay for routes section only */}
        {(routesLoading || isExecutingRoutes) && (
          <Backdrop
            open={routesLoading || isExecutingRoutes}
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: (theme) => theme.zIndex.drawer + 1,
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              borderRadius: 1,
            }}
          >
            <LoadingSpinner
              variant="dotted-circle"
              size={60}
              color="#053E7F"
              message={
                isExecutingRoutes
                  ? t('jobPlanner.executingRoutes') || 'Executing routes...'
                  : 'Loading routes...'
              }
            />
          </Backdrop>
        )}

        {/* Loading overlay for Use Template functionality */}
        {isUsingTemplate && (
          <Backdrop
            open={isUsingTemplate}
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: (theme) => theme.zIndex.drawer + 2, // Higher z-index than routes loading
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              borderRadius: 1,
            }}
          >
            <LoadingSpinner
              variant="dotted-circle"
              size={60}
              color="#053E7F"
              message={'Using template...'}
            />
          </Backdrop>
        )}
      </Box>

      {/* Pagination Section - Fixed to bottom */}
      {filteredRoutes.length > 0 && (
        <Box
          sx={{
            mt: 'auto',
            pt: 2,
            flexShrink: 0,
            borderTop: '1px solid',
            borderColor: 'grey.200',
            bgcolor: 'background.paper',
          }}
        >
          <PaginationComponent
            totalItems={filteredRoutes.length}
            pageSize={pageSize}
            currentPage={currentPage}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            pageSizeOptions={[10, 20, 30, 50]}
            first={currentPage === 1}
            last={currentPage * pageSize >= filteredRoutes.length}
            empty={filteredRoutes.length === 0}
          />
        </Box>
      )}

      <AddRouteModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onRouteCreated={onRouteCreated}
        selectedDate={selectedDate}
      />

      {/* Duplication Confirmation Dialog */}
      {/* { console.log('Dialog render - confirmDialog state:', confirmDialog)} */}
      <Dialog
        open={confirmDialog.open}
        onClose={() => {
          // console.log('Dialog close clicked');
          setConfirmDialog((prev) => ({ ...prev, open: false }));
          // Clear loading state when dialog is closed via backdrop or ESC
          setIsUsingTemplate(false);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {confirmDialog.hasExecutedDuplicates
            ? t('jobPlanner.executedRoutesConflict') ||
              'Executed Routes Conflict'
            : t('jobPlanner.duplicateRoutesFound') || 'Duplicate Routes Found'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {confirmDialog.hasExecutedDuplicates
              ? t('jobPlanner.executedRoutesMessage') ||
                `The following routes are already executed and cannot be overridden:`
              : t('jobPlanner.duplicateRoutesMessage') ||
                `The following routes already exist in today's plan:`}
          </DialogContentText>

          {/* Show executed routes if any */}
          {confirmDialog.hasExecutedDuplicates &&
            confirmDialog.executedDuplicates &&
            confirmDialog.executedDuplicates.length > 0 && (
              <Box sx={{ mt: 2, mb: 2 }}>
                <Typography
                  variant="subtitle2"
                  sx={{ mb: 1, fontWeight: 'bold', color: 'error.main' }}
                >
                  {t('jobPlanner.executedRoutes') || 'Executed Routes:'}
                </Typography>
                {confirmDialog.executedDuplicates.map((routeName, index) => (
                  <Typography
                    key={`executed-${index}`}
                    variant="body2"
                    sx={{
                      p: 1,
                      bgcolor: 'error.light',
                      color: 'error.contrastText',
                      borderRadius: 1,
                      mb: 1,
                      fontWeight: 'medium',
                    }}
                  >
                    • {routeName}
                  </Typography>
                ))}
              </Box>
            )}

          {/* Show regular duplicate routes (only if there are non-executed duplicates) */}
          {confirmDialog.duplicateRoutes &&
            confirmDialog.duplicateRoutes.length > 0 && (
              <Box sx={{ mt: 2, mb: 2 }}>
                <Typography
                  variant="subtitle2"
                  sx={{ mb: 1, fontWeight: 'bold' }}
                >
                  {confirmDialog.hasExecutedDuplicates
                    ? t('jobPlanner.otherDuplicateRoutes') ||
                      'Other Duplicate Routes:'
                    : t('jobPlanner.duplicateRoutes') || 'Duplicate Routes:'}
                </Typography>
                {confirmDialog.duplicateRoutes.map((routeName, index) => (
                  <Typography
                    key={index}
                    variant="body2"
                    sx={{
                      p: 1,
                      bgcolor: 'warning.light',
                      color: 'warning.contrastText',
                      borderRadius: 1,
                      mb: 1,
                      fontWeight: 'medium',
                    }}
                  >
                    • {routeName}
                  </Typography>
                ))}
              </Box>
            )}

          <DialogContentText>
            {confirmDialog.hasExecutedDuplicates
              ? t('jobPlanner.executedRoutesConfirmation') ||
                'You cannot override executed routes. Please select different routes or execute the current plan first.'
              : t('jobPlanner.duplicateRoutesConfirmation') ||
                'Do you want to override these existing routes with the new ones?'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setConfirmDialog((prev) => ({ ...prev, open: false }));
              // Clear loading state when dialog is cancelled
              setIsUsingTemplate(false);
            }}
            color="secondary"
          >
            {'Cancel'}
          </Button>
          <Button
            onClick={confirmDialog.onConfirm}
            color="primary"
            variant="contained"
            disabled={confirmDialog.hasExecutedDuplicates}
            sx={{
              opacity: confirmDialog.hasExecutedDuplicates ? 0.6 : 1,
            }}
          >
            {confirmDialog.hasExecutedDuplicates
              ? t('jobPlanner.cannotOverride') || 'Cannot Override'
              : t('jobPlanner.override') || 'Override'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Clear Temporary Routes Confirmation Dialog */}
      <Dialog
        open={clearTempRoutesDialog.open}
        onClose={handleCloseClearTemporaryRoutesDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {t('jobPlanner.clearTempRoutesTitle') || 'Clear Temporary Routes'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t('jobPlanner.clearTempRoutesMessage') ||
              `Are you sure you want to clear the ${
                clearTempRoutesDialog.routeCount
              } selected temporary route${
                clearTempRoutesDialog.routeCount === 1 ? '' : 's'
              }?`}
          </DialogContentText>
          <Box sx={{ mt: 2, mb: 2 }}>
            <Typography
              variant="body2"
              sx={{
                p: 2,
                bgcolor: 'warning.light',
                color: 'warning.contrastText',
                borderRadius: 1,
                fontWeight: 'medium',
              }}
            >
              <span role="img" aria-label="warning">
                ⚠️
              </span>{' '}
              {t('jobPlanner.clearTempRoutesWarning') ||
                'This action cannot be undone. Only the selected temporary routes will be removed - other temporary routes and routes from other dates will not be affected.'}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCloseClearTemporaryRoutesDialog}
            color="secondary"
          >
            {'Cancel'}
          </Button>
          <Button
            onClick={handleConfirmClearTemporaryRoutes}
            color="warning"
            variant="contained"
          >
            {t('jobPlanner.clearTempRoutesConfirm') || 'Clear Temporary Routes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Execute Confirmation Dialog */}
      <Dialog
        open={executeConfirmDialog.open}
        onClose={handleCancelExecuteConfirmation}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {t('jobPlanner.executeConfirmTitle') || 'Execute Routes Confirmation'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t('jobPlanner.executeConfirmMessage') ||
              'After executing routes, you will not be able to edit the plan. Are you sure you want to proceed?'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelExecuteConfirmation} color="inherit">
            {t('jobPlanner.executeConfirmNo') || 'Cancel'}
          </Button>
          <Button
            onClick={handleConfirmedExecuteRoutes}
            color="primary"
            variant="contained"
          >
            {t('jobPlanner.executeConfirmYes') || 'Yes, Execute'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Previous Week Schedule Confirmation Dialog */}
      <Dialog
        open={previousWeekDialog.open}
        onClose={handleCancelPreviousWeekDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {t('jobPlanner.previousWeekConfirmTitle') || 'Get Previous Week Schedule'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t('jobPlanner.previousWeekConfirmMessage', {
              date: formatDateForDisplay(getPreviousWeekDate()),
              dayOfWeek: getPreviousWeekDate().toLocaleDateString('en-US', { weekday: 'long' })
            }) ||
              `Are you sure you want to load the schedule from ${formatDateForDisplay(getPreviousWeekDate())} (${getPreviousWeekDate().toLocaleDateString('en-US', { weekday: 'long' })})? This will create new routes for today based on the previous week's schedule.`}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelPreviousWeekDialog} color="inherit">
            {t('jobPlanner.cancel') || 'Cancel'}
          </Button>
          <Button
            onClick={handleConfirmedPreviousWeekSchedule}
            color="primary"
            variant="contained"
          >
            {t('jobPlanner.confirm') || 'Confirm'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Delete Permanent Routes Confirmation Dialog */}
      <Dialog
        open={bulkDeleteDialog.open}
        onClose={handleCloseBulkDeleteDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {t('jobPlanner.bulkDeleteTitle') || 'Delete Permanent Routes'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t('jobPlanner.bulkDeleteMessage') ||
              `Are you sure you want to delete the ${
                bulkDeleteDialog.routeCount
              } selected permanent route${
                bulkDeleteDialog.routeCount === 1 ? '' : 's'
              }?`}
          </DialogContentText>
          <Box sx={{ mt: 2, mb: 2 }}>
            <Typography
              variant="body2"
              sx={{
                p: 2,
                bgcolor: 'error.light',
                color: 'error.contrastText',
                borderRadius: 1,
                fontWeight: 'medium',
              }}
            >
              <span role="img" aria-label="warning">
                ⚠️
              </span>{' '}
              {t('jobPlanner.bulkDeleteWarning') ||
                'This action cannot be undone. The selected permanent routes and all their associated data will be permanently deleted.'}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseBulkDeleteDialog} color="secondary">
            {'Cancel'}
          </Button>
          <Button
            onClick={handleConfirmBulkDeletePermanentRoutes}
            color="error"
            variant="contained"
          >
            {t('jobPlanner.bulkDeleteConfirm') || 'Delete Routes'}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
