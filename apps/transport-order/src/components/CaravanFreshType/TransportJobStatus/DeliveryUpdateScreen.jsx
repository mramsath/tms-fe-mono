import React, { useState, useEffect, useCallback } from 'react';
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
  LocalShipping as LocalShippingIcon,
  Person as PersonIcon,
  Route as RouteIcon,
  LocationOn as LocationOnIcon,
} from '@mui/icons-material';
import { SnackbarComponentMUI, LoadingSpinner, getTenantColors } from '@tms/shared';
import { sendDeliveryUpdate } from '../../../services/DeliveyService';
import { getAllTransportJobsByFilter } from '../../../services/TransportJobService';
import {
  ORDER_STATUSES,
  ORDER_STATUS_DISPLAY_NAMES,
  STATUS_COLORS,
  ORDER_PRIORITIES,
  ORDER_PRIORITY_DISPLAY_NAMES,
  PRIORITY_COLORS,
} from '../../../constants/transportOrderConstants';

const WialonNotificationScreen = ({ onBack, userEmail, preSelectedJob }) => {
  const [sending, setSending] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(preSelectedJob || null);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const themeColors = getTenantColors(userEmail);

  const formatAssignedAtRange = useCallback((date) => {
    try {
      const d = date instanceof Date ? date : new Date(date);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd} 00:00:00&${yyyy}-${mm}-${dd} 23:59:59`;
    } catch {
      return '';
    }
  }, []);

  // Get today's date for filtering
  const getTodayDate = useCallback(() => {
    const today = new Date();
    return formatAssignedAtRange(today);
  }, [formatAssignedAtRange]);

  // Fetch jobs function - reusable for initial load and refresh
  const fetchJobs = useCallback(async (preserveSelection = false) => {
    // If a job is already pre-selected and we're not refreshing, skip fetching
    if (preSelectedJob && !preserveSelection) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const todayRange = getTodayDate();

      const body = {
        filterFields: [
          // Only fetch DISPATCHED jobs for today
          { key: 'transportJobStatus', keyValue: 'DISPATCHED' },
          ...(todayRange ? [{ key: 'createdAt', keyValue: todayRange }] : [])
        ],
        page: 0,
        size: 100, // Get more jobs for selection
        sort: 'id,desc',
      };
      const response = await getAllTransportJobsByFilter(body, {});
      const content = response.data || [];

      // Map API fields to UI model (similar to TransportJobStatusPage)
      const mapped = content.map(job => ({
        id: job.id,
        vehicle: job.vehicleRegistration || job.vehicleName || '-',
        vehicleType: job.vehicleType || 'Truck',
        route: job.routeName || '-',
        destination: job.endLocation || '-',
        deliveryPoint: job.deliveryPoint || job.deliveryLocation || job.branchName || '-',
        currentLocation: job.startLocation || '-',
        driver: { name: job.driverName || '-', avatar: null },
        status: job.transportJobStatus || 'PENDING',
        routeType: 'Standard',
        transportOrders: job.transportOrders || [],
        // Preserve original properties for Wialon notification
        vehicleId: job.vehicleId,
        vehicleName: job.vehicleName,
        vehicleRegistration: job.vehicleRegistration,
        routeName: job.routeName,
        driverName: job.driverName,
        tenantId: job.tenantId,
      }));
      setJobs(mapped);

      // If preserving selection, update the selected job with fresh data
      if (preserveSelection) {
        setSelectedJob(prevSelected => {
          if (prevSelected) {
            const updatedJob = mapped.find(j => j.id === prevSelected.id);
            if (updatedJob) {
              // Update selected order if it still exists in the refreshed job
              setSelectedOrderId(prevOrderId => {
                if (prevOrderId) {
                  const updatedOrder = updatedJob.transportOrders?.find(o => o.id === prevOrderId);
                  if (updatedOrder) {
                    setSelectedOrder(updatedOrder);
                    return prevOrderId;
                  } else {
                    // Reset order selection if order no longer exists
                    setSelectedOrder(null);
                    return '';
                  }
                }
                return prevOrderId;
              });
              return updatedJob;
            } else {
              // If job no longer exists, clear all displayed data
              setSelectedOrderId('');
              setSelectedOrder(null);
              return null;
            }
          }
          return prevSelected;
        });
      }
    } catch (error) {
      console.error('Error fetching transport jobs:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch transport jobs',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [preSelectedJob, getTodayDate]);

  // Fetch jobs on component mount - only once (unless preSelectedJob changes)
  useEffect(() => {
    fetchJobs(false);
  }, [fetchJobs]); // Run when fetchJobs function changes

  // Handle job selection
  const handleJobChange = (event) => {
    const jobId = event.target.value;

    // If job is cleared/reset, clear all displayed data
    if (!jobId) {
      setSelectedJob(null);
      setSelectedOrderId('');
      setSelectedOrder(null);
      return;
    }

    // Find the selected job
    const job = jobs.find(j => j.id === jobId);
    setSelectedJob(job);

    // Reset order selection when job changes
    setSelectedOrderId('');
    setSelectedOrder(null);
  };

  // Handle order selection
  const handleOrderChange = (event) => {
    const orderId = event.target.value;
    setSelectedOrderId(orderId);

    // Find the selected order
    const order = selectedJob?.transportOrders?.find(o => o.id === orderId);
    setSelectedOrder(order);
  };



  const handleSendNotification = async () => {
    if (!selectedJob) {
      setSnackbar({
        open: true,
        message: 'Please select a job',
        severity: 'warning',
      });
      return;
    }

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
      const unit = selectedJob?.vehicleRegistration || selectedJob?.vehicleName || 'Unknown Vehicle';
      const zone = selectedOrder?.geofencePointDTO?.geofenceName || selectedOrder?.branchName || 'Unknown Zone';
      const speed = '45'; // Fake speed value in km/h
      const location = `${selectedOrder?.deliveryLocationLat || 0},${selectedOrder?.deliveryLocationLong || 0}`;
      const geofenceId = selectedOrder?.geofencePointDTO?.geofenceId || 0;
      const vehicleId = selectedJob?.vehicleId || 0;
      const tenantId = selectedJob?.tenantId || selectedOrder?.tenantId || 0;

      // Format: UNIT=<unit>, ZONE=<zone>, POS_TIME=<time>, SPEED=<speed>, LOCATION=<location>, GeofenceId=<id>, VehicleIds=[<id>], transportJobId=<id>, transportOrderId=<id>, tenantId=<id>
      const notificationParams = `UNIT=${unit}, ZONE=${zone}, POS_TIME=${currentTime}, SPEED=${speed}, LOCATION=${location}, GeofenceId=${geofenceId}, VehicleIds=[${vehicleId}], transportJobId=${selectedJob.id}, transportOrderId=${selectedOrder.id}, tenantId=${tenantId}`;

      // URL encode the parameters (replace %20 with + for proper URL encoding)
      const encodedParams = encodeURIComponent(notificationParams).replace(/%20/g, '+');

      console.log('Original params:', notificationParams);
      console.log('Encoded params:', encodedParams);
      console.log('Decoded preview:', decodeURIComponent(encodedParams.replace(/\+/g, '%20')));

      // Call the API with encoded params
      const response = await sendDeliveryUpdate(encodedParams);

      console.log('Wialon notification response:', response);

      // Update order status to DELIVERED after successful API call
      const updatedOrder = {
        ...selectedOrder,
        orderStatus: ORDER_STATUSES.DELIVERED,
      };

      // Update the order in the selectedJob's transportOrders array
      const updatedTransportOrders = selectedJob.transportOrders.map((order) =>
        order.id === selectedOrder.id
          ? { ...order, orderStatus: ORDER_STATUSES.DELIVERED }
          : order
      );

      // Update selectedJob with updated transportOrders
      setSelectedJob({
        ...selectedJob,
        transportOrders: updatedTransportOrders,
      });

      // Update selectedOrder state to show the updated status
      setSelectedOrder(updatedOrder);

      // Get order name for success message
      const orderName = selectedOrder.orderName;

      setSnackbar({
        open: true,
        message: `Delivery status updated successfully for order: ${orderName}`,
        severity: 'success',
      });

      // Refresh the job dropdown after successful update to get latest data
      await fetchJobs(true);
    } catch (error) {
      console.error('Error updating delivery status:', error);
      setSnackbar({
        open: true,
        message: 'Failed to update delivery status. Please try again.',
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
              Update Delivery Status
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Update and track delivery status for transport orders
            </Typography>
          </Box>

        </Box>

        {/* Job Summary Card - Split Layout */}
        <Card sx={{
          backgroundColor: themeColors?.backgroundSecondary || '#f8f9fa',
          boxShadow: 'none',
          border: '1px solid #E6EEF6'
        }}>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Box sx={{ display: 'flex', gap: 3 }}>
              {/* Left Side - Job Dropdown */}
              <Box sx={{ flex: 1, minWidth: 200 }}>
               

                {/* Job Selection Dropdown - Only show when no preSelectedJob */}
                {!preSelectedJob && (
                  <FormControl
                    fullWidth
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        "& fieldset": {
                          border: "1px solid #E0E0E0",
                        },
                        "&:hover fieldset": {
                          border: "1px solid #E0E0E0",
                        },
                        "&.Mui-focused fieldset": {
                          border: "1px solid #1976D2",
                        },
                      },
                      "& .MuiInputBase-input": {
                        fontSize: "0.875rem",
                      },
                    }}
                  >
                    <Select
                      value={selectedJob?.id || ''}
                      onChange={handleJobChange}
                      displayEmpty
                      disabled={loading}
                      sx={{ backgroundColor: "white" }}
                    >
                      <MenuItem value="">
                        <em>-- Select a transport job --</em>
                      </MenuItem>
                      {jobs.map((job) => (
                        <MenuItem key={job.id} value={job.id}>
                          <Box sx={{ display: 'flex', flexDirection: 'column', py: 0.5 }}>
                            <Typography variant="body2" fontWeight="medium">
                              Job #{job.id} - {job.vehicle}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {job.route} • {job.driver.name} • {job.status}
                            </Typography>
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}

                
              </Box>

              {/* Right Side - Job Information */}
              <Box sx={{ flex: 1, minWidth: 300 }}>
               

                {selectedJob && (
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocalShippingIcon sx={{ color: themeColors?.primary || '#1976D2', fontSize: 18 }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Vehicle</Typography>
                          <Typography variant="body2" fontWeight="medium">
                            {selectedJob.vehicleRegistration || selectedJob.vehicleName || 'N/A'}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PersonIcon sx={{ color: themeColors?.primary || '#1976D2', fontSize: 18 }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Driver</Typography>
                          <Typography variant="body2" fontWeight="medium">
                            {selectedJob.driverName || 'Unassigned'}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <RouteIcon sx={{ color: themeColors?.primary || '#1976D2', fontSize: 18 }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Route</Typography>
                          <Typography variant="body2" fontWeight="medium">
                            {selectedJob.routeName || 'N/A'}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocationOnIcon sx={{ color: themeColors?.primary || '#1976D2', fontSize: 18 }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary">Delivery Points</Typography>
                          <Typography variant="body2" fontWeight="medium">
                            {selectedJob.transportOrders?.length || 0} locations
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                )}
              </Box>
            </Box>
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
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 36,
                height: 36,
                borderRadius: '50%',
                backgroundColor: '#E8F5E9'
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM10.5 13.5L7.5 10.5L8.91 9.09L10.5 10.67L15.09 6.09L16.5 7.5L10.5 13.5Z" fill="#4CAF50"/>
                </svg>
              </Box>
              <Typography variant="h5" fontWeight="600">
                Update Delivery Status
              </Typography>
            </Box>

            <Divider />

            <Typography variant="body2" color="text.secondary">
              {selectedJob
                ? "Select an order to update its delivery status and notify the tracking system."
                : "Please select a transport job from the card above to continue."
              }
            </Typography>

            {/* Order Dropdown - Only show when a job is selected */}
            {selectedJob && (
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
                  {selectedJob.transportOrders?.map((order) => {
                    const status = (order.orderStatus || '').toUpperCase();
                    const statusKey = Object.values(ORDER_STATUSES).find(
                      (key) => key === status
                    ) || ORDER_STATUSES.PENDING;
                    const displayName = ORDER_STATUS_DISPLAY_NAMES[statusKey] || ORDER_STATUS_DISPLAY_NAMES[ORDER_STATUSES.PENDING];
                    
                    return (
                      <MenuItem key={order.id} value={order.id}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', py: 0.5 }}>
                          <Typography variant="body2" fontWeight="medium">
                            {order.orderName || `Order #${order.id}`}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {order.branchName} • {displayName}
                          </Typography>
                        </Box>
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>
            )}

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
                    <Box sx={{ mt: 0.5 }}>
                      {(() => {
                        const status = (selectedOrder.orderStatus || '').toUpperCase();
                        const statusKey = Object.values(ORDER_STATUSES).find(
                          (key) => key === status
                        ) || ORDER_STATUSES.PENDING;
                        const colors = STATUS_COLORS[statusKey] || STATUS_COLORS[ORDER_STATUSES.PENDING];
                        const displayName = ORDER_STATUS_DISPLAY_NAMES[statusKey] || ORDER_STATUS_DISPLAY_NAMES[ORDER_STATUSES.PENDING];
                        
                        return (
                          <Chip 
                            label={displayName} 
                            size="small" 
                            sx={{ 
                              height: 24,
                              fontSize: '0.7rem',
                              backgroundColor: colors.backgroundColor,
                              color: colors.color,
                              fontWeight: 600,
                            }} 
                          />
                        );
                      })()}
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Priority</Typography>
                    <Box sx={{ mt: 0.5 }}>
                      {(() => {
                        const priority = (selectedOrder.priority || '').toUpperCase();
                        const priorityKey = Object.values(ORDER_PRIORITIES).find(
                          (key) => key === priority
                        ) || ORDER_PRIORITIES.MEDIUM;
                        const colors = PRIORITY_COLORS[priorityKey] || PRIORITY_COLORS[ORDER_PRIORITIES.MEDIUM];
                        const displayName = ORDER_PRIORITY_DISPLAY_NAMES[priorityKey] || ORDER_PRIORITY_DISPLAY_NAMES[ORDER_PRIORITIES.MEDIUM];
                        
                        return (
                          <Chip 
                            label={displayName} 
                            size="small" 
                            sx={{ 
                              height: 24,
                              fontSize: '0.7rem',
                              backgroundColor: colors.backgroundColor,
                              color: colors.color,
                              fontWeight: 600,
                            }} 
                          />
                        );
                      })()}
                    </Box>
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

            {/* Update Button */}
            <Button
              fullWidth
              variant="contained"
              size="large"
              startIcon={sending ? <LoadingSpinner variant="dotted-circle" size={20} color="white" showMessage={false} /> : <SendIcon />}
              onClick={handleSendNotification}
              disabled={sending || !selectedOrderId}
              sx={{ 
                py: 1.5,
                backgroundColor: themeColors?.primary || '#4CAF50',
                '&:hover': { backgroundColor: themeColors?.primaryDark || '#388E3C' },
                '&:disabled': {
                  backgroundColor: '#E0E0E0',
                  color: '#9E9E9E'
                }
              }}
            >
              {sending ? 'Updating Status...' : 'Update Delivery Status'}
            </Button>

            {/* Status Update Details */}
            {selectedOrder && (
              <Paper sx={{ 
                p: 1.5, 
                backgroundColor: '#E8F5E9',
                border: '1px solid #81C784'
              }}>
                <Typography variant="caption" color="text.primary" sx={{ display: 'block', mb: 0.5, fontWeight: 500 }}>
                  Delivery Update Information:
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.75rem', lineHeight: 1.5 }}>
                  Vehicle: {selectedJob?.vehicleRegistration || selectedJob?.vehicleName || 'N/A'} • Location: {selectedOrder?.branchName}
                  <br />
                  Coordinates: {selectedOrder?.deliveryLocationLat || 0}, {selectedOrder?.deliveryLocationLong || 0}
                  <br />
                  Order ID: {selectedOrder.id} • Job ID: {selectedJob?.id} • Geofence: {selectedOrder?.geofencePointDTO?.geofenceId || 'N/A'}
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

