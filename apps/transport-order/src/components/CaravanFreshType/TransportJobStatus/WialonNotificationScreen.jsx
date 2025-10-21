import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  IconButton,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Paper,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
  Notifications as NotificationsIcon,
  LocalShipping as LocalShippingIcon,
  Person as PersonIcon,
  Route as RouteIcon,
  LocationOn as LocationOnIcon,
} from '@mui/icons-material';
import { SnackbarComponentMUI, LoadingSpinner, getTenantColors } from '@tms/shared';
import { sendWialonNotification } from '../../../services/WialonNotificationService';

const WialonNotificationScreen = ({ jobId, jobData, onBack, userEmail }) => {
  const [sending, setSending] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const themeColors = getTenantColors(userEmail);

  // Handle order selection
  const handleOrderChange = (event) => {
    const orderId = event.target.value;
    setSelectedOrderId(orderId);
    
    // Find the selected order
    const order = jobData?.transportOrders?.find(o => o.id === orderId);
    setSelectedOrder(order);
  };


  const handleSendNotification = async () => {
    if (!selectedOrderId) {
      setSnackbar({
        open: true,
        message: 'Please select an order',
        severity: 'warning',
      });
      return;
    }

    setSending(true);
    try {
      // Get current timestamp in ISO format
      const currentTime = new Date().toISOString();
      
      // Construct the notification parameters string
      const unit = jobData?.vehicleRegistration || jobData?.vehicleName || 'Unknown Vehicle';
      const zone = selectedOrder?.geofencePointDTO?.geofenceName || selectedOrder?.branchName || 'Unknown Zone';
      const speed = '45'; // Fake speed value in km/h
      const location = `${selectedOrder?.deliveryLocationLat || 0},${selectedOrder?.deliveryLocationLong || 0}`;
      const geofenceId = selectedOrder?.geofencePointDTO?.geofenceId || 0;
      const vehicleId = jobData?.vehicleId || 0;
      const tenantId = jobData?.tenantId || selectedOrder?.tenantId || 0;
      
      // Format: UNIT=<unit>, ZONE=<zone>, POS_TIME=<time>, SPEED=<speed>, LOCATION=<location>, GeofenceId=<id>, VehicleIds=[<id>], transportJobId=<id>, transportOrderId=<id>, tenantId=<id>
      const notificationParams = `UNIT=${unit}, ZONE=${zone}, POS_TIME=${currentTime}, SPEED=${speed}, LOCATION=${location}, GeofenceId=${geofenceId}, VehicleIds=[${vehicleId}], transportJobId=${jobId}, transportOrderId=${selectedOrder.id}, tenantId=${tenantId}`;
      
      // URL encode the parameters (replace %20 with + for proper URL encoding)
      const encodedParams = encodeURIComponent(notificationParams).replace(/%20/g, '+');
      
      console.log('Original params:', notificationParams);
      console.log('Encoded params:', encodedParams);
      console.log('Decoded preview:', decodeURIComponent(encodedParams.replace(/\+/g, '%20')));
      
      // Call the API with encoded params
      const response = await sendWialonNotification(encodedParams);
      
      console.log('Wialon notification response:', response);

      // Reset form
      const orderName = selectedOrder.orderName;
      setSelectedOrderId('');
      setSelectedOrder(null);

      setSnackbar({
        open: true,
        message: `Notification sent successfully for order: ${orderName}`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Error sending notification:', error);
      setSnackbar({
        open: true,
        message: 'Failed to send notification. Please try again.',
        severity: 'error',
      });
    } finally {
      setSending(false);
    }
  };


  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column',
      height: '100vh',
      backgroundColor: themeColors?.backgroundTertiary || '#f7f7f7',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <Box sx={{ 
        p: 3, 
        backgroundColor: 'white',
        borderBottom: '1px solid #E6EEF6',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <IconButton onClick={onBack} sx={{ 
            backgroundColor: themeColors?.backgroundSecondary || '#f5f5f5',
            '&:hover': { backgroundColor: themeColors?.backgroundPrimary || '#e0e0e0' }
          }}>
            <ArrowBackIcon />
          </IconButton>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary' }}>
              Wialon Notification Center
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Send real-time notifications to Wialon tracking system
            </Typography>
          </Box>
          <Chip 
            icon={<NotificationsIcon />}
            label={`Job #${jobId}`}
            color="primary"
            variant="outlined"
          />
        </Box>

        {/* Job Summary Card */}
        <Card sx={{ 
          backgroundColor: themeColors?.backgroundSecondary || '#f8f9fa',
          boxShadow: 'none',
          border: '1px solid #E6EEF6'
        }}>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocalShippingIcon sx={{ color: themeColors?.primary || '#1976D2' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">Vehicle</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {jobData?.vehicleRegistration || jobData?.vehicleName || 'N/A'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <RouteIcon sx={{ color: themeColors?.primary || '#1976D2' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">Route</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {jobData?.routeName || 'N/A'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocationOnIcon sx={{ color: themeColors?.primary || '#1976D2' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">Delivery Points</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {jobData?.transportOrders?.length || 0} locations
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PersonIcon sx={{ color: themeColors?.primary || '#1976D2' }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary">Driver</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {jobData?.driverName || 'Unassigned'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>

      {/* Main Content */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center',
        alignItems: 'flex-start',
        p: 3, 
        flex: 1,
        overflow: 'auto'
      }}>
        {/* Notification Form Card */}
        <Card sx={{ 
          width: '100%',
          maxWidth: 600,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <CardContent sx={{ 
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            gap: 3
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <NotificationsIcon sx={{ color: themeColors?.primary || '#FF9800', fontSize: 28 }} />
              <Typography variant="h5" fontWeight="600">
                Send Wialon Notification
              </Typography>
            </Box>

            <Divider />

            <Typography variant="body2" color="text.secondary">
              Select an order to send a notification to the Wialon tracking system.
            </Typography>

            {/* Order Dropdown */}
            <FormControl fullWidth>
              <InputLabel>Select Order *</InputLabel>
              <Select
                value={selectedOrderId}
                label="Select Order *"
                onChange={handleOrderChange}
                sx={{ 
                  backgroundColor: 'white',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#E0E0E0',
                  },
                }}
              >
                <MenuItem value="">
                  <em>-- Select an order --</em>
                </MenuItem>
                {jobData?.transportOrders?.map((order) => (
                  <MenuItem key={order.id} value={order.id}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', py: 0.5 }}>
                      <Typography variant="body2" fontWeight="medium">
                        {order.orderName || `Order #${order.id}`}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {order.branchName} • {order.orderStatus}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Selected Order Details */}
            {selectedOrder && (
              <Paper sx={{ 
                p: 2, 
                backgroundColor: themeColors?.backgroundSecondary || '#f8f9fa',
                border: '1px solid #E6EEF6'
              }}>
                <Typography variant="subtitle2" fontWeight="600" sx={{ mb: 1.5 }}>
                  Selected Order Details
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Order ID</Typography>
                    <Typography variant="body2" fontWeight="medium">{selectedOrder.id}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Branch</Typography>
                    <Typography variant="body2" fontWeight="medium">{selectedOrder.branchName}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Status</Typography>
                    <Chip 
                      label={selectedOrder.orderStatus} 
                      size="small" 
                      sx={{ 
                        mt: 0.5,
                        height: 24,
                        fontSize: '0.7rem',
                        backgroundColor: selectedOrder.orderStatus === 'COMPLETED' ? '#E8F5E9' : '#E3F2FD',
                        color: selectedOrder.orderStatus === 'COMPLETED' ? '#2E7D32' : '#1565C0'
                      }} 
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Priority</Typography>
                    <Chip 
                      label={selectedOrder.priority} 
                      size="small" 
                      sx={{ 
                        mt: 0.5,
                        height: 24,
                        fontSize: '0.7rem',
                        backgroundColor: selectedOrder.priority === 'HIGH' ? '#FFEBEE' : '#FFF3E0',
                        color: selectedOrder.priority === 'HIGH' ? '#C62828' : '#E65100'
                      }} 
                    />
                  </Grid>
                  {selectedOrder.geofencePointDTO?.geofenceId && (
                    <>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary">Geofence ID</Typography>
                        <Typography variant="body2" fontWeight="medium">
                          {selectedOrder.geofencePointDTO.geofenceId}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary">Geofence Name</Typography>
                        <Typography variant="body2" fontWeight="medium">
                          {selectedOrder.geofencePointDTO?.geofenceName || selectedOrder.branchName || 'N/A'}
                        </Typography>
                      </Grid>
                    </>
                  )}
                </Grid>
              </Paper>
            )}

            <Divider />

            {/* Send Button */}
            <Button
              fullWidth
              variant="contained"
              size="large"
              startIcon={sending ? <LoadingSpinner variant="dotted-circle" size={20} color="white" /> : <SendIcon />}
              onClick={handleSendNotification}
              disabled={sending || !selectedOrderId}
              sx={{ 
                py: 1.5,
                backgroundColor: themeColors?.primary || '#FF9800',
                '&:hover': { backgroundColor: themeColors?.primaryDark || '#F57C00' },
                '&:disabled': {
                  backgroundColor: '#E0E0E0',
                  color: '#9E9E9E'
                }
              }}
            >
              {sending ? 'Sending Notification...' : 'Send Notification to Wialon'}
            </Button>

            {/* Notification Parameters Preview */}
            {selectedOrder && (
              <Paper sx={{ 
                p: 1.5, 
                backgroundColor: '#E3F2FD',
                border: '1px solid #90CAF9'
              }}>
                <Typography variant="caption" color="text.primary" sx={{ display: 'block', mb: 0.5, fontWeight: 500 }}>
                  Notification Parameters Preview:
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.7rem', lineHeight: 1.4, fontFamily: 'monospace', wordBreak: 'break-all' }}>
                  UNIT={jobData?.vehicleRegistration || jobData?.vehicleName || 'Unknown Vehicle'}, ZONE={selectedOrder?.geofencePointDTO?.geofenceName || selectedOrder?.branchName || 'Unknown Zone'}, POS_TIME=&lt;timestamp&gt;, SPEED=45, LOCATION={selectedOrder?.deliveryLocationLat || 0},{selectedOrder?.deliveryLocationLong || 0}, GeofenceId={selectedOrder?.geofencePointDTO?.geofenceId || 0}, VehicleIds=[{jobData?.vehicleId || 0}], transportJobId={jobId}, transportOrderId={selectedOrder.id}, tenantId={jobData?.tenantId || selectedOrder?.tenantId || 0}
                </Typography>
              </Paper>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Snackbar */}
      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default WialonNotificationScreen;

