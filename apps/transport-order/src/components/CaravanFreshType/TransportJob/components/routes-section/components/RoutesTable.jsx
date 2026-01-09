import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Chip,
  LinearProgress,
  IconButton,
  Checkbox,
  Tooltip,
  Box,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  LocationOn as LocationOnIcon,
  LocalShipping as LocalShippingIcon,
  MoreVert as MoreVertIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useDroppable } from '@dnd-kit/core';
import { isRouteExecuted, getScheduleId, isToday } from '../utils/routeHelpers';
import { isPermanentRouteSelectable } from '../utils/routeSelectability';
import EmptyState from './EmptyState';
import RouteInfoModal from '../../RouteInfoModal';
import ChangeVehicleModal from '../../ChangeVehicleModal';
import TransportOrderItem from '../../TransportOrderItem';
import { calculateTotalPackageQty } from '../../../../../../utils/transportOrderUtils';

// Separate component for table row to properly use hooks
const RouteTableRow = ({
  route,
  selectedDate,
  selectedScheduleIds,
  selectedTempRouteIds,
  onRemoveTransportOrder,
  onDeleteRoute,
  onShowSnackbar,
  onToggleRouteSelection,
  onToggleTempRouteSelection,
  vehicles,
  onVehicleChanged,
  assignedVehicleIds,
  getRouteName,
  getVehicleNo,
  getDriver,
  getTransportOrders,
  getBranches,
  getCapacity,
  calculateCapacityUsage,
  isRouteExecuted,
  getScheduleId,
  isToday,
  isPermanentRouteSelectable,
}) => {
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [changeVehicleModalOpen, setChangeVehicleModalOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);

  // Safely get routeId with fallbacks
  const routeId =
    route.routeId ||
    route.transportJobDTO?.routeId ||
    route.transportJobDTO?.id ||
    route.id ||
    route.scheduleId;

  // Skip rendering if routeId is invalid
  if (!routeId) {
    console.warn('Route missing ID, skipping:', route);
    return null;
  }

  const scheduleId = getScheduleId(route);

  // Handle selection differently for temporary vs permanent routes
  let isSelectable, isSelected, onToggleSelection;

  if (route.isTemporary) {
    isSelectable = isToday(selectedDate);
    isSelected = selectedTempRouteIds.has(route.tempId);
    onToggleSelection = () => onToggleTempRouteSelection(route.tempId);
  } else {
    isSelectable = isPermanentRouteSelectable(route, selectedDate);
    isSelected = selectedScheduleIds.has(scheduleId);
    onToggleSelection = () => onToggleRouteSelection(scheduleId);
  }

  const transportOrders = getTransportOrders(route);
  const branches = getBranches(route);
  const capacityUsage = calculateCapacityUsage(route);
  const executed = isRouteExecuted(route);

  // Check if route is editable for drag and drop
  const isRouteEditable = () => {
    const routeDate = route.routeDate || route.transportJobDTO?.routeDate || route.routeDTO?.routeDate || route.date;
    if (!routeDate) return !executed;
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const routeDateObj = new Date(routeDate);
      if (isNaN(routeDateObj.getTime())) return !executed;
      routeDateObj.setHours(0, 0, 0, 0);
      return !executed && routeDateObj >= today;
    } catch {
      return !executed;
    }
  };

  // Check if route date matches selected date
  const routeDateMatchesSelectedDate = () => {
    if (!selectedDate) return true;
    const routeDate = route.routeDate || route.transportJobDTO?.routeDate || route.routeDTO?.routeDate || route.date;
    if (!routeDate) return true;
    try {
      const normalizeDate = (date) => {
        if (!date) return null;
        const d = new Date(date);
        if (isNaN(d.getTime())) return null;
        d.setHours(0, 0, 0, 0);
        return d;
      };
      const routeDateObj = normalizeDate(routeDate);
      const selected = normalizeDate(selectedDate);
      if (!routeDateObj || !selected) return true;
      return routeDateObj.getTime() === selected.getTime();
    } catch {
      return true;
    }
  };

  // Setup droppable for orders cell - ensure routeId is valid string
  const droppableId = String(routeId);
  const { setNodeRef: setOrdersNodeRef, isOver: isOrdersOver } = useDroppable({
    id: droppableId,
    disabled: !isRouteEditable() || !routeDateMatchesSelectedDate(),
  });

  const handleMenuClick = (event) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleInfoClick = () => {
    setInfoModalOpen(true);
    handleMenuClose();
  };

  const handleChangeVehicleClick = () => {
    setChangeVehicleModalOpen(true);
    handleMenuClose();
  };

  // Create unique key for the row
  const rowKey = route.isTemporary 
    ? `temp-${route.tempId || routeId}` 
    : `route-${routeId}-${scheduleId || routeId}`;

  return (
    <>
      <TableRow key={rowKey} hover>
        <TableCell padding="checkbox">
          {isSelectable && (
            <Checkbox
              checked={isSelected}
              onChange={onToggleSelection}
              size="small"
              sx={{
                color: route.isTemporary ? 'warning.main' : 'primary.main',
                '&.Mui-checked': {
                  color: route.isTemporary ? 'warning.main' : 'primary.main',
                },
              }}
            />
          )}
        </TableCell>
        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 'bold', fontSize: '0.8rem' }}>
              {getRouteName(route)}
            </Typography>
            {executed && (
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
                  lineHeight: 1
                }}
              >
                TEMP
              </Typography>
            )}
          </Box>
        </TableCell>
        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LocalShippingIcon sx={{ color: '#053E7F', fontSize: 18 }} />
            <Typography variant="body2">{getVehicleNo(route)}</Typography>
          </Box>
        </TableCell>
        <TableCell>
          <Typography variant="body2">{getDriver(route)}</Typography>
        </TableCell>
        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <LocationOnIcon sx={{ color: '#F57C00', fontSize: 16 }} />
            <Typography variant="body2">
              {branches.length} branch{branches.length !== 1 ? 'es' : ''}
            </Typography>
          </Box>
        </TableCell>
        <TableCell
          ref={setOrdersNodeRef}
          sx={{
            bgcolor: isOrdersOver ? 'primary.light' : 'transparent',
            minWidth: 200,
            maxWidth: 300,
            p: 1,
          }}
        >
          <Box
            sx={{
              maxHeight: 200,
              overflowY: transportOrders.length > 3 ? 'auto' : 'visible',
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
            {transportOrders.length === 0 ? (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontStyle: 'italic', fontSize: '0.65rem' }}
              >
                No orders assigned
              </Typography>
            ) : (
              transportOrders.map((transportOrder, index) => (
                <Box
                  key={transportOrder.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    position: 'relative',
                    mb: 0.5,
                    minHeight: 32,
                  }}
                >
                  {/* Sequence Number */}
                  <Typography
                    sx={{
                      minWidth: 16,
                      height: 16,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.6rem',
                      fontWeight: 'bold',
                      flexShrink: 0,
                      color: '#4A4A4A',
                    }}
                  >
                    {index + 1}
                  </Typography>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <TransportOrderItem transportOrder={transportOrder} selectedDate={selectedDate} />
                  </Box>
                  {/* Remove button for editable routes */}
                  {isRouteEditable() && onRemoveTransportOrder && (
                    <IconButton
                      size="small"
                      color="error"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveTransportOrder(route, transportOrder.id);
                      }}
                      sx={{
                        width: 18,
                        height: 18,
                        bgcolor: 'background.paper',
                        boxShadow: 1,
                        '&:hover': {
                          bgcolor: 'error.light',
                          color: 'error.contrastText',
                        },
                      }}
                    >
                      <CloseIcon sx={{ fontSize: 10 }} />
                    </IconButton>
                  )}
                </Box>
              ))
            )}
          </Box>
        </TableCell>
        <TableCell>
          <Box sx={{ width: '100%', maxWidth: 150 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 0.25,
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                Available: {capacityUsage.capacity !== 'N/A' ? capacityUsage.capacity - capacityUsage.totalQty : 'N/A'}
              </Typography>
              <Typography 
                variant="caption" 
                sx={{ 
                  fontSize: '0.7rem',
                  color: capacityUsage.isOverloaded ? 'error.main' : capacityUsage.percentage === 100 ? 'success.main' : 'warning.main'
                }}
              >
                {capacityUsage.totalQty}/{capacityUsage.capacity !== 'N/A' ? capacityUsage.capacity : 'N/A'}
                {capacityUsage.isOverloaded && (
                  <span style={{ color: 'red', fontWeight: 'bold' }}>
                    {' '}(+{capacityUsage.totalQty - capacityUsage.capacity})
                  </span>
                )}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={Math.min(capacityUsage.percentage, 100)}
              color={capacityUsage.isOverloaded ? 'error' : capacityUsage.percentage === 100 ? 'success' : 'warning'}
              sx={{ height: 4, borderRadius: 1 }}
            />
          </Box>
        </TableCell>
        <TableCell>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Tooltip title="View Details">
              <IconButton
                size="small"
                onClick={handleInfoClick}
              >
                <VisibilityIcon sx={{ color: '#4A4A4A', fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="More actions">
              <IconButton
                size="small"
                onClick={handleMenuClick}
              >
                <MoreVertIcon sx={{ color: '#4A4A4A', fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </TableCell>
      </TableRow>

      {/* Route Info Modal */}
      {infoModalOpen && (
        <RouteInfoModal
          open={infoModalOpen}
          onClose={() => setInfoModalOpen(false)}
          route={route}
        />
      )}

      {/* Change Vehicle Modal */}
      {changeVehicleModalOpen && (
        <ChangeVehicleModal
          open={changeVehicleModalOpen}
          onClose={() => setChangeVehicleModalOpen(false)}
          route={route}
          vehicles={vehicles}
          assignedVehicleIds={assignedVehicleIds}
          onVehicleChanged={(vehicleId, selectedVehicle) => {
            if (onVehicleChanged) {
              onVehicleChanged(route, vehicleId, selectedVehicle);
            }
            setChangeVehicleModalOpen(false);
          }}
        />
      )}

      {/* Actions Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleInfoClick}>
          <VisibilityIcon sx={{ mr: 1, fontSize: 16 }} />
          View Details
        </MenuItem>
        {!executed && (
          <>
            <MenuItem onClick={handleChangeVehicleClick}>
              <LocalShippingIcon sx={{ mr: 1, fontSize: 16 }} />
              Change Vehicle
            </MenuItem>
            <MenuItem
              onClick={() => {
                if (onDeleteRoute) {
                  onDeleteRoute(route);
                }
                handleMenuClose();
              }}
            >
              <DeleteIcon sx={{ mr: 1, fontSize: 16 }} />
              Delete Route
            </MenuItem>
          </>
        )}
      </Menu>
    </>
  );
};

export default function RoutesTable({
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
}) {

  // Helper functions to extract route data
  const getRouteName = (route) => {
    if (!route) return 'Unknown Route';
    return (
      route.routeDTO?.routeName ||
      route.name ||
      route.routeName ||
      (route.id ? `Route ${route.id}` : 'New Route')
    );
  };

  const getVehicleNo = (route) => {
    if (!route) return 'N/A';
    return (
      route.transportJobDTO?.vehicleRegistration ||
      route.vehicleRegistration ||
      route.vehicleNumber ||
      route.vehicle?.registrationPlate ||
      route.vehicle?.name ||
      route.vehicleDTO?.registrationNumber ||
      'N/A'
    );
  };

  const getDriver = (route) => {
    if (!route) return 'Unassigned';
    return (
      route.transportJobDTO?.driverName ||
      route.driverName ||
      route.driver?.name ||
      route.driverDTO?.name ||
      'Unassigned'
    );
  };

  const getTransportOrders = (route) => {
    if (!route) return [];
    return (
      route.transportJobDTO?.transportOrders ||
      route.transportOrderDTOS ||
      route.transportOrders ||
      []
    );
  };

  const getCapacity = (route) => {
    if (!route) return 'N/A';
    const capacity =
      route.vehicleCapacity ??
      route.transportJobDTO?.vehicleCapacity ??
      route.capacity ??
      route.vehicle?.capacity ??
      route.vehicleDTO?.capacity;
    return capacity !== undefined && capacity !== null ? capacity : 'N/A';
  };

  const getBranches = (route) => {
    // First try to get branches from route structure
    if (route.branches && Array.isArray(route.branches) && route.branches.length > 0) {
      return route.branches;
    } else if (route.transportJobDTO?.branches && Array.isArray(route.transportJobDTO.branches) && route.transportJobDTO.branches.length > 0) {
      return route.transportJobDTO.branches;
    } else if (route.routeDTO?.defaultBranchLocationDTOS && Array.isArray(route.routeDTO.defaultBranchLocationDTOS) && route.routeDTO.defaultBranchLocationDTOS.length > 0) {
      return route.routeDTO.defaultBranchLocationDTOS;
    } else if (route.branchLocations && Array.isArray(route.branchLocations) && route.branchLocations.length > 0) {
      return route.branchLocations;
    }
    
    // If no branches found, extract unique branches from transport orders
    const transportOrders = getTransportOrders(route);
    if (transportOrders && transportOrders.length > 0) {
      const branchMap = new Map();
      transportOrders.forEach((order) => {
        const branchId = order.branchId || order.deliveryLocationId;
        const branchName = order.branchName || order.deliveryLocationName || order.orderName;
        if (branchId && !branchMap.has(branchId)) {
          branchMap.set(branchId, {
            id: branchId,
            branchId: branchId,
            branchName: branchName || `Branch ${branchId}`,
          });
        }
      });
      return Array.from(branchMap.values());
    }
    
    // Try to get from branchIds if available
    if (route.branchIds && Array.isArray(route.branchIds) && route.branchIds.length > 0) {
      return route.branchIds.map((branchId, index) => ({
        id: branchId,
        branchId: branchId,
        branchName: route.transportJobDTO?.branchNames?.[index] || `Branch ${branchId}`,
      }));
    }
    
    if (route.transportJobDTO?.branchIDs && Array.isArray(route.transportJobDTO.branchIDs) && route.transportJobDTO.branchIDs.length > 0) {
      return route.transportJobDTO.branchIDs.map((branchId, index) => ({
        id: branchId,
        branchId: branchId,
        branchName: route.transportJobDTO?.branchNames?.[index] || `Branch ${branchId}`,
      }));
    }
    
    return [];
  };

  const calculateCapacityUsage = (route) => {
    if (!route) {
      return { percentage: 0, isOverloaded: false, totalQty: 0, capacity: 'N/A' };
    }
    
    try {
      const transportOrders = getTransportOrders(route);
      const totalQty = calculateTotalPackageQty(transportOrders || []);
      const capacity = getCapacity(route);
      
      if (capacity === 'N/A' || capacity === null || capacity === undefined) {
        return { percentage: 0, isOverloaded: false, totalQty, capacity: 'N/A' };
      }
      
      const percentage = Math.round((totalQty / capacity) * 100);
      const isOverloaded = totalQty > capacity;
      
      return { percentage, isOverloaded, totalQty, capacity };
    } catch (error) {
      console.error('Error calculating capacity usage:', error, route);
      return { percentage: 0, isOverloaded: false, totalQty: 0, capacity: 'N/A' };
    }
  };

  return (
    <>
      <TableContainer
        component={Paper}
        sx={{
          borderRadius: 2,
          maxHeight: '100%',
          overflow: 'auto',
          backgroundColor: 'background.paper',
        }}
      >
        <Table stickyHeader>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#fafafa' }}>
              <TableCell padding="checkbox" sx={{ fontWeight: 'bold' }}>
                {/* Select all checkbox could go here if needed */}
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Route Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Vehicle</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Driver</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Branches</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Orders</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Capacity Usage</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleRoutes.length === 0 && !routesLoading && (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  <EmptyState
                    isToday={isTodayProp}
                    isTomorrow={isTomorrow}
                    isFutureDate={isFutureDate}
                    routesLoading={routesLoading}
                    visibleRoutesCount={visibleRoutes.length}
                  />
                </TableCell>
              </TableRow>
            )}
            {visibleRoutes
              .filter((route) => {
                // Filter out invalid routes
                if (!route) return false;
                const routeId =
                  route.routeId ||
                  route.transportJobDTO?.routeId ||
                  route.transportJobDTO?.id ||
                  route.id ||
                  route.scheduleId;
                return !!routeId; // Only include routes with valid IDs
              })
              .map((route) => (
                <RouteTableRow
                  key={route.isTemporary 
                    ? `temp-${route.tempId || route.id}` 
                    : `route-${route.id || route.scheduleId}-${getScheduleId(route) || route.id}`}
                  route={route}
                  selectedDate={selectedDate}
                  selectedScheduleIds={selectedScheduleIds}
                  selectedTempRouteIds={selectedTempRouteIds}
                  onRemoveTransportOrder={onRemoveTransportOrder}
                  onDeleteRoute={onDeleteRoute}
                  onShowSnackbar={onShowSnackbar}
                  onToggleRouteSelection={onToggleRouteSelection}
                  onToggleTempRouteSelection={onToggleTempRouteSelection}
                  vehicles={vehicles}
                  onVehicleChanged={onVehicleChanged}
                  assignedVehicleIds={assignedVehicleIds}
                  getRouteName={getRouteName}
                  getVehicleNo={getVehicleNo}
                  getDriver={getDriver}
                  getTransportOrders={getTransportOrders}
                  getBranches={getBranches}
                  getCapacity={getCapacity}
                  calculateCapacityUsage={calculateCapacityUsage}
                  isRouteExecuted={isRouteExecuted}
                  getScheduleId={getScheduleId}
                  isToday={isToday}
                  isPermanentRouteSelectable={isPermanentRouteSelectable}
                />
              ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}

