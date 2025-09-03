// src/App.jsx
import React, { useState, useMemo, useEffect } from 'react';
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
} from '@mui/material';
import { ChevronLeft, ChevronRight, CalendarToday } from '@mui/icons-material';
import { vehicles } from './data'; // Remove outlets from this import
import OutletsSection from './components/OutletsSection';
import RoutesSection from './components/RoutesSection';
import { StatusIndicators, SnackbarComponentMUI } from '@tms/shared';
import { useTranslation } from 'react-i18next';
import { deleteRoute, getAllOutlets, getAllRoutes } from '../../../services/CaravanFreshType/RouteService';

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
  // Initialize routes and outlets as empty arrays, will be populated via API or fallback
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
  const [dateFilterType, setDateFilterType] = useState('future'); // 'all', 'future', 'today', 'past'

  const shiftStatuses = [
    { status: t('jobPlanner.morning') },
    { status: t('jobPlanner.night') },
  ];

  const handleShiftClick = (shift) => {
    setSelectedShift(shift);
  };

  // Date filter navigation functions
  const navigateFilter = (direction) => {
    const filterOptions = ['all', 'future', 'today', 'past'];
    const currentIndex = filterOptions.indexOf(dateFilterType);
    
    if (direction === 'left') {
      const newIndex = currentIndex === 0 ? filterOptions.length - 1 : currentIndex - 1;
      setDateFilterType(filterOptions[newIndex]);
    } else {
      const newIndex = currentIndex === filterOptions.length - 1 ? 0 : currentIndex + 1;
      setDateFilterType(filterOptions[newIndex]);
    }
  };

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === 'ArrowLeft') {
        navigateFilter('left');
      } else if (event.key === 'ArrowRight') {
        navigateFilter('right');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [dateFilterType]);

  const getFilterLabel = (type) => {
    switch (type) {
      case 'all': return 'All Orders';
      case 'future': return 'Upcoming';
      case 'today': return 'Today';
      case 'past': return 'Completed';
      default: return 'All Orders';
    }
  };

  // Filter transport orders based on date filter
  const filterTransportOrdersByDate = (transportOrders) => {
    if (dateFilterType === 'all') return transportOrders;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return transportOrders.filter(order => {
      if (!order.deliveryDateFrom) return false;
      
      const deliveryDate = new Date(order.deliveryDateFrom);
      deliveryDate.setHours(0, 0, 0, 0);
      
      switch (dateFilterType) {
        case 'future':
          return deliveryDate > today;
        case 'today':
          return deliveryDate.getTime() === today.getTime();
        case 'past':
          return deliveryDate < today;
        default:
          return true;
      }
    });
  };

  // Helper function to get branches from route (handles both data structures)
  const getRouteBranches = (route) => {
    return route.branches || route.branchLocations || [];
  };

  // Helper function to get transport orders from route (handles both data structures)
  const getRouteTransportOrders = (route) => {
    return route.transportOrderDTOS || route.transportOrders || [];
  };

  // Helper function to get route name (handles both data structures)
  const getRouteName = (route) => {
    return route.name || route.routeName || `Route ${route.id}`;
  };

  // Get all transport orders from all outlets
  const allTransportOrders = useMemo(() => {
    return outlets.flatMap(outlet => outlet.transportOrderDTOS || []);
  }, [outlets]);

  // Calculate available transport orders (not assigned to any route) with date filtering
  const availableTransportOrders = useMemo(() => {
    const assignedTransportOrderIds = routes.flatMap(route => 
      getRouteTransportOrders(route).map(transportOrder => transportOrder.id)
    );
    
    const unassignedOrders = allTransportOrders.filter(transportOrder => 
      !assignedTransportOrderIds.includes(transportOrder.id)
    );
    
    // Apply date filter
    return filterTransportOrdersByDate(unassignedOrders);
  }, [routes, allTransportOrders, dateFilterType]);

  // Filter routes to show only those with transport orders for the selected date
  const filteredRoutes = useMemo(() => {
    if (dateFilterType === 'all') return routes;
    
    return routes.map(route => {
      const routeTransportOrders = getRouteTransportOrders(route);
      const filteredTransportOrders = filterTransportOrdersByDate(routeTransportOrders);
      
      return {
        ...route,
        transportOrderDTOS: filteredTransportOrders,
        transportIds: filteredTransportOrders.map(to => to.id)
      };
    }).filter(route => getRouteTransportOrders(route).length > 0);
  }, [routes, dateFilterType]);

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
  
      // Find target route
      const targetRoute = routes.find(route => route.id === routeId);
  
      // If source and target are the same route, don't do anything
      if (sourceRoute && targetRoute && sourceRoute.id === targetRoute.id) {
        setActiveId(null);
        return;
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
          if (r.id === routeId) {
            // Add to target route
            const currentTransportOrders = getRouteTransportOrders(r);
            const updatedTransportOrders = [...currentTransportOrders, transportOrder];
            const updatedTransportIds = updatedTransportOrders.map(to => to.id);
            
            return {
              ...r,
              transportOrderDTOS: updatedTransportOrders,
              transportIds: updatedTransportIds
            };
          }
          // Handle source route removal if moving from another route
          else if (sourceRoute && r.id === sourceRoute.id) {
            const currentTransportOrders = getRouteTransportOrders(r);
            const updatedTransportOrders = currentTransportOrders.filter((to) => to.id !== transportOrder.id);
            const updatedTransportIds = updatedTransportOrders.map(to => to.id);
            
            return {
              ...r,
              transportOrderDTOS: updatedTransportOrders,
              transportIds: updatedTransportIds
            };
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
        const operationType = sourceRoute ? 'moved' : 'added';
        const sourceInfo = sourceRoute ? ` from ${getRouteName(sourceRoute)}` : '';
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
    const route = routes.find((r) => r.id === routeId);
    const routeTransportOrders = getRouteTransportOrders(route);
    const transportOrder = routeTransportOrders?.find((to) => to.id === transportOrderId);
  
    setRoutes((prev) =>
      prev.map((r) => {
        if (r.id === routeId) {
          const currentTransportOrders = getRouteTransportOrders(r);
          const updatedTransportOrders = currentTransportOrders.filter((to) => to.id !== transportOrderId);
          const updatedTransportIds = updatedTransportOrders.map(to => to.id);
          
          return {
            ...r,
            transportOrderDTOS: updatedTransportOrders,
            transportIds: updatedTransportIds
          };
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
        const routesData = await getAllRoutes();
        setRoutes(routesData.content || routesData);
        setApiFailures(prev => ({ ...prev, routes: false }));
      } catch (error) {
        console.error('Failed to fetch routes, falling back to vehicles:', error);
        // Fallback to vehicles data if API call fails
        setRoutes(vehicles);
        setApiFailures(prev => ({ ...prev, routes: true }));
        setSnackbar({
          open: true,
          message: t('jobPlanner.routesApiError') || 'Failed to load routes from server, using default data',
          severity: 'warning',
        });
      } finally {
        setRoutesLoading(false);
      }
    };

    fetchRoutes();
  }, []); // Empty dependency array - only run on mount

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
        console.error('Failed to fetch outlets, falling back to default data:', error);
        // Fallback to outlets data from file if API call fails
        const { outlets: fallbackOutlets } = await import('./data');
        setOutlets(fallbackOutlets);
        setApiFailures(prev => ({ ...prev, outlets: true }));
        setSnackbar(prev => ({
          open: true,
          message: prev.open
            ? `${prev.message}. Also failed to load outlets from server, using default data`
            : t('jobPlanner.outletsApiError') || 'Failed to load outlets from server, using default data',
          severity: 'warning',
        }));
      } finally {
        setOutletsLoading(false);
      }
    };

    fetchOutlets();
  }, []); // Empty dependency array - only run on mount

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

  // Show fallback component if either API failed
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
              ? t('jobPlanner.bothApisFailedMessage') || 'Both routes and outlets services are currently unavailable. Please try again later.'
              : apiFailures.routes
              ? t('jobPlanner.routesApiFailedMessage') || 'Routes service is currently unavailable. Please try again later.'
              : t('jobPlanner.outletsApiFailedMessage') || 'Outlets service is currently unavailable. Please try again later.'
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
            <button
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
            </button>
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
          {/* Ultra-Compact Date Filter - Top Right Corner */}
          <Box sx={{ 
            position: 'absolute',
            top: 8,
            right: 8,
            zIndex: 10,
            bgcolor: 'white',
            borderRadius: 1.5,
            boxShadow: 1,
            border: '1px solid',
            borderColor: 'grey.200',
            overflow: 'hidden',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: 3,
              transform: 'translateY(-1px)'
            }
          }}>
            {/* Compact Single Row Design */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 0.5,
              p: 1,
              bgcolor: 'grey.50'
            }}>
              <CalendarToday sx={{ color: 'primary.main', fontSize: 16 }} />
              
              {/* Current filter with navigation */}
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 0.25,
                bgcolor: 'white',
                px: 1,
                py: 0.25,
                borderRadius: 1.5,
                border: '1px solid',
                borderColor: 'primary.main',
                minWidth: 80,
                justifyContent: 'center'
              }}>
                <Tooltip title="Previous Filter (←)">
                  <IconButton 
                    onClick={() => navigateFilter('left')}
                    size="small"
                    sx={{ 
                      color: 'primary.main',
                      p: 0.25,
                      minWidth: 20,
                      height: 20,
                      '&:hover': { bgcolor: 'primary.50' }
                    }}
                  >
                    <ChevronLeft sx={{ fontSize: 14 }} />
                  </IconButton>
                </Tooltip>
                
                <Typography variant="caption" fontWeight="600" color="primary.main" sx={{ px: 0.5, fontSize: '0.7rem' }}>
                  {getFilterLabel(dateFilterType)}
                </Typography>
                
                <Tooltip title="Next Filter (→)">
                  <IconButton 
                    onClick={() => navigateFilter('right')}
                    size="small"
                    sx={{ 
                      color: 'primary.main',
                      p: 0.25,
                      minWidth: 20,
                      height: 20,
                      '&:hover': { bgcolor: 'primary.50' }
                    }}
                  >
                    <ChevronRight sx={{ fontSize: 14 }} />
                  </IconButton>
                </Tooltip>
              </Box>
              
              {/* Quick stats */}
              <Chip 
                label={availableTransportOrders.length}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ 
                  fontWeight: 600,
                  fontSize: '0.65rem',
                  height: 18,
                  minWidth: 20,
                  px: 0.5
                }}
              />
              
              {/* Quick Filter Buttons - Horizontal */}
              <Box sx={{ display: 'flex', gap: 0.25 }}>
                {['all', 'future', 'today', 'past'].map((type) => (
                  <Chip
                    key={type}
                    label={type === 'all' ? 'A' : type === 'future' ? 'F' : type === 'today' ? 'T' : 'C'}
                    onClick={() => setDateFilterType(type)}
                    variant={dateFilterType === type ? 'filled' : 'outlined'}
                    color={dateFilterType === type ? 'primary' : 'default'}
                    size="small"
                    sx={{ 
                      cursor: 'pointer',
                      fontWeight: dateFilterType === type ? 'bold' : 'normal',
                      transition: 'all 0.2s ease',
                      fontSize: '0.65rem',
                      height: 18,
                      minWidth: 20,
                      px: 0.5,
                      '&:hover': {
                        transform: 'translateY(-1px)',
                        boxShadow: 1
                      }
                    }}
                  />
                ))}
              </Box>
            </Box>
          </Box>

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
                <span>🚚</span>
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
