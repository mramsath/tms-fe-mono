import React, { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { Paper, Box, Backdrop, Alert } from '@mui/material';
import {
  PaginationComponent,
  LoadingSpinner,
  getTenantColors,
} from '@tms/shared';
import AddRouteModal from './AddRouteModal';
import { useTranslation } from 'react-i18next';

// Import modular components
import {
  RoutesHeader,
  RoutesActionButtons,
  RoutesGrid,
  RoutesTable,
  EmptyState,
} from './routes-section/components';
import {
  DuplicateRoutesDialog,
  ClearTempRoutesDialog,
  ExecuteRoutesDialog,
  PreviousWeekDialog,
  BulkDeleteDialog,
  RunSchedulerDialog,
  UnassignedDriverRoutesDialog,
} from './routes-section/dialogs';

// Import hooks
import {
  useRouteSelection,
  useRouteFilters,
  useTempRoutes,
  useRouteDialogs,
  useRouteEffects,
} from './routes-section/hooks';

// Import utilities
import {
  isRouteExecuted,
  getScheduleId,
  isToday,
  isTomorrow,
  isFutureDate,
  isPastDate,
  getRouteName,
  getPreviousWeekDate,
  formatDateForDisplay,
  getSelectableRouteScheduleIdsForTemplate,
  getSelectablePermanentRouteIds,
  getSelectableTempRouteIds,
  isAllTemplateSelected,
  isAllPermanentSelected,
  isAllTempSelected,
  isPermanentRouteSelectable,
  hasOverloadedRoutes,
  hasSelectedOverloadedRoutes,
  getRoutesWithUnassignedDrivers,
  hasSelectedRoutesWithUnassignedDrivers,
  getSelectedRoutesWithUnassignedDrivers,
} from './routes-section/utils';
import {
  createRouteScheduleTemplates,
  processJobInBulk,
  processJobInBulkForTemp,
  executeTodayRouteSchedules,
  updateAndExecuteRoutes,
  deleteRouteSchedulesInBatch,
  updateRouteSchedule,
  createFromPreviousWeek,
  getRouteSchedulesByDate,
  runScheduler,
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

// Import services
import {
  checkForDuplicateRoutes as checkForDuplicateRoutesService,
  deleteDuplicateRoutesForTargetDate as deleteDuplicateRoutesForTargetDateService,
  executeTemplateCreation as executeTemplateCreationService,
  updateAllRoutes as updateAllRoutesService,
} from './routes-section/services';
import { set } from 'date-fns';
import { filterDrivers } from '../../../../services/TransportOrderService';

const RoutesSection = ({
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
  refreshing,
  onRefresh,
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
  scheduleTime, // Add schedule time prop
  setScheduleTime, // Add set schedule time prop
  isSavingRoute,
  savingOrderId,
  handleFetchRoutesByDateForDriverAssignment,
  // drivers = [], // Add drivers list for driver assignment functionality
}) => {
  const { t } = useTranslation('transportOrder');
  const containerRef = useRef(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'
  const getRouteTimeSchedule = (date = new Date()) => {
    const hour = date.getHours();
    return hour < 12 ? 'MORNING' : 'EVENING';
  };

  // Use custom hooks for state management
  const {
    selectedScheduleIds,
    selectedTempRouteIds,
    setSelectedScheduleIds,
    setSelectedTempRouteIds,
    handleToggleRouteSelection: baseHandleToggleRouteSelection,
    handleToggleTempRouteSelection: baseHandleToggleTempRouteSelection,
    clearSelections,
  } = useRouteSelection();

  // Use temp routes hook
  const { tempRoutes, setTempRoutes } = useTempRoutes(
    selectedDate,
    formatDate,
    isToday
  );

  // Use route filters hook
  const {
    routeSearch,
    setRouteSearch,
    filteredRoutes,
    visibleRoutes,
    currentPage,
    pageSize,
    handlePageChange,
    handlePageSizeChange,
  } = useRouteFilters(
    routes,
    tempRoutes,
    selectedDate,
    formatDate,
    isToday,
    scheduleTime
  );

  // Track initial routes data and modifications
  const [initialRoutesData, setInitialRoutesData] = useState(null);
  const [hasModifications, setHasModifications] = useState(false);

  // Flag to track when we're doing a post-update reload (to prevent state reset)
  const [isPostUpdateReload, setIsPostUpdateReload] = useState(false);

  // Cache today's routes for duplicate detection
  const [todaysRoutes, setTodaysRoutes] = useState(null);

  // Use dialog state management hook
  const {
    confirmDialog,
    setConfirmDialog,
    clearTempRoutesDialog,
    setClearTempRoutesDialog,
    bulkDeleteDialog,
    setBulkDeleteDialog,
    executeConfirmDialog,
    setExecuteConfirmDialog,
    previousWeekDialog,
    setPreviousWeekDialog,
    runSchedulerConfirmDialog,
    setRunSchedulerConfirmDialog,
  } = useRouteDialogs();

  // Track when Update Plan is currently being processed
  const [isUpdatingPlan, setIsUpdatingPlan] = useState(false);

  // Track if last update plan operation was successful
  const [lastUpdateSuccess, setLastUpdateSuccess] = useState(false);

  // Track if there are pending changes that need to be saved (starts as false, only becomes true when actual changes are made)
  const [hasPendingChanges, setHasPendingChanges] = useState(false);

  // Loading state for executing routes
  const [isExecutingRoutes, setIsExecutingRoutes] = useState(false);
  const [unassignedDriverDialog, setUnassignedDriverDialog] = useState({
    open: false,
    routes: [],
  });

  // Loading state for Use Template functionality
  const [isUsingTemplate, setIsUsingTemplate] = useState(false);

  // Loading state for fetching previous week schedule
  const [isLoadingPreviousWeek, setIsLoadingPreviousWeek] = useState(false);

  // Loading state for running scheduler
  const [isRunningScheduler, setIsRunningScheduler] = useState(false);

  // Driver loading state - fetch drivers once at parent level to avoid duplicate calls
  const [driversLoading, setDriversLoading] = useState(false);
  const [drivers, setDrivers] = useState([]);
  // Fetch drivers once on mount (if not provided via props)
  useEffect(() => {
    const fetchDrivers = async () => {
      // Skip if drivers are already provided via props
      if (drivers && drivers.length > 0) {
        return;
      }

      try {
        setDriversLoading(true);
        const response = await filterDrivers(
          { page: 0, size: 1000 },
          {
            value: '',
            allTrue: true,
            deleted: false,
          }
        );
        if (response && Array.isArray(response.content)) {
          // Drivers will be set via the prop from parent
          console.log(
            'Drivers fetched in RoutesSection:',
            response.content.length
          );
          setDrivers(response.content);
        } else if (Array.isArray(response)) {
          console.log('Drivers fetched in RoutesSection:', response.length);
          setDrivers(response);
        }
      } catch (error) {
        console.error('Error fetching drivers in RoutesSection:', error);
      } finally {
        setDriversLoading(false);
      }
    };

    fetchDrivers();
  }, []);

  // Wrapper functions for route selection that include snackbar notifications
  const handleToggleRouteSelection = (scheduleId) => {
    baseHandleToggleRouteSelection(
      scheduleId,
      selectedTempRouteIds,
      onShowSnackbar
    );
  };

  const handleToggleTempRouteSelection = (tempId) => {
    baseHandleToggleTempRouteSelection(
      tempId,
      selectedScheduleIds,
      onShowSnackbar
    );
  };

  // Helper functions using utilities
  const getSelectableRouteScheduleIdsForTemplateFn = useCallback(() => {
    return getSelectableRouteScheduleIdsForTemplate(
      visibleRoutes,
      selectedDate
    );
  }, [visibleRoutes, selectedDate]);

  const getSelectablePermanentRouteIdsFn = useCallback(() => {
    return getSelectablePermanentRouteIds(visibleRoutes, selectedDate);
  }, [visibleRoutes, selectedDate]);

  const getSelectableTempRouteIdsFn = useCallback(() => {
    return getSelectableTempRouteIds(tempRoutes);
  }, [tempRoutes]);

  const isAllTemplateSelectedFn = useCallback(() => {
    return isAllTemplateSelected(
      visibleRoutes,
      selectedScheduleIds,
      selectedDate
    );
  }, [visibleRoutes, selectedScheduleIds, selectedDate]);

  const isAllPermanentSelectedFn = useCallback(() => {
    return isAllPermanentSelected(
      visibleRoutes,
      selectedScheduleIds,
      selectedDate
    );
  }, [visibleRoutes, selectedScheduleIds, selectedDate]);

  const isAllTempSelectedFn = useCallback(() => {
    return isAllTempSelected(tempRoutes, selectedTempRouteIds);
  }, [tempRoutes, selectedTempRouteIds]);

  const hasOverloadedRoutesFn = useCallback(() => {
    return hasOverloadedRoutes(routes, tempRoutes);
  }, [routes, tempRoutes]);

  const hasSelectedOverloadedRoutesFn = useCallback(() => {
    return hasSelectedOverloadedRoutes(
      routes,
      selectedScheduleIds,
      getScheduleId
    );
  }, [routes, selectedScheduleIds]);

  const hasSelectedRoutesWithUnassignedDriversFn = useCallback(() => {
    return hasSelectedRoutesWithUnassignedDrivers(
      routes,
      selectedScheduleIds,
      getScheduleId
    );
  }, [routes, selectedScheduleIds]);

  const unassignedDriverRouteWarnings = useMemo(
    () => getRoutesWithUnassignedDrivers(visibleRoutes),
    [visibleRoutes]
  );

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
          message:
            t('jobPlanner.cannotExecutePastRoutes') ||
            'Cannot execute routes for past dates',
          severity: 'warning',
        });
      }
      return;
    }

    const selectedUnassignedRoutes = getSelectedRoutesWithUnassignedDrivers(
      routes,
      selectedScheduleIds,
      getScheduleId
    );

    if (selectedUnassignedRoutes.length > 0) {
      setUnassignedDriverDialog({
        open: true,
        routes: selectedUnassignedRoutes,
      });

      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.cannotExecuteUnassignedDriverRoutes') ||
            'Assign drivers to the selected vehicles before executing routes.',
          severity: 'warning',
        });
      }
      return;
    }

    // Show confirmation dialog
    setExecuteConfirmDialog({ open: true });
  };
  const handleTemplateSelectAllToggle = () => {
    const selectableIds = getSelectableRouteScheduleIdsForTemplateFn();

    if (isAllTemplateSelectedFn()) {
      // Deselect all
      setSelectedScheduleIds(new Set());
    } else {
      // Select all selectable routes for template
      setSelectedScheduleIds(new Set(selectableIds));
    }
  };

  // Handle select all toggle for permanent routes (execution/deletion)
  const handlePermanentSelectAllToggle = () => {
    const selectableIds = getSelectablePermanentRouteIdsFn();

    if (isAllPermanentSelectedFn()) {
      // Deselect all
      setSelectedScheduleIds(new Set());
    } else {
      // Select all selectable permanent routes
      setSelectedScheduleIds(new Set(selectableIds));
    }
  };

  // Handle select all toggle for temporary routes
  const handleTempSelectAllToggle = () => {
    const selectableIds = getSelectableTempRouteIdsFn();

    if (isAllTempSelectedFn()) {
      // Deselect all temporary routes
      setSelectedTempRouteIds(new Set());
    } else {
      // Select all temporary routes
      setSelectedTempRouteIds(new Set(selectableIds));
    }
  };

  // Function to compare initial and current routes data
  const checkForModifications = useCallback((initial, current) => {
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
  }, []);

  // Use route effects hook to manage all side effects
  useRouteEffects({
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
  });

  // Calendar functions are now handled by DatePickerSection component

  const executeRoutesLabel = isExecutingRoutes
    ? t('jobPlanner.executingRoutes') || 'Executing...'
    : selectedScheduleIds.size > 0
    ? `${t('jobPlanner.executeRoutesLabel') || 'Confirm Jobs'} (${
        selectedScheduleIds.size
      })`
    : t('jobPlanner.executeRoutesLabel') || 'Confirm Jobs';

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

      // Get selected routes data for processJobInBulk
      const selectedRoutes = routes.filter((route) => {
        const scheduleId = getScheduleId(route);
        return selectedScheduleIdsArray.includes(scheduleId);
      });

      const selectedUnassignedRoutes =
        getSelectedRoutesWithUnassignedDrivers(
          routes,
          selectedScheduleIds,
          getScheduleId
        );

      if (selectedUnassignedRoutes.length > 0) {
        setUnassignedDriverDialog({
          open: true,
          routes: selectedUnassignedRoutes,
        });
        if (onShowSnackbar) {
          onShowSnackbar({
            open: true,
            message:
              t('jobPlanner.cannotExecuteUnassignedDriverRoutes') ||
              'Assign drivers to the selected vehicles before executing routes.',
            severity: 'warning',
          });
        }
        return;
      }

      // Build payload for processJobInBulk
      const processJobPayload = selectedRoutes.map((route) => {
        const scheduleId = getScheduleId(route);
        const routeId =
          route.routeId || route.transportJobDTO?.routeId || route.id;
        const routeDate =
          route.routeDate ||
          route.transportJobDTO?.routeDate ||
          formatDateForAPI(selectedDate);
        const vehicleId = route.transportJobDTO?.vehicleId;

        // Extract transportIds from transportOrderDTOS or transportJobDTO.transportOrders
        let transportIds = [];
        let transportIdsSource = 'none';

        if (
          route.transportOrderDTOS &&
          Array.isArray(route.transportOrderDTOS)
        ) {
          transportIds = route.transportOrderDTOS.map((order) => order.id);
          transportIdsSource = 'transportOrderDTOS';
        } else if (
          route.transportJobDTO?.transportOrders &&
          Array.isArray(route.transportJobDTO.transportOrders)
        ) {
          transportIds = route.transportJobDTO.transportOrders.map(
            (order) => order.id
          );
          transportIdsSource = 'transportJobDTO.transportOrders';
        } else if (route.transportIds && Array.isArray(route.transportIds)) {
          transportIds = route.transportIds;
          transportIdsSource = 'transportIds';
        } else if (
          route.transportJobDTO?.transportIds &&
          Array.isArray(route.transportJobDTO.transportIds)
        ) {
          transportIds = route.transportJobDTO.transportIds;
          transportIdsSource = 'transportJobDTO.transportIds';
        }

        console.log(
          `Route ${routeId} (${scheduleId}): transportIds found in ${transportIdsSource}, count: ${transportIds.length}`,
          transportIds
        );

        const active = route.active ?? route.transportJobDTO?.active ?? true;

        return {
          scheduleId,
          routeId,
          routeDate,
          vehicleId,
          transportIds,
          active,
        };
      });

      // Call the single update-and-execute-routes API
      const response = await updateAndExecuteRoutes(processJobPayload);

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

  // Helper functions are now imported from routeHelpers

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
          message:
            t('jobPlanner.previousWeekScheduleSuccess') ||
            'Successfully loaded previous week schedule',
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
          message:
            t('jobPlanner.previousWeekScheduleError') ||
            'Failed to load previous week schedule. Please try again.',
          severity: 'error',
        });
      }
    } finally {
      setIsLoadingPreviousWeek(false);
    }
  };

  // Handle run scheduler action - show confirmation dialog first
  const handleRunScheduler = () => {
    if (isRunningScheduler) {
      return;
    }

    // Show confirmation dialog
    setRunSchedulerConfirmDialog({ open: true });
  };

  // Handle confirmed scheduler run
  const handleConfirmedRunScheduler = async () => {
    if (isRunningScheduler) {
      return;
    }

    setIsRunningScheduler(true);

    try {
      // Close the confirmation dialog
      setRunSchedulerConfirmDialog({ open: false });

      // Call the API to run scheduler
      await runScheduler();

      // Show success message
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.schedulerRunSuccess') ||
            'Scheduler run successfully completed',
          severity: 'success',
        });
      }

      // Refresh the routes to show any newly created routes
      if (onFetchRoutesByDate) {
        await onFetchRoutesByDate(selectedDate);
      }
    } catch (error) {
      console.error('Error running scheduler:', error);

      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.schedulerRunError') ||
            'Failed to run scheduler. Please try again.',
          severity: 'error',
        });
      }
    } finally {
      setIsRunningScheduler(false);
    }
  };

  // Handle cancel scheduler confirmation
  const handleCancelRunSchedulerConfirmation = () => {
    setRunSchedulerConfirmDialog({ open: false });
  };

  // Helper function to check for duplicate routes for a target date
  const checkForDuplicateRoutes = (selectedRoutes, targetDate = null) => {
    return checkForDuplicateRoutesService(
      selectedRoutes,
      targetDate,
      outletSelectedDate,
      selectedDate,
      routes,
      tempRoutes,
      todaysRoutes
    );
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
    console.log(
      'Vehicle changed for route:',
      route,
      vehicleId,
      selectedVehicle
    );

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
  const deleteDuplicateRoutesForTargetDate = async (
    duplicateRouteNames,
    targetDate
  ) => {
    return deleteDuplicateRoutesForTargetDateService(
      duplicateRouteNames,
      targetDate,
      selectedDate,
      routes,
      todaysRoutes,
      undefined,
      undefined,
      setTempRoutes
    );
  };

  // Function to execute template creation (used both with and without confirmation)
  const executeTemplateCreation = async (
    selectedRoutes,
    duplicateNamesToReplace = [],
    existingTargetDateRoutes = null
  ) => {
    return executeTemplateCreationService(
      selectedRoutes,
      duplicateNamesToReplace,
      {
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
        routes,
        todaysRoutes,
        setTempRoutes,
        existingTargetDateRoutes,
      }
    );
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
        const scheduleId = route.scheduleId || route.id;
        return selectedScheduleIds.has(scheduleId);
      });

      // Determine the target date for template creation:
      // use the Outlet section's selected date when provided, otherwise today.
      const targetDate = outletSelectedDate || new Date();

      // For future dates, we need existing route schedules for that date
      // from the backend to properly detect duplicates.
      let existingTargetDateRoutes = null;
      let tempRoutesForTargetDate = tempRoutes;

      if (!isToday(targetDate)) {
        existingTargetDateRoutes = await getRouteSchedulesByDate(targetDate);
        // Also load any temporary routes stored for the target date
        tempRoutesForTargetDate = getTempRoutes(targetDate);
      }

      // Run duplicate detection against the correct target date context:
      // - For today: use current routes/tempRoutes/todaysRoutes
      // - For future dates: use fetched target-date routes and temp routes for that date
      const duplicateCheck = checkForDuplicateRoutesService(
        selectedRoutes,
        targetDate,
        outletSelectedDate,
        isToday(targetDate) ? selectedDate : targetDate,
        isToday(targetDate) ? routes : existingTargetDateRoutes,
        tempRoutesForTargetDate,
        todaysRoutes
      );

      if (duplicateCheck.hasDuplicates) {
        // Show confirmation dialog for all duplicates (including executed routes)
        setConfirmDialog({
          open: true,
          duplicateRoutes: duplicateCheck.duplicateNames,
          executedDuplicates: duplicateCheck.executedDuplicates,
          hasExecutedDuplicates: duplicateCheck.hasExecutedDuplicates,
          selectedRoutes: selectedRoutes,
          onConfirm: async () => {
            setConfirmDialog((prev) => ({ ...prev, open: false }));
            // Before executing, exclude routes whose names match executed duplicates
            const executedNames = new Set(
              duplicateCheck.executedDuplicates || []
            );
            const nonExecutedSelectedRoutes = selectedRoutes.filter((route) => {
              const routeName = getRouteName(route);
              return !executedNames.has(routeName);
            });

            // Execute with duplicate replacement logic (only non-executed routes will be replaced)
            await executeTemplateCreation(
              nonExecutedSelectedRoutes,
              duplicateCheck.duplicateNames,
              existingTargetDateRoutes
            );
          },
        });
      } else {
        // No duplicates, proceed directly
        await executeTemplateCreation(
          selectedRoutes,
          [],
          existingTargetDateRoutes
        );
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
    // Use only the selected schedule IDs instead of all routes
    const selectedScheduleIdsArray = Array.from(selectedScheduleIds);
    // Get selected routes data for processJobInBulk
    const selectedRoutes = routes.filter((route) => {
      const scheduleId = getScheduleId(route);
      return selectedScheduleIdsArray.includes(scheduleId);
    });
    return updateAllRoutesService({
      selectedDate,
      routes: selectedRoutes,
      hasModifications,
      isPastDate,
      isRouteExecuted,
      formatDateForAPI,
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
    });
  };

  // Note: getRouteName is now imported from routeHelpers utility

  // Note: filteredRoutes, visibleRoutes, handlePageChange, and handlePageSizeChange
  // are now provided by the useRouteFilters hook above

  return (
    <>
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
        <RoutesHeader
          showOutletsSection={showOutletsSection}
          onToggleOutletsSection={onToggleOutletsSection}
          selectedDate={selectedDate}
          formatDate={formatDate}
          onDateChange={onDateChange}
          isToday={isToday}
          isPastDate={isPastDate}
          getSelectableRouteScheduleIdsForTemplate={
            getSelectableRouteScheduleIdsForTemplateFn
          }
          isAllTemplateSelected={isAllTemplateSelectedFn}
          handleTemplateSelectAllToggle={handleTemplateSelectAllToggle}
          selectedScheduleIds={selectedScheduleIds}
          getSelectablePermanentRouteIds={getSelectablePermanentRouteIdsFn}
          isAllPermanentSelected={isAllPermanentSelectedFn}
          handlePermanentSelectAllToggle={handlePermanentSelectAllToggle}
          selectedTempRouteIds={selectedTempRouteIds}
          getSelectableTempRouteIds={getSelectableTempRouteIdsFn}
          isAllTempSelected={isAllTempSelectedFn}
          handleTempSelectAllToggle={handleTempSelectAllToggle}
          variant={'default'}
          routeSearch={routeSearch}
          setRouteSearch={setRouteSearch}
          hasPendingChanges={hasPendingChanges}
          hasOverloadedRoutes={hasOverloadedRoutesFn}
          lastUpdateSuccess={lastUpdateSuccess}
          isUpdatingPlan={isUpdatingPlan}
          onUpdateAllRoutes={handleUpdateAllRoutes}
          onClearTemporaryRoutes={handleClearTemporaryRoutes}
          onBulkDeletePermanentRoutes={handleBulkDeletePermanentRoutes}
          onUseTemplate={handleUseTemplate}
          isUsingTemplate={isUsingTemplate}
          executeRoutesLabel={executeRoutesLabel}
          onExecuteRoutes={handleExecuteRoutes}
          isExecutingRoutes={isExecutingRoutes}
          hasSelectedOverloadedRoutes={hasSelectedOverloadedRoutesFn}
          hasSelectedRoutesWithUnassignedDrivers={
            hasSelectedRoutesWithUnassignedDriversFn
          }
          onCreateRoute={() =>
            !isPastDate(selectedDate) && setIsModalOpen(true)
          }
          onRunScheduler={handleRunScheduler}
          isRunningScheduler={isRunningScheduler}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          scheduleTime={scheduleTime}
          setScheduleTime={setScheduleTime}
          onRefresh={onRefresh}
          refreshing={refreshing}
          routesLoading={routesLoading}
        />

        {!isPastDate(selectedDate) && unassignedDriverRouteWarnings.length > 0 && (
          <Alert severity="warning" sx={{ mx: { xs: 0.75, sm: 1, md: 1.25 }, mb: 1 }}>
            {t('jobPlanner.unassignedDriverBannerIntro') ||
              'The following routes have vehicles without assigned drivers. Please assign a driver before executing:'}{' '}
            {unassignedDriverRouteWarnings
              .map(
                (route) =>
                  `${route.routeName} (${route.vehicleLabel})`
              )
              .join(', ')}
          </Alert>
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
            {viewMode === 'grid' ? (
              <RoutesGrid
                visibleRoutes={visibleRoutes}
                selectedDate={selectedDate}
                selectedScheduleIds={selectedScheduleIds}
                selectedTempRouteIds={selectedTempRouteIds}
                onRemoveTransportOrder={handleRemoveTransportOrder}
                onDeleteRoute={handleDeleteRoute}
                onShowSnackbar={onShowSnackbar}
                availableTransportOrders={availableTransportOrders}
                onAutoAssignOrders={onAutoAssignOrders}
                vehicles={vehicles}
                onVehicleChanged={handleVehicleChanged}
                assignedVehicleIds={assignedVehicleIds}
                onToggleRouteSelection={handleToggleRouteSelection}
                onToggleTempRouteSelection={handleToggleTempRouteSelection}
                userEmail={userEmail}
                showOutletsSection={showOutletsSection}
                routesLoading={routesLoading}
                isToday={isToday(selectedDate)}
                isTomorrow={isTomorrow(selectedDate)}
                isFutureDate={isFutureDate(selectedDate)}
                isSavingRoute={isSavingRoute}
                savingOrderId={savingOrderId}
                handleFetchRoutesByDateForDriverAssignment={
                  handleFetchRoutesByDateForDriverAssignment
                }
                drivers={drivers}
                driversLoading={driversLoading}
              />
            ) : (
              <RoutesTable
                visibleRoutes={visibleRoutes}
                selectedDate={selectedDate}
                selectedScheduleIds={selectedScheduleIds}
                selectedTempRouteIds={selectedTempRouteIds}
                onRemoveTransportOrder={handleRemoveTransportOrder}
                onDeleteRoute={handleDeleteRoute}
                onShowSnackbar={onShowSnackbar}
                availableTransportOrders={availableTransportOrders}
                onAutoAssignOrders={onAutoAssignOrders}
                vehicles={vehicles}
                onVehicleChanged={handleVehicleChanged}
                assignedVehicleIds={assignedVehicleIds}
                onToggleRouteSelection={handleToggleRouteSelection}
                onToggleTempRouteSelection={handleToggleTempRouteSelection}
                userEmail={userEmail}
                showOutletsSection={showOutletsSection}
                routesLoading={routesLoading}
                isToday={isToday(selectedDate)}
                isTomorrow={isTomorrow(selectedDate)}
                isFutureDate={isFutureDate(selectedDate)}
                isSavingRoute={isSavingRoute}
                savingOrderId={savingOrderId}
                drivers={drivers}
                driversLoading={driversLoading}
              />
            )}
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
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                borderRadius: 1,
              }}
            >
              <LoadingSpinner
                variant="dotted-circle"
                size={60}
                color="#053E7F"
                message={
                  routesLoading ? 'Loading routes...' : 'Executing routes...'
                }
              />
            </Backdrop>
          )}

          {/* Loading overlay for template usage */}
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
            />
          </Box>
        )}
      </Paper>

      {/* Dialogs */}
      <ExecuteRoutesDialog
        open={executeConfirmDialog.open}
        onClose={handleCancelExecuteConfirmation}
        onConfirm={handleConfirmedExecuteRoutes}
      />

      <UnassignedDriverRoutesDialog
        open={unassignedDriverDialog.open}
        onClose={() => setUnassignedDriverDialog({ open: false, routes: [] })}
        routes={unassignedDriverDialog.routes}
      />

      <BulkDeleteDialog
        open={bulkDeleteDialog.open}
        onClose={handleCloseBulkDeleteDialog}
        onConfirm={handleConfirmBulkDeletePermanentRoutes}
        routeCount={bulkDeleteDialog.routeCount}
      />

      <ClearTempRoutesDialog
        open={clearTempRoutesDialog.open}
        onClose={handleCloseClearTemporaryRoutesDialog}
        onConfirm={handleConfirmClearTemporaryRoutes}
        routeCount={clearTempRoutesDialog.routeCount}
      />

      <DuplicateRoutesDialog
        open={confirmDialog.open}
        onClose={() => setConfirmDialog({ open: false })}
        onConfirm={confirmDialog.onConfirm}
        duplicateRoutes={confirmDialog.duplicateRoutes}
        executedDuplicates={confirmDialog.executedDuplicates}
        hasExecutedDuplicates={confirmDialog.hasExecutedDuplicates}
      />

      <PreviousWeekDialog
        open={previousWeekDialog.open}
        onClose={handleCancelPreviousWeekDialog}
        onConfirm={handleConfirmedPreviousWeekSchedule}
        previousWeekDate={getPreviousWeekDate(selectedDate)}
      />

      <RunSchedulerDialog
        open={runSchedulerConfirmDialog.open}
        onClose={handleCancelRunSchedulerConfirmation}
        onConfirm={handleConfirmedRunScheduler}
      />

      <AddRouteModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onRouteCreated={onRouteCreated}
        selectedDate={selectedDate}
      />
    </>
  );
};

export default React.memo(RoutesSection);
