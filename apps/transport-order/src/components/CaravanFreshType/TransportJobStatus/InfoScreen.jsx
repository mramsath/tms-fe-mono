import React, { useState, useEffect, useCallback } from 'react';
import { Box, Paper, Typography, Chip, Button, Collapse } from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import Avatar from '@mui/material/Avatar';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import DirectionsIcon from '@mui/icons-material/Directions';
import { getDistanceToGeofence } from '../../../services/TransportJobService';
import { LoadingSpinner } from '@tms/shared';

const InfoScreen = ({
  selectedJob,
  globalFilters,
  closeDetails,
  formatDrawerDate,
}) => {
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [ordersDistance, setOrdersDistance] = useState({});
  const [distanceLoading, setDistanceLoading] = useState({});

  // Fetch distance data for all orders
  const fetchDistanceData = useCallback(async () => {
    if (!selectedJob?.transportOrders?.length) return;

    const vehicleName =
      selectedJob.vehicleName || selectedJob.vehicleRegistration;
    if (!vehicleName) return;

    // Mark all orders as loading initially
    const loadingState = {};
    selectedJob.transportOrders.forEach((order, index) => {
      if (order?.geofencePointDTO?.geofenceId) {
        loadingState[index] = true;
      }
    });
    setDistanceLoading(loadingState);

    try {
      const distancePromises = selectedJob.transportOrders.map(
        async (order, index) => {
          if (!order?.geofencePointDTO?.geofenceId) {
            setDistanceLoading((prev) => ({ ...prev, [index]: false }));
            return { index, distance: null, duration: null };
          }

          try {
            const distanceData = await getDistanceToGeofence(
              vehicleName,
              order.geofencePointDTO.geofenceId
            );
            setDistanceLoading((prev) => ({ ...prev, [index]: false }));
            return {
              index,
              distance: distanceData.distanceInMeters,
              duration: distanceData.durationInSeconds,
            };
          } catch (error) {
            console.error(
              `Error fetching distance for order ${order.id}:`,
              error
            );
            setDistanceLoading((prev) => ({ ...prev, [index]: false }));
            return { index, distance: null, duration: null };
          }
        }
      );

      const distanceResults = await Promise.all(distancePromises);
      const distanceMap = {};
      distanceResults.forEach((result) => {
        if (result.distance !== null || result.duration !== null) {
          distanceMap[result.index] = {
            distance: result.distance,
            duration: result.duration,
          };
        }
      });

      setOrdersDistance(distanceMap);
    } catch (error) {
      console.error('Error fetching distance data:', error);
    }
  }, [selectedJob]);

  // Fetch distance data when component loads
  useEffect(() => {
    fetchDistanceData();
  }, [fetchDistanceData]);

  if (!selectedJob) return null;

  const toggleOrderDetails = (orderId) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  const formatDistance = (distanceInMeters) => {
    if (!distanceInMeters) return null;
    const km = distanceInMeters / 1000;
    return `${km.toFixed(1)} km away`;
  };

  const formatDuration = (durationInSeconds) => {
    if (!durationInSeconds) return null;
    const hours = Math.floor(durationInSeconds / 3600);
    const minutes = Math.floor((durationInSeconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m away`;
    }
    return `${minutes}m away`;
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

  return (
    <Box sx={{ p: 2 }}>
      {/* Vehicle + Driver Row with Profile Images */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 4, mb: 3 }}>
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

        {/* Delivery Points Summary - Near user profile (unique names) */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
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

            const deliveryPoints = Object.values(deliveryPointGroups);
            const totalCount = deliveryPoints.length;

            // Count delivery points that are not fully completed
            const pendingCount = deliveryPoints.filter((deliveryPoint) => {
              const allOrdersCompleted = deliveryPoint.orders.every((order) => {
                const status = (order?.orderStatus || '').toUpperCase();
                return status === 'COMPLETED' || status === 'DELIVERED';
              });
              return !allOrdersCompleted;
            }).length;
            return (
              <>
                <Box
                  sx={{
                    px: 2,
                    py: 1,
                    backgroundColor: '#CACACA',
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
                      {pendingCount}
                    </span>{' '}
                    / {totalCount}
                  </Typography>
                </Box>
                {/* <Box
                  sx={{
                    px: 2,
                    py: 1,
                    backgroundColor: '#f8f9fa',
                    borderRadius: 2,
                    border: '1px solid #e9ecef',
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontWeight: 'medium' }}
                  >
                    In Progress delivery points: {pendingCount}
                  </Typography>
                </Box> */}
              </>
            );
          })()}
        </Box>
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

        const deliveryPoints = Object.values(deliveryPointGroups);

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
        const toTime = (v) => {
          try {
            if (!v) return '-';
            const d = new Date(v);
            return isNaN(d.getTime())
              ? '-'
              : d.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                });
          } catch {
            return '-';
          }
        };
        const statusStyle = (status) => {
          const s = (status || '').toUpperCase();

          if (s === 'COMPLETED')
            return {
              label: 'Completed',
              sx: { backgroundColor: '#006355', color: '#FFFFFF' },
            };
          if (s === 'DELIVERED')
            return {
              label: 'Delivered',
              sx: { backgroundColor: '#006355', color: '#FFFFFF' },
            };
          if (s === 'DISPATCHED')
            return {
              label: 'Dispatched',
              sx: { backgroundColor: '#006355', color: '#FFFFFF' },
            };
          if (s === 'IN_PROGRESS')
            return {
              label: 'In Progress',
              sx: { backgroundColor: '#276CB9', color: '#FFFFFF' },
            };
          if (s === 'CANCELLED')
            return {
              label: 'Cancelled',
              sx: { backgroundColor: '#C62828', color: '#FFFFFF' },
            };
          return {
            label: 'Pending',
            sx: { backgroundColor: '#666666', color: '#FFFFFF' },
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

          // Get the overall status for this delivery point (if all orders are completed/delivered, show completed)
          const allOrdersCompleted = orders.every((order) => {
            const status = (order?.orderStatus || '').toUpperCase();
            return status === 'COMPLETED' || status === 'DELIVERED';
          });
          const anyOrderCompleted = orders.some((order) => {
            const status = (order?.orderStatus || '').toUpperCase();
            return status === 'COMPLETED' || status === 'DELIVERED';
          });

          // Determine the overall status for this delivery point
          let overallStatus = 'PENDING';
          if (allOrdersCompleted) {
            overallStatus = 'COMPLETED';
          } else if (anyOrderCompleted) {
            overallStatus = 'IN_PROGRESS';
          }

          const st = statusStyle(overallStatus);
          const fromLabel =
            selectedJob?.currentLocation || selectedJob?.route || 'Origin';
          const toLabel = name;

          // Use only real timestamps
          const dispatchedAt = selectedJob?.dispatchedAt;
          const deliveredAt = selectedJob?.deliveredAt;
          console.log({ selectedJob });

          const dispatched = dispatchedAt
            ? toTime(new Date(dispatchedAt))
            : null;
          const arrival = deliveredAt ? toTime(new Date(deliveredAt)) : null;

          const distanceData = ordersDistance[idx] || {};
          const hasDistanceData =
            distanceData.distance || distanceData.duration;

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
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 'medium', mb: 1 }}
                  >
                    {name}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mb: 0.5 }}
                  >
                    Orders:
                  </Typography>
                  {orders.map((order, orderIdx) => (
                    <Box
                      key={order?.id || orderIdx}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        mb: 0.5,
                      }}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ minWidth: '60px' }}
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
                        }}
                      />
                    </Box>
                  ))}
                </Box>

                {/* Center - Status chip */}
                {/* <Box sx={{ display: 'flex', alignItems: 'center', mx: 2 }}>
                  <Chip label={st.label} size="small" sx={st.sx} />
                </Box> */}

                {/* Right side - Distance, time info */}
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: 0.5,
                  }}
                >
                  {/* Distance and duration badges */}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      mb: 0.5,
                    }}
                  >
                    {/* Distance */}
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
                        minWidth: 70,
                        justifyContent: 'center',
                      }}
                    >
                      {distanceLoading[idx] ? (
                        <LoadingSpinner
                          size={12}
                          color="#1976D2"
                          showMessage={false}
                        />
                      ) : (
                        distanceData?.distance && (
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
                              {formatDistance(distanceData.distance)}
                            </Typography>
                          </>
                        )
                      )}
                    </Box>

                    {/* Duration */}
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
                        minWidth: 70,
                        justifyContent: 'center',
                      }}
                    >
                      {distanceLoading[idx] ? (
                        <LoadingSpinner
                          size={12}
                          color="#F57C00"
                          showMessage={false}
                        />
                      ) : (
                        distanceData?.duration && (
                          <Typography
                            variant="caption"
                            sx={{
                              fontSize: '12px',
                              fontWeight: 600,
                              color: '#F57C00',
                            }}
                          >
                            <span role="img" aria-label="clock">
                              ⏱️
                            </span>{' '}
                            {formatDuration(distanceData.duration)}
                          </Typography>
                        )
                      )}
                    </Box>
                  </Box>

                  {/* Dispatch and arrival times */}
                  {dispatched && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      align="right"
                      sx={{ display: 'block', mt: 0.5 }}
                    >
                      Dispatched {dispatched}
                    </Typography>
                  )}

                  {arrival && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      align="right"
                    >
                      Delivered {arrival}
                    </Typography>
                  )}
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
                <Box sx={{ transform: 'rotate(180deg)', fontSize: '16px' }}>
                  <span role="img" aria-label="refresh">
                    ↺
                  </span>
                </Box>
                <Box>
                  <Typography variant="body2">{fromLabel}</Typography>
                  <Typography variant="caption" color="text.secondary">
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

                  {orders.map((order, orderIdx) => (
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
                      <Typography
                        variant="caption"
                        fontSize={'12px'}
                        color="#0E4E97"
                        fontWeight={600}
                        sx={{ display: 'block', mb: 1 }}
                      >
                        Order #{order?.id} - Status:{' '}
                        {statusStyle(order?.orderStatus).label}
                      </Typography>
                      <Box
                        sx={{
                          // display: 'grid',
                          // gridTemplateColumns: 'repeat(2, 1fr)',
                          // gap: 1,
                          display: 'flex',
                          flexDirection: 'row',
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
                                  justifyContent: 'space-between', // pins left and right
                                  alignItems: 'center',
                                  width: '100%',
                                }}
                              >
                                {/* Left side — Item name */}
                                <Typography
                                  variant="caption"
                                  fontSize="14px"
                                  color="#0E4E97"
                                  sx={{ fontWeight: 500 }}
                                >
                                  {it.name}
                                </Typography>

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
                  ))}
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
    </Box>
  );
};

export default InfoScreen;
