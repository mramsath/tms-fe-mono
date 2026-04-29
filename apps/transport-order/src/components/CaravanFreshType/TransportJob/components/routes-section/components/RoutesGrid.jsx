import React, { useCallback, useEffect, useState } from 'react';
import { Box } from '@mui/material';
import RouteScheduleCard from '../../RouteScheduleCard';
import { isRouteExecuted, getScheduleId, isToday } from '../utils/routeHelpers';
import { isPermanentRouteSelectable } from '../utils/routeSelectability';
import EmptyState from './EmptyState';

const RoutesGrid = ({
  visibleRoutes,
  selectedDate,
  selectedScheduleIds,
  selectedTempRouteIds,
  onRemoveTransportOrder,
  onDeleteRoute,
  onShowSnackbar,
  availableTransportOrders,
  onAutoAssignOrders,
  vehicles,
  onVehicleChanged,
  assignedVehicleIds,
  onToggleRouteSelection,
  onToggleTempRouteSelection,
  userEmail,
  showOutletsSection,
  routesLoading,
  isToday: isTodayProp,
  isTomorrow,
  isFutureDate,
  isSavingRoute,
  savingOrderId,
  handleFetchRoutesByDateForDriverAssignment,
  drivers = [], // Add drivers prop to pass to RouteScheduleCard
  driversLoading = false, // Add drivers loading state
}) => {
  const [expandedRouteKey, setExpandedRouteKey] = useState(null);

  const handleToggleExpandKey = useCallback((key) => {
    setExpandedRouteKey((prev) => (prev === key ? null : key));
  }, []);

  const selectedDateKey =
    selectedDate instanceof Date
      ? selectedDate.toDateString()
      : String(selectedDate ?? '');

  useEffect(() => {
    setExpandedRouteKey(null);
  }, [selectedDateKey]);

  return (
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
        minHeight: 0,
      }}
    >
      {/* Empty state for today's, tomorrow's, or future dates' routes */}
      <EmptyState
        isToday={isTodayProp}
        isTomorrow={isTomorrow}
        isFutureDate={isFutureDate}
        routesLoading={routesLoading}
        visibleRoutesCount={visibleRoutes.length}
      />

      {/* Route cards */}
      {visibleRoutes.map((route) => {
        const scheduleId = getScheduleId(route);

        // ✅ Use scheduleId as primary unique identifier for route schedule instances
        const routeKey = route.isTemporary
          ? `temp-${route.tempId}`
          : `perm-${scheduleId}`;

        // Handle selection differently for temporary vs permanent routes
        let isSelectable, isSelected, onToggleSelection;

        if (route.isTemporary) {
          // Temporary routes: selectable only for today
          isSelectable = isToday(selectedDate);
          isSelected = selectedTempRouteIds.has(route.tempId);
          onToggleSelection = () => onToggleTempRouteSelection(route.tempId);
        } else {
          // Permanent routes
          isSelectable = isPermanentRouteSelectable(route, selectedDate);
          isSelected = selectedScheduleIds.has(scheduleId);
          onToggleSelection = () => onToggleRouteSelection(scheduleId);
        }

        const isExpanded = expandedRouteKey === routeKey;
        const isPeerShrunk =
          expandedRouteKey !== null && expandedRouteKey !== routeKey;

        return (
          <Box
            key={routeKey}
            sx={{
              minWidth: 0,
              alignSelf: 'start',
              width: '100%',
              // Slightly wider when expanded: 2 tracks from sm up (not full row); xs stays one track
              gridColumn: isExpanded
                ? {
                    xs: 'auto',
                    sm: 'span 2',
                    md: 'span 2',
                    lg: 'span 2',
                  }
                : 'auto',
              transition: (theme) =>
                theme.transitions.create(['transform', 'opacity', 'filter'], {
                  duration: 400,
                  easing: theme.transitions.easing.easeInOut,
                }),
              transform: isPeerShrunk ? 'scale(0.94)' : 'scale(1)',
              transformOrigin: 'top center',
              opacity: isPeerShrunk ? 0.88 : 1,
              filter: isPeerShrunk ? 'saturate(0.92)' : 'none',
              zIndex: isExpanded ? 2 : 1,
            }}
          >
            <RouteScheduleCard
              route={route}
              onRemoveTransportOrder={onRemoveTransportOrder}
              onDeleteRoute={onDeleteRoute}
              onShowSnackbar={onShowSnackbar}
              width="100%"
              isSelectable={isSelectable}
              isSelected={isSelected}
              onToggleSelection={onToggleSelection}
              availableTransportOrders={availableTransportOrders}
              onAutoAssignOrders={onAutoAssignOrders}
              isExecuted={isRouteExecuted(route)}
              vehicles={vehicles}
              onVehicleChanged={onVehicleChanged}
              selectedDate={selectedDate}
              assignedVehicleIds={assignedVehicleIds}
              isSavingRoute={isSavingRoute}
              savingOrderId={savingOrderId}
              inlineExpanded={isExpanded}
              onInlineExpandToggle={() => handleToggleExpandKey(routeKey)}
              handleFetchRoutesByDateForDriverAssignment={
                handleFetchRoutesByDateForDriverAssignment
              }
              drivers={drivers}
              driversLoading={driversLoading}
            />
          </Box>
        );
      })}
    </Box>
  );
};

export default React.memo(RoutesGrid);
