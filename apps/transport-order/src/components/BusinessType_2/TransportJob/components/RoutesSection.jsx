import React, { useRef, useState, useEffect } from 'react';
import { Grid, Typography, Paper, Box, Button, IconButton, Tooltip, Chip } from '@mui/material';
import { ChevronLeft, ChevronRight, CalendarToday } from '@mui/icons-material';
import { StatusIndicators, GenericSearch, PaginationComponent, SplitButton } from '@tms/shared';
import RouteCard from './RouteCard';
import AddRouteModal from './AddRouteModal';
import { Calendar } from 'primereact/calendar';
import { useTranslation } from 'react-i18next';
import { useFormik } from 'formik';
import { updateTransportOrdersOfRoutes } from '../../../../services/CaravanFreshType/RouteService';

// Add inline styles to override PrimeReact calendar defaults
const calendarGlobalStyles = `
  .p-datepicker {
    font-size: 0.7rem !important;
  }
  .p-datepicker table {
    font-size: 0.7rem !important;
    margin: 0 !important;
  }
  .p-datepicker table th {
    padding: 0.2rem !important;
  }
  .p-datepicker table td {
    padding: 0 !important;
  }
  .p-datepicker table td > span {
    width: 1.5rem !important;
    height: 1.5rem !important;
  }
  .p-datepicker .p-datepicker-header {
    padding: 0.2rem !important;
  }
  .p-datepicker .p-month-picker .p-monthpicker-month,
  .p-datepicker .p-yearpicker .p-yearpicker-year {
    font-size: 0.7rem !important;
    padding: 0.2rem !important;
  }
  @keyframes calendarFadeIn {
    from { opacity: 0; transform: translateY(-5px) scale(0.75); }
    to { opacity: 1; transform: translateY(0) scale(0.75); }
  }
`;

export default function RoutesSection({
  routes,
  onRemoveTransportOrder,
  onRouteCreated,
  onDeleteRoute,
  onShowSnackbar,
  onRestoreInitialState, // Add this prop to handle restoration from parent
  selectedDate,
  navigateDate,
  formatDate,
  availableTransportOrders
}) {
  const { t } = useTranslation('transportOrder');
  const [selectedStatus, setSelectedStatus] = useState('Morning');
  const calendarRef = useRef(null);
  const [dateRange, setDateRange] = useState(null);
  const containerRef = useRef(null);
  const [width, setWidth] = useState(272);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [routeSearch, setRouteSearch] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Track initial routes data and modifications
  const [initialRoutesData, setInitialRoutesData] = useState(null);
  const [hasModifications, setHasModifications] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  
  // Reference for the date picker container
  const datePickerRef = useRef(null);
  
  // Add global styles for calendar
  useEffect(() => {
    // Add global styles
    const styleEl = document.createElement('style');
    styleEl.innerHTML = calendarGlobalStyles;
    document.head.appendChild(styleEl);
    
    return () => {
      // Clean up styles when component unmounts
      document.head.removeChild(styleEl);
    };
  }, []);

  const statuses = [
    { status: t('jobPlanner.all'), count: 10 },
    { status: t('jobPlanner.large'), count: 5 },
    { status: t('jobPlanner.medium'), count: 2 },
    { status: t('jobPlanner.small'), count: 3 },
  ];


  // Initialize and track initial routes data
  useEffect(() => {
    if (routes && routes.length > 0) {
      const routesSnapshot = routes.map(route => ({
        routeId: route.id || route.routeId,
        transportIds: route.transportIds || route.transportOrderDTOS?.map(transportOrder => transportOrder.id) || []
      }));
      
      // Only set initial data if it hasn't been set yet
      if (!initialRoutesData) {
        setInitialRoutesData(JSON.parse(JSON.stringify(routesSnapshot)));
      }
    }
  }, [routes, initialRoutesData]);

  // Check for modifications whenever routes change
  useEffect(() => {
    if (initialRoutesData && routes) {
      const currentRoutesData = routes.map(route => ({
        routeId: route.id || route.routeId,
        transportIds: route.transportIds || route.transportOrderDTOS?.map(transportOrder => transportOrder.id) || []
      }));

      const hasChanges = checkForModifications(initialRoutesData, currentRoutesData);
      setHasModifications(hasChanges);
    }
  }, [routes, initialRoutesData]);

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

  const handleStatusClick = (shift) => {
    setSelectedStatus(shift);
  };

  const handleDateRangeChange = (e) => {
    setDateRange(e.value);
    if (e.value && e.value[0] && e.value[1] && calendarRef.current) {
      calendarRef.current.hide();
    }
  };

  // Handle date selection from calendar
  const handleDateSelection = (date) => {
    // Close the date picker
    setShowDatePicker(false);
    
    // Call the parent component's navigateDate function with the specific date
    if (date) {
      navigateDate(null, date);
    }
  };

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const width = containerRef.current.offsetWidth;
        if (width < 520) {
          setWidth(400);
        } else if (width < 645) {
          setWidth(250);
        } else if (width < 900) {
          setWidth(300);
        } else if (width < 1200) {
          setWidth(250);
        } else {
          setWidth(270);
        }
      }
    };

    const resizeObserver = new ResizeObserver(updateWidth);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Initial calculation
    updateWidth();

    return () => {
      if (containerRef.current) {
        resizeObserver.unobserve(containerRef.current);
      }
    };
  }, []);

  // Handle route execution
  const handleExecuteClick = () => {
    // Add the execution logic here
    onShowSnackbar?.({
      open: true,
      message: t('Execute') || 'Routes executed successfully!',
      severity: 'success',
    });
  };

  const handleDeleteRoute = (route) => {
    // Call the parent component's delete handler
    onDeleteRoute?.(route);
  };

  // Handle clearing changes and restoring initial state
  const handleClearChanges = () => {
    if (initialRoutesData && onRestoreInitialState) {
      onRestoreInitialState(initialRoutesData);
      setHasModifications(false);
      
      // Show info snackbar
      onShowSnackbar?.({
        open: true,
        message: t('jobPlanner.changesCleared') || 'Changes cleared. Routes restored to initial state.',
        severity: 'info',
      });
    }
  };

  const formik = useFormik({
    initialValues: {
      routes: []
    },
    onSubmit: async (values) => {
      try {
        console.log('Updating all routes with payload:', values);

        await updateTransportOrdersOfRoutes(values.routes);

        // Update initial data to current state after successful update
        const updatedInitialData = routes.map(route => ({
          routeId: route.id || route.routeId,
          transportIds: route.transportIds || route.transportOrderDTOS?.map(transportOrder => transportOrder.id) || []
        }));
        setInitialRoutesData(JSON.parse(JSON.stringify(updatedInitialData)));
        setHasModifications(false);

        // Show success snackbar
        onShowSnackbar?.({
          open: true,
          message: t('jobPlanner.updateAllRoutesSuccess') || 'All routes updated successfully!',
          severity: 'success',
        });

      } catch (error) {
        console.error('Error updating routes:', error);
        
        // Show error snackbar
        onShowSnackbar?.({
          open: true,
          message: t('jobPlanner.updateAllRoutesError') || 'Failed to update routes. Please try again.',
          severity: 'error',
        });
      }
    },
  });

  // Prepare the payload based on current routes
  const prepareRoutesPayload = () => {
    console.log('Preparing routes payload from:', routes);
    const routesPayload = routes.map(route => ({
      routeId: route.id || route.routeId,
      transportIds: route.transportIds || route.transportOrderDTOS?.map(transportOrder => transportOrder.id) || []
    }));

    formik.setFieldValue('routes', routesPayload);
    return routesPayload;
  };

  const handleUpdateAllRoutes = () => {
    const payload = prepareRoutesPayload();
    console.log('Prepared payload:', { routes: payload });

    // Submit the form with the prepared payload
    formik.setFieldValue('routes', payload);
    formik.submitForm();
  };

  // Get route name helper
  const getRouteName = (route) => route.name || route.routeName || `Route ${route.id}`;

  // Filter routes by route name
  const filteredRoutes = React.useMemo(() => {
    const term = (routeSearch || '').toLowerCase().trim();
    if (!term) return routes;
    return (routes || []).filter(r => getRouteName(r).toLowerCase().includes(term));
  }, [routes, routeSearch]);

  // Paginate filtered routes
  const visibleRoutes = React.useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredRoutes.slice(startIndex, endIndex);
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
  
  // Handle click outside date picker to close it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target) && 
          !event.target.closest('button[data-calendar-trigger="true"]')) {
        setShowDatePicker(false);
      }
    };
    
    if (showDatePicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDatePicker]);

  return (
    <Paper elevation={2} sx={{ flex: 2.2, p: 2 }} ref={containerRef}>
      <Box display={'flex'} sx={{ mb: 2 }} justifyContent={'space-between'}>
        <Box display={'flex'} alignItems={'center'}>
          <Typography fontWeight={600} mr={2}>
            {t('jobPlanner.planYourRoute')}
          </Typography>
          {/* <StatusIndicators
            statuses={statuses}
            selectedStatus={selectedStatus}
            handleStatusClick={handleStatusClick}
          /> */}
        </Box>
        <Box sx={{ width: { xs: '70%', md: 'auto' }, display: 'flex', gap: 1, alignItems: 'center' }}>
          {/* Date Filter - Next to search bar */}
          <Box sx={{ 
            bgcolor: 'white',
            borderRadius: 1.5,
            boxShadow: 1,
            border: '1px solid',
            borderColor: 'grey.200',
            overflow: 'visible', // Changed from 'hidden' to allow calendar to show
            transition: 'all 0.3s ease',
            position: 'relative', // Added for positioning the date picker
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
              bgcolor: 'grey.50',
              position: 'relative',  // Ensure this has relative positioning
              zIndex: 2  // Increased z-index to ensure proper stacking
            }}>
              <Tooltip title="Select date">
                <IconButton
                  onClick={() => setShowDatePicker(!showDatePicker)}
                  size="small"
                  data-calendar-trigger="true"
                  sx={{ 
                    color: 'primary.main', 
                    p: 0,
                    position: 'relative' // Add positioning context
                  }}
                >
                  <CalendarToday sx={{ color: 'primary.main', fontSize: 16 }} />
                  {/* Date Picker Popover - Moved directly inside the button for better positioning */}
                  {showDatePicker && (
                    <div 
                      ref={datePickerRef}
                      style={{
                        position: 'absolute',
                        top: '24px',
                        left: '-100px',  // Adjusted for the larger size
                        zIndex: 1200,
                        boxShadow: '0px 5px 15px rgba(0,0,0,0.2)',
                        borderRadius: '4px',
                        overflow: 'hidden',
                        backgroundColor: 'white',
                        transform: 'scale(0.75)', // Increased from 0.65 to 0.75 for a larger size
                        transformOrigin: 'top center',
                        animation: 'calendarFadeIn 0.2s ease-in-out'
                      }}>
                      <Calendar 
                        value={selectedDate} 
                        onChange={(e) => handleDateSelection(e.value)} 
                        inline
                        showButtonBar={false}
                        dateFormat="MM/dd/yy"
                        style={{ 
                          width: '280px', // Increased width to match the larger scale
                          fontSize: '0.75rem', // Slightly larger font size
                          padding: '0'
                        }}
                      />
                    </div>
                  )}
                </IconButton>
              </Tooltip>
              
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
                <Tooltip title="Previous Day (←)">
                  <IconButton 
                    onClick={() => navigateDate('left')}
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
                  {formatDate(selectedDate)}
                </Typography>
                
                <Tooltip title="Next Day (→)">
                  <IconButton 
                    onClick={() => navigateDate('right')}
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
            </Box>
          </Box>
          
          {/* Route search */}
          <Box sx={{ width: { xs: 160, md: 220 } }}>
            <GenericSearch
              placeholder={t('jobPlanner.searchRoutes') || 'Search routes...'}
              value={routeSearch}
              onSearch={setRouteSearch}
              isMobile={false}
            />
          </Box>
          {/* Clear Changes Button - temporarily hidden/commented out */}
          {/* {hasModifications && (
            <Button
              variant="outlined"
              color="secondary"
              onClick={handleClearChanges}
              sx={{
                minWidth: '100px',
                fontSize: { xs: "8px", md: "11px" },
                py: { xs: 0.5, md: 1 }
              }}
            >
              {t('jobPlanner.clearChanges') || 'Clear Changes'}
            </Button>
          )} */}
          
          <Button
            variant="contained"
            color="primary"
            onClick={handleUpdateAllRoutes}
            disabled={!hasModifications} // Enable only when there are modifications
            sx={{
              minWidth: '140px',
              fontSize: { xs: "9px", md: "12px" },
              opacity: hasModifications ? 1 : 0.6 // Visual indication of disabled state
            }}
          >
            {t('jobPlanner.updateAllRoutes') || 'Update all routes'}
          </Button>
          
          <SplitButton
            label={t('jobPlanner.createRoute') || 'Create Route'}
            onLabelClick={() => setIsModalOpen(true)}
            showDropdown={true}
            onExecute={handleExecuteClick}
            executeLabel={ 'Execute'}
          />
        </Box>
      </Box>

      <Grid container spacing={2} sx={{ minHeight: { lg: '50vh', md: '60vh' } }}>
        {visibleRoutes.map((route) => (
          <Grid item xs={12} sm={6} md={4} lg={4} key={route.id}>
            <RouteCard
              route={route}
              onRemoveTransportOrder={onRemoveTransportOrder}
              onDeleteRoute={handleDeleteRoute}
              onShowSnackbar={onShowSnackbar}
              width={width}
            />
          </Grid>
        ))}
      </Grid>

      {/* Pagination Section */}
      {filteredRoutes.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <PaginationComponent
            totalItems={filteredRoutes.length}
            pageSize={pageSize}
            currentPage={currentPage}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            pageSizeOptions={[3, 6, 9, 12, 18]}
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
    </Paper>
  );
}
