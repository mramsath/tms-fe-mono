import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Grid, Typography, Paper, Box, Button, IconButton, Tooltip, Popover, CircularProgress, Backdrop, Checkbox, FormControlLabel } from '@mui/material';
import { ChevronLeft, ChevronRight, CalendarToday } from '@mui/icons-material';
import { GenericSearch, PaginationComponent, SplitButton } from '@tms/shared';
import RouteCard from './RouteCard';
import AddRouteModal from './AddRouteModal';
import { Calendar } from 'primereact/calendar';
import { useTranslation } from 'react-i18next';
import { createRouteSchedule, createRouteScheduleTemplates, bulkUpdateRouteSchedules } from '../../../../services/CaravanFreshType/RouteService';
import { formatDateForAPI } from '../../../../utils/dateUtils';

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
}) {
  const { t } = useTranslation('transportOrder');
  const containerRef = useRef(null);
  const [width, setWidth] = useState(272);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [routeSearch, setRouteSearch] = useState('');
  
  // Track initial routes data and modifications
  const [initialRoutesData, setInitialRoutesData] = useState(null);
  const [hasModifications, setHasModifications] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  
  // Calendar popover state
  const [anchorEl, setAnchorEl] = useState(null);
  

  const [selectedScheduleIds, setSelectedScheduleIds] = useState(new Set());
  
  // Helper function to get schedule ID from route
  const getScheduleId = (route) => {
    return route.id || route.scheduleId || null;
  };

  // Helper function to check if date is today
  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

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
  
  // Clear selection when date changes
  useEffect(() => {
    setSelectedScheduleIds(new Set());
  }, [selectedDate]);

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
      
      // Only set initial data if it hasn't been set yet
      if (!initialRoutesData) {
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
  
  // Handle execute routes action
  const handleExecuteRoutes = () => {
    console.log('Execute routes clicked');
    // Implementation for executing routes
    if (onShowSnackbar) {
      onShowSnackbar({
        open: true,
        message:  'Routes executed successfully',
        severity: 'success',
      });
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
    const currentContainer = containerRef.current;
    if (currentContainer) {
      resizeObserver.observe(currentContainer);
    }

    // Initial calculation
    updateWidth();

    return () => {
      if (currentContainer) {
        resizeObserver.unobserve(currentContainer);
      }
    };
  }, []);

  const handleDeleteRoute = (route) => {
    // Call the parent component's delete handler
    onDeleteRoute?.(route);
  };

  // Handle use template action for past dates
  const handleUseTemplate = async () => {
    try {
      if (selectedScheduleIds.size === 0) {
        if (onShowSnackbar) {
          onShowSnackbar({
            open: true,
            message: t('jobPlanner.selectRoutesToUseAsTemplate') || 'Please select routes to use as template',
            severity: 'warning'
          });
        }
        return;
      }

      const selectedScheduleIdsArray = Array.from(selectedScheduleIds);
      console.log('Creating templates and today schedules from selected schedule IDs:', selectedScheduleIdsArray);
      
      // Step 1: Create route schedule templates from selected schedules
      // POST /route-schedule-templates
      await createRouteScheduleTemplates(selectedScheduleIdsArray);
      console.log('Route schedule templates created successfully');
      
      // Step 2: Get the selected routes data to create today's schedules
      const selectedRoutes = routes.filter(route => {
        const scheduleId = route.id || route.scheduleId;
        return selectedScheduleIds.has(scheduleId);
      });
      
      // Step 3: Create individual route schedules for today's date
      const today = new Date();
      const todayFormatted = formatDateForAPI(today);
      
      const createdRoutes = [];
      
      // Step 4: Create each route schedule individually using POST /route-schedules
      for (const route of selectedRoutes) {
        const transportOrders = route.transportJobDTO?.transportOrders || route.transportOrders || [];
        const branchIds = transportOrders.map(order => order.branchId).filter(id => id);
        
        const scheduleData = {
          routeId: route.routeId || route.transportJobDTO?.routeId || route.id,
          routeDate: todayFormatted, // Create for today's date
          vehicleId: route.vehicleId || route.transportJobDTO?.vehicleId,
          branchIds: branchIds,
          active: route.active !== undefined ? route.active : true
        };
        
        // Only create if we have valid data
        if (scheduleData.routeId && scheduleData.vehicleId) {
          console.log('Creating individual route schedule:', scheduleData);
          const newRouteSchedule = await createRouteSchedule(scheduleData);
          createdRoutes.push(newRouteSchedule);
          console.log('Created route schedule:', newRouteSchedule);
        }
      }
      
      // Step 5: If we're currently viewing today's date, update the routes state
      if (isToday(selectedDate) && createdRoutes.length > 0) {
        // Trigger a refresh of today's routes by calling the fetch function
        if (onFetchRoutesByDate) {
          await onFetchRoutesByDate(today);
        }
      }
      
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.templatesAndTodayRoutesCreated') || `Templates created and ${createdRoutes.length} route schedules created for today`,
          severity: 'success'
        });
      }
      
      // Clear selection
      setSelectedScheduleIds(new Set());
      
    } catch (error) {
      console.error('Error creating templates and today routes:', error);
      
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.createTemplatesAndTodayRoutesFailed') || 'Failed to create templates and today routes',
          severity: 'error'
        });
      }
    }
  };

  const handleUpdateAllRoutes = async () => {
    try {
      // This function now only handles today's date (Save Plan functionality)
      // Past dates are handled by handleUseTemplate function
      if (!isToday(selectedDate)) {
        console.log('handleUpdateAllRoutes called for non-today date - this should not happen');
        return;
      }

      // Save current route modifications as route schedule using bulk API
      if (hasModifications) {
        console.log('Saving route schedule for today - hasModifications:', hasModifications);
        
        // Prepare bulk update payload
        const bulkPayload = routes.map(route => {
          const transportOrders = route.transportJobDTO?.transportOrders || route.transportOrders || [];
          const branchIds = transportOrders.map(order => order.branchId).filter(id => id);
          
          return {
            routeId: route.routeId || route.transportJobDTO?.routeId || route.id,
            routeDate: formatDateForAPI(selectedDate), // Format as YYYY-MM-DD using safe formatting
            vehicleId: route.vehicleId || route.transportJobDTO?.vehicleId,
            branchIds: branchIds,
            active: route.active !== undefined ? route.active : true
          };
        }).filter(item => item.routeId && item.vehicleId); // Only include valid entries
        
        console.log('Bulk save payload:', bulkPayload);
        
        // Call bulk update API
        await bulkUpdateRouteSchedules(bulkPayload);
        
        if (onShowSnackbar) {
          onShowSnackbar({
            open: true,
            message: t('jobPlanner.planSavedSuccessfully') || 'Plan saved successfully',
            severity: 'success'
          });
        }
        
        // Reset modifications tracking
        setHasModifications(false);
        setInitialRoutesData(JSON.parse(JSON.stringify(routes)));
      } else {
        console.log('No modifications to save for today');
        if (onShowSnackbar) {
          onShowSnackbar({
            open: true,
            message: t('jobPlanner.noChangesToSave') || 'No changes to save',
            severity: 'info'
          });
        }
      }
      
    } catch (error) {
      console.error('Error saving plan:', error);
      
      if (onShowSnackbar) {
        onShowSnackbar({
          open: true,
          message: t('jobPlanner.savePlanFailed') || 'Failed to save plan',
          severity: 'error'
        });
      }
    }
  };



  // Get route name helper - handle new getAllRouteSchedules structure
  const getRouteName = (route) => {
    const routeId = route.routeId || route.transportJobDTO?.routeId || route.transportJobDTO?.id || route.id;
    return route.routeDTO?.routeName || route.name || route.routeName || `Route ${routeId}`;
  };

  // Filter routes by route name AND validate they belong to the selected date
  const filteredRoutes = React.useMemo(() => {
    console.log('=== FILTERING ROUTES WITH DATE VALIDATION ===');
    console.log('Selected Date:', formatDate(selectedDate));
    console.log('Selected Date ISO:', formatDateForAPI(selectedDate));
    console.log('RoutesSection - Input routes:', routes);
    console.log('RoutesSection - Routes length:', Array.isArray(routes) ? routes.length : 'Not an array');
    
    // First filter by date to prevent cross-date contamination
    let dateFilteredRoutes = [];
    if (Array.isArray(routes)) {
      const selectedDateString = formatDateForAPI(selectedDate);
      console.log('Filtering routes for date:', selectedDateString);
      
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
          console.log('Route has no date field, including:', route.id || route.routeId, route);
          return true;
        }
        
        // Extract date part only (YYYY-MM-DD)
        const routeDateString = routeDate.split('T')[0];
        const matches = routeDateString === selectedDateString;
        
        console.log(`Route ${route.id || route.routeId}: ${routeDateString} ${matches ? '✓' : '✗'} ${selectedDateString}`);
        
        return matches;
      });
      
      console.log('Routes after date filtering:', dateFilteredRoutes.length, 'out of', routes.length);
    } else {
      console.log('Routes is not an array:', routes);
      dateFilteredRoutes = [];
    }
    
    // Then filter by search term
    const term = (routeSearch || '').toLowerCase().trim();
    if (!term) {
      console.log('RoutesSection - No search term, returning date-filtered routes:', dateFilteredRoutes);
      return dateFilteredRoutes;
    }
    
    const filtered = dateFilteredRoutes.filter(r => getRouteName(r).toLowerCase().includes(term));
    console.log('RoutesSection - Final filtered routes (date + search):', filtered);
    return filtered;
  }, [routes, routeSearch, selectedDate, formatDate]);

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
      flex: 2.2, 
      p: 2, 
      display: 'flex', 
      flexDirection: 'column', 
      minHeight: 0, 
      height: '100%', 
      overflow: 'hidden' 
    }} ref={containerRef}>
      <Box display={'flex'} sx={{ mb: 2, flexShrink: 0 }} justifyContent={'space-between'}>
        <Box display={'flex'} alignItems={'center'}>
          <Typography fontWeight={600} mr={2}>
            {t('jobPlanner.planYourRoute')}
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
          
          {/* <StatusIndicators
            statuses={statuses}
            selectedStatus={selectedStatus}
            handleStatusClick={handleStatusClick}
          /> */}
        </Box>
        <Box sx={{ width: { xs: '50%', md: 'auto' }, display: 'flex', gap: 1, alignItems: 'center' }}>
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
                  px: 1,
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
          
          {/* Conditional buttons based on selected date */}
          {isToday(selectedDate) ? (
            // For today's date: Show Save Plan button
            <Button
              variant="contained"
              color="primary"
              onClick={handleUpdateAllRoutes}
              disabled={!hasModifications} // Only enable if there are modifications to save
              sx={{
                minWidth: '140px',
                height: '40px', // Match GenericSearch height
                fontSize: { xs: "9px", md: "12px" },
                opacity: !hasModifications ? 0.6 : 1
              }}
            >
              {t('jobPlanner.saveRouteSchedule') || 'Save Plan'}
            </Button>
          ) : (
            // For past dates: Show Use Template button
            <Button
              variant="contained"
              color="secondary"
              onClick={handleUseTemplate}
              disabled={selectedScheduleIds.size === 0} // Only enable if routes are selected
              sx={{
                minWidth: '140px',
                height: '40px', // Match GenericSearch height
                fontSize: { xs: "9px", md: "12px" },
                opacity: selectedScheduleIds.size === 0 ? 0.6 : 1
              }}
            >
              {t('jobPlanner.useTemplates') || 'Use Template'}
            </Button>
          )}
          
          <SplitButton
            label={t('jobPlanner.createRoute') || 'Create Route'}
            onLabelClick={() => setIsModalOpen(true)}
            showDropdown={true}
            onExport={null}
            onImport={handleExecuteRoutes}
            exportLabel=""
            importLabel={"Execute Routes"}
            sx={{ 
              minWidth: '150px',
              '& .MuiButton-root': {
                textTransform: 'none',
                height: '40px !important' // Override SplitButton default height of 38px
              }
            }}
          />
        </Box>
      </Box>

      <Box sx={{ position: 'relative', flex: 1, minHeight: 0, overflow: 'auto' }}>
        <Grid container spacing={2} sx={{ pr: 1 }}>
          {visibleRoutes.map((route) => {
            const routeId = route.routeId || route.transportJobDTO?.routeId || route.transportJobDTO?.id || route.id;
            const scheduleId = getScheduleId(route);
            const isSelectable = isRouteSelectable(route);
            const isSelected = selectedScheduleIds.has(scheduleId);
            
            return (
              <Grid item xs={12} sm={6} md={4} lg={4} key={routeId}>
                <RouteCard
                  route={route}
                  onRemoveTransportOrder={onRemoveTransportOrder}
                  onDeleteRoute={handleDeleteRoute}
                  onShowSnackbar={onShowSnackbar}
                  width={width}
                  isSelectable={isSelectable}
                  isSelected={isSelected}
                  onToggleSelection={handleToggleRouteSelection}
                />
              </Grid>
            );
          })}
        </Grid>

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
            <CircularProgress color="primary" />
          </Backdrop>
        )}
      </Box>

      {/* Pagination Section */}
      {filteredRoutes.length > 0 && (
        <Box sx={{ mt: 2, flexShrink: 0 }}>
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
