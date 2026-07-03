import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Chip,
  Button,
  Collapse,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import Avatar from '@mui/material/Avatar';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import DirectionsIcon from '@mui/icons-material/Directions';
import InfoIcon from '@mui/icons-material/Info';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import {
  getOrderDistancesTimes,
  updateTransportOrderItemQuantities,
  getOrderAuditHistory,
} from '../../../services/TransportOrderService';
import { getPackagesByOrderId } from '../../../services/packageService';
import {
  groupPackageDisplayRows,
  getEffectivePackageQty,
} from '../../../utils/transportOrderUtils';
import { formatAuditEventDetails } from '../../../utils/auditHistoryUtils';
import { LoadingSpinner, useGoogleMapsEnabled } from '@tms/shared';
import {
  ORDER_STATUSES,
  ORDER_STATUS_DISPLAY_NAMES,
  STATUS_COLORS,
} from '../../../constants/transportOrderConstants';

const InfoScreen = ({
  selectedJob,
  globalFilters,
  closeDetails,
  formatDrawerDate,
}) => {
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [ordersDistance, setOrdersDistance] = useState({});
  const [distanceLoading, setDistanceLoading] = useState({});
  const [orderIdsSequence, setOrderIdsSequence] = useState([]); // Store the order of orderIds from API response
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [selectedOrderForAudit, setSelectedOrderForAudit] = useState(null);
  const [auditData, setAuditData] = useState(null);
  const [auditLoading, setAuditLoading] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [editQuantities, setEditQuantities] = useState({});
  const [packagesByOrderId, setPackagesByOrderId] = useState({});
  const [loadingOrderIds, setLoadingOrderIds] = useState({});
  const [errorByOrderId, setErrorByOrderId] = useState({});
  const googleMapsEnabled = useGoogleMapsEnabled();

  useEffect(() => {
    setExpandedOrderId(null);
    setPackagesByOrderId({});
    setLoadingOrderIds({});
    setErrorByOrderId({});
    setEditingOrderId(null);
    setEditQuantities({});
  }, [selectedJob?.id]);

  const fetchOrderPackages = useCallback(async (orderId) => {
    if (!orderId) return;

    setLoadingOrderIds((prev) => ({ ...prev, [orderId]: true }));
    setErrorByOrderId((prev) => ({ ...prev, [orderId]: null }));

    try {
      const packages = await getPackagesByOrderId(orderId);
      setPackagesByOrderId((prev) => ({ ...prev, [orderId]: packages }));
    } catch (error) {
      console.error('Error fetching packages for order:', orderId, error);
      setErrorByOrderId((prev) => ({
        ...prev,
        [orderId]: 'Failed to load order items. Please try again.',
      }));
    } finally {
      setLoadingOrderIds((prev) => ({ ...prev, [orderId]: false }));
    }
  }, []);

  // Fetch order-level distance/time for all orders
  const fetchDistanceData = useCallback(async () => {
    if (!googleMapsEnabled) return;
    if (!selectedJob?.transportOrders?.length) return;
    if (!selectedJob?.vehicleId) return;

    const loadingState = {};
    const orderIds = [];
    selectedJob.transportOrders.forEach((order) => {
      const geofenceId = order?.geofencePointDTO?.geofenceId;
      if (geofenceId) {
        loadingState[order.id] = true;
        orderIds.push(order.id);
      }
    });
    setDistanceLoading(loadingState);

    if (!orderIds.length) return;

    try {
      const results = await getOrderDistancesTimes(
        selectedJob.vehicleId,
        orderIds
      );
      const distanceMap = {};
      const sequence = []; // Store the order of orderIds from response
      (results || []).forEach((r) => {
        if (r && r.orderId != null) {
          distanceMap[r.orderId] = {
            distance: r.distanceInMeters ?? null,
            duration: r.durationInSeconds ?? null,
          };
          sequence.push(r.orderId); // Preserve the order from API response
        }
      });
      setOrdersDistance(distanceMap);
      setOrderIdsSequence(sequence); // Store the sequence
    } catch (error) {
      console.error('Error fetching order-level distance/time:', error);
    } finally {
      setDistanceLoading((prev) => {
        const cleared = { ...prev };
        Object.keys(cleared).forEach((k) => (cleared[k] = false));
        return cleared;
      });
    }
  }, [selectedJob]);

  // Fetch distance data when component loads
  useEffect(() => {
    fetchDistanceData();
  }, [fetchDistanceData]);

  // Fetch audit details for an order
  const handleViewAudit = async (order) => {
    setSelectedOrderForAudit(order);
    setAuditModalOpen(true);
    setAuditLoading(true);
    setAuditData(null);

    try {
      const history = await getOrderAuditHistory(order.id);
      setAuditData(history);
    } catch (error) {
      console.error('Error fetching audit details:', error);
      setAuditData({ orderId: order.id, events: [], error: true });
    } finally {
      setAuditLoading(false);
    }
  };

  const handleCloseAuditModal = () => {
    setAuditModalOpen(false);
    setSelectedOrderForAudit(null);
    setAuditData(null);
  };

  const startEditQuantities = (orderId) => {
    setEditingOrderId(orderId);
  };

  const cancelEditQuantities = () => {
    setEditingOrderId(null);
    setEditQuantities({});
  };

  const updateItemQuantity = (orderId, itemIndex, newQuantity) => {
    const key = `${orderId}-${itemIndex}`;
    // Allow empty string for clearing, convert to number only for valid inputs
    if (newQuantity === '' || newQuantity === null) {
      setEditQuantities((prev) => ({
        ...prev,
        [key]: '',
      }));
    } else {
      const qty = Math.max(0, parseInt(newQuantity) || 0);
      setEditQuantities((prev) => ({
        ...prev,
        [key]: qty,
      }));
    }
  };

  const incrementQuantity = (orderId, itemIndex, originalQty = 0) => {
    const key = `${orderId}-${itemIndex}`;
    const current = editQuantities[key] !== undefined ? editQuantities[key] : originalQty;
    setEditQuantities((prev) => ({
      ...prev,
      [key]: current + 1,
    }));
  };

  const decrementQuantity = (orderId, itemIndex, originalQty = 0) => {
    const key = `${orderId}-${itemIndex}`;
    const current = editQuantities[key] !== undefined ? editQuantities[key] : originalQty;
    setEditQuantities((prev) => ({
      ...prev,
      [key]: Math.max(0, current - 1),
    }));
  };

  const saveQuantityChanges = async () => {
    // Convert editQuantities with empty strings to proper numbers
    const finalChanges = Object.entries(editQuantities).reduce(
      (acc, [key, value]) => {
        acc[key] = value === '' ? 0 : Math.max(0, parseInt(value) || 0);
        return acc;
      },
      {}
    );

    if (Object.keys(finalChanges).length === 0) {
      setEditingOrderId(null);
      return;
    }

    try {
      const orderToEdit = selectedJob.transportOrders?.find(o => o.id === editingOrderId);
      if (orderToEdit) {
        const { flattenedItems } = getOrderItems(orderToEdit);
        const payload = [];

        Object.entries(finalChanges).forEach(([key, value]) => {
          const [oIdStr, idxStr] = key.split('-');
          if (parseInt(oIdStr) === editingOrderId) {
            const itemIdx = parseInt(idxStr);
            const groupedItem = flattenedItems[itemIdx];
            if (groupedItem && groupedItem.items?.length > 0) {
              const newTotal = value;
              const oldTotal = groupedItem.itemQty;
              const diff = newTotal - oldTotal;

              // Adjust the first item in the group
              const firstItem = groupedItem.items[0];
              const newItemQty = Math.max(0, firstItem.itemQty + diff);

              if (firstItem.transportItemId) {
                payload.push({
                  transportItemId: firstItem.transportItemId,
                  totalItemQty: newItemQty,
                });

                // Optimistic local update
                if (firstItem.originalItem) {
                  firstItem.originalItem.totalItemQty = newItemQty;
                }
              }
            }
          }
        });

        if (payload.length > 0) {
          await updateTransportOrderItemQuantities(editingOrderId, payload);
          await fetchOrderPackages(editingOrderId);
        }
      }
    } catch (error) {
      console.error('Error saving quantities:', error);
    }

    setEditingOrderId(null);
    setEditQuantities({});
  };

  if (!selectedJob) return null;

  const toggleOrderDetails = (groupKey, ordersInGroup = []) => {
    const willExpand = expandedOrderId !== groupKey;
    setExpandedOrderId(willExpand ? groupKey : null);

    if (willExpand) {
      ordersInGroup.forEach((order) => {
        if (
          order?.id &&
          packagesByOrderId[order.id] === undefined &&
          !loadingOrderIds[order.id]
        ) {
          fetchOrderPackages(order.id);
        }
      });
    }
  };

  const formatDistance = (distanceInMeters) => {
    if (!distanceInMeters) return null;
    const km = distanceInMeters / 1000;
    return `${km.toFixed(1)} km`;
  };

  const formatDuration = (durationInSeconds) => {
    if (!durationInSeconds) return null;
    const hours = Math.floor(durationInSeconds / 3600);
    const minutes = Math.floor((durationInSeconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const normalizeDateInput = (value) => {
    if (!value) return null;

    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      return value;
    }

    if (typeof value === 'string') {
      const hasTimezone = /([zZ]|[+-]\d{2}:\d{2})$/.test(value);
      const isoCandidate = hasTimezone ? value : `${value}Z`;
      const parsed = new Date(isoCandidate);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed;
      }
    }

    return null;
  };

  const formatLocalTime = (value) => {
    const date = normalizeDateInput(value);
    if (!date) return null;

    try {
      return date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      console.error('Error formatting local time:', error);
      return null;
    }
  };

  const getOrderItems = (order) => {
    const fetchedPackages = packagesByOrderId[order?.id];
    if (fetchedPackages === undefined) {
      return { flattenedItems: [], itemsCount: 0, itemsTotal: 0 };
    }

    return groupPackageDisplayRows(fetchedPackages);
  };

  const getTotalPackageCountForOrders = (orders = []) =>
    orders.reduce((total, order) => {
      const packages =
        packagesByOrderId[order?.id] ?? order?.packageDTOS ?? [];
      if (!Array.isArray(packages) || packages.length === 0) {
        return total + getEffectivePackageQty(order);
      }

      return (
        total +
        packages.reduce((sum, pkg) => sum + getEffectivePackageQty(pkg), 0)
      );
    }, 0);

  const getBranchDistanceInfo = (
    orders,
    ordersDistanceMap,
    distanceLoadingMap
  ) => {
    let info = null;
    let loading = false;

    orders.forEach((order) => {
      if (!order) return;
      if (distanceLoadingMap[order.id]) {
        loading = true;
      }
      if (!info) {
        const data = ordersDistanceMap[order.id];
        if (data && (data.distance || data.duration)) {
          info = data;
        }
      }
    });

    return { info, loading };
  };

  // Helper function to get sort order for an orderId based on API response sequence
  const getOrderSortIndex = (orderId) => {
    const index = orderIdsSequence.indexOf(orderId);
    return index === -1 ? Infinity : index; // Orders not in sequence go to the end
  };

  // Helper function to get the earliest sort index for a delivery point
  const getDeliveryPointSortIndex = (orders) => {
    if (!orders || orders.length === 0) return Infinity;
    const indices = orders
      .map((order) => getOrderSortIndex(order?.id))
      .filter((idx) => idx !== Infinity);
    return indices.length > 0 ? Math.min(...indices) : Infinity;
  };

  return (
    <Box sx={{ p: 2 }}>
      {/* Vehicle + Driver Row with Profile Images */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 4,
          mb: 1,
        }}
      >
        {/* Vehicle Profile Image - Larger and more prominent */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 60,
              height: 60,
              backgroundColor: '#f8f9fa',
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #e9ecef',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            }}
          >
            <LocalShippingIcon sx={{ color: '#053E7F', fontSize: 32 }} />
          </Box>
          <Box>
            <Typography
              variant="body2"
              sx={{ fontWeight: 'bold', color: '#212529', mb: 0.5 }}
            >
              {selectedJob.vehicle}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontWeight: 'medium' }}
            >
              Heavy Truck
            </Typography>
          </Box>
        </Box>

        {/* Driver Profile Image - Larger and more prominent */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Box
            sx={{
              width: 60,
              height: 60,
              backgroundColor: '#f8f9fa',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #e9ecef',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              mb: 1,
            }}
          >
            <Avatar
              sx={{
                width: 56,
                height: 56,
                fontSize: 18,
                backgroundColor: '#6c757d',
                fontWeight: 'bold',
              }}
            >
              {selectedJob.driver.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </Avatar>
          </Box>
          <Typography
            variant="body1"
            sx={{ fontWeight: 'medium', color: '#212529', textAlign: 'center' }}
          >
            {selectedJob.driver.name}
          </Typography>
        </Box>
      </Box>
      {/* Delivery Points Summary - Near user profile (unique names) */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-start', my: 2 }}>
        {(() => {
          const orders =
            selectedJob && Array.isArray(selectedJob.transportOrders)
              ? selectedJob.transportOrders
              : [];

          // Group orders by delivery point to get accurate counts
          const deliveryPointGroups = {};
          orders.forEach((order) => {
            const deliveryPointName =
              order?.branchName ||
              order?.deliveryLocationName ||
              order?.orderName ||
              'Unknown Delivery Point';
            const key = deliveryPointName.toLowerCase();

            if (!deliveryPointGroups[key]) {
              deliveryPointGroups[key] = {
                name: deliveryPointName,
                orders: [],
              };
            }
            deliveryPointGroups[key].orders.push(order);
          });

          // Convert to array and sort delivery points by the earliest orderId in each group
          const deliveryPoints = Object.values(deliveryPointGroups);

          // Sort delivery points based on the order of orderIds in the API response
          deliveryPoints.sort((a, b) => {
            const aIndex = getDeliveryPointSortIndex(a.orders);
            const bIndex = getDeliveryPointSortIndex(b.orders);
            return aIndex - bIndex;
          });
          const totalCount = deliveryPoints.length;

          // Count delivery points that are not fully completed
          const deliveredCount = deliveryPoints.filter((deliveryPoint) => {
            const allOrdersCompleted = deliveryPoint.orders.every((order) => {
              const status = (order?.orderStatus || '').toUpperCase();
              return status === 'DELIVERED';
            });

            return allOrdersCompleted; // keep only fully delivered delivery points
          }).length;

          return (
            <Box
              sx={{
                px: 2,
                py: 1,

                borderRadius: 2,
                border: '1px solid #e9ecef',
              }}
            >
              <Typography
                variant="body2"
                color="#4A4A4A"
                sx={{ fontWeight: 'medium' }}
              >
                Delivery Status :{' '}
                <span style={{ fontSize: '20px', fontWeight: 600 }}>
                  {deliveredCount}
                </span>{' '}
                / {totalCount}
              </Typography>
            </Box>
          );
        })()}
      </Box>
      {/* Route Cards driven by unique delivery points from selectedJob.transportOrders */}
      {(() => {
        const ordersRaw =
          selectedJob && Array.isArray(selectedJob.transportOrders)
            ? selectedJob.transportOrders
            : [];

        // Group orders by delivery point
        const deliveryPointGroups = {};
        ordersRaw.forEach((order) => {
          const deliveryPointName =
            order?.branchName ||
            order?.deliveryLocationName ||
            order?.orderName ||
            'Unknown Delivery Point';
          const key = deliveryPointName.toLowerCase();

          if (!deliveryPointGroups[key]) {
            deliveryPointGroups[key] = {
              name: deliveryPointName,
              orders: [],
            };
          }
          deliveryPointGroups[key].orders.push(order);
        });

        // Convert to array and sort delivery points by the earliest orderId in each group
        const deliveryPointsArray = Object.values(deliveryPointGroups);

        // Sort delivery points based on the order of orderIds in the API response
        deliveryPointsArray.sort((a, b) => {
          const aIndex = getDeliveryPointSortIndex(a.orders);
          const bIndex = getDeliveryPointSortIndex(b.orders);
          return aIndex - bIndex;
        });

        // Sort orders within each delivery point based on the API response order
        const deliveryPoints = deliveryPointsArray.map((deliveryPoint) => ({
          ...deliveryPoint,
          orders: [...deliveryPoint.orders].sort((a, b) => {
            const aIndex = getOrderSortIndex(a?.id);
            const bIndex = getOrderSortIndex(b?.id);
            return aIndex - bIndex;
          }),
        }));

        if (!deliveryPoints.length) {
          return (
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                mb: 2,
                borderRadius: 2,
                borderColor: '#E6EEF6',
                boxShadow: 'none',
              }}
            >
              <Typography variant="body2" color="text.secondary">
                No delivery points found.
              </Typography>
            </Paper>
          );
        }
        const statusStyle = (status) => {
          const s = (status || '').toUpperCase();

          // Get status colors from constants, fallback to PENDING if not found
          const statusKey =
            Object.values(ORDER_STATUSES).find((key) => key === s) ||
            ORDER_STATUSES.PENDING;

          const colors =
            STATUS_COLORS[statusKey] || STATUS_COLORS[ORDER_STATUSES.PENDING];
          const displayName =
            ORDER_STATUS_DISPLAY_NAMES[statusKey] ||
            ORDER_STATUS_DISPLAY_NAMES[ORDER_STATUSES.PENDING];

          return {
            label: displayName,
            sx: {
              backgroundColor: colors.backgroundColor,
              color: colors.color,
            },
          };
        };

        // Calculate overall progress based on completed orders vs total orders
        // const completedCount = orders.filter(o => {
        //   const status = (o?.orderStatus || '').toUpperCase();
        //   return status === 'COMPLETED' || status === 'DELIVERED';
        // }).length;
        // const totalCount = orders.length;
        // const overallProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

        return deliveryPoints.map((deliveryPoint, idx) => {
          const { name, orders } = deliveryPoint;
          const totalPackages = getTotalPackageCountForOrders(orders);
          const branchDistance = getBranchDistanceInfo(
            orders,
            ordersDistance,
            distanceLoading
          );

          // Determine segment: previous delivery point (or start) -> current delivery point
          const fromLabel =
            idx === 0
              ? selectedJob?.currentLocation &&
                selectedJob.currentLocation !== '-'
                ? selectedJob.currentLocation
                : 'Start'
              : deliveryPoints[idx - 1]?.name &&
                deliveryPoints[idx - 1].name !== '-'
              ? deliveryPoints[idx - 1].name
              : 'Start';

          const toLabel = name;
          
          // Get next destination
          const nextDestination = 
            idx < deliveryPoints.length - 1 && deliveryPoints[idx + 1]?.name
              ? deliveryPoints[idx + 1].name
              : null;

          // Check if all orders are delivered
          const allOrdersDelivered = orders.every((order) => {
            const status = (order?.orderStatus || '').toUpperCase();
            return status === 'DELIVERED';
          });

          // Job-level distance/time removed; using per-order badges instead

          return (
            <Paper
              key={`${name}-${idx}`}
              variant="outlined"
              sx={{
                p: 2,
                mb: 2,
                borderRadius: 2,
                borderColor: idx === 0 ? '#2979FF' : '#E6EEF6',
                boxShadow: 'none',
                backgroundColor: idx === 0 ? '#F8F9FF' : 'white',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                }}
              >
                {/* Left side - Delivery point info */}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                      flexWrap: 'wrap',
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                      {name}
                    </Typography>
                    {!allOrdersDelivered &&
                      googleMapsEnabled &&
                      (branchDistance.loading ||
                        branchDistance.info?.distance ||
                        branchDistance.info?.duration) && (
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            flexWrap: 'wrap',
                            justifyContent: 'flex-end',
                            ml: { xs: 0, sm: 'auto' },
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5,
                              backgroundColor: '#E3F2FD',
                              border: '1px solid #1976D2',
                              borderRadius: 1,
                              px: 0.75,
                              py: 0.25,
                              minWidth: 80,
                              justifyContent: 'center',
                            }}
                          >
                            {branchDistance.loading ? (
                              <LoadingSpinner
                                size={12}
                                color="#1976D2"
                                showMessage={false}
                              />
                            ) : (
                              branchDistance.info?.distance && (
                                <>
                                  <DirectionsIcon
                                    sx={{ fontSize: 12, color: '#1976D2' }}
                                  />
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      fontSize: '12px',
                                      fontWeight: 600,
                                      color: '#1976D2',
                                    }}
                                  >
                                    {formatDistance(
                                      branchDistance.info.distance
                                    )}
                                  </Typography>
                                </>
                              )
                            )}
                          </Box>

                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5,
                              backgroundColor: '#FFF3E0',
                              border: '1px solid #F57C00',
                              borderRadius: 1,
                              px: 0.75,
                              py: 0.25,
                              minWidth: 80,
                              justifyContent: 'center',
                            }}
                          >
                            {branchDistance.loading ? (
                              <LoadingSpinner
                                size={12}
                                color="#F57C00"
                                showMessage={false}
                              />
                            ) : (
                              branchDistance.info?.duration && (
                                <Typography
                                  variant="caption"
                                  sx={{
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    color: '#F57C00',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.25,
                                  }}
                                >
                                  <span role="img" aria-label="clock">
                                    ⏱️
                                  </span>
                                  {formatDuration(branchDistance.info.duration)}
                                </Typography>
                              )
                            )}
                          </Box>
                        </Box>
                      )}
                  </Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mb: 1 }}
                  >
                    Orders:
                  </Typography>
                  {orders.map((order, orderIdx) => {
                    // Get order-level dispatch and delivery times
                    const orderDispatchedAt = order?.dispatchedAt;
                    const orderDeliveredAt = order?.deliveredAt;
                    const orderDispatched = formatLocalTime(orderDispatchedAt);
                    const orderDelivered = formatLocalTime(orderDeliveredAt);

                    return (
                      <Box
                        key={order?.id || orderIdx}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          mb: 1.5,
                          p: 1.5,
                          borderRadius: 1.5,
                          backgroundColor: '#F8F9FA',
                          border: '1px solid #E9ECEF',
                          gap: 2,
                        }}
                      >
                        {/* Left side - Order ID and Status */}
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            flex: 1,
                          }}
                        >
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ minWidth: '60px', fontWeight: 600 }}
                          >
                            #{order?.id}
                          </Typography>
                          <Chip
                            label={statusStyle(order?.orderStatus).label}
                            size="small"
                            sx={{
                              ...statusStyle(order?.orderStatus).sx,
                              fontSize: '10px',
                              height: '20px',
                              fontWeight: 600,
                            }}
                          />
                        </Box>

                        {/* Right side - Distance/Time, Dispatch/Delivery, and Audit Icon */}
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-end',
                            gap: 0.75,
                            minWidth: 150,
                          }}
                        >
                          {/* Dispatch and Delivery times */}
                          {(orderDispatched || orderDelivered) && (
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-end',
                                gap: 0.25,
                              }}
                            >
                              {orderDispatched && (
                                <Typography
                                  variant="caption"
                                  fontSize={'11px'}
                                  color="#ebb30c"
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                    fontWeight: 600,
                                  }}
                                >
                                  <span
                                    role="img"
                                    aria-label="truck"
                                    style={{
                                      fontSize: '10px',
                                      display: 'inline-block',
                                    }}
                                  >
                                    🚚
                                  </span>
                                  {`Dispatched At ${orderDispatched}`}
                                </Typography>
                              )}
                              {orderDelivered && (
                                <Typography
                                  variant="caption"
                                  fontSize={'11px'}
                                  color="#2E7D32"
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                    fontWeight: 600,
                                  }}
                                >
                                  <span
                                    role="img"
                                    aria-label="checkmark"
                                    style={{
                                      fontSize: '10px',
                                      display: 'inline-block',
                                    }}
                                  >
                                    ✓
                                  </span>
                                  {`Delivered At ${orderDelivered}`}
                                </Typography>
                              )}
                            </Box>
                          )}
                          {/* Audit Icon */}
                          <IconButton
                            size="small"
                            onClick={() => handleViewAudit(order)}
                            sx={{
                              color: '#1976D2',
                              '&:hover': {
                                backgroundColor: '#E3F2FD',
                              },
                              padding: '4px',
                            }}
                            aria-label="View audit details"
                          >
                            {/* <InfoIcon fontSize="small" /> */}
                            <svg
  width="15"
  height="15"
  viewBox="0 0 16 16"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
>
  <rect
    width="16"
    height="16"
    rx="8"
    fill="#4A4A4A"
    fillOpacity="0.7"
  />
  <path
    d="M8 3.125C7.03582 3.125 6.09329 3.41091 5.2916 3.94659C4.48991 4.48226 3.86507 5.24363 3.49609 6.13442C3.12711 7.02521 3.03057 8.00541 3.21867 8.95107C3.40678 9.89672 3.87108 10.7654 4.55286 11.4471C5.23464 12.1289 6.10328 12.5932 7.04894 12.7813C7.99459 12.9694 8.97479 12.8729 9.86558 12.5039C10.7564 12.1349 11.5177 11.5101 12.0534 10.7084C12.5891 9.90671 12.875 8.96418 12.875 8C12.8736 6.70749 12.3596 5.46831 11.4456 4.55436C10.5317 3.64042 9.29251 3.12636 8 3.125ZM8 12.125C7.18415 12.125 6.38663 11.8831 5.70827 11.4298C5.02992 10.9766 4.50121 10.3323 4.189 9.57857C3.87679 8.82482 3.7951 7.99542 3.95426 7.19525C4.11343 6.39508 4.5063 5.66008 5.08319 5.08318C5.66008 4.50629 6.39508 4.11342 7.19525 3.95426C7.99543 3.7951 8.82483 3.87679 9.57857 4.189C10.3323 4.50121 10.9766 5.02992 11.4298 5.70827C11.8831 6.38663 12.125 7.18415 12.125 8C12.1238 9.09364 11.6888 10.1421 10.9154 10.9154C10.1421 11.6888 9.09364 12.1238 8 12.125ZM8.75 10.25C8.75 10.3495 8.71049 10.4448 8.64017 10.5152C8.56984 10.5855 8.47446 10.625 8.375 10.625C8.17609 10.625 7.98532 10.546 7.84467 10.4053C7.70402 10.2647 7.625 10.0739 7.625 9.875V8C7.52555 8 7.43016 7.96049 7.35984 7.89016C7.28951 7.81984 7.25 7.72446 7.25 7.625C7.25 7.52554 7.28951 7.43016 7.35984 7.35984C7.43016 7.28951 7.52555 7.25 7.625 7.25C7.82391 7.25 8.01468 7.32902 8.15533 7.46967C8.29598 7.61032 8.375 7.80109 8.375 8V9.875C8.47446 9.875 8.56984 9.91451 8.64017 9.98483C8.71049 10.0552 8.75 10.1505 8.75 10.25ZM7.25 5.9375C7.25 5.82625 7.28299 5.71749 7.3448 5.62499C7.40661 5.53249 7.49446 5.46039 7.59724 5.41782C7.70003 5.37524 7.81313 5.3641 7.92224 5.38581C8.03135 5.40751 8.13158 5.46109 8.21025 5.53975C8.28892 5.61842 8.34249 5.71865 8.36419 5.82776C8.3859 5.93688 8.37476 6.04998 8.33218 6.15276C8.28961 6.25554 8.21751 6.34339 8.12501 6.4052C8.03251 6.46701 7.92375 6.5 7.8125 6.5C7.66332 6.5 7.52024 6.44074 7.41475 6.33525C7.30927 6.22976 7.25 6.08668 7.25 5.9375Z"
    fill="white"
  />
</svg>

                          </IconButton>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              </Box>
              {/* <Box sx={{ mt: 2 }}>
                <LinearProgress 
                  variant="determinate" 
                  value={overallProgress} 
                  sx={{ 
                    height: 8, 
                    borderRadius: 4,
                    backgroundColor: overallProgress === 0 ? '#E0E0E0' : '#E3F2FD',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: overallProgress === 100 ? '#4CAF50' : '#2979FF'
                    }
                  }} 
                />
                <Typography variant="caption" color="text.secondary" sx={{ float: 'right' }}>
                  {completedCount}/{totalCount} completed ({overallProgress}%)
                </Typography>
              </Box> */}
              {/* <Box sx={{ mt: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  {completedCount}/{totalCount} completed ({overallProgress}%)
                </Typography>
              </Box> */}
              <Box
                sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}
              >
                 {nextDestination && ( <Box sx={{ transform: 'rotate(180deg)', fontSize: '16px' }}>
                  <span role="img" aria-label="refresh">
                    ↺
                  </span>
                </Box>)}
                <Box>
                 
                  {nextDestination && (
                    <>
                    <Typography variant="body2">{toLabel}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {nextDestination}
                    </Typography>
                    </>
                     
                  ) }
                </Box>
                <Box sx={{ ml: 'auto' }}>
                  <Button
                    size="small"
                    variant="contained"
                    color="primary"
                    sx={{ textTransform: 'none', px: 2 }}
                    endIcon={
                      expandedOrderId === `${name}-${idx}` ? (
                        <ExpandLessIcon />
                      ) : (
                        <ExpandMoreIcon />
                      )
                    }
                    onClick={() => toggleOrderDetails(`${name}-${idx}`, orders)}
                  >
                    Details
                  </Button>
                </Box>
              </Box>

              {/* Order Items Section - Collapsible */}
              <Collapse in={expandedOrderId === `${name}-${idx}`}>
                <Box sx={{ mt: 2 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 1.5,
                      mb: 1.5,
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="#313131"
                      fontSize="14px"
                      sx={{ display: 'block' }}
                    >
                      Orders for {name} ({orders.length} order
                      {orders.length !== 1 ? 's' : ''})
                    </Typography>
                    <Box
                      sx={{
                        px: 1.5,
                        py: 0.75,
                        borderRadius: 1.5,
                        bgcolor: '#0E4E97',
                        color: '#fff',
                        display: 'inline-flex',
                        alignItems: 'baseline',
                        gap: 0.75,
                        boxShadow: '0 2px 8px rgba(14, 78, 151, 0.28)',
                      }}
                    >
                       <Typography
                        component="span"
                        sx={{
                          fontWeight: 600,
                          fontSize: '1.25rem',
                          lineHeight: 1,
                        }}
                      >
                        {totalPackages}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          opacity: 0.92,
                          fontSize: '11px',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                        }}
                      >
                        crates
                      </Typography>
                     
                    </Box>
                  </Box>

                  {orders.map((order, orderIdx) => {
                    return (
                      <Box
                        key={order?.id || orderIdx}
                        sx={{
                          mb: 2,
                          p: 1.5,
                          borderRadius: 1,
                          backgroundColor: '#DDEDFF',
                          border: '1px solid #276CB9',
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            mb: 1,
                            flexWrap: 'wrap',
                            gap: 1,
                          }}
                        >
                          <Typography
                            variant="caption"
                            fontSize={'12px'}
                            color="#0E4E97"
                            fontWeight={600}
                            sx={{ display: 'flex', alignItems: 'center' }}
                          >
                            Order #{order?.id} - Status:{' '}
                            {statusStyle(order?.orderStatus).label}
                            {editingOrderId !== order?.id && (
                              <IconButton
                                size="small"
                                onClick={() => startEditQuantities(order?.id)}
                                sx={{ color: '#0E4E97', padding: '2px', ml: 1, '&:hover': { backgroundColor: '#E3F2FD' } }}
                                aria-label="Edit quantities"
                              >
                                <EditIcon sx={{ fontSize: '14px' }} />
                              </IconButton>
                            )}
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(1, 1fr)',
                            gap: 1,
                          }}
                        >
                          {loadingOrderIds[order?.id] && (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
                              <LoadingSpinner
                                size={24}
                                message="Loading items..."
                              />
                            </Box>
                          )}

                          {!loadingOrderIds[order?.id] && errorByOrderId[order?.id] && (
                            <Box sx={{ py: 1 }}>
                              <Typography
                                variant="caption"
                                fontSize="14px"
                                color="error"
                                sx={{ display: 'block', mb: 0.5 }}
                              >
                                {errorByOrderId[order.id]}
                              </Typography>
                              <Typography
                                variant="caption"
                                fontSize="14px"
                                color="primary"
                                sx={{ cursor: 'pointer', fontWeight: 600 }}
                                onClick={() => fetchOrderPackages(order.id)}
                              >
                                Retry
                              </Typography>
                            </Box>
                          )}

                          {!loadingOrderIds[order?.id] &&
                            !errorByOrderId[order?.id] &&
                            (() => {
                            const { flattenedItems } = getOrderItems(order);
                            return flattenedItems.length > 0 ? (
                              flattenedItems.map((it, i) => (
                                <Box
                                  key={i}
                                  sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    width: '100%',
                                  }}
                                >
                                  {/* Left side — Sequence No + Item name */}
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 1,
                                    }}
                                  >
                                    {/* Sequence number */}
                                    <Typography
                                      variant="caption"
                                      fontSize="14px"
                                      color="#0E4E97"
                                      sx={{ fontWeight: 500, minWidth: '20px' }} // fixed width for alignment
                                    >
                                      {i + 1}.
                                    </Typography>

                                    {/* Item name */}
                                    <Typography
                                      variant="caption"
                                      fontSize="14px"
                                      color="#0E4E97"
                                      sx={{ fontWeight: 500 }}
                                    >
                                      {it.name}
                                    </Typography>
                                  </Box>

                                  {/* Right side — packageQty → icon → itemQty or Edit Controls */}
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 0.5,
                                    }}
                                  >
                                    {editingOrderId === order?.id ? (
                                      <>
                                        {/* Edit Mode - Quantity Controls */}
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                          {/* Decrement Button */}
                                          <IconButton
                                            size="small"
                                            onClick={() =>
                                              decrementQuantity(order?.id, i, it.itemQty)
                                            }
                                            sx={{
                                              color: '#0E4E97',
                                              border: '1px solid #0E4E97',
                                              borderRadius: '4px',
                                              padding: '2px',
                                              width: '28px',
                                              height: '28px',
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              '&:hover': {
                                                backgroundColor: '#F5F5F5',
                                              },
                                            }}
                                          >
                                            <RemoveIcon
                                              sx={{ fontSize: '14px' }}
                                            />
                                          </IconButton>

                                          {/* Quantity Input */}
                                          <TextField
                                            type="number"
                                            value={
                                              editQuantities[
                                                `${order?.id}-${i}`
                                              ] !== undefined
                                                ? editQuantities[`${order?.id}-${i}`]
                                                : it.itemQty
                                            }
                                            onChange={(e) =>
                                              updateItemQuantity(
                                                order?.id,
                                                i,
                                                e.target.value
                                              )
                                            }
                                            onBlur={(e) => {
                                              // If empty on blur, set to original value
                                              if (e.target.value === '' || e.target.value === null) {
                                                updateItemQuantity(
                                                  order?.id,
                                                  i,
                                                  it.itemQty
                                                );
                                              }
                                            }}
                                            inputProps={{
                                              style: {
                                                textAlign: 'center',
                                                fontSize: '14px',
                                              },
                                              min: '0',
                                              sx: {
                                                '&::-webkit-outer-spin-button, &::-webkit-inner-spin-button': {
                                                  '-webkit-appearance': 'none',
                                                  margin: 0,
                                                },
                                                '&[type=number]': {
                                                  '-moz-appearance': 'textfield',
                                                },
                                              },
                                            }}
                                            sx={{
                                              width: '45px',
                                              '& input': {
                                                padding: '4px 0',
                                              },
                                              '& .MuiOutlinedInput-root': {
                                                padding: '0px',
                                                borderColor: '#0E4E97',
                                              },
                                              '& .MuiOutlinedInput-input': {
                                                padding: '4px 4px',
                                              },
                                            }}
                                            size="small"
                                          />

                                          {/* Increment Button */}
                                          <IconButton
                                            size="small"
                                            onClick={() =>
                                              incrementQuantity(order?.id, i, it.itemQty)
                                            }
                                            sx={{
                                              color: '#0E4E97',
                                              border: '1px solid #0E4E97',
                                              borderRadius: '4px',
                                              padding: '2px',
                                              width: '28px',
                                              height: '28px',
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              '&:hover': {
                                                backgroundColor: '#F5F5F5',
                                              },
                                            }}
                                          >
                                            <AddIcon sx={{ fontSize: '14px' }} />
                                          </IconButton>
                                        </Box>
                                      </>
                                    ) : (
                                      <>
                                        {/* View Mode - Display Quantities */}
                                        <Typography
                                          variant="caption"
                                          fontSize="14px"
                                          color="#0E4E97"
                                          sx={{ fontWeight: 500 }}
                                        >
                                          {it.packageQty}
                                        </Typography>

                                        <svg
                                          width="16"
                                          height="16"
                                          viewBox="0 0 18 18"
                                          fill="none"
                                          xmlns="http://www.w3.org/2000/svg"
                                        >
                                          <path
                                            d="M15.7275 4.65176L9.54 1.26622C9.37468 1.17487 9.18888 1.12695 9 1.12695C8.81112 1.12695 8.62532 1.17487 8.46 1.26622L2.2725 4.65317C2.0958 4.74985 1.94829 4.89221 1.84539 5.06536C1.74248 5.23852 1.68796 5.43612 1.6875 5.63755V12.3622C1.68796 12.5637 1.74248 12.7613 1.84539 12.9344C1.94829 13.1076 2.0958 13.2499 2.2725 13.3466L8.46 16.7336C8.62532 16.8249 8.81112 16.8728 9 16.8728C9.18888 16.8728 9.37468 16.8249 9.54 16.7336L15.7275 13.3466C15.9042 13.2499 16.0517 13.1076 16.1546 12.9344C16.2575 12.7613 16.312 12.5637 16.3125 12.3622V5.63825C16.3124 5.43647 16.2581 5.23842 16.1551 5.06486C16.0522 4.8913 15.9045 4.74862 15.7275 4.65176ZM9 2.25059L14.6489 5.34434L12.5557 6.49044L6.90609 3.39669L9 2.25059ZM9 8.43809L3.35109 5.34434L5.73469 4.03934L11.3836 7.13309L9 8.43809ZM2.8125 6.32872L8.4375 9.407V15.4391L2.8125 12.3629V6.32872ZM15.1875 12.3601L9.5625 15.4391V9.40981L11.8125 8.17864V10.6881C11.8125 10.8373 11.8718 10.9804 11.9773 11.0858C12.0827 11.1913 12.2258 11.2506 12.375 11.2506C12.5242 11.2506 12.6673 11.1913 12.7727 11.0858C12.8782 10.9804 12.9375 10.8373 12.9375 10.6881V7.5627L15.1875 6.32872V12.3594V12.3601Z"
                                            fill="#0E4E97"
                                          />
                                        </svg>

                                        <Typography
                                          variant="caption"
                                          fontSize="14px"
                                          color="#0E4E97"
                                          sx={{ fontWeight: 500 }}
                                        >
                                          {it.itemQty}
                                        </Typography>
                                      </>
                                    )}
                                  </Box>
                                </Box>
                              ))
                            ) : (
                              <Typography
                                variant="caption"
                                fontSize={'14px'}
                                color="#0E4E97"
                                fontWeight={600}
                              >
                                {packagesByOrderId[order?.id] === undefined
                                  ? 'Loading items...'
                                  : 'No items'}
                              </Typography>
                            );
                          })()}
                        </Box>
                        {/* Save and Cancel Buttons for Edit Mode */}
                        {editingOrderId === order?.id && (
                          <Box
                            sx={{
                              display: 'flex',
                              gap: 1,
                              justifyContent: 'flex-end',
                              mt: 2,
                              pt: 2,
                              borderTop: '1px solid #ADD8E6',
                            }}
                          >
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={cancelEditQuantities}
                              startIcon={<CloseIcon sx={{ fontSize: '16px' }} />}
                              sx={{
                                color: '#666',
                                borderColor: '#ddd',
                                textTransform: 'none',
                                fontSize: '13px',
                                '&:hover': {
                                  backgroundColor: '#f5f5f5',
                                },
                              }}
                            >
                              Cancel
                            </Button>
                            <Button
                              size="small"
                              variant="contained"
                              onClick={saveQuantityChanges}
                              startIcon={<SaveIcon sx={{ fontSize: '16px' }} />}
                              sx={{
                                backgroundColor: '#0E4E97',
                                textTransform: 'none',
                                fontSize: '13px',
                                '&:hover': {
                                  backgroundColor: '#0A3A6F',
                                },
                              }}
                            >
                              Save
                            </Button>
                          </Box>
                        )}
                      </Box>
                    );
                  })}
                  {/* <hr style={{ border: '1px solid #8BC1FD80' }} /> */}
                  {/* <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                      {(() => {
                        const { itemsTotal, itemsCount } = getOrderItems(order);
                        return (
                          <>
                            <Typography variant="caption" fontSize={"18px"} fontWeight={600} color='#0E4E97'>Total</Typography>
                            <Typography variant="caption" fontSize={"18px"} fontWeight={600} color='#0E4E97'>
                              {itemsTotal} ({itemsCount} items)
                            </Typography>
                          </>
                        );
                      })()}
                    </Box> */}
                </Box>
              </Collapse>
            </Paper>
          );
        });
      })()}

      {/* Audit Details Modal */}
      <Dialog
        open={auditModalOpen}
        onClose={handleCloseAuditModal}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle
          sx={{
            fontWeight: 700,
            fontSize: '1.2rem',
            borderBottom: '1px solid #e0e0e0',
            pb: 2,
          }}
        >
          Audit Details - Order #{selectedOrderForAudit?.id}
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {auditLoading ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 200,
              }}
            >
              <LoadingSpinner size={40} message="Loading audit details..." />
            </Box>
          ) : auditData ? (
            <TableContainer>
              {auditData.error && (
                <Typography variant="body2" color="error" sx={{ mb: 2 }}>
                  Failed to load audit history. Please try again.
                </Typography>
              )}
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>When</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Event</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Details</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>By</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(auditData.events || []).map((event) => (
                    <TableRow key={event.id}>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        {formatLocalTime(event.occurredAt) ||
                          (event.occurredAt
                            ? new Date(event.occurredAt).toLocaleString()
                            : '-')}
                      </TableCell>
                      <TableCell>
                        {event.eventType === 'QUANTITY_ADJUSTMENT'
                          ? 'Quantity adjustment'
                          : event.eventType === 'STATUS_CHANGE'
                          ? 'Status change'
                          : event.eventType || '-'}
                      </TableCell>
                      <TableCell>
                        {formatAuditEventDetails(event)}
                        {event.notes &&
                          event.eventType === 'QUANTITY_ADJUSTMENT' && (
                            <Typography
                              variant="caption"
                              display="block"
                              color="text.secondary"
                              sx={{ mt: 0.5 }}
                            >
                              {event.notes}
                            </Typography>
                          )}
                      </TableCell>
                      <TableCell>{event.performedBy || '-'}</TableCell>
                    </TableRow>
                  ))}
                  {(!auditData.events || auditData.events.length === 0) &&
                    !auditData.error && (
                      <TableRow>
                        <TableCell colSpan={4} align="center">
                          <Typography variant="body2" color="text.secondary">
                            No audit events recorded for this order.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 200,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                No audit data available
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, pt: 2 }}>
          <Button
            onClick={handleCloseAuditModal}
            variant="contained"
            sx={{
              backgroundColor: '#313131',
              color: '#fff',
              '&:hover': {
                backgroundColor: '#222',
              },
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default InfoScreen;
