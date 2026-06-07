// src/components/RouteScheduleCard.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDroppable } from '@dnd-kit/core';
import {
  Paper,
  Typography,
  Box,
  LinearProgress,
  IconButton,
  Button,
  Checkbox,
  Tooltip,
} from '@mui/material';
import {
  Close,
  Visibility,
  LocationOn,
  Delete,
  LocalShipping,
  Fullscreen,
  FullscreenExit,
} from '@mui/icons-material';
import TransportOrderItem from './TransportOrderItem';
import { useTranslation } from 'react-i18next';
import {
  processRouteScheduleJob,
  deleteRouteSchedule,
  updateVehicle,
} from '../../../../services/CaravanFreshType/RouteService';
import RouteInfoModal from './RouteInfoModal';
import ChangeVehicleModal from './ChangeVehicleModal';
import { ThreeDotMenu, ConfirmationDialog } from '@tms/shared';
import { calculateTotalPackageQty } from '../../../../utils/transportOrderUtils';
import { getBranchesWithOrderCounts } from '../../../../utils/routeOrderMatching';
import ChangeVehicleDriverModal from './ChangeVehicleDriverModal';
import { filterDrivers } from '../../../../services/TransportOrderService';

const RouteScheduleCard = ({
  route,
  onRemoveTransportOrder,
  onShowInfo,
  onShowLocation,
  onShowMore,
  onDeleteRoute,
  onShowSnackbar, // Add this prop
  width = 272,
  // New props for template selection
  isSelectable = false, // Whether this route can be selected for template creation
  isSelected = false, // Whether this route is currently selected
  onToggleSelection, // Handler for selection toggle
  availableTransportOrders = [], // Available orders from outlets for branch order count calculation
  onAutoAssignOrders, // Callback to handle auto-assignment of orders to route
  isExecuted = false, // Whether this route has been executed (read-only)
  vehicles = [], // Available vehicles list for vehicle change
  onVehicleChanged, // Callback when vehicle is changed
  selectedDate, // Selected date for date-aware drag and drop
  assignedVehicleIds = new Set(), // Add assigned vehicle IDs to filter out assigned vehicles
  isSavingRoute = false, // Whether the route is currently being saved (to disable interactions)
  savingOrderId,
  inlineExpanded = false,
  onInlineExpandToggle,
  handleFetchRoutesByDateForDriverAssignment,
  drivers = [], // Drivers passed from parent (instead of fetching locally)
  driversLoading = false, // Drivers loading state from parent
}) => {
  const { t } = useTranslation('transportOrder');
  const navigate = useNavigate();

  // Get schedule ID first (primary identifier for route schedule instances)
  const scheduleId = route.id || route.scheduleId || null;

  // Get route ID (underlying route template ID, fallback only)
  const routeId =
    route.routeId ||
    route.transportJobDTO?.routeId ||
    route.transportJobDTO?.id ||
    scheduleId; // fallback to scheduleId if no route template ID

  const getRouteDate = () => {
    // Extract route date from the route data - be more specific about fallbacks
    return (
      route.routeDate ||
      route.transportJobDTO?.routeDate ||
      route.routeDTO?.routeDate ||
      route.date ||
      null
    ); // Return null if no date found instead of current date
  };
  // Helper function to check if route is active
  const isRouteActive = () => {
    const active = route.active ?? route.routeDTO?.active ?? true;
    // console.log('RouteScheduleCard - Route active status:', active);
    return active;
  };

  // Helper function to check if route is from a past date
  const isRouteFromPastDate = () => {
    try {
      const routeDate = getRouteDate();
      if (!routeDate) return false; // If no date is available, assume it's current/future

      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset time to compare only dates

      const routeDateObj = new Date(routeDate);
      routeDateObj.setHours(0, 0, 0, 0);

      // Check if the date is valid
      if (isNaN(routeDateObj.getTime())) return false;

      return routeDateObj < today;
    } catch (error) {
      console.warn('Error checking route date:', error);
      return false; // Default to assuming it's current/future if there's an error
    }
  };

  // Helper function to check if route is editable (active and not from past date and not executed)
  const isRouteEditable = () => {
    return isRouteActive() && !isRouteFromPastDate() && !isExecuted;
  };

  // Helper function to check if route date matches selected date
  const routeDateMatchesSelectedDate = useMemo(() => {
    if (!selectedDate) return true; // If no selectedDate provided, allow (backward compatibility)

    const normalizeDate = (date) => {
      if (!date) return null;
      const d = new Date(date);
      if (isNaN(d.getTime())) return null;
      d.setHours(0, 0, 0, 0);
      return d;
    };

    const routeDate = normalizeDate(
      route.routeDate ||
        route.transportJobDTO?.routeDate ||
        route.routeDTO?.routeDate ||
        route.date
    );
    const selected = normalizeDate(selectedDate);

    if (!routeDate || !selected) return true; // If dates can't be determined, allow (backward compatibility)

    return routeDate.getTime() === selected.getTime();
  }, [route, selectedDate]);

  const { setNodeRef, isOver } = useDroppable({
    id: scheduleId, // Use scheduleId as primary unique identifier for route schedule instances
    disabled: !isRouteEditable() || !routeDateMatchesSelectedDate, // Disable if route is not editable or date doesn't match
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [lastSavedState, setLastSavedState] = useState(null);
  const [isChangeVehicleModalOpen, setIsChangeVehicleModalOpen] =
    useState(false);
  const [isChangeVehicleDriverModalOpen, setIsChangeVehicleDriverModalOpen] =
    useState(false);
  const [isUpdatingVehicle, setIsUpdatingVehicle] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(true); // Start with true to show save button initially
  // const [driverLoading, setDriverLoading] = useState(false);
  // const [drivers, setDrivers] = useState([]);
  // Helper functions to handle transport orders and new route schedule data structure
  const getVehicleNo = () => {
    // From getAllRouteSchedules API response: transportJobDTO.vehicleRegistration
    return (
      route.transportJobDTO?.vehicleRegistration ||
      route.vehicleNumber ||
      route.vehicle?.registrationPlate ||
      route.vehicle?.name ||
      'N/A'
    );
  };

  const getVehicleId = () => {
    // From getAllRouteSchedules API response: transportJobDTO.vehicleId
    return (
      route.transportJobDTO?.vehicleId ||
      route.vehicleId ||
      route.vehicle?.id ||
      null
    );
  };

  const getScheduleId = () => {
    // Return the pre-calculated scheduleId
    return scheduleId;
  };

  const getDriver = () => {
    // From getAllRouteSchedules API response: transportJobDTO.driverName
    const driverName =
      route.transportJobDTO?.driverName ||
      route.driverName ||
      route.driver?.name ||
      null;

    // Return 'Unassigned' if driverName is null, undefined, empty, or the string "null"
    if (
      !driverName ||
      driverName === 'null' ||
      driverName.toString().toLowerCase().trim() === 'null' ||
      driverName.toString().trim() === ''
    ) {
      return 'Unassigned';
    }

    // Clean the driver name - remove any "null" substrings and trim
    const cleaned = driverName.toString().replace(/null/gi, '').trim();
    return cleaned || 'Unassigned';
  };

  const getRouteName = () => {
    // From getAllRouteSchedules API response: routeDTO.routeName
    return (
      route.routeDTO?.routeName ||
      route.name ||
      route.routeName ||
      `Route ${route.id}`
    );
  };

  const getTransportOrders = () => {
    // From getAllRouteSchedules API response: transportJobDTO.transportOrders
    return (
      route.transportJobDTO?.transportOrders ||
      route.transportOrderDTOS ||
      route.transportOrders ||
      []
    );
  };

  const getCapacity = () => {
    // From getAllRouteSchedules API response: vehicleCapacity or transportJobDTO.vehicleCapacity
    const capacity =
      route.vehicleCapacity ??
      route.transportJobDTO?.vehicleCapacity ??
      route.capacity ??
      route.vehicle?.capacity;
    return capacity !== undefined && capacity !== null ? capacity : 'N/A';
  };

  // Get schedule ID for template creation (this is what the API needs)
  // scheduleId is already defined above
  // console.log('RouteScheduleCard - Determined scheduleId:', scheduleId);

  const transportOrders = getTransportOrders();
  const totalItems = calculateTotalPackageQty(transportOrders);

  // Calculate unique branches count from transport orders
  const assignedBranchesCount = useMemo(() => {
    const branchIds = new Set(
      transportOrders
        .map((o) => o.branchId || o.deliveryLocationId)
        .filter(Boolean)
    );
    return branchIds.size;
  }, [transportOrders]);

  // Compute packageSummaryByBranch from transport orders' packageDTOS
  const packageSummaryByBranch = useMemo(() => {
    // If the route already provides this data from the API, use it
    if (route.packageSummaryByBranch) return route.packageSummaryByBranch;

    const summary = {};
    transportOrders.forEach((order) => {
      const branchId = order.branchId || order.deliveryLocationId;
      if (!branchId) return;

      if (!summary[branchId]) {
        summary[branchId] = { packageTypeCounts: [] };
      }

      const typeCountMap = {};
      // Build a temporary map from existing counts for this branch
      summary[branchId].packageTypeCounts.forEach((entry) => {
        typeCountMap[entry.packageType.name] = entry;
      });

      (order.packageDTOS || []).forEach((pkg) => {
        const packageTypeName = pkg.type || pkg.description || 'Unknown';
        const qty =
          typeof pkg.packageQty === 'number'
            ? pkg.packageQty
            : pkg.packageQty?.parsedValue || 0;

        if (typeCountMap[packageTypeName]) {
          typeCountMap[packageTypeName].count += qty;
        } else {
          const entry = {
            packageType: { name: packageTypeName },
            count: qty,
          };
          typeCountMap[packageTypeName] = entry;
          summary[branchId].packageTypeCounts.push(entry);
        }
      });
    });

    return summary;
  }, [transportOrders, route.packageSummaryByBranch]);

  const capacity = getCapacity();
  const filledPercentage = (totalItems / capacity) * 100;
  const availableSpace = capacity - totalItems;

  // Get branch information with order counts
  const routeBranches = route.branches || route.branchLocations || [];
  const branchesWithCounts = getBranchesWithOrderCounts(
    routeBranches,
    availableTransportOrders
  );
  const totalAvailableOrdersForRoute = branchesWithCounts.reduce(
    (sum, branch) => sum + branch.orderCount,
    0
  );

  // Track changes in transport orders to determine if there are unsaved changes
  useEffect(() => {
    const currentState = JSON.stringify({
      transportOrderIds: transportOrders.map((order) => order.id).sort(),
      routeId: routeId,
    });

    if (lastSavedState !== null) {
      // Only check for changes if we have a saved state to compare against
      setHasUnsavedChanges(currentState !== lastSavedState);
    }
    // If lastSavedState is null, keep hasUnsavedChanges as true (initial state)
  }, [transportOrders, routeId, lastSavedState]);

  // Handle save route with console logging and API call
  const handleSaveRoute = async () => {
    // console.log('=== SAVE ROUTE ===');
    // console.log('Route ID:', routeId);
    // console.log('Route Object:', route);
    // console.log('Updated Transport Orders Array:', transportOrders);

    const scheduleId = getScheduleId();
    const vehicleId = getVehicleId();
    const routeDate = getRouteDate();

    // console.log('Schedule ID:', scheduleId);
    // console.log('Vehicle ID:', vehicleId);
    // console.log('Route Date:', routeDate);

    if (!scheduleId) {
      console.error('Schedule ID is required but not found');
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: 'Schedule ID not found. Cannot save route.',
          severity: 'error',
        });
      }
      return;
    }

    if (!vehicleId) {
      console.error('Vehicle ID is required but not found');
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: 'Vehicle ID not found. Cannot save route.',
          severity: 'error',
        });
      }
      return;
    }

    setIsSaving(true);
    try {
      // Prepare transportIds from transport orders
      const transportIds = transportOrders.map(
        (transportOrder) => transportOrder.id
      );
      // console.log('Transport IDs to save:', transportIds);

      // Prepare request body for the new API
      const requestBody = {
        routeId: routeId,
        routeDate: routeDate,
        vehicleId: vehicleId,
        transportIds: transportIds,
        active: true,
      };

      // console.log('Request Body:', requestBody);

      // Call the new API to process route schedule job
      const result = await processRouteScheduleJob(scheduleId, requestBody);
      // console.log('Route schedule job processed successfully:', result);

      // Update the saved state to reflect current state
      const currentState = JSON.stringify({
        transportOrderIds: transportOrders.map((order) => order.id).sort(),
        routeId: routeId,
      });
      setLastSavedState(currentState);
      setHasUnsavedChanges(false);

      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: 'Route saved successfully!',
          severity: 'success',
        });
      }
    } catch (error) {
      console.error('Failed to save route:', error);
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: 'Failed to save route. Please try again.',
          severity: 'error',
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const getCapacityColor = () => {
    if (filledPercentage > 100) return 'error';
    if (filledPercentage === 100) return 'success'; // Dark green for exactly 100%
    return 'warning'; // Yellow for anything less than 100%
  };

  const getBackgroundColor = () => {
    if (isOver) return 'primary.light';

    // White background when empty (0%)
    if (filledPercentage === 0) return '#ffffff';

    // Show filled percentage colors regardless of editability
    if (filledPercentage > 100) return '#eb7777'; // Light red for over 100%
    if (filledPercentage === 100) return 'rgba(46, 125, 50, 0.08)'; // Light green for exactly 100%

    // Default case - white background for partially filled routes
    return '#ffffff'; // Default to white
  };

  const handleInfoClick = () => {
    if (!isRouteActive()) return; // Prevent action if inactive (but allow for past dates)
    setIsInfoModalOpen(true);
  };

  const handleDeleteRoute = () => {
    setShowDeleteConfirmation(true);
  };

  const handleConfirmDelete = async () => {
    try {
      const scheduleId = getScheduleId();
      // console.log('Deleting route schedule with ID:', scheduleId);

      if (scheduleId) {
        // Use the new delete route schedule API
        await deleteRouteSchedule(scheduleId);

        // Show success snackbar
        onShowSnackbar?.({
          open: true,
          message:
            t('jobPlanner.routeScheduleDeleted') ||
            'Route schedule deleted successfully',
          severity: 'success',
        });

        // Call the parent's delete handler to update the UI
        await onDeleteRoute?.(route);
      } else {
        // Fallback to parent's delete handler for routes without schedule ID
        await onDeleteRoute?.(route);

        // Show success snackbar
        onShowSnackbar?.({
          open: true,
          message: t('jobPlanner.routeDeleted') || 'Route deleted successfully',
          severity: 'success',
        });
      }

      setShowDeleteConfirmation(false);
    } catch (error) {
      console.error('Error deleting route schedule:', error);

      // Show error snackbar
      onShowSnackbar?.({
        open: true,
        message:
          t('jobPlanner.deleteRouteScheduleFailed') ||
          'Failed to delete route schedule',
        severity: 'error',
      });

      setShowDeleteConfirmation(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirmation(false);
  };

  // Handle Update Plan - auto-assign matching orders from outlets to this route
  const handleUpdatePlan = () => {
    if (
      !isRouteEditable() ||
      branchesWithCounts.length === 0 ||
      totalAvailableOrdersForRoute === 0
    ) {
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.noOrdersToAssign') ||
            'No available orders to assign to this route',
          severity: 'info',
        });
      }
      return;
    }

    // Call a callback to handle auto-assignment in the parent component
    if (onAutoAssignOrders) {
      onAutoAssignOrders(routeId, branchesWithCounts);
    }
  };

  // Helper function to check if route is temporary
  const isTemporaryRoute = () => {
    return route.isTemporary || Boolean(route.tempId);
  };

  // Handle change vehicle modal
  const handleOpenChangeVehicleModal = () => {
    setIsChangeVehicleModalOpen(true);
  };

  const handleCloseChangeVehicleModal = () => {
    setIsChangeVehicleModalOpen(false);
  };

  // Handle change vehicle driver modal
  const handleOpenChangeVehicleDriverModal = () => {
    setIsChangeVehicleDriverModalOpen(true);
  };

  const handleCloseChangeVehicleDriverModal = () => {
    setIsChangeVehicleDriverModalOpen(false);
  };

  // Handle vehicle change
  const handleVehicleChange = async (vehicleId, selectedVehicle) => {
    try {
      setIsUpdatingVehicle(true);

      // Get the route schedule ID
      const routeScheduleId = getScheduleId();

      if (!routeScheduleId) {
        throw new Error('Route schedule ID not found for this route');
      }

      console.log('Updating vehicle via route-schedules/update-vehicle:', {
        routeScheduleId,
        vehicleId,
      });

      // Call the new API to update the vehicle for the route schedule
      await updateVehicle(routeScheduleId, vehicleId);

      // Close modal
      handleCloseChangeVehicleModal();

      // Show success message
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.vehicleUpdatedSuccessfully') ||
            `Vehicle updated successfully to ${
              selectedVehicle?.registrationNo || selectedVehicle?.vehicleName
            }`,
          severity: 'success',
        });
      }

      // Notify parent component to refresh the route data
      if (onVehicleChanged) {
        onVehicleChanged(route, vehicleId, selectedVehicle);
      }
    } catch (error) {
      console.error('Error updating vehicle:', error);
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.vehicleUpdateFailed') ||
            'Failed to update vehicle. Please try again.',
          severity: 'error',
        });
      }
    } finally {
      setIsUpdatingVehicle(false);
    }
  };

  // Handler for route name click - navigates to Route page with filtering
  const handleRouteClick = (event) => {
    event.preventDefault();
    event.stopPropagation();

    const routeName = getRouteName();

    // Don't navigate if route name is empty
    if (!routeName || routeName.trim() === '') {
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: 'No route name available',
          severity: 'info',
        });
      }
      return;
    }

    // Persist filter for RoutePage (it reads from URL `search` and/or sessionStorage `routeFilter`)
    try {
      sessionStorage.setItem('routeFilter', routeName);
    } catch (e) {
      // ignore (e.g. storage blocked)
    }

    // In host/preview environments, navigation is controlled by the container
    if (window.setActiveTab && typeof window.setActiveTab === 'function') {
      // Also update URL search params for RoutePage to pick up the filter
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.set('tab', 'Routes');
      currentUrl.searchParams.set('search', routeName);
      window.history.replaceState({}, '', currentUrl.toString());

      window.setActiveTab('Routes');
    } else {
      // Standalone fallback: drive tab selection through URL (AppContent reads `tab`)
      navigate({
        pathname: '/',
        search: `?tab=Routes&search=${encodeURIComponent(routeName)}`,
      });
    }

    onShowSnackbar?.({
      open: true,
      message: `Navigating to route: ${routeName}`,
      severity: 'info',
    });
  };
  const menuOptions = [
    {
      label: t('jobPlanner.changeVehicle') || 'Change Vehicle',
      action: handleOpenChangeVehicleModal,
      disabled: !isRouteEditable() || isTemporaryRoute(),
      icon: <LocalShipping fontSize="small" color="primary" />,
    },
    {
      label: t('jobPlanner.deleteRoute') || 'Delete Route',
      action: handleDeleteRoute,
      disabled: !isRouteEditable() || isTemporaryRoute(),
      icon: <Delete fontSize="small" color="error" />,
    },
    // Add more options here as needed
    // {
    //   label: 'Edit Route',
    //   action: () => // console.log('Edit route'),
    //   disabled: !isRouteEditable(),
    //   icon: <Edit fontSize="small" />
    // }
  ];

  // Helper function to format driver name - show first 2 names, or first name only if second is too long
  const getFormattedDriverName = () => {
    const driverName = getDriver();
    if (!driverName || driverName === 'Unassigned' || driverName === 'N/A') {
      return driverName;
    }
    // Return only the first name to avoid wrapping
    const nameParts = driverName.trim().split(/\s+/);
    return nameParts[0];
  };

  // Handler for vehicle number click - navigates to Vehicle page with filtering
  const handleVehicleClick = (event) => {
    event.preventDefault();
    event.stopPropagation();

    const vehicleRegistration = getVehicleNo();

    // Don't navigate if vehicle registration is empty or N/A
    if (
      !vehicleRegistration ||
      vehicleRegistration === 'N/A' ||
      vehicleRegistration.trim() === ''
    ) {
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.noVehicleAssigned') ||
            'No vehicle assigned to this route',
          severity: 'info',
        });
      }
      return;
    }

    // Check if we're in a host environment with global navigation
    if (window.setActiveTab && typeof window.setActiveTab === 'function') {
      // Store the vehicle filter for the Vehicle page
      sessionStorage.setItem('vehicleFilter', vehicleRegistration);

      // Navigate to Vehicle page
      window.setActiveTab('Vehicles');

      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.navigatingToVehicle') ||
            `Navigating to vehicle: ${vehicleRegistration}`,
          severity: 'success',
        });
      }
    } else {
      console.warn('Navigation not available: window.setActiveTab not found');
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.navigationNotAvailable') ||
            'Navigation not available',
          severity: 'error',
        });
      }
    }
  };

  // Handler for driver name click - navigates to Driver page with filtering
  const handleDriverClick = (event) => {
    event.preventDefault();
    event.stopPropagation();

    const driverName = getDriver();

    // Clean the driver name - remove null values and trim
    const cleanDriverName = driverName
      ? driverName.toString().replace(/null/gi, '').trim()
      : '';

    // Don't navigate if driver is unassigned, N/A, null, or empty after cleaning
    if (
      !driverName ||
      !cleanDriverName ||
      driverName === 'Unassigned' ||
      driverName === 'N/A' ||
      driverName.toLowerCase() === 'null' ||
      cleanDriverName === '' ||
      driverName.trim() === ''
    ) {
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.noDriverAssigned') ||
            'No driver assigned to this route',
          severity: 'info',
        });
      }
      return;
    }

    // Check if we're in a host environment with global navigation
    if (window.setActiveTab && typeof window.setActiveTab === 'function') {
      // Store the cleaned driver filter for the Driver page (without null values)
      sessionStorage.setItem('driverFilter', cleanDriverName);

      // Navigate to Driver page
      window.setActiveTab('Drivers');

      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.navigatingToDriver') ||
            `Navigating to driver: ${cleanDriverName}`,
          severity: 'success',
        });
      }
    } else {
      console.warn('Navigation not available: window.setActiveTab not found');
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message:
            t('jobPlanner.navigationNotAvailable') ||
            'Navigation not available',
          severity: 'error',
        });
      }
    }
  };

  // Handler for card selection
  const handleCardClick = (event) => {
    // Prevent selection when clicking on interactive elements (buttons, checkboxes handle themselves)
    if (
      event.target.closest('button') ||
      event.target.closest('[role="button"]') ||
      event.target.closest('input') ||
      event.target.closest('.MuiCheckbox-root') ||
      event.target.closest('.vehicle-link') ||
      event.target.closest('.driver-link') ||
      event.target.closest('.route-link') ||
      event.target.closest('[data-route-expand]')
    ) {
      return;
    }

    // Only allow selection for selectable routes (isSelectable already considers date context and execution status)
    if (isSelectable && onToggleSelection) {
      onToggleSelection(scheduleId);
    }
  };

  // Use drivers from props (fetched once at parent level) instead of fetching locally
  // useEffect(() => {
  //   if (drivers && drivers.length > 0) {
  //     setDrivers(drivers);
  //   } else if (!driversLoading) {
  //     // If no drivers provided and not loading, set empty
  //     setDrivers([]);
  //   }
  // }, [drivers, driversLoading]);

  return (
    <Tooltip
    // title={isExecuted ? "This route has been executed and cannot be selected for deletion" : ""}
    // arrow
    // placement="top"
    // disableHoverListener={!isExecuted}
    // disableFocusListener={!isExecuted}
    // disableTouchListener={!isExecuted}
    >
      <Paper
        ref={setNodeRef}
        elevation={inlineExpanded ? 8 : isOver ? 8 : 3}
        onClick={handleCardClick}
        sx={{
          border: 2,
          borderColor: isSelected
            ? 'primary.main'
            : isOver
            ? 'primary.main'
            : 'grey.300',
          bgcolor: isSelected ? 'primary.50' : getBackgroundColor(),
          p: { xs: 1, sm: 1.25, md: 1.5 },
          width: width,
          minWidth: 0,
          maxWidth: '100%',
          boxSizing: 'border-box',
          ...(inlineExpanded
            ? {
                height: 'auto',
                minHeight: { xs: 360, sm: 380, md: 400 },
                maxHeight: 'min(78vh, 680px)',
              }
            : {
                height: { xs: 360, sm: 380, md: 400 },
              }),
          borderRadius: 3,
          position: 'relative',
          transition:
            'min-height 0.42s cubic-bezier(0.4, 0, 0.2, 1), max-height 0.42s cubic-bezier(0.4, 0, 0.2, 1), height 0.42s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.28s ease',
          display: 'flex',
          flexDirection: 'column',
          // Prevent text selection
          userSelect: 'none',
          WebkitUserSelect: 'none',
          MozUserSelect: 'none',
          msUserSelect: 'none',
          // Conditional styling based on editability, selectability, and execution status
          opacity: isRouteEditable() ? 1 : isSelectable ? 0.9 : 0.8, // Keep more visible if selectable
          pointerEvents: isRouteEditable() || isSelectable ? 'auto' : 'none', // Allow interaction if selectable
          filter: isRouteEditable() || isSelectable ? 'none' : 'grayscale(20%)',
          cursor: isSelectable
            ? 'pointer'
            : isRouteEditable()
            ? 'default'
            : 'not-allowed',
          // Add selection highlight for selected routes
          boxShadow: isSelected
            ? '0 0 0 3px rgba(25, 118, 210, 0.3)'
            : undefined,
        }}
      >
        {/* Route header — short label + name */}
        <Box
          sx={{
            mb: 0.5,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              flexWrap: 'wrap',
              flex: 1,
              minWidth: 0,
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontSize: { xs: '0.7rem', sm: '0.7.2rem', md: '0.75rem' },
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'text.secondary',
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
              }}
            >
              {t('jobPlanner.route') || 'Route'} :
            </Typography>

            {getRouteName() && getRouteName().trim() !== '' ? (
              <Tooltip
                title={
                  t('jobPlanner.clickToViewRoute') ||
                  'Click to view route details'
                }
                arrow
              >
                <Typography
                  component="span"
                  variant="subtitle2"
                  fontWeight="bold"
                  color="primary"
                  className="route-link"
                  onClick={handleRouteClick}
                  sx={{
                    fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.85rem' },
                    lineHeight: 1.25,
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    textUnderlineOffset: 2,
                    '&:hover': {
                      color: 'primary.dark',
                    },
                  }}
                >
                  {getRouteName()}
                </Typography>
              </Tooltip>
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                color="text.secondary"
                sx={{
                  fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.85rem' },
                }}
              >
                {getRouteName()}
              </Typography>
            )}

            {isExecuted && (
              <Typography
                variant="caption"
                sx={{
                  fontSize: '0.6rem',
                  fontWeight: 'bold',
                  color: 'white',
                  backgroundColor: 'error.main',
                  px: 0.5,
                  py: 0.25,
                  borderRadius: 0.5,
                  flexShrink: 0,
                  lineHeight: 1,
                }}
              >
                EXECUTED
              </Typography>
            )}

            {route.isTemporary && (
              <Typography
                variant="caption"
                sx={{
                  fontSize: '0.6rem',
                  fontWeight: 'bold',
                  color: 'white',
                  backgroundColor: 'orange',
                  px: 0.5,
                  py: 0.2,
                  borderRadius: 0.5,
                  lineHeight: 1,
                  flexShrink: 0,
                }}
              >
                TEMP
              </Typography>
            )}
          </Box>
          {/* Time Schedule Tag and Selection indicator */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {/* Time Schedule Tag */}
            {(route.routeScheduleTime ||
              route.transportJobDTO?.routeScheduleTime) && (
              <Typography
                variant="caption"
                sx={{
                  fontSize: '0.6rem',
                  fontWeight: 'bold',
                  color: 'white',
                  backgroundColor: (() => {
                    const schedule =
                      route.routeScheduleTime ||
                      route.transportJobDTO?.routeScheduleTime;

                    switch (schedule) {
                      case 'MORNING':
                        return '#4CAF50'; // green
                      case 'EVENING':
                        return '#FF9800'; // orange
                      case 'ON_DEMAND':
                        return '#9C27B0'; // purple
                      default:
                        return '#9E9E9E'; // fallback grey
                    }
                  })(),
                  px: 0.5,
                  py: 0.25,
                  borderRadius: 0.5,
                }}
              >
                {(() => {
                  const schedule =
                    route.routeScheduleTime ||
                    route.transportJobDTO?.routeScheduleTime;

                  switch (schedule) {
                    case 'MORNING':
                      return 'Morning';
                    case 'EVENING':
                      return 'Evening';
                    case 'ON_DEMAND':
                      return 'On Demand';
                    default:
                      return 'N/A';
                  }
                })()}
              </Typography>
            )}
            {/* Selection indicator for selectable routes */}
            {isSelectable && (
              <Checkbox
                checked={isSelected}
                onChange={(e) => {
                  // Stop propagation to prevent double toggling
                  e.stopPropagation();
                  if (onToggleSelection) {
                    onToggleSelection(scheduleId);
                  }
                }}
                size="small"
                sx={{
                  padding: 0.5,
                  '& .MuiSvgIcon-root': { fontSize: 18 },
                }}
              />
            )}
          </Box>
        </Box>

        {/* Vehicle Info Header - Updated to handle both data structures */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 0.5,
            mb: 0.5,
            flexWrap: 'wrap',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              flexWrap: 'wrap',
            }}
          >
            {getVehicleNo() && getVehicleNo() !== 'N/A' ? (
              <Tooltip
                title={
                  t('jobPlanner.clickToViewVehicle') ||
                  'Click to view vehicle details'
                }
                arrow
              >
                <Typography
                  variant="caption"
                  fontWeight="bold"
                  className="vehicle-link"
                  onClick={handleVehicleClick}
                  sx={{
                      color: 'info.main',
                      fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.85rem' },
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      display: 'inline-block',
                      maxWidth: { xs: '70px', sm: '100px', md: '90px' },
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      '&:hover': {
                        color: 'info.dark',
                      },
                  }}
                >
                  {getVehicleNo()}
                </Typography>
              </Tooltip>
            ) : (
              <Typography
                variant="caption"
                fontWeight="bold"
                color="text.secondary"
                sx={{
                  fontSize: '0.7rem',
                  display: 'inline-block',
                  maxWidth: { xs: '70px', sm: '100px', md: '90px' },
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {getVehicleNo()}
              </Typography>
            )}
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontSize: '0.7rem' }}
            >
              |
            </Typography>
            <Tooltip
              title={
                getDriver() !== 'Unassigned' && getDriver() !== 'N/A'
                  ? (t('jobPlanner.clickToViewDriver') ||
                      'Click to view driver details') +
                    (getDriver() !== getFormattedDriverName()
                      ? ` (${getDriver()})`
                      : '')
                  : ''
              }
              arrow
            >
              <Typography
                variant="caption"
                fontWeight="bold"
                className={
                  getDriver() !== 'Unassigned' && getDriver() !== 'N/A'
                    ? 'driver-link'
                    : ''
                }
                onClick={
                  getDriver() !== 'Unassigned' && getDriver() !== 'N/A'
                    ? handleDriverClick
                    : undefined
                }
                sx={{
                  color:
                    getDriver() !== 'Unassigned' && getDriver() !== 'N/A'
                      ? 'info.main'
                      : 'text.primary',
                  fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.85rem' },
                  cursor:
                    getDriver() !== 'Unassigned' && getDriver() !== 'N/A'
                      ? 'pointer'
                      : 'default',
                  textDecoration:
                    getDriver() !== 'Unassigned' && getDriver() !== 'N/A'
                      ? 'underline'
                      : 'none',
                  display: 'inline-block',
                  maxWidth: { xs: '70px', sm: '100px', md: '100px' },
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  '&:hover':
                    getDriver() !== 'Unassigned' && getDriver() !== 'N/A'
                      ? {
                          color: 'info.dark',
                        }
                      : {},
                }}
              >
                {getFormattedDriverName()}
              </Typography>
            </Tooltip>
            {/* Show inactive status and past date status */}
            {!isRouteActive() && (
              <>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontSize: '0.7rem' }}
                >
                  |
                </Typography>
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ fontSize: '0.7rem', fontWeight: 'bold' }}
                >
                  {t('jobPlanner.inactive')}
                </Typography>
              </>
            )}
            {isRouteFromPastDate() && (
              <>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontSize: '0.7rem' }}
                ></Typography>
                <Typography
                  variant="caption"
                  color="warning.main"
                  sx={{ fontSize: '0.7rem', fontWeight: 'bold' }}
                >
                  {/* {t('jobPlanner.pastDate') || 'Past Date'} */}
                </Typography>
              </>
            )}
          </Box>

          {/* Total Count Badge - Right Aligned */}
          <Typography
            variant="caption"
            fontWeight="bold"
            sx={{
              color: 'white',
              fontSize: { xs: '0.65rem', sm: '0.68rem', md: '0.7rem' },
              backgroundColor: 'info.light',
              px: 0.75,
              py: 0.25,
              borderRadius: 0.5,
              flexShrink: 0,
              lineHeight: 1.2,
            }}
          >
            {totalItems}
          </Typography>
        </Box>

        <Box
          sx={{
            mb: 1,
            height: '1px',
            borderTop: '1px dashed',
            borderColor: 'grey.400',
            opacity: 0.6,
          }}
        />

        {/* Branches Section */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            mb: 1,
            maxHeight: inlineExpanded ? 'min(48vh, 420px)' : { xs: 200, sm: 210, md: 220 },
            ...(inlineExpanded && { minHeight: 140 }),
          }}
        >
          <Typography
            variant="caption"
            fontWeight="bold"
            gutterBottom
            sx={{
              fontSize: { xs: '0.65rem', sm: '0.68rem', md: '0.7rem' },
              lineHeight: 1.2,
            }}
          >
            {transportOrders.length > 0
              ? t('jobPlanner.branches')
              : 'Associated Branches'}{' '}
            ({assignedBranchesCount}):
          </Typography>

          {/* Show branch information only for routes with orders */}
          {transportOrders.length === 0 ? (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontStyle: 'italic', fontSize: '0.65rem' }}
            >
              {t('jobPlanner.dropBranchesHere')}
            </Typography>
          ) : (
            <Box
              sx={{
                flex: 1,
                overflow: 'hidden',
                position: 'relative',
                ...(inlineExpanded
                  ? {
                      minHeight: { xs: 160, sm: 180, md: 200 },
                      maxHeight: 'min(48vh, 420px)',
                    }
                  : {
                      maxHeight: { xs: 180, sm: 190, md: 200 },
                      minHeight: { xs: 180, sm: 190, md: 200 },
                    }),
              }}
            >
              <Box
                sx={{
                  overflowY:
                    inlineExpanded || transportOrders.length > 5
                      ? 'auto'
                      : 'visible',
                  maxHeight: '100%',
                  height: '100%',
                  '&::-webkit-scrollbar': {
                    width: '4px',
                  },
                  '&::-webkit-scrollbar-track': {
                    background: '#f1f1f1',
                    borderRadius: '2px',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    background: '#c1c1c1',
                    borderRadius: '2px',
                  },
                  '&::-webkit-scrollbar-thumb:hover': {
                    background: '#a8a8a8',
                  },
                }}
              >
                {transportOrders.map((transportOrder, index) => (
                  <Box
                    key={transportOrder.id}
                    sx={{
                      display: 'flex',
                      alignItems: inlineExpanded ? 'flex-start' : 'center',
                      gap: 0.5,
                      position: 'relative',
                      mb: 0.25,
                      minHeight: { xs: 32, sm: 36, md: 40 },
                      ...(!inlineExpanded && {
                        maxHeight: { xs: 32, sm: 36, md: 40 },
                      }),
                    }}
                  >
                    {/* Sequence Number */}
                    <Typography
                      sx={{
                        minWidth: { xs: 14, sm: 15, md: 16 },
                        height: { xs: 14, sm: 15, md: 16 },
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: {
                          xs: '0.55rem',
                          sm: '0.58rem',
                          md: '0.6rem',
                        },
                        fontWeight: 'bold',
                        flexShrink: 0,
                        color: '#4A4A4A',
                      }}
                    >
                      {index + 1}
                    </Typography>
                    <Box sx={{ flex: 1 }}>
                      <TransportOrderItem
                        transportOrder={transportOrder}
                        selectedDate={selectedDate}
                        isSavingRoute={savingOrderId == transportOrder.id}
                        packageSummaryByBranch={packageSummaryByBranch}
                      />
                    </Box>
                    {/* Only show remove button for editable routes */}
                    {isRouteEditable() && (
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() =>
                          onRemoveTransportOrder(routeId, transportOrder.id)
                        }
                        sx={{
                          ml: 'auto',
                          bgcolor: 'background.paper',
                          boxShadow: 1,
                          width: { xs: 18, sm: 19, md: 20 },
                          height: { xs: 18, sm: 19, md: 20 },
                          '&:hover': {
                            bgcolor: 'error.light',
                            color: 'error.contrastText',
                          },
                        }}
                      >
                        <Close sx={{ fontSize: { xs: 10, sm: 11, md: 12 } }} />
                      </IconButton>
                    )}
                  </Box>
                ))}
              </Box>
              {/* Scroll hint when compact list is clipped */}
              {!inlineExpanded && transportOrders.length > 5 && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '20px',
                    background:
                      'linear-gradient(transparent, rgba(255,255,255,0.8))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: '0.6rem',
                      color: 'text.secondary',
                      fontWeight: 'bold',
                    }}
                  >
                    +{transportOrders.length - 5} more
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </Box>

        {/* Dashed Divider */}
        <Box
          sx={{
            mb: 1,
            height: '1px',
            borderTop: '1px dashed',
            borderColor: 'grey.400',
          }}
        />

        {/* Capacity Section */}
        <Box sx={{ mb: 1 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 0.25,
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontSize: { xs: '0.6rem', sm: '0.63rem', md: '0.65rem' } }}
            >
              {t('jobPlanner.available')}: {availableSpace}{' '}
              {t('jobPlanner.crates')}
            </Typography>
            <Typography
              variant="caption"
              color={getCapacityColor()}
              sx={{ fontSize: { xs: '0.65rem', sm: '0.68rem', md: '0.7rem' } }}
            >
              {totalItems}/{capacity} {t('jobPlanner.crates')}
              {filledPercentage > 100 && (
                <span style={{ color: 'red', fontWeight: 'bold' }}>
                  {' '}
                  (+{totalItems - capacity})
                </span>
              )}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={Math.min(filledPercentage, 100)} // This caps the visual progress at 100%
            color={getCapacityColor()}
            sx={{ height: 4, borderRadius: 1 }}
          />
        </Box>

        {/* Action Icons and Save Route Button - Bottom Section */}
        <Box
          sx={{
            mt: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 0.5,
            flexWrap: 'wrap',
          }}
        >
          {/* Action Icons */}
          <Box sx={{ display: 'flex', gap: 0.5, flexShrink: 0 }}>
            <IconButton
              size="small"
              onClick={handleInfoClick}
              disabled={!isRouteActive()}
              sx={{
                width: { xs: 20, sm: 22, md: 24 },
                height: { xs: 20, sm: 22, md: 24 },
                bgcolor: isRouteActive() ? '#276CB9' : 'grey.400',
                color: 'white',
                '&:hover': {
                  bgcolor: isRouteActive() ? '#1e5a9e' : 'grey.400',
                },
              }}
            >
              <Visibility sx={{ fontSize: { xs: 12, sm: 13, md: 14 } }} />
            </IconButton>

            <IconButton
              size="small"
              onClick={() => isRouteEditable() && onShowLocation?.(route)}
              disabled={!isRouteEditable()}
              sx={{
                width: 24,
                height: 24,
                bgcolor: isRouteEditable() ? '#8B322C' : 'grey.400',
                color: 'white',
                '&:hover': {
                  bgcolor: isRouteEditable() ? '#7a2b24' : 'grey.400',
                },
              }}
            >
              <LocationOn sx={{ fontSize: 14 }} />
            </IconButton>
            <IconButton
              size="small"
              onClick={handleOpenChangeVehicleDriverModal}
              disabled={!isRouteEditable()}
              sx={{
                width: 24,
                height: 24,
                bgcolor: isRouteEditable() ? '#3eae06' : 'grey.400',
                color: 'white',
                '&:hover': {
                  bgcolor: isRouteEditable() ? '#2b9d17' : 'grey.400',
                },
              }}
            >
              <LocalShipping sx={{ fontSize: 14 }} />
            </IconButton>

            {/* Replace the custom menu with ThreeDotMenu */}
            <Box
              sx={{
                width: 24,
                height: 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: isRouteEditable() ? '#313131' : 'grey.400',
                borderRadius: '20px',
                '&:hover': {
                  bgcolor: isRouteEditable() ? '#252525' : 'grey.400',
                },
              }}
            >
              <ThreeDotMenu
                options={menuOptions}
                color={isRouteEditable() ? 'white' : '#555555'}
              />
            </Box>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 0.5,
              ml: 'auto',
              flexShrink: 0,
            }}
          >
            {/* Update Plan Button - Show for routes with available orders but no assigned orders */}
            {isRouteEditable() &&
              totalAvailableOrdersForRoute > 0 &&
              transportOrders.length === 0 && (
                <Button
                  variant="contained"
                  onClick={handleUpdatePlan}
                  sx={{
                    bgcolor: '#4CAF50',
                    color: 'white',
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    minWidth: 'auto',
                    padding: '2px 8px',
                    '&:hover': {
                      bgcolor: '#45a049',
                    },
                  }}
                >
                  {t('jobPlanner.updatePlan') || 'Update Plan'}
                </Button>
              )}

            {onInlineExpandToggle && (
              <Tooltip
                title={
                  inlineExpanded
                    ? t('jobPlanner.collapseRouteReview') ||
                      'Collapse route card'
                    : t('jobPlanner.expandRouteReview') ||
                      'Expand to view all branches'
                }
                arrow
              >
                <IconButton
                  data-route-expand
                  type="button"
                  size="small"
                  aria-label={
                    inlineExpanded
                      ? t('jobPlanner.collapseRouteReview') ||
                        'Collapse route card'
                      : t('jobPlanner.expandRouteReview') ||
                        'Expand to view all branches'
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    onInlineExpandToggle();
                  }}
                  sx={{
                    pointerEvents: 'auto',
                    width: { xs: 28, sm: 30, md: 32 },
                    height: { xs: 28, sm: 30, md: 32 },
                    color: 'primary.main',
                    border: 1,
                    borderColor: inlineExpanded
                      ? 'primary.main'
                      : 'primary.light',
                    bgcolor: inlineExpanded ? 'primary.100' : 'primary.50',
                    borderRadius: 1.5,
                    transition:
                      'background-color 0.25s ease, border-color 0.25s ease, transform 0.2s ease',
                    '&:hover': {
                      bgcolor: 'primary.100',
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  {inlineExpanded ? (
                    <FullscreenExit
                      sx={{ fontSize: { xs: 16, sm: 17, md: 18 } }}
                    />
                  ) : (
                    <Fullscreen sx={{ fontSize: { xs: 16, sm: 17, md: 18 } }} />
                  )}
                </IconButton>
              </Tooltip>
            )}
          </Box>

          {/* Save Route Button */}
          {/* <Button
            variant="outlined"
            onClick={handleSaveRoute}
            disabled={!isRouteEditable() || transportOrders.length === 0 || isSaving || filledPercentage > 100 || !hasUnsavedChanges}
            sx={{
              color: isRouteEditable() ? '#276CB9' : 'grey.400',
              textTransform: 'none',
              fontWeight: 500,
              fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.75rem' },
              minWidth: 'auto',
              padding: { xs: '1px 4px', sm: '1.5px 5px', md: '2px 6px' },
              '&:hover': {
                bgcolor: isRouteEditable() ? 'rgba(39, 108, 185, 0.04)' : 'transparent',
              },
              '&:disabled': {
                color: 'grey.400',
              },
            }}
          >
            {isSaving 
              ? t('jobPlanner.saving') 
              : !hasUnsavedChanges && lastSavedState !== null 
                ? t('jobPlanner.saved') 
                : t('jobPlanner.saveRoute')
            }
          </Button> */}
        </Box>

        {/* Route Info Modal */}
        <RouteInfoModal
          open={isInfoModalOpen}
          onClose={() => setIsInfoModalOpen(false)}
          route={route}
        />

        {/* Change Vehicle Modal */}
        <ChangeVehicleModal
          open={isChangeVehicleModalOpen}
          onClose={handleCloseChangeVehicleModal}
          route={route}
          vehicles={vehicles}
          onVehicleChange={handleVehicleChange}
          loading={isUpdatingVehicle}
          assignedVehicleIds={assignedVehicleIds}
        />

        {/* Change Vehicle Driver Modal */}
        <ChangeVehicleDriverModal
          open={isChangeVehicleDriverModalOpen}
          onClose={handleCloseChangeVehicleDriverModal}
          route={route}
          vehicles={vehicles}
          onVehicleChange={handleVehicleChange}
          loading={isUpdatingVehicle}
          assignedVehicleIds={assignedVehicleIds}
          drivers={drivers}
          handleFetchRoutesByDateForDriverAssignment={
            handleFetchRoutesByDateForDriverAssignment
          }
          selectedDate={selectedDate}
        />
      </Paper>

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        visible={showDeleteConfirmation}
        onAccept={handleConfirmDelete}
        onReject={handleCancelDelete}
        message={
          t('jobPlanner.confirmDeleteRoute') ||
          `Are you sure you want to delete route "${getRouteName()}"?`
        }
        header={t('jobPlanner.deleteRoute') || 'Delete Route'}
      />
    </Tooltip>
  );
};

export default React.memo(RouteScheduleCard);
