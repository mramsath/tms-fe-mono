import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { DndContext, DragOverlay } from '@dnd-kit/core';
import {
  Box,
  Typography,
  Paper,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Chip,
} from '@mui/material';
// import { vehicles } from './data'; // Commented out - no longer using dummy data
import OutletsSection from './components/OutletsSection';
import RoutesSection from './components/RoutesSection';
import { StatusIndicators, SnackbarComponentMUI } from '@tms/shared';
import { useTranslation } from 'react-i18next';
import { deleteRoute, getAllOutlets, getAllRouteSchedules } from '../../../services/CaravanFreshType/RouteService';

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

export default function TransportJobPage() {
  const { t } = useTranslation('transportOrder');
  // Initialize routes and outlets as empty arrays, will be populated via API only
  const [routes, setRoutes] = useState([]);
  const [outlets, setOutlets] = useState([]);
  const [routesLoading, setRoutesLoading] = useState(true);
  const [outletsLoading, setOutletsLoading] = useState(true);
  const [apiFailures, setApiFailures] = useState({
    routes: false,
    outlets: false
  });
  const [activeId, setActiveId] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'error',
  });
  const [selectedShift, setSelectedShift] = useState('Morning');
  
  // Date filter state
  const [selectedDate, setSelectedDate] = useState(new Date()); // Current selected date
  
  const shiftStatuses = [
    { status: t('jobPlanner.morning') },
    { status: t('jobPlanner.night') },
  ];
  
  // Date filter navigation functions
  const navigateDate = useCallback((direction, customDate) => {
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
  }, [selectedDate]);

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


  // const handleShiftClick = (shift) => {
  //   setSelectedShift(shift);
  // };
  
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
        day: 'numeric'
      });
    }
  };

  // Filter transport orders based on selected date
  const filterTransportOrdersByDate = useCallback((transportOrders) => {
    const selectedDateStart = new Date(selectedDate);
    selectedDateStart.setHours(0, 0, 0, 0);
    
    const selectedDateEnd = new Date(selectedDate);
    selectedDateEnd.setHours(23, 59, 59, 999);
    
    return transportOrders.filter(order => {
      if (!order.deliveryDateFrom) return false;
      
      const deliveryDate = new Date(order.deliveryDateFrom);
      return deliveryDate >= selectedDateStart && deliveryDate <= selectedDateEnd;
    });
  }, [selectedDate]);

  const handleShiftClick = (shift) => {
    setSelectedShift(shift);
  };

  // Helper function to get branches from route (handles both data structures)
  const getRouteBranches = (route) => {
    return route.branches || route.branchLocations || [];
  };

  // Helper function to get transport orders from route (handles both data structures including getAllRouteSchedules)
  const getRouteTransportOrders = (route) => {
    // From getAllRouteSchedules API response: transportJobDTO.transportOrders
    return route.transportJobDTO?.transportOrders || 
           route.transportOrderDTOS || 
           route.transportOrders || 
           [];
  };

  // Helper function to get route name (handles both data structures including getAllRouteSchedules)
  const getRouteName = (route) => {
    // From getAllRouteSchedules API response: routeDTO.routeName
    return route.routeDTO?.routeName || 
           route.name || 
           route.routeName || 
           `Route ${route.id}`;
  };

  // Get all transport orders from all outlets
  const allTransportOrders = useMemo(() => {
    return outlets.flatMap(outlet => outlet.transportOrderDTOS || []);
  }, [outlets]);

  // Calculate available transport orders (not assigned to any route) with date filtering
  const availableTransportOrders = useMemo(() => {
    // First filter by date
    const dateFilteredOrders = filterTransportOrdersByDate(allTransportOrders);
    
    // Then filter out orders already assigned to routes
    const assignedTransportOrderIds = routes.flatMap(route => 
      getRouteTransportOrders(route).map(transportOrder => transportOrder.id)
    );
    
    return dateFilteredOrders.filter(transportOrder => 
      !assignedTransportOrderIds.includes(transportOrder.id)
    );
  }, [routes, allTransportOrders, filterTransportOrdersByDate]);

  // Use all routes without date filtering
  const filteredRoutes = useMemo(() => {
    console.log('TransportJobPage - filteredRoutes calculation, routes state:', routes);
    console.log('TransportJobPage - routes length:', Array.isArray(routes) ? routes.length : 'Not an array');
    return routes;
    // return routes.filter(route => {
    //   // If the route has transportOrders, check if any match the selected date
    //   const routeTransportOrders = getRouteTransportOrders(route);
    //   if (routeTransportOrders.length === 0) return false;
      
    //   // Check if any transport order matches the selected date
    //   return routeTransportOrders.some(order => {
    //     if (!order.deliveryDateFrom) return false;
        
    //     const selectedDateStart = new Date(selectedDate);
    //     selectedDateStart.setHours(0, 0, 0, 0);
        
    //     const selectedDateEnd = new Date(selectedDate);
    //     selectedDateEnd.setHours(23, 59, 59, 999);
        
    //     const deliveryDate = new Date(order.deliveryDateFrom);
    //     return deliveryDate >= selectedDateStart && deliveryDate <= selectedDateEnd;
    //   });
    // });
  }, [routes]);

  const onDragStart = ({ active }) => {
    setActiveId(active.id);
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
      console.log('Dragging transport order:', transportOrder);
      const routeId = over.id;
  
      // Find source route (if moving from another route)
      const sourceRoute = routes.find(route => 
        getRouteTransportOrders(route).some(to => to.id === transportOrder.id)
      );
  
      // Find target route - handle both route.id and route.routeId
      const targetRoute = routes.find(route => {
        const currentRouteId = route.routeId || route.transportJobDTO?.routeId || route.transportJobDTO?.id || route.id;
        return currentRouteId === routeId;
      });
  
      // If source and target are the same route, don't do anything
      if (sourceRoute && targetRoute) {
        const sourceRouteId = sourceRoute.routeId || sourceRoute.transportJobDTO?.routeId || sourceRoute.transportJobDTO?.id || sourceRoute.id;
        const targetRouteId = targetRoute.routeId || targetRoute.transportJobDTO?.routeId || targetRoute.transportJobDTO?.id || targetRoute.id;
        if (sourceRouteId === targetRouteId) {
          setActiveId(null);
          return;
        }
      }
  
      // Check if transport order already exists in target route
      const targetTransportOrders = getRouteTransportOrders(targetRoute);
      const transportOrderExists = targetTransportOrders.some(to => to.id === transportOrder.id);
      
      if (transportOrderExists) {
        setSnackbar({
          open: true,
          message: `Transport order "${transportOrder.branchName}" is already in this route!`,
          severity: 'warning',
        });
        setActiveId(null);
        return;
      }
  
      // Update routes - either move from source route or add from outlets
      setRoutes((prev) =>
        prev.map((r) => {
          const currentRouteId = r.routeId || r.transportJobDTO?.routeId || r.transportJobDTO?.id || r.id;
          
          if (currentRouteId === routeId) {
            // Add to target route
            const currentTransportOrders = getRouteTransportOrders(r);
            const updatedTransportOrders = [...currentTransportOrders, transportOrder];
            const updatedTransportIds = updatedTransportOrders.map(to => to.id);
            
            // Handle both data structures
            if (r.transportJobDTO) {
              // For getAllRouteSchedules structure
              return {
                ...r,
                transportJobDTO: {
                  ...r.transportJobDTO,
                  transportOrders: updatedTransportOrders,
                },
                transportIds: updatedTransportIds
              };
            } else {
              // For regular route structure
              return {
                ...r,
                transportOrderDTOS: updatedTransportOrders,
                transportIds: updatedTransportIds
              };
            }
          }
          // Handle source route removal if moving from another route
          else if (sourceRoute) {
            const sourceRouteId = sourceRoute.routeId || sourceRoute.transportJobDTO?.routeId || sourceRoute.transportJobDTO?.id || sourceRoute.id;
            if (sourceRouteId === currentRouteId) {
              const currentTransportOrders = getRouteTransportOrders(r);
              const updatedTransportOrders = currentTransportOrders.filter((to) => to.id !== transportOrder.id);
              const updatedTransportIds = updatedTransportOrders.map(to => to.id);
              
              // Handle both data structures
              if (r.transportJobDTO) {
                // For getAllRouteSchedules structure
                return {
                  ...r,
                  transportJobDTO: {
                    ...r.transportJobDTO,
                    transportOrders: updatedTransportOrders,
                  },
                  transportIds: updatedTransportIds
                };
              } else {
                // For regular route structure
                return {
                  ...r,
                  transportOrderDTOS: updatedTransportOrders,
                  transportIds: updatedTransportIds
                };
              }
            }
          }
          return r;
        })
      );
  
      setSnackbar({
        open: true,
        message: `Transport order "${transportOrder.branchName}" assigned to route successfully!`,
        severity: 'success',
      });
    } else {
      setActiveId(null);
  
      if (!over) return;
  
      const routeId = over.id;
      const data = active.data.current;
  
      if (data?.type === 'branch') {
        const targetRoute = routes.find((r) => r.id === routeId);
  
        if (!targetRoute) {
          console.log('Target route not found:', routeId);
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
        const sourceRoute = routes.find(route =>
          getRouteBranches(route).some(branch => branch.id === data.branch.id)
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
              const updatedBranchIds = updatedBranches.map(branch => branch.id);
              
              return {
                ...r,
                branches: updatedBranches,
                branchIds: updatedBranchIds // Ensure branchIds is always updated
              };
            } else if (sourceRoute && r.id === sourceRoute.id) {
              // Remove from source route if this is a move operation
              const currentBranches = getRouteBranches(r);
              const updatedBranches = currentBranches.filter(b => b.id !== data.branch.id);
              
              // Update both branches and branchIds arrays
              const updatedBranchIds = updatedBranches.map(branch => branch.id);
              
              return {
                ...r,
                branches: updatedBranches,
                branchIds: updatedBranchIds // Ensure branchIds is always updated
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

  const removeBranch = (routeId, branchId) => {
    const route = routes.find((r) => r.id === routeId);
    const routeBranches = getRouteBranches(route);
    const branch = routeBranches?.find((b) => b.id === branchId);

    setRoutes((prev) =>
      prev.map((r) => {
        if (r.id === routeId) {
          const currentBranches = getRouteBranches(r);
          const updatedBranches = currentBranches.filter((b) => b.id !== branchId);
          
          // Update both branches and branchIds arrays
          const updatedBranchIds = updatedBranches.map(branch => branch.id);
          
          return {
            ...r,
            branches: updatedBranches,
            branchIds: updatedBranchIds // Ensure branchIds is always updated
          };
        }
        return r;
      })
    );

    if (branch) {
      setSnackbar({
        open: true,
        message: t('jobPlanner.removedFromRoute', { branch: branch.name }),
        severity: 'info',
      });
    }
  };

  const removeTransportOrder = (routeId, transportOrderId) => {
    const route = routes.find((r) => {
      const currentRouteId = r.routeId || r.transportJobDTO?.routeId || r.transportJobDTO?.id || r.id;
      return currentRouteId === routeId;
    });
    const routeTransportOrders = getRouteTransportOrders(route);
    const transportOrder = routeTransportOrders?.find((to) => to.id === transportOrderId);
  
    setRoutes((prev) =>
      prev.map((r) => {
        const currentRouteId = r.routeId || r.transportJobDTO?.routeId || r.transportJobDTO?.id || r.id;
        
        if (currentRouteId === routeId) {
          const currentTransportOrders = getRouteTransportOrders(r);
          const updatedTransportOrders = currentTransportOrders.filter((to) => to.id !== transportOrderId);
          const updatedTransportIds = updatedTransportOrders.map(to => to.id);
          
          // Handle both data structures
          if (r.transportJobDTO) {
            // For getAllRouteSchedules structure
            return {
              ...r,
              transportJobDTO: {
                ...r.transportJobDTO,
                transportOrders: updatedTransportOrders,
              },
              transportIds: updatedTransportIds
            };
          } else {
            // For regular route structure
            return {
              ...r,
              transportOrderDTOS: updatedTransportOrders,
              transportIds: updatedTransportIds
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
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Add this new function to handle route creation
  const handleRouteCreated = (newRoute) => {
    // Add the new route to the existing routes state
    setRoutes(prevRoutes => [...prevRoutes, newRoute]);
    
    // Show success message
    setSnackbar({
      open: true,
      message: t('jobPlanner.routeCreatedSuccessfully', { 
        routeName: newRoute.routeName || newRoute.name 
      }) || `Route "${newRoute.routeName || newRoute.name}" created successfully`,
      severity: 'success',
    });
  };

  // Add this function to handle snackbar from child components
  const handleShowSnackbar = (snackbarData) => {
    setSnackbar(snackbarData);
  };

  // Add this function to handle restoring initial state
  const handleRestoreInitialState = (initialRoutesData) => {
    // Restore routes based on initial routes data
    setRoutes(prevRoutes => {
      return prevRoutes.map(route => {
        const initialRoute = initialRoutesData.find(initial => initial.routeId === (route.id || route.routeId));
        
        if (initialRoute) {
          // Find all transport orders that should be in this route
          const targetTransportOrders = allTransportOrders.filter(to => 
            initialRoute.transportIds.includes(to.id)
          );
          
          return {
            ...route,
            transportOrderDTOS: targetTransportOrders,
            transportIds: initialRoute.transportIds
          };
        }
        
        return route;
      });
    });
  };



  // Find the active dragging item for overlay
  const activeTransportOrder = activeId
    ? allTransportOrders.find((transportOrder) => `transportOrder-${transportOrder.id}` === activeId)
    : null;

  // Fetch routes on component mount
  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        setRoutesLoading(true);
        // Use getAllRouteSchedules to get route data with vehicle and driver information
        const routeSchedulesData = await getAllRouteSchedules();
        console.log('Fetched route schedules:', routeSchedulesData);
        console.log('Route schedules data type:', typeof routeSchedulesData);
        console.log('Route schedules data content:', routeSchedulesData.content);
        console.log('Route schedules data length:', Array.isArray(routeSchedulesData) ? routeSchedulesData.length : 'Not an array');
        
        // Handle both direct array response and paginated response
        let routesArray;
        if (Array.isArray(routeSchedulesData)) {
          routesArray = routeSchedulesData;
        } else if (routeSchedulesData && routeSchedulesData.content) {
          routesArray = routeSchedulesData.content;
        } else if (routeSchedulesData && Array.isArray(routeSchedulesData.data)) {
          routesArray = routeSchedulesData.data;
        } else {
          routesArray = [];
        }
        
        console.log('Routes array to set:', routesArray);
        console.log('Routes array length:', Array.isArray(routesArray) ? routesArray.length : 'Not an array');
        
        setRoutes(routesArray);
        setApiFailures(prev => ({ ...prev, routes: false }));
      } catch (error) {
        console.error('Failed to fetch route schedules:', error);
        // Comment out fallback to vehicles data - show error instead
        // setRoutes(vehicles);
        setApiFailures(prev => ({ ...prev, routes: true }));
        setSnackbar({
          open: true,
          message: t('jobPlanner.routesApiError') || 'Failed to load routes from server. Please check your connection and try again.',
          severity: 'error',
        });
      } finally {
        setRoutesLoading(false);
      }
    };

    fetchRoutes();
  }, [t]); // Include t dependency

  // Fetch outlets on component mount (separate useEffect)
  useEffect(() => {
    const fetchOutlets = async () => {
      try {
        setOutletsLoading(true);
        const outletsData = await getAllOutlets();
        console.log('Fetched outlets:', outletsData);
        setOutlets(outletsData.content || outletsData);
        setApiFailures(prev => ({ ...prev, outlets: false }));
      } catch (error) {
        console.error('Failed to fetch outlets:', error);
        // Comment out fallback to outlets data from file - show error instead
        // const { outlets: fallbackOutlets } = await import('./data');
        // setOutlets(fallbackOutlets);
        setApiFailures(prev => ({ ...prev, outlets: true }));
        setSnackbar(prev => ({
          open: true,
          message: prev.open
            ? `${prev.message}. Also failed to load outlets from server. Please check your connection and try again.`
            : t('jobPlanner.outletsApiError') || 'Failed to load outlets from server. Please check your connection and try again.',
          severity: 'error',
        }));
      } finally {
        setOutletsLoading(false);
      }
    };

    fetchOutlets();
  }, [t]); // Include t dependency

  // Check if either API failed
  const hasApiFailures = apiFailures.routes || apiFailures.outlets;

  // Show loading state while fetching both routes and outlets
  const isLoading = routesLoading || outletsLoading;

  if (isLoading) {
    const loadingMessages = [];
    if (routesLoading) loadingMessages.push('routes');
    if (outletsLoading) loadingMessages.push('outlets');

    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '85vh',
          }}
        >
          <Typography>Loading {loadingMessages.join(' and ')}...</Typography>
        </Box>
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
              ? t('jobPlanner.bothApisFailedMessage') || 'Both routes and outlets services are currently unavailable. Please check your connection and try again.'
              : apiFailures.routes
              ? t('jobPlanner.routesApiFailedMessage') || 'Routes service is currently unavailable. Please check your connection and try again.'
              : t('jobPlanner.outletsApiFailedMessage') || 'Outlets service is currently unavailable. Please check your connection and try again.'
            }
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
      console.log('Deleting route:', route);
      await deleteRoute(route.id);
      
      // Update the routes state by removing the deleted route
      setRoutes(prevRoutes => prevRoutes.filter(r => r.id !== route.id));
      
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
            p: 2,
            gap: 2,
            height: { lg: '85vh', md: '90vh' },
            bgcolor: '#f7f7f7',
            position: 'relative',
          }}
        >

          {/* Main Content */}
          <Box display={'flex'} gap={2} flex={1} sx={{ pt: 6 }}>
            {/* Left Panel: Outlets with Transport Orders */}
            <Box display={'flex'} flexDirection={'column'}>
              <Box sx={{ mb: 2 }}>
                <StatusIndicators
                  statuses={shiftStatuses}
                  selectedStatus={selectedShift}
                  handleStatusClick={handleShiftClick}
                />
              </Box>

              <OutletsSection
                outlets={outlets}
                availableTransportOrders={availableTransportOrders}
              />
            </Box>

            {/* Right Panel: Vehicle Routes */}
            <RoutesSection 
              routes={filteredRoutes} 
              onRemoveBranch={removeBranch} 
              onDeleteRoute={handleDeleteRoute}
              onRouteCreated={handleRouteCreated}
              onRemoveTransportOrder={removeTransportOrder}
              onShowSnackbar={handleShowSnackbar}
              onRestoreInitialState={handleRestoreInitialState}
              selectedDate={selectedDate}
              navigateDate={navigateDate}
              formatDate={formatDate}
              availableTransportOrders={availableTransportOrders}
              onDateChange={setSelectedDate}
             
            />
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
                <span role="img" aria-label="truck">🚚</span>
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