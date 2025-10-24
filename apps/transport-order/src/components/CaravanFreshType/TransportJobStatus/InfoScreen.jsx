import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Chip,
  Button,
  Collapse,
} from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import Avatar from '@mui/material/Avatar';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import DirectionsIcon from '@mui/icons-material/Directions';
import { getDistanceToGeofence } from '../../../services/TransportJobService';

const InfoScreen = ({ selectedJob, globalFilters, closeDetails, formatDrawerDate }) => {
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [ordersDistance, setOrdersDistance] = useState({});

  if (!selectedJob) return null;

  const toggleOrderDetails = (orderId) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  // Fetch distance data for all orders
  const fetchDistanceData = async () => {
    if (!selectedJob?.transportOrders?.length) return;

    const vehicleName = selectedJob.vehicleName || selectedJob.vehicleRegistration;
    if (!vehicleName) return;

    try {
      const distancePromises = selectedJob.transportOrders.map(async (order, index) => {
        if (!order?.geofencePointDTO?.geofenceId) return { index, distance: null, duration: null };

        try {
          const distanceData = await getDistanceToGeofence(vehicleName, order.geofencePointDTO.geofenceId);
          return {
            index,
            distance: distanceData.distanceInMeters,
            duration: distanceData.durationInSeconds
          };
        } catch (error) {
          console.error(`Error fetching distance for order ${order.id}:`, error);
          return { index, distance: null, duration: null };
        }
      });

      const distanceResults = await Promise.all(distancePromises);
      const distanceMap = {};
      distanceResults.forEach(result => {
        if (result.distance !== null || result.duration !== null) {
          distanceMap[result.index] = {
            distance: result.distance,
            duration: result.duration
          };
        }
      });

      setOrdersDistance(distanceMap);
    } catch (error) {
      console.error('Error fetching distance data:', error);
    }
  };

  // Fetch distance data when component loads
  useEffect(() => {
    fetchDistanceData();
  }, [selectedJob]);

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

  const getOrderItems = (order) => {
    const packageList = order.packageDTOS || [];
    const items = packageList.flatMap((p) => (p.transportItemDTOS || []));
    const itemsCount = items.length;
    const itemsTotal = items.reduce((sum, it) => sum + (Number(it.totalItemQty) || 0), 0);

    // Flatten items with product names and units
    const flattenedItems = items.map((it) => {
      const name = (it.product && (it.product.name || it.product.itemCode)) || 'Item';
      const qty = it.totalItemQty != null ? Number(it.totalItemQty) : null;
      const unitRaw = (it.product && (it.product.baseUom || it.product.uom)) || undefined;
      const unit = typeof unitRaw === 'string' && unitRaw.toLowerCase() === 'piece' ? 'pieces' : unitRaw;
      return { name, qty, unit };
    });

    return { flattenedItems, itemsCount, itemsTotal };
  };

  return (
    <Box sx={{ p: 2 }}>
      {/* Vehicle + Driver Row with Profile Images */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 4, mb: 3 }}>
        {/* Vehicle Profile Image - Larger and more prominent */}
        <Box sx={{ display: 'flex',flexDirection: 'column', }}>
          <Box sx={{ 
            width: 60, 
            height: 60, 
            backgroundColor: '#f8f9fa', 
            borderRadius: 2, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            border: '2px solid #e9ecef',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            mb: 1
          }}>
            <LocalShippingIcon sx={{ color: '#053E7F', fontSize: 32 }} />
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#212529', mb: 0.5, }}>
            {selectedJob.vehicle}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'medium',   }}>
            Heavy Truck
          </Typography>
          
        </Box>
        
        {/* Driver Profile Image - Larger and more prominent */}
        <Box sx={{ display: 'flex',flexDirection: 'column',alignItems: 'center'}}>
          <Box sx={{ 
            width: 60, 
            height: 60, 
            backgroundColor: '#f8f9fa', 
            borderRadius: '50%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            border: '2px solid #e9ecef',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            mb: 1
          }}>
            <Avatar sx={{ width: 56, height: 56, fontSize: 18, backgroundColor: '#6c757d', fontWeight: 'bold' }}>
              {selectedJob.driver.name.split(' ').map(n => n[0]).join('')}
            </Avatar>
          </Box>
          <Typography variant="body1" sx={{ fontWeight: 'medium', color: '#212529', textAlign: 'center' }}>
            {selectedJob.driver.name}
          </Typography>
        </Box>
        
      {/* Delivery Points Summary - Near user profile (unique names) */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
        {(() => {
          const orders = (selectedJob && Array.isArray(selectedJob.transportOrders)) ? selectedJob.transportOrders : [];
          const seen = new Set();
          const uniqueOrders = [];
          orders.forEach(o => {
            const key = String(o?.branchName || o?.deliveryLocationName || '').toLowerCase();
            if (!key) return;
            if (!seen.has(key)) { seen.add(key); uniqueOrders.push(o); }
          });
          const totalCount = uniqueOrders.length;
          const pendingCount = uniqueOrders.filter(o => (o?.orderStatus || '').toUpperCase() !== 'COMPLETED').length;
          return (
            <>
              <Box sx={{ 
                px: 2, 
                py: 1, 
                backgroundColor: '#f8f9fa', 
                borderRadius: 2,
                border: '1px solid #e9ecef'
              }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'medium' }}>
                  Total delivery points: {totalCount}
                </Typography>
              </Box>
              <Box sx={{ 
                px: 2, 
                py: 1, 
                backgroundColor: '#f8f9fa', 
                borderRadius: 2,
                border: '1px solid #e9ecef'
              }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'medium' }}>
                  
                  In Progress delivery points: {pendingCount}
                </Typography>
              </Box>
            </>
          );
        })()}
      </Box>
      </Box>

      {/* Route Cards driven by unique delivery points from selectedJob.transportOrders */}
      {(() => {
        const ordersRaw = (selectedJob && Array.isArray(selectedJob.transportOrders)) ? selectedJob.transportOrders : [];
        const seen = new Set();
        const orders = [];
        ordersRaw.forEach(o => {
          const key = String(o?.branchName || o?.deliveryLocationName || '').toLowerCase();
          if (!key) return;
          if (!seen.has(key)) { seen.add(key); orders.push(o); }
        });
        if (!orders.length) {
          return (
            <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2, borderColor: '#E6EEF6', boxShadow: 'none' }}>
              <Typography variant="body2" color="text.secondary">No delivery points found.</Typography>
            </Paper>
          );
        }
        const toTime = (v) => {
          try {
            if (!v) return '-';
            const d = new Date(v);
            return isNaN(d.getTime()) ? '-' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          } catch { return '-'; }
        };
        const statusStyle = (status) => {
          const s = (status || '').toUpperCase();
          if (s === 'COMPLETED') return { label: 'Completed', sx: { backgroundColor: '#006355', color: '#FFFFFF' } };
          if (s === 'DISPATCHED') return { label: 'Dispatched', sx: { backgroundColor: '#006355', color: '#FFFFFF' } };
          if (s === 'IN_PROGRESS') return { label: 'In Progress', sx: { backgroundColor: '#276CB9', color: '#FFFFFF' } };
          if (s === 'CANCELLED') return { label: 'Cancelled', sx: { backgroundColor: '#C62828', color: '#FFFFFF' } };
          return { label: 'Pending', sx: { backgroundColor: '#666666', color: '#FFFFFF' } };
        };
        
        const getStatusBulletColor = (status) => {
          const s = (status || '').toUpperCase();
          if (s === 'COMPLETED') return '#006355'; // Dark teal
          if (s === 'IN_PROGRESS') return '#276CB9'; // Dark blue
          if (s === 'CANCELLED') return '#C62828'; // Dark red
          return '#666666'; // Gray for pending
        };
        // Calculate overall progress based on completed orders vs total orders
        // const completedCount = orders.filter(o => (o?.orderStatus || '').toUpperCase() === 'COMPLETED').length;
        // const totalCount = orders.length;
        // const overallProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
        
        return orders.map((ord, idx) => {
          const st = statusStyle(ord?.orderStatus);
          const bulletColor = getStatusBulletColor(ord?.orderStatus);
          const name = ord?.branchName || ord?.deliveryLocationName || ord?.orderName || 'Delivery Point';
          const fromLabel = selectedJob?.currentLocation || selectedJob?.route || 'Origin';
          const toLabel = ord?.branchName || ord?.deliveryLocationName || 'Destination';
          const arrival = toTime(ord?.deliveryDateFrom || ord?.orderDate);
          const dispatched = toTime(ord?.orderDate);
          const distanceData = ordersDistance[idx] || {};
          const hasDistanceData = distanceData.distance || distanceData.duration;

          return (
            <Paper key={ord?.id || idx} variant="outlined" sx={{
              p: 2,
              mb: 2,
              borderRadius: 2,
              borderColor: idx === 0 ? '#2979FF' : '#E6EEF6',
              boxShadow: 'none',
              backgroundColor: idx === 0 ? '#F8F9FF' : 'white'
            }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>

                  <Box display={"flex"} flexDirection={"row"} gap={1}>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 'medium' }}>{name}</Typography>
                    <Typography variant="caption" color="text.secondary">#{ord?.id}</Typography>
                    {/* Distance and duration badges */}
                    {hasDistanceData && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                        {distanceData.distance && (
                          <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            backgroundColor: '#E3F2FD',
                            border: '1px solid #1976D2',
                            borderRadius: 1,
                            px: 0.75,
                            py: 0.25
                          }}>
                            <DirectionsIcon sx={{ fontSize: 10, color: '#1976D2' }} />
                            <Typography variant="caption" sx={{ fontSize: '9px', fontWeight: 600, color: '#1976D2' }}>
                              {formatDistance(distanceData.distance)}
                            </Typography>
                          </Box>
                        )}
                        {distanceData.duration && (
                          <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            backgroundColor: '#FFF3E0',
                            border: '1px solid #F57C00',
                            borderRadius: 1,
                            px: 0.75,
                            py: 0.25
                          }}>
                            <Typography variant="caption" sx={{ fontSize: '9px', fontWeight: 600, color: '#F57C00' }}>
                              ⏱️ {formatDuration(distanceData.duration)}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    )}
                  </Box>
                  <Box>
                  <Chip label={st.label} size="small" sx={st.sx} />

                  </Box>
                  </Box>

                </Box>
                <Box display={"flex"} flexDirection={"column"} >
                <Typography variant="caption" color="text.secondary" align="right" sx={{ display: 'block', mt: 0.5 }}>Dispatch {dispatched}</Typography>

                  <Typography variant="caption" color="text.secondary" align="right">Arrival {arrival}</Typography>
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
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ transform: 'rotate(180deg)', fontSize: '16px' }}>↺</Box>
                <Box>
                  <Typography variant="body2">{fromLabel}</Typography>
                  <Typography variant="caption" color="text.secondary">{toLabel}</Typography>
                </Box>
                <Box sx={{ ml: 'auto' }}>
                  <Button 
                    size="small" 
                    variant="contained" 
                    color="primary" 
                    sx={{ textTransform: 'none', px: 2 }}
                    endIcon={expandedOrderId === ord?.id ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    onClick={() => toggleOrderDetails(ord?.id)}
                  >
                    Details
                  </Button>
                </Box>
              </Box>

              {/* Order Items Section - Collapsible */}
              <Collapse in={expandedOrderId === ord?.id}>
                <Box sx={{ mt: 2 }}>
                  {/* <Typography variant="caption" color="#313131" fontSize={"14px"}>Order Items</Typography> */}
                  <Box sx={{ p: 1.5, borderRadius: 1, backgroundColor: '#DDEDFF', border: "1px solid #276CB9", }}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1,  }}>
                      {(() => {
                        const { flattenedItems } = getOrderItems(ord);
                        return flattenedItems.length > 0 ? (
                          flattenedItems.map((it, i) => (
                            <Typography key={i} variant="caption" fontSize={"14px"} color='#0E4E97' fontWeight={600}>
                              {it.name}{it.qty != null ? ` - ${it.qty}` : ''}{it.unit ? ` ${it.unit}` : ''}
                            </Typography>
                          ))
                        ) : (
                          <Typography variant="caption" fontSize={"14px"} color='#0E4E97' fontWeight={600}>
                            No items
                          </Typography>
                        );
                      })()}
                    </Box>
                    {/* <hr style={{ border: '1px solid #8BC1FD80' }} /> */}
                    {/* <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                      {(() => {
                        const { itemsTotal, itemsCount } = getOrderItems(ord);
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
