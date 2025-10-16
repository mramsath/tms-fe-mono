import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Grid, Typography, Paper, Box, Button, IconButton, Tooltip, Popover, Backdrop, Checkbox, FormControlLabel, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';
import { ChevronLeft, ChevronRight, CalendarToday, Menu, Close } from '@mui/icons-material';
import { GenericSearch, PaginationComponent, SplitButton, LoadingSpinner } from '@tms/shared';
import RouteCard from './RouteCard';
import { getTenantColors } from '@tms/shared';
import AddRouteModal from './AddRouteModal';
import { Calendar } from 'primereact/calendar';
import { useTranslation } from 'react-i18next';
import { createRouteScheduleTemplates, processJobInBulk, processJobInBulkForTemp, executeTodayRouteSchedules, deleteRouteSchedulesInBatch } from '../../../../services/CaravanFreshType/RouteService';
import { formatDateForAPI } from '../../../../utils/dateUtils';
import { getTempRoutes, clearTempRoutes, updateTempRouteTransportIds, removeTempRoute, appendTempRoutes } from '../../../../utils/tempRouteStorage';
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
    onConfirm: null
  });

  // Clear temporary routes confirmation dialog state
  const [clearTempRoutesDialog, setClearTempRoutesDialog] = useState({
    open: false,
    routeCount: 0
  });

  // Bulk delete permanent routes confirmation dialog state
  const [bulkDeleteDialog, setBulkDeleteDialog] = useState({
    open: false,
    routeCount: 0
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
  
  // Track executed routes (routes that have been executed and are now read-only)
  const [executedRoutes, setExecutedRoutes] = useState(() => {
    // Initialize from localStorage
    const today = formatDateForAPI(new Date());
    const storedExecutedRoutes = localStorage.getItem(`executedRoutes_${today}`);
    console.log('🔄 Loading executed routes from localStorage:');
    console.log('  - Date:', today);
    console.log('  - Raw stored data:', storedExecutedRoutes);
    const executedSet = storedExecutedRoutes ? new Set(JSON.parse(storedExecutedRoutes)) : new Set();
    console.log('  - Parsed executed routes:', Array.from(executedSet));
    return executedSet;
  });

  // Cleanup old executed routes from localStorage
  useEffect(() => {
    // Clean up localStorage entries older than 7 days
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('executedRoutes_')) {
        const dateStr = key.replace('executedRoutes_', '');
        const entryDate = new Date(dateStr);
        const daysDiff = Math.floor((new Date().getTime() - entryDate.getTime()) / (1000 * 3600 * 24));
        if (daysDiff > 7) {
          keysToRemove.push(key);
        }
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
  }, []);
  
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
  
  // Helper function to check if a route is selectable (for past dates)
  const isRouteSelectable = useCallback((route) => {
    return isPastDate(selectedDate);
  }, [selectedDate]);
  
  // Handle route selection toggle
  const handleToggleRouteSelection = (scheduleId) => {
    // Check if temporary routes are selected - prevent mixing selections
    if (selectedTempRouteIds.size > 0) {
      onShowSnackbar?.({
        open: true,
        message: 'Cannot select permanent routes while temporary routes are selected. Please clear temporary route selection first.',
        severity: 'error'
      });
      return;
    }

    setSelectedScheduleIds(prev => {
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
        message: 'Cannot select temporary routes while permanent routes are selected. Please clear permanent route selection first.',
        severity: 'error'
      });
      return;
    }

    setSelectedTempRouteIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(tempId)) {
        newSet.delete(tempId);
      } else {
        newSet.add(tempId);
      }
      return newSet;
    });
  };
  
  // Get selectable route schedule IDs for current date
  const getSelectableRouteScheduleIds = useCallback(() => {
    return routes
      .filter(route => isRouteSelectable(route))
      .map(route => getScheduleId(route))
      .filter(scheduleId => scheduleId !== null);
  }, [routes, isRouteSelectable]);
  
  // Check if all selectable routes are selected
  const isAllSelected = useCallback(() => {
    const selectableIds = getSelectableRouteScheduleIds();
    return selectableIds.length > 0 && selectableIds.every(id => selectedScheduleIds.has(id));
  }, [getSelectableRouteScheduleIds, selectedScheduleIds]);
  
  // Check if some but not all selectable routes are selected
  const isIndeterminate = useCallback(() => {
    const selectableIds = getSelectableRouteScheduleIds();
    const selectedCount = selectableIds.filter(id => selectedScheduleIds.has(id)).length;
    return selectedCount > 0 && selectedCount < selectableIds.length;
  }, [getSelectableRouteScheduleIds, selectedScheduleIds]);

  // Helper functions for temporary route selection
  const getSelectableTempRouteIds = useCallback(() => {
    return tempRoutes
      .filter(tempRoute => tempRoute.tempId) // Only temporary routes with tempId
      .map(tempRoute => tempRoute.tempId)
      .filter(tempId => tempId !== null);
  }, [tempRoutes]);
  
  // Check if all temporary routes are selected
  const isAllTempSelected = useCallback(() => {
    const selectableIds = getSelectableTempRouteIds();
    return selectableIds.length > 0 && selectableIds.every(id => selectedTempRouteIds.has(id));
  }, [getSelectableTempRouteIds, selectedTempRouteIds]);
  
  // Check if some but not all temporary routes are selected
  const isTempIndeterminate = useCallback(() => {
    const selectableIds = getSelectableTempRouteIds();
    const selectedCount = selectableIds.filter(id => selectedTempRouteIds.has(id)).length;
    return selectedCount > 0 && selectedCount < selectableIds.length;
  }, [getSelectableTempRouteIds, selectedTempRouteIds]);

  // Helper function to check if any route is overloaded (capacity exceeded)
  const hasOverloadedRoutes = useCallback(() => {
    // Check both permanent routes and temporary routes
    const allRoutesToCheck = [...(Array.isArray(routes) ? routes : []), ...(Array.isArray(tempRoutes) ? tempRoutes : [])];
    
    return allRoutesToCheck.some(route => {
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
      const capacity = route.vehicleCapacity ?? 
                     route.transportJobDTO?.vehicleCapacity ?? 
                     route.capacity ?? 
                     route.vehicle?.capacity;
      
      // Check if route is overloaded (capacity exceeded)
      // Only check if we have valid capacity data and it's not 'N/A'
      if (capacity !== undefined && capacity !== null && capacity !== 'N/A' && capacity > 0) {
        const filledPercentage = (totalItems / capacity) * 100;
        return filledPercentage > 100;
      }
      
      return false; // If no valid capacity data, assume not overloaded
    });
  }, [routes, tempRoutes]);

  // Handle select all toggle
  const handleSelectAllToggle = () => {
    const selectableIds = getSelectableRouteScheduleIds();
    
    if (isAllSelected()) {
      // Deselect all
      console.log('Deselecting all routes for date:', formatDate(selectedDate));
      setSelectedScheduleIds(new Set());
    } else {
      // Select all selectable routes
      console.log('Selecting all routes for date:', formatDate(selectedDate), 'Route Schedule IDs:', selectableIds);
      setSelectedScheduleIds(new Set(selectableIds));
    }
  };
  
  // Handle select all toggle for temporary routes
  const handleTempSelectAllToggle = () => {
    const selectableIds = getSelectableTempRouteIds();
    
    if (isAllTempSelected()) {
      // Deselect all temporary routes
      console.log('Deselecting all temporary routes for date:', formatDate(selectedDate));
      setSelectedTempRouteIds(new Set());
    } else {
      // Select all temporary routes
      console.log('Selecting all temporary routes for date:', formatDate(selectedDate), 'Temp Route IDs:', selectableIds);
      setSelectedTempRouteIds(new Set(selectableIds));
    }
  };
  
  // Clear selection when date changes and reset plan saved status
  useEffect(() => {
    setSelectedScheduleIds(new Set());
    setSelectedTempRouteIds(new Set()); // Clear temporary route selection too
    
    // Don't reset success states if this is a post-update reload
    if (!isPostUpdateReload) {
      // Reset modifications tracking and pending changes when date changes
      console.log('📅 Date changed - Resetting success states');
      setInitialRoutesData(null);
      setHasModifications(false);
      setLastUpdateSuccess(false);
      setHasPendingChanges(false);
    } else {
      // Reset the flag after handling the post-update reload
      console.log('🔄 Post-update reload - Preserving success states');
      setIsPostUpdateReload(false);
    }
    
    // Load executed routes for the selected date from localStorage
    const dateStr = formatDateForAPI(selectedDate);
    const storedExecutedRoutes = localStorage.getItem(`executedRoutes_${dateStr}`);
    console.log('📅 Date changed - Loading executed routes:');
    console.log('  - New date:', dateStr);
    console.log('  - Stored data:', storedExecutedRoutes);
    if (storedExecutedRoutes) {
      const executedSet = new Set(JSON.parse(storedExecutedRoutes));
      console.log('  - Loaded executed routes:', Array.from(executedSet));
      setExecutedRoutes(executedSet);
    } else {
      console.log('  - No executed routes found for this date');
      setExecutedRoutes(new Set());
    }
    

  }, [selectedDate, isToday, isPostUpdateReload]);

  // Load temporary routes when component mounts or date changes
  useEffect(() => {
    const loadedTempRoutes = getTempRoutes(selectedDate);
    setTempRoutes(loadedTempRoutes);
    console.log('Loaded temporary routes for date:', formatDate(selectedDate), loadedTempRoutes);
  }, [selectedDate, formatDate]);

  // Refresh temporary routes periodically to get latest transport order assignments
  // This ensures that when Update Plan is clicked, we have the most recent data
  useEffect(() => {
    if (isToday(selectedDate)) {
      const refreshTempRoutes = () => {
        const currentTempRoutes = getTempRoutes(selectedDate);
        console.log('Refreshing temporary routes with latest transport orders:', currentTempRoutes);
        setTempRoutes(currentTempRoutes);
      };

      // Set up interval to refresh temporary routes every few seconds
      const interval = setInterval(refreshTempRoutes, 3000);
      
      return () => clearInterval(interval);
    }
  }, [selectedDate, isToday]);



  // Cache today's routes for duplicate detection when viewing today
  useEffect(() => {
    if (isToday(selectedDate) && Array.isArray(routes)) {
      // Cache today's permanent routes for duplicate detection
      const permanentRoutes = routes.filter(route => !route.isTemporary);
      setTodaysRoutes(permanentRoutes);
      console.log('Cached today\'s permanent routes for duplicate detection:', permanentRoutes);
    }
  }, [selectedDate, routes, isToday]);

  // Initialize and track initial routes data
  useEffect(() => {
    if (routes && routes.length > 0) {
      const routesSnapshot = routes.map(route => {
        const routeId = route.routeId || route.transportJobDTO?.routeId || route.transportJobDTO?.id || route.id;
        let transportIds = [];
        
        // Handle different data structures
        if (route.transportJobDTO?.transportOrders) {
          transportIds = route.transportJobDTO.transportOrders.map(transportOrder => transportOrder.id);
        } else if (route.transportOrderDTOS) {
          transportIds = route.transportOrderDTOS.map(transportOrder => transportOrder.id);
        } else if (route.transportIds) {
          transportIds = route.transportIds;
        }
        
        return {
          routeId,
          transportIds
        };
      });
      
      // Only set initial data if it hasn't been set yet, or if we reset it after a successful save
      if (!initialRoutesData) {
        console.log('📋 Setting initial routes data for modifications tracking:', routesSnapshot);
        setInitialRoutesData(JSON.parse(JSON.stringify(routesSnapshot)));
      }
    }
  }, [routes, initialRoutesData]);

  // Check for modifications whenever routes change
  useEffect(() => {
    if (initialRoutesData && routes) {
      const currentRoutesData = routes.map(route => {
        const routeId = route.routeId || route.transportJobDTO?.routeId || route.transportJobDTO?.id || route.id;
        let transportIds = [];
        
        // Handle different data structures
        if (route.transportJobDTO?.transportOrders) {
          transportIds = route.transportJobDTO.transportOrders.map(transportOrder => transportOrder.id);
        } else if (route.transportOrderDTOS) {
          transportIds = route.transportOrderDTOS.map(transportOrder => transportOrder.id);
        } else if (route.transportIds) {
          transportIds = route.transportIds;
        }
        
        return {
          routeId,
          transportIds
        };
      });

      const hasChanges = checkForModifications(initialRoutesData, currentRoutesData);
      console.log('🔍 Checking for modifications:', {
        hasInitialData: !!initialRoutesData,
        initialRoutes: initialRoutesData?.length || 0,
        currentRoutes: currentRoutesData?.length || 0,
        hasChanges: hasChanges
      });
      setHasModifications(hasChanges);
    }
  }, [routes, initialRoutesData]);

  // Reset success state when new changes are detected (temp routes or modifications)
  useEffect(() => {
    const hasChanges = hasModifications || tempRoutes.length > 0;
    if (hasChanges && lastUpdateSuccess) {
      console.log('🔄 New changes detected, resetting update success state');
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
      console.log('🔍 Last update successful, checking for new changes:', {
        hasNewChanges,
        tempRoutesCount: tempRoutes.length
      });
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
      console.log('🔍 Route section is completely empty - no changes needed');
    } else {
      // Normal logic: check for modifications or temporary routes
      pendingChanges = hasModifications || tempRoutes.length > 0;
    }
    
    console.log('🔍 Checking for pending changes:', {
      hasModifications,
      tempRoutesCount: tempRoutes.length,
      isPermanentRoutesEmpty,
      isTempRoutesEmpty,
      isCompletelyEmpty,
      pendingChanges
    });
    setHasPendingChanges(pendingChanges);
  }, [hasModifications, tempRoutes.length, routes, lastUpdateSuccess]);

  // Function to compare initial and current routes data
  const checkForModifications = (initial, current) => {
    if (!initial || !current || initial.length !== current.length) {
      return true;
    }

    for (let i = 0; i < initial.length; i++) {
      const initialRoute = initial[i];
      const currentRoute = current.find(r => r.routeId === initialRoute.routeId);
      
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
    
    // Call the date change handler and fetch routes by date
    onDateChange(newDate);
    if (onFetchRoutesByDate) {
      onFetchRoutesByDate(newDate);
    }
  };

  // Calendar date selection
  const handleDateSelect = (date) => {
    // Call the date change handler and fetch routes by date
    onDateChange(date);
    if (onFetchRoutesByDate) {
      onFetchRoutesByDate(date);
    }
    handleCalendarClose();
  };
  
  // Handle execute routes action - show confirmation dialog first
  const handleExecuteRoutes = () => {
    console.log('Execute routes clicked');
    
    // Check if it's not today - should not happen due to UI restrictions but safety check
    if (!isToday(selectedDate)) {
      console.log('Execute routes called for non-today date - this should not happen');
      return;
    }

    // Show confirmation dialog
    setExecuteConfirmDialog({ open: true });
  };

  // Handle confirmed execution
  const handleConfirmedExecuteRoutes = async () => {
    try {
      // Close the confirmation dialog
      setExecuteConfirmDialog({ open: false });
      
      // Collect today's schedule IDs from permanent routes and temp routes
      const todayScheduleIds = [];
      
      // Add schedule IDs from permanent routes (only for today)
      if (isToday(selectedDate)) {
        routes.forEach(route => {
          // Get schedule ID from route - handle different data structures
          const scheduleId = route.id || route.scheduleId;
          if (scheduleId) {
            todayScheduleIds.push(scheduleId);
          }
        });
        
        // Add schedule IDs from temporary routes
        tempRoutes.forEach(tempRoute => {
          // For temp routes, we might need to check if they have a schedule ID
          // or use the tempId if that's what the backend expects
          const scheduleId = tempRoute.scheduleId || tempRoute.id;
          if (scheduleId && scheduleId !== tempRoute.tempId) {
            todayScheduleIds.push(scheduleId);
          }
          // Also include tempId for executed status tracking
          if (tempRoute.tempId) {
            todayScheduleIds.push(tempRoute.tempId);
          }
        });
      }
      
      console.log('Collected today schedule IDs:', todayScheduleIds);
      
      if (todayScheduleIds.length === 0) {
        if (onShowSnackbar) {
          onShowSnackbar({
            open: true,
            message: t('jobPlanner.noRoutesToExecute') || 'No routes available to execute',
            severity: 'warning',
          });
        }
        return;
      }
      
      // Call the execute-today API
      const response = await executeTodayRouteSchedules(todayScheduleIds);
      
      console.log('Execute routes response:', response);
      
      // Mark all today's routes as executed (read-only)
      const executedScheduleIds = new Set(todayScheduleIds);
      setExecutedRoutes(executedScheduleIds);

      // Persist executed routes to localStorage
      const today = formatDateForAPI(new Date());
      const routesToStore = Array.from(executedScheduleIds);
      console.log('💾 Storing executed routes to localStorage:');
      console.log('  - Date:', today);
      console.log('  - Routes to store:', routesToStore);
      localStorage.setItem(`executedRoutes_${today}`, JSON.stringify(routesToStore));
      console.log('  - Storage complete');

      // Navigate to job status page after execution
      if (onNavigateToJobStatus) {
        console.log('🚀 NAVIGATION: Navigating to Job Status page');
        onNavigateToJobStatus();
      }

      // Show success message after navigation
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.routesExecutedSuccessfully') || `Successfully executed ${response.length} routes`,
          severity: 'success',
        });
      }

      // Clear any stale state before reload
      setHasModifications(false);
      setLastUpdateSuccess(false);
      
      // Trigger complete route reload with proper loading state (same as page navigation)
      if (onFetchRoutesByDate) {
        console.log('Reloading routes after execution with loading state...');
        await onFetchRoutesByDate(selectedDate);
      }    } catch (error) {
      console.error('Error executing routes:', error);
      
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.routeExecutionError') || 'Failed to execute routes. Please try again.',
          severity: 'error',
        });
      }
    }
  };

  // Handle cancel execution confirmation
  const handleCancelExecuteConfirmation = () => {
    setExecuteConfirmDialog({ open: false });
  };



  // Helper function to check for duplicate routes for today
  const checkForDuplicateRoutes = (selectedRoutes) => {
    const today = new Date();
    
    console.log('=== DUPLICATE CHECK DEBUG ===');
    console.log('Selected routes:', selectedRoutes.length, 'routes');
    console.log('Today\'s date:', today.toDateString());
    console.log('Currently selected date:', selectedDate.toDateString());
    
    // Get route names from selected routes for comparison
    const selectedRouteNames = selectedRoutes.map((route, index) => {
      const routeName = route.routeDTO?.routeName || route.name || route.routeName || `Route ${route.id}`;
      console.log(`Selected route ${index}:`, { 
        id: route.id, 
        routeName: routeName,
        routeDTO: route.routeDTO,
        name: route.name,
        fullRoute: route 
      });
      return routeName;
    });
    
    console.log('Selected route names:', selectedRouteNames);
    
    // Get all existing route names for today (both temp routes and permanent routes)
    let existingRouteNames = [];
    
    // 1. Check existing temporary routes stored in localStorage for today
    const existingTempRoutesFromStorage = getTempRoutes(today);
    console.log('Existing temp routes from storage:', existingTempRoutesFromStorage);
    const tempRouteNamesFromStorage = existingTempRoutesFromStorage.map((tempRoute, index) => {
      const routeName = tempRoute.routeDTO?.routeName || tempRoute.name || tempRoute.routeName || `Route ${tempRoute.id}`;
      console.log(`Storage temp route ${index}:`, { 
        id: tempRoute.id, 
        routeName: routeName,
        routeDTO: tempRoute.routeDTO,
        name: tempRoute.name 
      });
      return routeName;
    });
    
    // 2. Check current temporary routes state if we're viewing today
    let tempRouteNamesFromState = [];
    if (isToday(selectedDate) && Array.isArray(tempRoutes)) {
      console.log('Current temp routes from state:', tempRoutes);
      tempRouteNamesFromState = tempRoutes.map((tempRoute, index) => {
        const routeName = tempRoute.routeDTO?.routeName || tempRoute.name || tempRoute.routeName || `Route ${tempRoute.id}`;
        console.log(`State temp route ${index}:`, { 
          id: tempRoute.id, 
          routeName: routeName,
          routeDTO: tempRoute.routeDTO,
          name: tempRoute.name 
        });
        return routeName;
      });
    }
    
    // 3. Check permanent routes for today
    let permanentRouteNames = [];
    
    // Use cached today's routes or current routes if viewing today
    let todaysPermanentRoutes = [];
    if (isToday(selectedDate) && Array.isArray(routes)) {
      // We're currently viewing today, use current routes
      todaysPermanentRoutes = routes.filter(route => !route.isTemporary);
      console.log('Using current routes (viewing today):', todaysPermanentRoutes);
    } else if (todaysRoutes && Array.isArray(todaysRoutes)) {
      // We're viewing a different date, use cached today's routes
      todaysPermanentRoutes = todaysRoutes;
      console.log('Using cached today\'s routes (viewing different date):', todaysPermanentRoutes);
    } else {
      // No cached routes available
      console.log('No cached today\'s routes available - duplicate detection limited to temporary routes');
      console.log('Note: View today\'s date first to cache permanent routes for accurate duplicate detection');
    }
    
    // Extract route names from today's permanent routes
    if (todaysPermanentRoutes.length > 0) {
      permanentRouteNames = todaysPermanentRoutes.map((route, index) => {
        const routeName = route.routeDTO?.routeName || route.name || route.routeName || `Route ${route.id}`;
        console.log(`Today's permanent route ${index}:`, { 
          id: route.id, 
          routeName: routeName,
          routeDTO: route.routeDTO,
          name: route.name 
        });
        return routeName;
      });
    }
    
    // Combine all existing route names for today (remove duplicates)
    const allTempNames = [...tempRouteNamesFromStorage, ...tempRouteNamesFromState];
    const uniqueTempNames = [...new Set(allTempNames)];
    existingRouteNames = [...uniqueTempNames, ...permanentRouteNames];
    
    console.log('Temp routes from storage:', tempRouteNamesFromStorage);
    console.log('Temp routes from state:', tempRouteNamesFromState);
    console.log('Permanent route names:', permanentRouteNames);
    console.log('All existing route names for today:', existingRouteNames);
    
    // Find duplicates
    const duplicateNames = existingRouteNames.filter(existingName => 
      selectedRouteNames.includes(existingName)
    );
    
    console.log('Duplicate names found:', duplicateNames);
    console.log('Has duplicates:', duplicateNames.length > 0);
    
    return {
      hasDuplicates: duplicateNames.length > 0,
      duplicateNames: duplicateNames,
      duplicateCount: duplicateNames.length
    };
  };


  const handleDeleteRoute = (route) => {
    // Check if it's a temporary route
    if (route.isTemporary && route.tempId) {
      // Handle temporary route deletion
      console.log('Deleting temporary route:', route.tempId);
      removeTempRoute(route.tempId, selectedDate);
      
      // Update local state
      setTempRoutes(prevTempRoutes => 
        prevTempRoutes.filter(tempRoute => tempRoute.tempId !== route.tempId)
      );
      
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.tempRouteDeleted') || 'Temporary route removed',
          severity: 'success'
        });
      }
    } else {
      // Call the parent component's delete handler for permanent routes
      onDeleteRoute?.(route);
    }
  };

  // Handle transport order removal for both permanent and temporary routes
  const handleRemoveTransportOrder = (route, transportOrderId) => {
    console.log('Removing transport order:', transportOrderId, 'from route:', route);
    
    if (route.isTemporary && route.tempId) {
      // Handle temporary route transport order removal
      console.log('Removing transport order from temporary route');
      
      // Get current transport IDs
      let currentTransportIds = [];
      if (route.transportJobDTO?.transportOrders) {
        currentTransportIds = route.transportJobDTO.transportOrders.map(order => order.id);
      } else if (route.transportOrderDTOS) {
        currentTransportIds = route.transportOrderDTOS.map(order => order.id);
      } else if (route.transportIds) {
        currentTransportIds = route.transportIds;
      }
      
      // Remove the transport order ID
      const updatedTransportIds = currentTransportIds.filter(id => id !== transportOrderId);
      
      // Update in local storage
      updateTempRouteTransportIds(route.tempId, updatedTransportIds, selectedDate);
      
      // Update local state
      setTempRoutes(prevTempRoutes => 
        prevTempRoutes.map(tempRoute => {
          if (tempRoute.tempId === route.tempId) {
            const updatedRoute = { ...tempRoute };
            
            if (updatedRoute.transportJobDTO?.transportOrders) {
              updatedRoute.transportJobDTO.transportOrders = 
                updatedRoute.transportJobDTO.transportOrders.filter(order => order.id !== transportOrderId);
            } else if (updatedRoute.transportOrderDTOS) {
              updatedRoute.transportOrderDTOS = 
                updatedRoute.transportOrderDTOS.filter(order => order.id !== transportOrderId);
            } else if (updatedRoute.transportIds) {
              updatedRoute.transportIds = updatedRoute.transportIds.filter(id => id !== transportOrderId);
            }
            
            return updatedRoute;
          }
          return tempRoute;
        })
      );
      
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.transportOrderRemovedFromTempRoute') || 'Transport order removed from temporary route',
          severity: 'success'
        });
      }
    } else {
      // Call the parent component's handler for permanent routes
      onRemoveTransportOrder?.(route, transportOrderId);
    }
  };

  // Function to delete existing duplicate routes for today
  const deleteDuplicateRoutesForToday = async (duplicateRouteNames) => {
    try {
      const today = new Date();
      
      // 1. Delete permanent route schedules that match the duplicate names for today
      const permanentRoutesToDelete = [];
      
      // Check current routes if we're viewing today, or use cached today's routes
      let todaysPermanentRoutes = [];
      if (isToday(selectedDate) && Array.isArray(routes)) {
        todaysPermanentRoutes = routes.filter(route => !route.isTemporary);
      } else if (todaysRoutes && Array.isArray(todaysRoutes)) {
        todaysPermanentRoutes = todaysRoutes;
      }
      
      // Find permanent routes to delete by matching route names
      for (const route of todaysPermanentRoutes) {
        const routeName = route.routeDTO?.routeName || route.name || route.routeName || `Route ${route.id}`;
        if (duplicateRouteNames.includes(routeName)) {
          const scheduleId = route.id || route.scheduleId;
          if (scheduleId) {
            permanentRoutesToDelete.push(scheduleId);
            console.log(`Found permanent route to delete: ${routeName} (Schedule ID: ${scheduleId})`);
          }
        }
      }
      
      // Delete permanent route schedules using bulk delete API
      if (permanentRoutesToDelete.length > 0) {
        console.log('Deleting permanent route schedules with IDs:', permanentRoutesToDelete);
        await deleteRouteSchedulesInBatch(permanentRoutesToDelete);
        console.log(`Successfully deleted ${permanentRoutesToDelete.length} permanent route schedules`);
        
        // Update local routes state by removing deleted routes
        if (isToday(selectedDate)) {
          setRoutes(prevRoutes => 
            prevRoutes.filter(route => {
              const scheduleId = route.id || route.scheduleId;
              return !permanentRoutesToDelete.includes(scheduleId);
            })
          );
        }
        
        // Update cached today's routes if available
        if (todaysRoutes) {
          setTodaysRoutes(prevTodaysRoutes => 
            prevTodaysRoutes.filter(route => {
              const scheduleId = route.id || route.scheduleId;
              return !permanentRoutesToDelete.includes(scheduleId);
            })
          );
        }
      }
      
      // 2. Delete temporary routes from localStorage that match the duplicate names
      const existingTempRoutes = getTempRoutes(today);
      const tempRoutesToKeep = existingTempRoutes.filter(tempRoute => {
        const routeName = tempRoute.routeDTO?.routeName || tempRoute.name || tempRoute.routeName || `Route ${tempRoute.id}`;
        return !duplicateRouteNames.includes(routeName);
      });
      
      if (existingTempRoutes.length > tempRoutesToKeep.length) {
        const deletedTempCount = existingTempRoutes.length - tempRoutesToKeep.length;
        console.log(`Removing ${deletedTempCount} temporary routes with duplicate names from localStorage`);
        
        // Store the filtered temporary routes back to localStorage
        const dateKey = formatDateForAPI(today);
        if (tempRoutesToKeep.length > 0) {
          localStorage.setItem(`tempRoutes_${dateKey}`, JSON.stringify(tempRoutesToKeep));
        } else {
          localStorage.removeItem(`tempRoutes_${dateKey}`);
        }
        
        // Update local temporary routes state if we're viewing today
        if (isToday(selectedDate)) {
          setTempRoutes(tempRoutesToKeep);
        }
      }
      
      console.log(`Successfully processed duplicate deletion: ${permanentRoutesToDelete.length} permanent routes, ${existingTempRoutes.length - tempRoutesToKeep.length} temporary routes`);
      
    } catch (error) {
      console.error('Error deleting duplicate routes for today:', error);
      throw error; // Re-throw to be handled by the calling function
    }
  };

  // Function to execute template creation (used both with and without confirmation)
  const executeTemplateCreation = async (selectedRoutes, duplicateNamesToReplace = []) => {
    try {
      const selectedScheduleIdsArray = Array.from(selectedScheduleIds);
      console.log('Creating templates from selected schedule IDs:', selectedScheduleIdsArray);
      
      // Step 1: Create route schedule templates from selected schedules
      await createRouteScheduleTemplates(selectedScheduleIdsArray);
      console.log('Route schedule templates created successfully');
      
      // Step 2: Delete existing duplicate routes for today if any duplicates were found
      if (duplicateNamesToReplace.length > 0) {
        console.log('Deleting existing duplicate routes for today:', duplicateNamesToReplace);
        await deleteDuplicateRoutesForToday(duplicateNamesToReplace);
        console.log('Duplicate routes deleted successfully');
      }
      
      // Step 3: Enhance selected routes with detailed route information that includes branches
      console.log('Fetching detailed route information for branch data...');
      const routesWithDetails = await Promise.all(
        selectedRoutes.map(async (routeSchedule) => {
          try {
            // Try to get the route ID from the route schedule
            const routeId = routeSchedule.routeId || routeSchedule.route?.id || routeSchedule.id;
            
            if (routeId) {
              console.log(`Fetching detailed route info for route ID: ${routeId}`);
              // Import getRoute service dynamically
              const { getRoute } = await import('../../../../services/CaravanFreshType/RouteService');
              const detailedRoute = await getRoute(routeId);
              console.log(`Detailed route data for ${routeId}:`, detailedRoute);
              
              // Merge route schedule with detailed route information
              return {
                ...routeSchedule,
                routeDetails: detailedRoute,
                // Ensure we have branch data from detailed route
                branches: detailedRoute?.branches || detailedRoute?.branchLocations || routeSchedule.branches || [],
                branchIds: detailedRoute?.branchIds || detailedRoute?.branchIDs || 
                          (detailedRoute?.branches && detailedRoute.branches.map(b => b.id || b.branchId)) || 
                          routeSchedule.branchIds || [],
              };
            } else {
              console.warn('No route ID found for route schedule:', routeSchedule);
              return routeSchedule;
            }
          } catch (error) {
            console.error('Error fetching detailed route info for route schedule:', routeSchedule, error);
            return routeSchedule; // Return original if fetch fails
          }
        })
      );
      
      console.log('Routes enhanced with detailed information:', routesWithDetails);
      
      // Step 4: Store enhanced routes as temporary routes for today's date
      // Only copy route name and branch IDs, not past transport orders
      const today = new Date();
      const tempRoutesData = routesWithDetails.map(route => {
        console.log('Processing route for template creation:', route);
        
        // Debug branch extraction
        debugBranchExtraction(route);
        
        // Get route branches - now should be available from detailed route data
        let routeBranches = [];
        let branchIds = [];
        
        // First try to use branches that were enhanced from detailed route
        if (route.branches && Array.isArray(route.branches) && route.branches.length > 0) {
          routeBranches = route.branches;
          console.log('Found branches in enhanced route.branches:', routeBranches);
        } 
        // Fallback to routeDetails if available
        else if (route.routeDetails?.branches && Array.isArray(route.routeDetails.branches) && route.routeDetails.branches.length > 0) {
          routeBranches = route.routeDetails.branches;
          console.log('Found branches in route.routeDetails.branches:', routeBranches);
        }
        // Fallback to branchLocations
        else if (route.routeDetails?.branchLocations && Array.isArray(route.routeDetails.branchLocations) && route.routeDetails.branchLocations.length > 0) {
          routeBranches = route.routeDetails.branchLocations;
          console.log('Found branches in route.routeDetails.branchLocations:', routeBranches);
        }
        
        // Try enhanced branchIds if branches array is not available
        if (route.branchIds && Array.isArray(route.branchIds) && route.branchIds.length > 0) {
          branchIds = route.branchIds;
          console.log('Using enhanced branchIds:', branchIds);
        }
        // Fallback to extracting from branches
        else if (routeBranches.length > 0) {
          branchIds = routeBranches.map(branch => {
            return branch.id || branch.branchId || branch.deliveryLocationId;
          }).filter(Boolean);
          console.log('Extracted branch IDs from branches:', branchIds);
        }
        // Last resort: check routeDetails for branchIds
        else if (route.routeDetails?.branchIds && Array.isArray(route.routeDetails.branchIds)) {
          branchIds = route.routeDetails.branchIds.filter(Boolean);
          console.log('Using routeDetails branchIds:', branchIds);
        }
        
        console.log('Final extracted branch IDs:', branchIds);
        console.log('Final route branches:', routeBranches);
        
        // Auto-populate with matching orders from available transport orders
        const matchingOrders = routeBranches.length > 0 && availableTransportOrders 
          ? getOrdersForRouteBranches(availableTransportOrders, routeBranches)
          : [];
        
        console.log(`Auto-populating temporary route "${route.routeName || route.name}" with ${matchingOrders.length} matching orders`);
        if (matchingOrders.length > 0) {
          console.log(`Matching orders:`, matchingOrders.map(o => ({ 
            id: o.id, 
            branchId: o.deliveryLocationId || o.branchId,
            branchName: o.deliveryLocationName || o.branchName 
          })));
        }

        return {
          // Basic route info
          tempId: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          isTemporary: true,
          routeDate: formatDateForAPI(today),
          originalScheduleId: route.id || route.scheduleId,
          
          // Only copy route name and branch information - no past transport orders
          routeName: route.routeName || route.name || route.transportJobDTO?.routeName,
          branches: routeBranches, // Keep branch structure for compatibility
          branchIds: branchIds, // Explicit branch IDs for order matching
          
          // Vehicle info if present (but no past orders)
          vehicleId: route.transportJobDTO?.vehicleId || route.vehicleId,
          vehicleNo: route.transportJobDTO?.vehicleDTO?.vehicleNo || route.vehicleNo,
          driverId: route.transportJobDTO?.driverId || route.driverId,
          capacity: route.transportJobDTO?.vehicleDTO?.capacity || route.capacity,
          
          // Auto-populated transport orders from today's outlet data
          transportOrderDTOS: matchingOrders,
          
          // Transport job structure for compatibility
          transportJobDTO: {
            ...route.transportJobDTO,
            routeName: route.routeName || route.name || route.transportJobDTO?.routeName,
            transportOrders: matchingOrders, // Auto-populated from today's outlets
            branches: routeBranches,
            branchIDs: branchIds, // Ensure branchIDs array is populated
            branchNames: routeBranches.map(branch => branch.branchName || branch.name || `Branch ${branch.id || branch.branchId}`)
          }
        };
      });
      
      console.log('Storing temporary routes for today (only name and branch IDs):', tempRoutesData);
      console.log('Duplicate names that were deleted:', duplicateNamesToReplace);
      
      // Since duplicates have already been deleted, we can now safely append new routes
      appendTempRoutes(tempRoutesData, today);
      console.log('Added new temporary routes to today\'s plan');
      
      if (duplicateNamesToReplace.length > 0) {
        console.log(`Successfully overrode ${duplicateNamesToReplace.length} existing routes with new templates`);
      }
      
      // Step 5: Update local state to show all temporary routes for today
      const allTempRoutesToday = getTempRoutes(today);
      setTempRoutes(allTempRoutesToday);
      
      // Step 6: Don't add temporary routes to parent's routes array - they should only exist in tempRoutes
      // The temporary routes will be loaded properly when the page refreshes/reloads routes
      console.log('Temporary routes created and stored in localStorage. They will be loaded properly on route refresh.');
      
      if (onShowSnackbar) {
        const actionMessage = duplicateNamesToReplace.length > 0 
          ? `Templates created and ${tempRoutesData.length} routes added to today's plan (${duplicateNamesToReplace.length} duplicates overridden)`
          : `Templates created and ${tempRoutesData.length} routes added to today's plan`;
          
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.templatesCreatedAndRoutesAddedToToday') || actionMessage,
          severity: 'success'
        });
      }
      
      // Clear selection
      setSelectedScheduleIds(new Set());
      
      // Step 7: Automatically navigate to today's date and properly reload routes with loading state
      console.log('Navigating to today after template creation and reloading routes');
      const todayDate = new Date();
      
      // First navigate to today (this will trigger route clearing in parent component)
      onDateChange(todayDate);
      
      // Then trigger proper route reload with loading state (same as page navigation)
      if (onFetchRoutesByDate) {
        // Small delay to ensure date change is processed first
        setTimeout(() => {
          onFetchRoutesByDate(todayDate);
        }, 100);
      }
      
    } catch (error) {
      console.error('Error creating templates and storing temporary routes:', error);
      
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.createTemplatesFailed') || 'Failed to create templates and add routes to today',
          severity: 'error'
        });
      }
    }
  };

  // Handle use template action for past dates
  const handleUseTemplate = async () => {
    console.log('=== HANDLE USE TEMPLATE CALLED ===');
    console.log('Selected schedule IDs:', Array.from(selectedScheduleIds));
    
    if (selectedScheduleIds.size === 0) {
      console.log('No routes selected, showing warning');
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.selectRoutesToUseAsTemplate') || 'Please select routes to use as template',
          severity: 'warning'
        });
      }
      return;
    }

    // Get the selected routes data
    const selectedRoutes = routes.filter(route => {
      const scheduleId = route.id || route.scheduleId;
      return selectedScheduleIds.has(scheduleId);
    });

    console.log('Selected routes for template creation:', selectedRoutes);
    console.log('Number of routes selected:', selectedRoutes.length);
    
    // Log route IDs to verify we can fetch detailed route info
    selectedRoutes.forEach((route, index) => {
      const routeId = route.routeId || route.route?.id || route.id;
      console.log(`Route ${index + 1}: schedule ID ${route.id || route.scheduleId}, route ID ${routeId || 'NOT FOUND'}`);
    });

    // Check for duplicates
    console.log('Checking for duplicates...');
    const duplicateCheck = checkForDuplicateRoutes(selectedRoutes);
    
    console.log('Duplicate check result:', duplicateCheck);
    
    if (duplicateCheck.hasDuplicates) {
      console.log('Duplicates found, showing confirmation dialog');
      // Show confirmation dialog if duplicates exist
      setConfirmDialog({
        open: true,
        duplicateRoutes: duplicateCheck.duplicateNames,
        selectedRoutes: selectedRoutes,
        onConfirm: () => {
          console.log('User confirmed duplicate creation - will replace existing duplicates');
          setConfirmDialog(prev => ({ ...prev, open: false }));
          // Execute with duplicate replacement logic
          executeTemplateCreation(selectedRoutes, duplicateCheck.duplicateNames);
        }
      });
    } else {
      console.log('No duplicates found, proceeding directly');
      // No duplicates, proceed directly
      await executeTemplateCreation(selectedRoutes, []);
    }
  };

  // Handle clearing temporary routes for today
  const handleClearTemporaryRoutes = () => {
    if (!isToday(selectedDate)) {
      console.log('Cannot clear temporary routes for non-today date');
      return;
    }

    const selectedCount = selectedTempRouteIds.size;
    if (selectedCount === 0) {
      console.log('No temporary routes selected to clear');
      return;
    }

    // Show confirmation dialog
    setClearTempRoutesDialog({
      open: true,
      routeCount: selectedCount
    });
  };

  // Confirm clearing temporary routes
  const handleConfirmClearTemporaryRoutes = async () => {
    try {
      console.log('=== CLEARING SELECTED TEMPORARY ROUTES ===');
      console.log('Date:', formatDate(selectedDate));
      console.log('Selected temp route IDs:', Array.from(selectedTempRouteIds));
      
      // Double-check that we're only clearing today's routes
      if (!isToday(selectedDate)) {
        throw new Error('Cannot clear temporary routes for non-today date');
      }
      
      const selectedTempIds = Array.from(selectedTempRouteIds);
      if (selectedTempIds.length === 0) {
        console.log('No temporary routes selected to clear');
        return;
      }
      
      // Get current temp routes before clearing for logging
      const currentTempRoutes = getTempRoutes(selectedDate);
      const tempRoutesToClear = currentTempRoutes.filter(route => 
        selectedTempIds.includes(route.tempId)
      );
      
      console.log('Temporary routes to clear:', tempRoutesToClear.map(r => ({
        tempId: r.tempId,
        routeName: r.routeName,
        transportOrdersCount: r.transportOrderDTOS?.length || 0
      })));
      
      // Remove only the selected temporary routes
      selectedTempIds.forEach(tempId => {
        removeTempRoute(tempId, selectedDate);
      });
      
      // Update local state - remove only selected routes
      const remainingTempRoutes = tempRoutes.filter(route => 
        !selectedTempIds.includes(route.tempId)
      );
      setTempRoutes(remainingTempRoutes);
      
      // Clear the selection of removed routes
      setSelectedTempRouteIds(new Set());
      
      // Also remove from permanent route selection if they were selected there
      setSelectedScheduleIds(prev => {
        const newSet = new Set(prev);
        selectedTempIds.forEach(tempId => newSet.delete(tempId));
        return newSet;
      });
      
      // Reset success state since clearing temp routes is a change
      setLastUpdateSuccess(false);
      
      // Close dialog
      setClearTempRoutesDialog({ open: false, routeCount: 0 });
      
      console.log('✅ Temporary routes cleared from localStorage and local state');
      
      // Clear any stale state before reload
      setHasModifications(false);
      setLastUpdateSuccess(false);
      
      // Trigger complete route reload with proper loading state (same as page navigation)
      if (onFetchRoutesByDate) {
        console.log('Reloading routes after clearing temporary routes with loading state...');
        await onFetchRoutesByDate(selectedDate);
      }

      // Show success message
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.tempRoutesCleared') || `${tempRoutesToClear.length} temporary route${tempRoutesToClear.length === 1 ? '' : 's'} cleared successfully`,
          severity: 'success'
        });
      }
      
      console.log('✅ Temporary routes clearing completed successfully');
    } catch (error) {
      console.error('❌ Error clearing temporary routes:', error);
      
      // Close dialog even on error
      setClearTempRoutesDialog({ open: false, routeCount: 0 });
      
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.clearTempRoutesFailed') || 'Failed to clear temporary routes',
          severity: 'error'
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
      console.log('No permanent routes selected for deletion');
      return;
    }

    setBulkDeleteDialog({
      open: true,
      routeCount: selectedScheduleIds.size
    });
  };

  // Confirm bulk delete of permanent routes
  const handleConfirmBulkDeletePermanentRoutes = async () => {
    try {
      console.log('=== BULK DELETING SELECTED PERMANENT ROUTES ===');
      console.log('Selected route schedule IDs:', Array.from(selectedScheduleIds));

      const selectedIds = Array.from(selectedScheduleIds);
      if (selectedIds.length === 0) {
        console.log('No permanent routes selected for deletion');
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
        console.log('Reloading routes after bulk deletion with loading state...');
        await onFetchRoutesByDate(selectedDate);
      }

      onShowSnackbar?.({
        open: true,
        message: t('jobPlanner.routesDeleted') || `${selectedIds.length} route(s) deleted successfully`,
        severity: 'success'
      });

      console.log('Selected permanent routes deleted successfully');
    } catch (error) {
      console.error('Error deleting selected permanent routes:', error);
      setBulkDeleteDialog({ open: false, routeCount: 0 });

      onShowSnackbar?.({
        open: true,
        message: error.message || 'Failed to delete routes',
        severity: 'error'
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
      
      // This function now handles both permanent and temporary routes for today's date
      if (!isToday(selectedDate)) {
        console.log('handleUpdateAllRoutes called for non-today date - this should not happen');
        setIsUpdatingPlan(false);
        return;
      }

      console.log('Saving route schedule for today - hasModifications:', hasModifications);
      console.log('Temporary routes count:', tempRoutes.length);
      
      let permanentRoutesProcessed = false;
      let tempRoutesProcessed = false;

      // Step 1: Process permanent route schedules if there are modifications
      if (hasModifications && routes.length > 0) {
        console.log('Processing permanent route schedules...');
        
        // Prepare bulk payload for permanent routes
        const permanentPayload = routes.map(route => {
          const transportOrders = route.transportJobDTO?.transportOrders || route.transportOrders || route.transportOrderDTOS || [];
          const transportIds = transportOrders.map(order => order.id).filter(id => id);
          
          // Include branch information for permanent routes as well
          const branches = route.branches || [];
          const branchIds = route.branchIds || branches.map(b => b.id || b.branchId) || [];
          
          console.log(`=== PERMANENT ROUTE PAYLOAD DEBUG ===`);
          console.log(`Route: ${route.routeName || route.name}`);
          console.log(`Route structure:`, {
            scheduleId: route.id || route.scheduleId,
            routeId: route.routeId || route.transportJobDTO?.routeId || route.id,
            vehicleId: route.vehicleId || route.transportJobDTO?.vehicleId,
            branches: branches.length,
            branchIds: branchIds.length,
            transportOrders: transportOrders.length,
            transportIds: transportIds.length
          });
          
          return {
            scheduleId: route.id || route.scheduleId,
            routeId: route.routeId || route.transportJobDTO?.routeId || route.id,
            routeDate: formatDateForAPI(selectedDate),
            vehicleId: route.vehicleId || route.transportJobDTO?.vehicleId,
            transportIds: transportIds,
            branchIds: branchIds, // Include branch IDs for consistency
            branchIDs: branchIds, // Also include with capital IDs (backend might expect this)
            branches: branches, // Include branch objects for reference
            active: route.active !== undefined ? route.active : true
          };
        }).filter(item => item.scheduleId && item.routeId && item.vehicleId); // Only include valid entries
        
        console.log('Permanent routes bulk payload:', permanentPayload);
        
        if (permanentPayload.length > 0) {
          // Call permanent route processing API
          await processJobInBulk(permanentPayload);
          permanentRoutesProcessed = true;
          console.log('Permanent routes processed successfully');
        }
      }

      // Step 2: Process temporary route schedules if they exist
      // Always get fresh temporary routes from localStorage to ensure we have latest transport order assignments
      // This is critical for Update Plan functionality regardless of display deduplication
      const latestTempRoutes = getTempRoutes(selectedDate);
      console.log('Latest temporary routes from localStorage for Update Plan:', latestTempRoutes);
      
      if (latestTempRoutes.length > 0) {
        console.log('Processing temporary route schedules...');
        
        // Prepare bulk payload for temporary routes
        const tempPayload = latestTempRoutes.map(route => {
          // Get transport orders from different possible locations
          const transportOrders = route.transportJobDTO?.transportOrders || 
                                  route.transportOrders || 
                                  route.transportOrderDTOS || 
                                  [];
          
          // More comprehensive transport ID extraction
          let transportIds = [];
          if (transportOrders.length > 0) {
            transportIds = transportOrders.map(order => order.id).filter(id => id);
          } else if (route.transportIds && Array.isArray(route.transportIds)) {
            // Fallback to transportIds array if present
            transportIds = route.transportIds.filter(id => id);
          }
          
          console.log(`=== TRANSPORT ORDER EXTRACTION FOR ${route.routeName || route.tempId} ===`);
          console.log('Route object:', route);
          console.log('Found transportOrders:', transportOrders);
          console.log('Extracted transportIds:', transportIds);
          console.log('Route.transportIds (fallback):', route.transportIds);
          
          // Extract branch information from the temporary route
          let branches = route.branches || [];
          let branchIds = route.branchIds || branches.map(b => b.id || b.branchId) || [];
          
          // If branches array is empty but branchIds exist, try to reconstruct branches from IDs
          if (branches.length === 0 && branchIds.length > 0) {
            branches = branchIds.map(branchId => ({
              id: branchId,
              branchId: branchId,
              branchName: `Branch ${branchId}` // Minimal branch object
            }));
            console.log(`Reconstructed branches from branchIds for route ${route.routeName}:`, branches);
          }
          
          // Ensure branchIds is populated from branches if needed
          if (branchIds.length === 0 && branches.length > 0) {
            branchIds = branches.map(b => b.id || b.branchId).filter(Boolean);
            console.log(`Extracted branchIds from branches for route ${route.routeName}:`, branchIds);
          }
          
          console.log(`=== TEMP ROUTE PAYLOAD DEBUG ===`);
          console.log(`Route: ${route.routeName || route.name || route.tempId}`);
          console.log(`Route structure:`, {
            routeId: route.routeId || route.transportJobDTO?.routeId || route.id,
            tempId: route.tempId,
            vehicleId: route.vehicleId || route.transportJobDTO?.vehicleId,
            branches: branches,
            branchIds: branchIds,
            transportOrders: transportOrders.length,
            transportIds: transportIds.length
          });
          console.log(`Full route object:`, route);
          
          const payload = {
            routeId: route.routeId || route.transportJobDTO?.routeId || route.id,
            routeDate: formatDateForAPI(selectedDate),
            vehicleId: route.vehicleId || route.transportJobDTO?.vehicleId,
            transportIds: transportIds,
            branchIds: branchIds, // Include branch IDs in the payload
            branchIDs: branchIds, // Also include with capital IDs (backend might expect this)
            branches: branches, // Include full branch objects for reference
            active: route.active !== undefined ? route.active : true
          };
          
          console.log(`=== GENERATED PAYLOAD FOR ${route.routeName || route.tempId} ===`);
          console.log('Payload:', payload);
          console.log('Payload has transportIds:', payload.transportIds.length > 0);
          console.log('Payload has branchIds:', payload.branchIds.length > 0);
          
          if (payload.transportIds.length === 0) {
            console.warn(`⚠️  WARNING: No transport IDs found for route ${route.routeName || route.tempId}!`);
            console.warn('This route will be created without any transport orders assigned.');
          }
          
          if (payload.branchIds.length === 0) {
            console.warn(`⚠️  WARNING: No branch IDs found for route ${route.routeName || route.tempId}!`);
            console.warn('This route will be created without any branch assignments.');
          }
          
          return payload;
        }).filter(item => {
          const hasRequiredFields = item.routeId && item.vehicleId;
          const hasData = item.transportIds.length > 0 || item.branchIds.length > 0;
          
          if (!hasRequiredFields) {
            console.log('❌ Filtering out item with missing required fields:', item);
            return false;
          }
          
          if (!hasData) {
            console.warn('⚠️  Item has no transport orders or branches but proceeding anyway:', item);
            // Still proceed - the backend might handle this case
          }
          
          console.log('✅ Including valid item in payload:', {
            routeId: item.routeId,
            vehicleId: item.vehicleId,
            transportIds: item.transportIds.length,
            branchIds: item.branchIds.length
          });
          
          return hasRequiredFields;
        });
        
        console.log('Temporary routes bulk payload:', tempPayload);
        
        if (tempPayload.length > 0) {
          // Call temporary route processing API
          console.log('🚀 Calling processJobInBulkForTemp with enhanced payload:', tempPayload);
          
          // Log a summary of what we're sending
          tempPayload.forEach((payload, index) => {
            console.log(`📋 Payload ${index + 1} summary:`, {
              routeId: payload.routeId,
              vehicleId: payload.vehicleId,
              transportIds: payload.transportIds?.length || 0,
              branchIds: payload.branchIds?.length || 0,
              branchIDs: payload.branchIDs?.length || 0,
              branches: payload.branches?.length || 0
            });
          });
          
          const response = await processJobInBulkForTemp(tempPayload);
          
          console.log('✅ processJobInBulkForTemp response:', response);
          
          // Log what we got back
          if (Array.isArray(response)) {
            response.forEach((createdRoute, index) => {
              console.log(`📊 Created route ${index + 1} analysis:`, {
                id: createdRoute.id,
                routeId: createdRoute.routeId,
                branchIds: createdRoute.branchIds?.length || 0,
                transportJobDTO_branchIDs: createdRoute.transportJobDTO?.branchIDs?.length || 0,
                transportJobDTO_transportIds: createdRoute.transportJobDTO?.transportIds?.length || 0,
                transportJobDTO_transportOrders: createdRoute.transportJobDTO?.transportOrders?.length || 0
              });
              
              if (!createdRoute.transportJobDTO?.branchIDs?.length && !createdRoute.branchIds?.length) {
                console.warn('⚠️  WARNING: Created route has no branch assignments!');
              }
              
              if (!createdRoute.transportJobDTO?.transportIds?.length && !createdRoute.transportJobDTO?.transportOrders?.length) {
                console.warn('⚠️  WARNING: Created route has no transport order assignments!');
              }
            });
          }
          
          tempRoutesProcessed = true;
          console.log('Temporary routes processed successfully');
          
          // Clear temporary routes from local storage after successful processing
          clearTempRoutes(selectedDate);
          setTempRoutes([]);
        }
      }

      // Step 3: Show success message and update state
      if (permanentRoutesProcessed || tempRoutesProcessed) {
        let message = '';
        if (permanentRoutesProcessed && tempRoutesProcessed) {
          message = t('jobPlanner.permanentAndTempRoutesSaved') || 'Permanent and temporary routes saved successfully';
        } else if (permanentRoutesProcessed) {
          message = t('jobPlanner.planSavedSuccessfully') || 'Plan saved successfully';
        } else if (tempRoutesProcessed) {
          message = t('jobPlanner.tempRoutesSavedSuccessfully') || 'Temporary routes saved successfully';
        }
        
        if (onShowSnackbar) {
          onShowSnackbar({
            open: true,
            message: message,
            severity: 'success'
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
          console.log('Reloading routes after Update Plan with loading state...');
          await onFetchRoutesByDate(selectedDate);
        }
      } else {
        console.log('No modifications or temporary routes to save');
        if (onShowSnackbar) {
          onShowSnackbar({
            open: true,
            message: t('jobPlanner.noChangesToSave') || 'No changes to save',
            severity: 'info'
          });
        }
        // Mark success for "no changes" case too
        setLastUpdateSuccess(true);
      }
      
    } catch (error) {
      console.error('Error saving plan:', error);
      
      // Mark failure - button should be re-enabled for retry
      setLastUpdateSuccess(false);
      
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.savePlanFailed') || 'Failed to save plan',
          severity: 'error'
        });
      }
    } finally {
      // Always clear loading state
      setIsUpdatingPlan(false);
    }
  };



  // Get route name helper - handle new getAllRouteSchedules structure
  const getRouteName = (route) => {
    const routeId = route.routeId || route.transportJobDTO?.routeId || route.transportJobDTO?.id || route.id;
    return route.routeDTO?.routeName || route.name || route.routeName || `Route ${routeId}`;
  };

  // Filter routes by route name AND validate they belong to the selected date
  const filteredRoutes = React.useMemo(() => {
    console.log('=== FILTERING ROUTES WITH DATE VALIDATION AND TEMP ROUTES ===');
    console.log('Selected Date:', formatDate(selectedDate));
    console.log('Selected Date ISO:', formatDateForAPI(selectedDate));
    console.log('RoutesSection - Input routes:', routes);
    console.log('RoutesSection - Temporary routes:', tempRoutes);
    console.log('RoutesSection - Routes length:', Array.isArray(routes) ? routes.length : 'Not an array');
    
    // Combine permanent routes with temporary routes
    let allRoutes = [];
    
    // First filter permanent routes by date
    let dateFilteredRoutes = [];
    if (Array.isArray(routes)) {
      const selectedDateString = formatDateForAPI(selectedDate);
      console.log('Filtering permanent routes for date:', selectedDateString);
      
      dateFilteredRoutes = routes.filter(route => {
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
        
        // If no date found, include it (might be valid for current date)
        if (!routeDate) {
          console.log('Permanent route has no date field, including:', route.id || route.routeId, route);
          return true;
        }
        
        // Extract date part only (YYYY-MM-DD)
        const routeDateString = routeDate.split('T')[0];
        const matches = routeDateString === selectedDateString;
        
        console.log(`Permanent Route ${route.id || route.routeId}: ${routeDateString} ${matches ? '✓' : '✗'} ${selectedDateString}`);
        
        return matches;
      });
      
      console.log('Permanent routes after date filtering:', dateFilteredRoutes.length, 'out of', routes.length);
    } else {
      console.log('Routes is not an array:', routes);
      dateFilteredRoutes = [];
    }
    
    // Add permanent routes to allRoutes
    allRoutes = [...dateFilteredRoutes];
    
    // Check if temporary routes are already included in the routes prop from parent
    // to prevent duplication in display
    const tempRoutesInProps = routes.filter(route => route.isTemporary);
    const tempRoutesAlreadyIncluded = tempRoutesInProps.length > 0;
    
    console.log('=== DEDUPLICATION CHECK ===');
    console.log('Routes from props containing temporary routes:', tempRoutesInProps.length);
    console.log('Temporary routes from localStorage:', tempRoutes.length);
    console.log('Temporary routes already included in props?', tempRoutesAlreadyIncluded);
    
    if (isToday(selectedDate) && Array.isArray(tempRoutes) && !tempRoutesAlreadyIncluded) {
      console.log('✅ Adding temporary routes for today (not already included):', tempRoutes.length);
      allRoutes = [...allRoutes, ...tempRoutes];
    } else if (tempRoutesAlreadyIncluded) {
      console.log('⚠️  Temporary routes already included in routes prop, preventing duplication');
      console.log('Temp routes in props:', tempRoutesInProps.map(r => ({ 
        tempId: r.tempId, 
        routeName: r.routeName 
      })));
    }
    
    console.log('All routes (permanent + temporary):', allRoutes.length);
    
    // Then filter by search term
    const term = (routeSearch || '').toLowerCase().trim();
    if (!term) {
      console.log('RoutesSection - No search term, returning all routes:', allRoutes);
      return allRoutes;
    }
    
    const filtered = allRoutes.filter(r => getRouteName(r).toLowerCase().includes(term));
    console.log('RoutesSection - Final filtered routes (date + temp + search):', filtered);
    return filtered;
  }, [routes, tempRoutes, routeSearch, selectedDate, formatDate, isToday]);

  // Paginate filtered routes
  const visibleRoutes = React.useMemo(() => {
    console.log('RoutesSection - Filtered routes for pagination:', filteredRoutes);
    console.log('RoutesSection - Current page:', currentPage, 'Page size:', pageSize);
    
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const visible = filteredRoutes.slice(startIndex, endIndex);
    
    console.log('RoutesSection - Visible routes:', visible);
    console.log('RoutesSection - Visible routes length:', visible.length);
    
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
    console.log('Date changed to:', formatDate(selectedDate), '- resetting pagination');
    setCurrentPage(1);
  }, [selectedDate, formatDate]);
  
  return (
    <Paper elevation={2} sx={{ 
      flex: 1, 
      p: { xs: 0.75, sm: 1, md: 1.25 }, 
      display: 'flex', 
      flexDirection: 'column', 
      minHeight: 0, 
      height: '100%', 
      overflow: 'hidden' 
    }} ref={containerRef}>
      {/* Conditional Layout: Responsive layout for outlets section */}
      {showOutletsSection ? (
        // Two-row layout when outlets section is open - optimized for iPad Air
        <Box sx={{ 
          mb: { xs: 0.5, sm: 0.75, md: 1 }, 
          flexShrink: 0,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'column', md: 'row', lg: 'row' },
          gap: { xs: 1, sm: 1, md: 0.5 }
        }}>
          {/* First Row: Toggle Button, Title, Select All, Today, Date Picker */}
          <Box 
            display={'flex'} 
            sx={{ 
              flex: { xs: 'auto', sm: 'auto', md: '1' },
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 1, sm: 0.5, md: 0.25 },
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'space-between',
              minWidth: 0 // Allow shrinking
            }}
          >
            <Box display={'flex'} alignItems={'center'} flexWrap={'nowrap'} gap={{ xs: 1, sm: 0.75, md: 0.5 }}>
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
                  fontSize: { xs: '0.875rem', sm: '1rem', md: '1.125rem' }
                }}
              >
                {/* {t('jobPlanner.planYourRoute')} */}
              </Typography>
              
              {/* Select All Checkbox - Only show for past dates when routes are selectable */}
              {isPastDate(selectedDate) && getSelectableRouteScheduleIds().length > 0 && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={isAllSelected()}
                      indeterminate={isIndeterminate()}
                      onChange={handleSelectAllToggle}
                      size="small"
                      sx={{
                        color: 'primary.main',
                        '&.Mui-checked': {
                          color: 'primary.main',
                        },
                        '&.MuiCheckbox-indeterminate': {
                          color: 'primary.main',
                        }
                      }}
                    />
                  }
                  label={
                    <Typography variant="body2" sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                      {t('jobPlanner.selectAllRoutes') || 'Select All Routes'}
                    </Typography>
                  }
                />
              )}
              
              {/* Select All Temporary Routes Checkbox - Only show for today's date when temp routes exist */}
              {isToday(selectedDate) && getSelectableTempRouteIds().length > 0 && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={isAllTempSelected()}
                      indeterminate={isTempIndeterminate()}
                      onChange={handleTempSelectAllToggle}
                      size="small"
                      sx={{
                        color: 'warning.main',
                        '&.Mui-checked': {
                          color: 'warning.main',
                        },
                        '&.MuiCheckbox-indeterminate': {
                          color: 'warning.main',
                        }
                      }}
                    />
                  }
                  label={
                    <Typography variant="body2" sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                      {t('jobPlanner.selectAllTempRoutes') || 'Select All Temp'}
                    </Typography>
                  }
                />
              )}
            </Box>

            <Box display={'flex'} alignItems={'center'} gap={{ xs: 1, sm: 0.75, md: 0.5 }}>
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
                        borderColor: 'primary.main'
                      }
                    }}
                  >
                    Today
                  </Button>
                </Tooltip>
              )}

              {/* Date Picker Component */}
              <Box sx={{ 
                display: 'flex',
                alignItems: 'center',
                bgcolor: 'white',
                borderRadius: { xs: 1, sm: 1, md: 0.75 },
                border: '1px solid',
                borderColor: 'grey.300',
                overflow: 'hidden',
                height: { xs: '40px', sm: '38px', md: '36px' },
                '&:hover': { borderColor: 'primary.main' }
              }}>
                <Tooltip title="Previous Day">
                  <IconButton 
                    onClick={() => navigateDate('left')}
                    size="small" 
                    sx={{ 
                      color: 'primary.main',
                      p: { xs: 0.5, sm: 0.375, md: 0.25 }
                    }}
                  >
                    <ChevronLeft sx={{ fontSize: { xs: 20, sm: 18, md: 16 } }} />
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
                      '&:hover': { bgcolor: 'grey.100' }
                    }}
                  >
                    <CalendarToday sx={{ 
                      color: 'primary.main', 
                      fontSize: { xs: 18, sm: 16, md: 14 }, 
                      mr: { xs: 0.5, sm: 0.375, md: 0.25 }
                    }} />
                    <Typography 
                      variant="body2" 
                      color="primary"
                      sx={{ fontSize: { xs: '0.875rem', sm: '0.8rem', md: '0.75rem' } }}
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
                      p: { xs: 0.5, sm: 0.375, md: 0.25 }
                    }}
                  >
                    <ChevronRight sx={{ fontSize: { xs: 20, sm: 18, md: 16 } }} />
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
          <Box sx={{ 
            display: 'flex', 
            gap: { xs: 0.5, sm: 0.75, md: 0.5 }, 
            alignItems: 'center',
            flexWrap: { xs: 'wrap', sm: 'nowrap', md: 'nowrap' },
            justifyContent: { xs: 'flex-start', sm: 'flex-end', md: 'flex-end' },
            flex: { xs: 'auto', sm: 'auto', md: '0 0 auto' },
            minWidth: 0
          }}>
            {/* Route search */}
            <Box sx={{ 
              width: { xs: 160, sm: 180, md: 160 },
              height: { xs: '40px', sm: '40px', md: '36px' },
              // Target the GenericSearch container
              '& > div': {
                height: { xs: '40px', sm: '40px', md: '36px' } + ' !important'
              },
              '& .MuiTextField-root': {
                height: { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                width: '100% !important'
              },
              '& .MuiInputBase-root': {
                height: { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                minHeight: { xs: '40px', sm: '40px', md: '36px' } + ' !important'
              },
              '& .MuiOutlinedInput-input': {
                height: 'auto !important',
                padding: { xs: '8px 12px', sm: '8px 12px', md: '6px 12px' } + ' !important',
                fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.875rem' }
              },
              // Hide the filter icon section and make text field full width with proper borders
              '& > div > div:last-child': {
                display: 'none'
              },
              '& > div > div:first-of-type': {
                width: '100% !important',
                height: { xs: '40px', sm: '40px', md: '36px' } + ' !important'
              },
              // Fix the right side border radius and styling
              '& .MuiOutlinedInput-root': {
                height: { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                borderTopRightRadius: '4px !important',
                borderBottomRightRadius: '4px !important',
                '& fieldset': {
                  borderTopRightRadius: '4px !important',
                  borderBottomRightRadius: '4px !important',
                  borderRight: '1px solid rgba(0, 0, 0, 0.23) !important'
                },
                '&:hover fieldset': {
                  borderRight: '1px solid rgba(0, 0, 0, 0.23) !important'
                },
                '&.Mui-focused fieldset': {
                  borderRight: '2px solid #1976d2 !important'
                }
              }
            }}>
              <GenericSearch
                placeholder={t('jobPlanner.searchRoutes') || 'Search...'}
                value={routeSearch}
                onSearch={setRouteSearch}
                isMobile={false}
              />
            </Box>
            
            {/* Conditional buttons based on selected date */}
            {isToday(selectedDate) ? (
              // For today's date: Show Save Plan button and Clear Temp Routes button
              <>
                <Tooltip
                  title={
                    hasOverloadedRoutes() 
                      ? (t('jobPlanner.cannotSaveOverloadedRoutes') || 'Cannot save plan when routes are overloaded')
                      : (lastUpdateSuccess && !hasPendingChanges)
                        ? (t('jobPlanner.planAlreadySaved') || 'Plan successfully saved. Make changes to enable update again.')
                      : !hasPendingChanges 
                        ? (t('jobPlanner.noChangesToSave') || 'No changes to save')
                        : hasPendingChanges
                          ? (t('jobPlanner.saveChangesTooltip') || 'Save pending changes to routes and temporary routes')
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
                        fontSize: { xs: "9px", sm: "10px", md: "11px" },
                        px: { xs: 2, sm: 1.5, md: 1.25 },
                        opacity: (
                          !hasPendingChanges ||
                          hasOverloadedRoutes() || 
                          isUpdatingPlan ||
                          (lastUpdateSuccess && !hasPendingChanges)
                        ) ? 0.6 : 1
                      }}
                    >
                      {isUpdatingPlan ? 'Updating...' : (t('jobPlanner.saveRouteSchedule') || 'Update Plan')}
                    </Button>
                  </span>
                </Tooltip>
                
                {/* Clear Temporary Routes button - only show when temporary routes are selected */}
                {selectedTempRouteIds.size > 0 && (
                  <Tooltip
                    title={`Clear ${selectedTempRouteIds.size} selected temporary route${selectedTempRouteIds.size > 1 ? 's' : ''}`}
                  >
                    <Button
                      variant="outlined"
                      color="warning"
                      onClick={handleClearTemporaryRoutes}
                      sx={{
                        minWidth: { xs: '120px', sm: '110px', md: '100px' },
                        height: { xs: '40px', sm: '38px', md: '36px' },
                        fontSize: { xs: "9px", sm: "10px", md: "11px" },
                        px: { xs: 1.5, sm: 1.25, md: 1 }
                      }}
                    >
                      {`Clear Temp (${selectedTempRouteIds.size})`}
                    </Button>
                  </Tooltip>
                )}

                {/* Bulk Delete Permanent Routes button - only show when permanent routes are selected */}
                {selectedScheduleIds.size > 0 && (
                  <Tooltip
                    title={`Delete ${selectedScheduleIds.size} selected permanent route${selectedScheduleIds.size > 1 ? 's' : ''}`}
                  >
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={handleBulkDeletePermanentRoutes}
                      sx={{
                        minWidth: { xs: '120px', sm: '110px', md: '100px' },
                        height: { xs: '40px', sm: '38px', md: '36px' },
                        fontSize: { xs: "9px", sm: "10px", md: "11px" },
                        px: { xs: 1.5, sm: 1.25, md: 1 }
                      }}
                    >
                      {`Delete (${selectedScheduleIds.size})`}
                    </Button>
                  </Tooltip>
                )}
              </>
            ) : (
              // For past dates: Show Use Template button
              <Button
                variant="contained"
                color="secondary"
                onClick={handleUseTemplate}
                disabled={selectedScheduleIds.size === 0} // Only enable if routes are selected
                sx={{
                  minWidth: { xs: '140px', sm: '130px', md: '120px' },
                  height: { xs: '40px', sm: '38px', md: '36px' },
                  fontSize: { xs: "9px", sm: "10px", md: "11px" },
                  px: { xs: 2, sm: 1.5, md: 1.25 },
                  opacity: selectedScheduleIds.size === 0 ? 0.6 : 1
                }}
              >
                {t('jobPlanner.useTemplates') || 'Use Template'}
              </Button>
            )}
            
            <SplitButton
              label={t('jobPlanner.createRoute') || 'Create Route'}
              onLabelClick={() => isToday(selectedDate) && setIsModalOpen(true)}
              showDropdown={true}
              onExport={null}
              onImport={isToday(selectedDate) ? handleExecuteRoutes : null}
              exportLabel=""
              importLabel={`Execute Routes`}
              disabled={!isToday(selectedDate)}
              sx={{ 
                minWidth: { xs: '150px', sm: '140px', md: '130px' },
                '& .MuiButton-root': {
                  textTransform: 'none',
                  height: { xs: '40px !important', sm: '38px !important', md: '36px !important' },
                  fontSize: { xs: '9px', sm: '10px', md: '11px' },
                  px: { xs: 1.5, sm: 1.25, md: 1 },
                  opacity: !isToday(selectedDate) ? 0.6 : 1
                }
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
            alignItems: { xs: 'stretch', sm: 'center' }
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
                fontSize: { xs: '0.875rem', sm: '1rem', md: '1.125rem' }
              }}
            >
              {/* {t('jobPlanner.planYourRoute')} */}
            </Typography>
            
            {/* Select All Checkbox - Only show for past dates when routes are selectable */}
            {isPastDate(selectedDate) && getSelectableRouteScheduleIds().length > 0 && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={isAllSelected()}
                    indeterminate={isIndeterminate()}
                    onChange={handleSelectAllToggle}
                    size="small"
                    sx={{
                      color: 'primary.main',
                      '&.Mui-checked': {
                        color: 'primary.main',
                      },
                      '&.MuiCheckbox-indeterminate': {
                        color: 'primary.main',
                      }
                    }}
                  />
                }
                label={
                  <Typography variant="body2" sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                    {t('jobPlanner.selectAllRoutes') || 'Select All Routes'}
                  </Typography>
                }
                sx={{ mr: 2 }}
              />
            )}
            
            {/* Select All Temporary Routes Checkbox - Only show for today's date when temp routes exist */}
            {isToday(selectedDate) && getSelectableTempRouteIds().length > 0 && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={isAllTempSelected()}
                    indeterminate={isTempIndeterminate()}
                    onChange={handleTempSelectAllToggle}
                    size="small"
                    sx={{
                      color: 'warning.main',
                      '&.Mui-checked': {
                        color: 'warning.main',
                      },
                      '&.MuiCheckbox-indeterminate': {
                        color: 'warning.main',
                      }
                    }}
                  />
                }
                label={
                  <Typography variant="body2" sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                    {t('jobPlanner.selectAllTempRoutes') || 'Select All Temp'}
                  </Typography>
                }
                sx={{ mr: 2 }}
              />
            )}
          </Box>
          <Box sx={{ 
            width: { xs: '100%', sm: 'auto' }, 
            display: 'flex', 
            gap: { xs: 0.5, sm: 0.75, md: 1 }, 
            alignItems: 'center',
            flexWrap: { xs: 'wrap', sm: 'nowrap' },
            justifyContent: { xs: 'flex-start', sm: 'flex-end' }
          }}>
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
                      borderColor: 'primary.main'
                    }
                  }}
                >
                  Today
                </Button>
              </Tooltip>
            )}

            {/* Date Picker Component - Now on the left side */}
            <Box sx={{ 
              display: 'flex',
              alignItems: 'center',
              mr: 1,
              bgcolor: 'white',
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'grey.300',
              overflow: 'hidden',
              height: { xs: '40px', sm: '38px', md: '36px' },
              '&:hover': { borderColor: 'primary.main' }
            }}>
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
                    '&:hover': { bgcolor: 'grey.100' }
                  }}
                >
                  <CalendarToday sx={{ color: 'primary.main', fontSize: 18, mr: 0.5 }} />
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
            <Box sx={{ 
              width: { xs: 160, md: 220 },
              height: { xs: '40px', sm: '40px', md: '36px' },
              // Target the GenericSearch container
              '& > div': {
                height: { xs: '40px', sm: '40px', md: '36px' } + ' !important'
              },
              '& .MuiTextField-root': {
                height: { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                width: '100% !important'
              },
              '& .MuiInputBase-root': {
                height: { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                minHeight: { xs: '40px', sm: '40px', md: '36px' } + ' !important'
              },
              '& .MuiOutlinedInput-input': {
                height: 'auto !important',
                padding: { xs: '8px 12px', sm: '8px 12px', md: '6px 12px' } + ' !important',
                fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.875rem' }
              },
              // Hide the filter icon section and make text field full width with proper borders
              '& > div > div:last-child': {
                display: 'none'
              },
              '& > div > div:first-of-type': {
                width: '100% !important',
                height: { xs: '40px', sm: '40px', md: '36px' } + ' !important'
              },
              // Fix the right side border radius and styling
              '& .MuiOutlinedInput-root': {
                height: { xs: '40px', sm: '40px', md: '36px' } + ' !important',
                borderTopRightRadius: '4px !important',
                borderBottomRightRadius: '4px !important',
                '& fieldset': {
                  borderTopRightRadius: '4px !important',
                  borderBottomRightRadius: '4px !important',
                  borderRight: '1px solid rgba(0, 0, 0, 0.23) !important'
                },
                '&:hover fieldset': {
                  borderRight: '1px solid rgba(0, 0, 0, 0.23) !important'
                },
                '&.Mui-focused fieldset': {
                  borderRight: '2px solid #1976d2 !important'
                }
              }
            }}>
              <GenericSearch
                placeholder={t('jobPlanner.searchRoutes') || 'Search routes...'}
                value={routeSearch}
                onSearch={setRouteSearch}
                isMobile={false}
              />
            </Box>
            
            {/* Conditional buttons based on selected date */}
            {isToday(selectedDate) ? (
              // For today's date: Show Save Plan button and Clear Temp Routes button
              <>
                <Tooltip
                  title={
                    hasOverloadedRoutes() 
                      ? (t('jobPlanner.cannotSaveOverloadedRoutes') || 'Cannot save plan when routes are overloaded')
                      : (lastUpdateSuccess && !hasPendingChanges)
                        ? (t('jobPlanner.planAlreadySaved') || 'Plan successfully saved. Make changes to enable update again.')
                      : !hasPendingChanges 
                        ? (t('jobPlanner.noChangesToSave') || 'No changes to save')
                        : hasPendingChanges
                          ? (t('jobPlanner.saveChangesTooltip') || 'Save pending changes to routes and temporary routes')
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
                        fontSize: { xs: "9px", sm: "10px", md: "11px" },
                        px: { xs: 2, sm: 1.5, md: 1.25 },
                        opacity: (
                          !hasPendingChanges ||
                          hasOverloadedRoutes() || 
                          isUpdatingPlan ||
                          (lastUpdateSuccess && !hasPendingChanges)
                        ) ? 0.6 : 1
                      }}
                    >
                      {isUpdatingPlan ? 'Updating...' : (t('jobPlanner.saveRouteSchedule') || 'Update Plan')}
                    </Button>
                  </span>
                </Tooltip>
                
                {/* Clear Temporary Routes button - only show when temporary routes are selected */}
                {selectedTempRouteIds.size > 0 && (
                  <Tooltip
                    title={`Clear ${selectedTempRouteIds.size} selected temporary route${selectedTempRouteIds.size > 1 ? 's' : ''}`}
                  >
                    <Button
                      variant="outlined"
                      color="warning"
                      onClick={handleClearTemporaryRoutes}
                      sx={{
                        minWidth: { xs: '120px', sm: '110px', md: '100px' },
                        height: { xs: '40px', sm: '38px', md: '36px' },
                        fontSize: { xs: "9px", sm: "10px", md: "11px" },
                        px: { xs: 1.5, sm: 1.25, md: 1 },
                        ml: 1 // Add margin left for spacing
                      }}
                    >
                      {`Clear Temporary Routes (${selectedTempRouteIds.size})`}
                    </Button>
                  </Tooltip>
                )}

                {/* Bulk Delete Permanent Routes button - only show when permanent routes are selected */}
                {selectedScheduleIds.size > 0 && (
                  <Tooltip
                    title={`Delete ${selectedScheduleIds.size} selected permanent route${selectedScheduleIds.size > 1 ? 's' : ''}`}
                  >
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={handleBulkDeletePermanentRoutes}
                      sx={{
                        minWidth: { xs: '120px', sm: '110px', md: '100px' },
                        height: { xs: '40px', sm: '38px', md: '36px' },
                        fontSize: { xs: "9px", sm: "10px", md: "11px" },
                        px: { xs: 1.5, sm: 1.25, md: 1 },
                        ml: 1 // Add margin left for spacing
                      }}
                    >
                      {`Delete Routes (${selectedScheduleIds.size})`}
                    </Button>
                  </Tooltip>
                )}
              </>
            ) : (
              // For past dates: Show Use Template button
              <Button
                variant="contained"
                color="secondary"
                onClick={handleUseTemplate}
                disabled={selectedScheduleIds.size === 0} // Only enable if routes are selected
                sx={{
                  minWidth: { xs: '140px', sm: '130px', md: '120px' },
                  height: { xs: '40px', sm: '38px', md: '36px' },
                  fontSize: { xs: "9px", sm: "10px", md: "11px" },
                  px: { xs: 2, sm: 1.5, md: 1.25 },
                  opacity: selectedScheduleIds.size === 0 ? 0.6 : 1
                }}
              >
                {t('jobPlanner.useTemplates') || 'Use Template'}
              </Button>
            )}
            
            <SplitButton
              label={t('jobPlanner.createRoute') || 'Create Route'}
              onLabelClick={() => isToday(selectedDate) && setIsModalOpen(true)}
              showDropdown={true}
              onExport={null}
              onImport={isToday(selectedDate) ? handleExecuteRoutes : null}
              exportLabel=""
              importLabel={`Execute Routes`}
              disabled={!isToday(selectedDate)}
              sx={{ 
                minWidth: { xs: '150px', sm: '140px', md: '130px' },
                '& .MuiButton-root': {
                  textTransform: 'none',
                  height: { xs: '40px !important', sm: '38px !important', md: '36px !important' },
                  fontSize: { xs: '9px', sm: '10px', md: '11px' },
                  px: { xs: 1.5, sm: 1.25, md: 1 },
                  opacity: !isToday(selectedDate) ? 0.6 : 1
                }
              }}
            />
          </Box>
        </Box>
      )}

      <Box sx={{ 
        position: 'relative', 
        flex: 1, 
        minHeight: 0, 
        overflow: 'hidden', // Prevent double scrollbars
        display: 'flex',
        flexDirection: 'column',
        height: '100%'
      }}>
        <Box sx={{ 
          flex: 1, 
          overflow: 'auto', // Allow scrolling only in the grid container
          minHeight: 0, 
          backgroundColor: getTenantColors(userEmail).cardsContainerBackground, 
          borderRadius: 2, 
          p: { xs: 1.5, sm: 2, md: 2.5 }
        }}>
          <Box sx={{
            display: 'grid',
            // Responsive grid columns for different screen sizes
            gridTemplateColumns: {
              xs: 'repeat(auto-fill, minmax(240px, 1fr))', // Mobile: smaller cards
              sm: 'repeat(auto-fill, minmax(260px, 1fr))', // Small tablets
              // When outlets section is shown, use 3 columns; when hidden, use 4 columns
              md: showOutletsSection ? 'repeat(3, 1fr)' : 'repeat(4, 1fr)', // iPad Air landscape: 3 or 4 columns based on outlets visibility
              lg: 'repeat(auto-fill, minmax(280px, 1fr))' // Larger screens: auto-fill
            },
            gap: { xs: 1.5, sm: 2, md: 2.5, lg: 3 },
            width: '100%',
            justifyItems: 'stretch',
            alignItems: 'start',
            // Remove maxHeight and overflowY to prevent scroll issues
            minHeight: 0
          }}>
          {visibleRoutes.map((route) => {
            const routeId = route.routeId || route.transportJobDTO?.routeId || route.transportJobDTO?.id || route.id;
            const scheduleId = getScheduleId(route);
            
            // Handle selection differently for temporary vs permanent routes
            let isSelectable, isSelected, onToggleSelection;
            
            if (route.isTemporary) {
              // For temporary routes: always selectable when on today's date
              isSelectable = isToday(selectedDate);
              isSelected = selectedTempRouteIds.has(route.tempId);
              onToggleSelection = () => handleToggleTempRouteSelection(route.tempId);
            } else {
              // For permanent routes: selectable on past dates (for templates) or all dates (for deletion)
              isSelectable = isRouteSelectable(route) || true; // Always selectable for deletion
              isSelected = selectedScheduleIds.has(scheduleId);
              onToggleSelection = () => handleToggleRouteSelection(scheduleId);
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
                isExecuted={executedRoutes.has(route.id || route.scheduleId || route.tempId)}
              />
            );
          })}
          </Box>
        </Box>

        {/* Loading overlay for routes section only */}
        {routesLoading && (
          <Backdrop
            open={routesLoading}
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
              message="Loading routes..."
            />
          </Backdrop>
        )}
      </Box>

      {/* Pagination Section - Fixed to bottom */}
      {filteredRoutes.length > 0 && (
        <Box sx={{ 
          mt: 'auto', 
          pt: 2, 
          flexShrink: 0,
          borderTop: '1px solid',
          borderColor: 'grey.200',
          bgcolor: 'background.paper'
        }}>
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
      />

      {/* Duplication Confirmation Dialog */}
      {console.log('Dialog render - confirmDialog state:', confirmDialog)}
      <Dialog
        open={confirmDialog.open}
        onClose={() => {
          console.log('Dialog close clicked');
          setConfirmDialog(prev => ({ ...prev, open: false }));
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {t('jobPlanner.duplicateRoutesFound') || 'Duplicate Routes Found'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t('jobPlanner.duplicateRoutesMessage') || 
              `The following routes already exist in today's plan:`
            }
          </DialogContentText>
          <Box sx={{ mt: 2, mb: 2 }}>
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
                  fontWeight: 'medium'
                }}
              >
                • {routeName}
              </Typography>
            ))}
          </Box>
          <DialogContentText>
            {t('jobPlanner.duplicateRoutesConfirmation') || 
              'Do you want to override these existing routes with the new ones?'
            }
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setConfirmDialog(prev => ({ ...prev, open: false }))}
            color="secondary"
          >
            {'Cancel'}
          </Button>
          <Button 
            onClick={confirmDialog.onConfirm}
            color="primary" 
            variant="contained"
          >
            {'Override'}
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
              `Are you sure you want to clear the ${clearTempRoutesDialog.routeCount} selected temporary route${clearTempRoutesDialog.routeCount === 1 ? '' : 's'}?`
            }
          </DialogContentText>
          <Box sx={{ mt: 2, mb: 2 }}>
            <Typography 
              variant="body2" 
              sx={{ 
                p: 2, 
                bgcolor: 'warning.light', 
                color: 'warning.contrastText',
                borderRadius: 1, 
                fontWeight: 'medium'
              }}
            >
              <span role="img" aria-label="warning">⚠️</span> {t('jobPlanner.clearTempRoutesWarning') || 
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
            {t('jobPlanner.executeConfirmMessage') || 'After executing routes, you will not be able to edit the plan. Are you sure you want to proceed?'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={handleCancelExecuteConfirmation}
            color="inherit"
          >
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
              `Are you sure you want to delete the ${bulkDeleteDialog.routeCount} selected permanent route${bulkDeleteDialog.routeCount === 1 ? '' : 's'}?`
            }
          </DialogContentText>
          <Box sx={{ mt: 2, mb: 2 }}>
            <Typography 
              variant="body2" 
              sx={{ 
                p: 2, 
                bgcolor: 'error.light', 
                color: 'error.contrastText',
                borderRadius: 1, 
                fontWeight: 'medium'
              }}
            >
              <span role="img" aria-label="warning">⚠️</span> {t('jobPlanner.bulkDeleteWarning') || 
                'This action cannot be undone. The selected permanent routes and all their associated data will be permanently deleted.'}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={handleCloseBulkDeleteDialog}
            color="secondary"
          >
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
