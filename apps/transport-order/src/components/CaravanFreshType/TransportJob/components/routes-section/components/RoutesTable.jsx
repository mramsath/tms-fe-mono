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
  Info as InfoIcon,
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
}) {
  const [infoModalRoute, setInfoModalRoute] = useState(null);
  const [changeVehicleModalRoute, setChangeVehicleModalRoute] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedRouteForMenu, setSelectedRouteForMenu] = useState(null);

  const handleMenuClick = (event, route) => {
    setAnchorEl(event.currentTarget);
    setSelectedRouteForMenu(route);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedRouteForMenu(null);
  };

  const handleInfoClick = (route) => {
    setInfoModalRoute(route);
    handleMenuClose();
  };

  const handleChangeVehicleClick = (route) => {
    setChangeVehicleModalRoute(route);
    handleMenuClose();
  };

  // Helper functions to extract route data
  const getRouteName = (route) => {
    return (
      route.routeDTO?.routeName ||
      route.name ||
      route.routeName ||
      `Route ${route.id}`
    );
  };

  const getVehicleNo = (route) => {
    return (
      route.transportJobDTO?.vehicleRegistration ||
      route.vehicleNumber ||
      route.vehicle?.registrationPlate ||
      route.vehicle?.name ||
      'N/A'
    );
  };

  const getDriver = (route) => {
    return (
      route.transportJobDTO?.driverName ||
      route.driverName ||
      route.driver?.name ||
      'Unassigned'
    );
  };

  const getTransportOrders = (route) => {
    return (
      route.transportJobDTO?.transportOrders ||
      route.transportOrderDTOS ||
      route.transportOrders ||
      []
    );
  };

  const getCapacity = (route) => {
    const capacity =
      route.vehicleCapacity ??
      route.transportJobDTO?.vehicleCapacity ??
      route.capacity ??
      route.vehicle?.capacity;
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
    const transportOrders = getTransportOrders(route);
    const totalQty = calculateTotalPackageQty(transportOrders);
    const capacity = getCapacity(route);
    
    if (capacity === 'N/A' || capacity === null || capacity === undefined) {
      return { percentage: 0, isOverloaded: false };
    }
    
    const percentage = Math.round((totalQty / capacity) * 100);
    const isOverloaded = totalQty > capacity;
    
    return { percentage, isOverloaded, totalQty, capacity };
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
                    isToday={isToday(selectedDate)}
                    routesLoading={routesLoading}
                    visibleRoutesCount={visibleRoutes.length}
                  />
                </TableCell>
              </TableRow>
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
                isSelectable = isToday(selectedDate);
                isSelected = selectedTempRouteIds.has(route.tempId);
                onToggleSelection = () =>
                  onToggleTempRouteSelection(route.tempId);
              } else {
                isSelectable = isPermanentRouteSelectable(route, selectedDate);
                isSelected = selectedScheduleIds.has(scheduleId);
                onToggleSelection = () =>
                  onToggleRouteSelection(scheduleId);
              }

              const transportOrders = getTransportOrders(route);
              const branches = getBranches(route);
              const capacityUsage = calculateCapacityUsage(route);
              const isExecuted = isRouteExecuted(route);

              // Check if route is editable for drag and drop
              const isRouteEditable = () => {
                const routeDate = route.routeDate || route.transportJobDTO?.routeDate || route.routeDTO?.routeDate || route.date;
                if (!routeDate) return !isExecuted;
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const routeDateObj = new Date(routeDate);
                routeDateObj.setHours(0, 0, 0, 0);
                return !isExecuted && routeDateObj >= today;
              };

              // Check if route date matches selected date
              const routeDateMatchesSelectedDate = () => {
                if (!selectedDate) return true;
                const routeDate = route.routeDate || route.transportJobDTO?.routeDate || route.routeDTO?.routeDate || route.date;
                if (!routeDate) return true;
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
              };

              // Setup droppable for orders cell
              const { setNodeRef: setOrdersNodeRef, isOver: isOrdersOver } = useDroppable({
                id: routeId,
                disabled: !isRouteEditable() || !routeDateMatchesSelectedDate(),
              });

              return (
                <TableRow key={routeId} hover>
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
                      <Tooltip title="Info">
                        <IconButton
                          size="small"
                          onClick={() => handleInfoClick(route)}
                        >
                          <InfoIcon sx={{ color: '#4A4A4A', fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="More actions">
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuClick(e, route)}
                        >
                          <MoreVertIcon sx={{ color: '#4A4A4A', fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {selectedRouteForMenu && (
          <>
            <MenuItem onClick={() => handleInfoClick(selectedRouteForMenu)}>
              <InfoIcon sx={{ mr: 1, fontSize: 16 }} />
              View Details
            </MenuItem>
            {!isRouteExecuted(selectedRouteForMenu) && (
              <>
                <MenuItem
                  onClick={() => {
                    setChangeVehicleModalRoute(selectedRouteForMenu);
                    handleMenuClose();
                  }}
                >
                  <LocalShippingIcon sx={{ mr: 1, fontSize: 16 }} />
                  Change Vehicle
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    if (onDeleteRoute) {
                      onDeleteRoute(selectedRouteForMenu);
                    }
                    handleMenuClose();
                  }}
                >
                  <DeleteIcon sx={{ mr: 1, fontSize: 16 }} />
                  Delete Route
                </MenuItem>
              </>
            )}
          </>
        )}
      </Menu>

      {/* Route Info Modal */}
      {infoModalRoute && (
        <RouteInfoModal
          open={Boolean(infoModalRoute)}
          onClose={() => setInfoModalRoute(null)}
          route={infoModalRoute}
        />
      )}

      {/* Change Vehicle Modal */}
      {changeVehicleModalRoute && (
        <ChangeVehicleModal
          open={Boolean(changeVehicleModalRoute)}
          onClose={() => setChangeVehicleModalRoute(null)}
          route={changeVehicleModalRoute}
          vehicles={vehicles}
          assignedVehicleIds={assignedVehicleIds}
          onVehicleChanged={(vehicleId, selectedVehicle) => {
            if (onVehicleChanged) {
              onVehicleChanged(changeVehicleModalRoute, vehicleId, selectedVehicle);
            }
            setChangeVehicleModalRoute(null);
          }}
        />
      )}
    </>
  );
}

