import React, { useState } from 'react';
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

const InfoScreen = ({ selectedJob, globalFilters, closeDetails, formatDrawerDate }) => {
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  
  if (!selectedJob) return null;

  const toggleOrderDetails = (orderId) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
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
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-start', gap: 4, mb: 3 }}>
        {/* Vehicle Profile Image - Larger and more prominent */}
        <Box sx={{ textAlign: 'center' }}>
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
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'medium', mb: 0.5, textAlign: 'center' }}>
            Heavy Truck
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#212529', textAlign: 'center' }}>
            {selectedJob.vehicle}
          </Typography>
        </Box>
        
        {/* Driver Profile Image - Larger and more prominent */}
        <Box sx={{ textAlign: 'center' }}>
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
                  Pending delivery points: {pendingCount}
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
          if (s === 'COMPLETED') return { label: 'Completed', sx: { backgroundColor: '#E8F5E9', color: '#388E3C' } };
          if (s === 'IN_PROGRESS') return { label: 'In Progress', sx: { backgroundColor: '#E3F2FD', color: '#1976D2' } };
          if (s === 'CANCELLED') return { label: 'Cancelled', sx: { backgroundColor: '#FFEBEE', color: '#D32F2F' } };
          return { label: 'Pending', sx: { backgroundColor: '#F5F5F5', color: '#666' } };
        };
        
        const getStatusBulletColor = (status) => {
          const s = (status || '').toUpperCase();
          if (s === 'COMPLETED') return '#4CAF50'; // Green
          if (s === 'IN_PROGRESS') return '#2196F3'; // Blue
          if (s === 'CANCELLED') return '#F44336'; // Red
          return '#9E9E9E'; // Gray for pending
        };
        // Calculate overall progress based on completed orders vs total orders
        const completedCount = orders.filter(o => (o?.orderStatus || '').toUpperCase() === 'COMPLETED').length;
        const totalCount = orders.length;
        const overallProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
        
        return orders.map((ord, idx) => {
          const st = statusStyle(ord?.orderStatus);
          const bulletColor = getStatusBulletColor(ord?.orderStatus);
          const name = ord?.branchName || ord?.deliveryLocationName || ord?.orderName || 'Delivery Point';
          const fromLabel = selectedJob?.currentLocation || selectedJob?.route || 'Origin';
          const toLabel = ord?.branchName || ord?.deliveryLocationName || 'Destination';
          const arrival = toTime(ord?.deliveryDateFrom || ord?.orderDate);
          const dispatched = toTime(ord?.orderDate);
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
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: bulletColor,
                      flexShrink: 0
                    }}
                  />
                  <Box display={"flex"} flexDirection={"row"} gap={1}>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 'medium' }}>{name}</Typography>
                    <Typography variant="caption" color="text.secondary">#{ord?.id}</Typography>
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
