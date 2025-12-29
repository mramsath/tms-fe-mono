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
} from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import Avatar from '@mui/material/Avatar';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import DirectionsIcon from '@mui/icons-material/Directions';
import InfoIcon from '@mui/icons-material/Info';
import {
  getOrderDistancesTimes,
  getTransportOrder,
} from '../../../services/TransportOrderService';
import { LoadingSpinner } from '@tms/shared';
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

  // Fetch order-level distance/time for all orders
  const fetchDistanceData = useCallback(async () => {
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
      // Fetch full order details which should include audit information
      const orderDetails = await getTransportOrder(order.id);
      setAuditData(orderDetails);
    } catch (error) {
      console.error('Error fetching audit details:', error);
      // If API fails, use the order data we already have
      setAuditData(order);
    } finally {
      setAuditLoading(false);
    }
  };

  const handleCloseAuditModal = () => {
    setAuditModalOpen(false);
    setSelectedOrderForAudit(null);
    setAuditData(null);
  };

  if (!selectedJob) return null;

  const toggleOrderDetails = (orderId) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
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
    const packageList = order.packageDTOS || [];

    const flattenedItems = packageList.flatMap((pkg) => {
      const packageQty = Number(pkg.packageQty) || 0;
      const transportItems = pkg.transportItemDTOS || [];

      return transportItems.map((it) => {
        const name =
          it.product?.name || it.product?.itemCode || 'Unnamed Product';
        const itemQty = Number(it.totalItemQty) || 0;
        const unitRaw = it.product?.baseUom || it.product?.uom || '';
        const unit =
          typeof unitRaw === 'string' && unitRaw.toLowerCase() === 'piece'
            ? 'pieces'
            : unitRaw;

        return {
          name,
          packageQty,
          itemQty,
          unit,
        };
      });
    });

    // Optional: totals
    const itemsCount = flattenedItems.length;
    const itemsTotal = flattenedItems.reduce(
      (sum, it) => sum + (it.itemQty || 0),
      0
    );

    return { flattenedItems, itemsCount, itemsTotal };
  };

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
                            <InfoIcon fontSize="small" />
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
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {fromLabel}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    →
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {toLabel}
                  </Typography>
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
                    onClick={() => toggleOrderDetails(`${name}-${idx}`)}
                  >
                    Details
                  </Button>
                </Box>
              </Box>

              {/* Order Items Section - Collapsible */}
              <Collapse in={expandedOrderId === `${name}-${idx}`}>
                <Box sx={{ mt: 2 }}>
                  <Typography
                    variant="caption"
                    color="#313131"
                    fontSize={'14px'}
                    sx={{ mb: 1, display: 'block' }}
                  >
                    Orders for {name} ({orders.length} order
                    {orders.length !== 1 ? 's' : ''})
                  </Typography>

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
                            sx={{ display: 'block' }}
                          >
                            Order #{order?.id} - Status:{' '}
                            {statusStyle(order?.orderStatus).label}
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(1, 1fr)',
                            gap: 1,
                          }}
                        >
                          {(() => {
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

                                  {/* Right side — packageQty → icon → itemQty */}
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 0.5,
                                    }}
                                  >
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
                                No items
                              </Typography>
                            );
                          })()}
                        </Box>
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
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Field</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Value</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {auditData.createdAt && (
                    <TableRow>
                      <TableCell>Created At</TableCell>
                      <TableCell>
                        {formatLocalTime(auditData.createdAt) ||
                          new Date(auditData.createdAt).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  )}
                  {auditData.createdBy && (
                    <TableRow>
                      <TableCell>Created By</TableCell>
                      <TableCell>{auditData.createdBy}</TableCell>
                    </TableRow>
                  )}
                  {auditData.updatedAt && (
                    <TableRow>
                      <TableCell>Updated At</TableCell>
                      <TableCell>
                        {formatLocalTime(auditData.updatedAt) ||
                          new Date(auditData.updatedAt).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  )}
                  {auditData.updatedBy && (
                    <TableRow>
                      <TableCell>Updated By</TableCell>
                      <TableCell>{auditData.updatedBy}</TableCell>
                    </TableRow>
                  )}
                  {auditData.lastModifiedDate && (
                    <TableRow>
                      <TableCell>Last Modified</TableCell>
                      <TableCell>
                        {formatLocalTime(auditData.lastModifiedDate) ||
                          new Date(auditData.lastModifiedDate).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  )}
                  {auditData.lastModifiedBy && (
                    <TableRow>
                      <TableCell>Last Modified By</TableCell>
                      <TableCell>{auditData.lastModifiedBy}</TableCell>
                    </TableRow>
                  )}
                  {auditData.version && (
                    <TableRow>
                      <TableCell>Version</TableCell>
                      <TableCell>{auditData.version}</TableCell>
                    </TableRow>
                  )}
                  {!auditData.createdAt &&
                    !auditData.updatedAt &&
                    !auditData.lastModifiedDate && (
                      <TableRow>
                        <TableCell colSpan={2} align="center">
                          <Typography variant="body2" color="text.secondary">
                            No audit information available for this order.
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
