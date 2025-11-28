import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  IconButton,
  Divider,
  Select,
  MenuItem,
  FormControl,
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
  Factory as FactoryIcon,
} from '@mui/icons-material';
import { SnackbarComponentMUI, LoadingSpinner, getTenantColors } from '@tms/shared';
import { sendFactoryExitUpdate } from '../../../services/DeliveyService';
import { getAllTransportJobsByFilter, getTransportJob } from '../../../services/TransportJobService';

const FactoryExitUpdateScreen = ({ onBack, userEmail, preSelectedJob }) => {
  const [sending, setSending] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(preSelectedJob || null);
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
          // Only fetch PLANNED jobs for today
          { key: 'transportJobStatus', keyValue: 'PLANNED' },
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
        status: job.transportJobStatus || 'PLANNED',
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
            return updatedJob || prevSelected;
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

  // Refresh selected job with full details
  const refreshSelectedJob = useCallback(async (jobId) => {
    if (!jobId) return;

    try {
      const response = await getTransportJob(jobId);
      const job = response;

      // Map API fields to UI model (same mapping as in fetchJobs)
      const mappedJob = {
        id: job.id,
        vehicle: job.vehicleRegistration || job.vehicleName || '-',
        vehicleType: job.vehicleType || 'Truck',
        route: job.routeName || '-',
        destination: job.endLocation || '-',
        deliveryPoint: job.deliveryPoint || job.deliveryLocation || job.branchName || '-',
        currentLocation: job.startLocation || '-',
        driver: { name: job.driverName || '-', avatar: null },
        status: job.transportJobStatus || 'PLANNED',
        routeType: 'Standard',
        transportOrders: job.transportOrders || [],
        // Preserve original properties for Wialon notification
        vehicleId: job.vehicleId,
        vehicleName: job.vehicleName,
        vehicleRegistration: job.vehicleRegistration,
        routeName: job.routeName,
        driverName: job.driverName,
        tenantId: job.tenantId,
      };

      setSelectedJob(mappedJob);

      // Also update the job in the jobs list if it exists
      setJobs(prevJobs => {
        const updatedJobs = prevJobs.map(j => j.id === jobId ? mappedJob : j);
        return updatedJobs;
      });
    } catch (error) {
      console.error('Error refreshing selected job:', error);
      // Don't show error snackbar here to avoid interrupting the success message
    }
  }, []);

  // Handle job selection
  const handleJobChange = (event) => {
    const jobId = event.target.value;

    // Find the selected job
    const job = jobs.find(j => j.id === jobId);
    setSelectedJob(job);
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

    setSending(true);
    try {
      // Get GeofenceId from first order if available, otherwise use 0
      const firstOrder = selectedJob?.transportOrders?.[0];
      const geofenceId = firstOrder?.geofencePointDTO?.geofenceId || 0;
      const vehicleId = selectedJob?.vehicleId || 0;
      const tenantId = selectedJob?.tenantId || 0;
      const transportJobId = selectedJob.id;

      // Construct the notification parameters string for factory exit
      // Format: NOTIFICATION_TYPE=FACTORY_EXIT, UNIT=%UNIT%, ZONE=%ZONE%, POS_TIME=%POS_TIME%, SPEED=%SPEED%, LOCATION=%LOCATION%, GeofenceId=<id>, VehicleIds=[<id>], tenantId=<id>, transportJobId=<id>
      // Note: UNIT, ZONE, POS_TIME, SPEED, LOCATION are placeholders that will be filled by the backend
      const notificationParams = `NOTIFICATION_TYPE=FACTORY_EXIT, UNIT=%UNIT%, ZONE=%ZONE%, POS_TIME=%POS_TIME%, SPEED=%SPEED%, LOCATION=%LOCATION%, GeofenceId=${geofenceId}, VehicleIds=[${vehicleId}], tenantId=${tenantId}, transportJobId=${transportJobId}`;

      // URL encode the parameters (replace %20 with + for proper URL encoding)
      const encodedParams = encodeURIComponent(notificationParams).replace(/%20/g, '+');

      console.log('Original params:', notificationParams);
      console.log('Encoded params:', encodedParams);
      console.log('Decoded preview:', decodeURIComponent(encodedParams.replace(/\+/g, '%20')));

      // Call the API with encoded params
      const response = await sendFactoryExitUpdate(encodedParams);

      console.log('Factory exit notification response:', response);

      setSnackbar({
        open: true,
        message: `Factory exit status updated successfully for job: ${transportJobId}`,
        severity: 'success',
      });

      // Clear all data after successful update
      // 1. Clear the selected job (this will clear job information section, vehicle details, etc.)
      setSelectedJob(null);
      // 2. Refresh the job dropdown to get updated list
      await fetchJobs(false);
    } catch (error) {
      console.error('Error updating factory exit status:', error);
      setSnackbar({
        open: true,
        message: 'Failed to update factory exit status. Please try again.',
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
          {onBack && (
            <IconButton onClick={onBack} sx={{
              backgroundColor: themeColors?.backgroundSecondary || '#f5f5f5',
              '&:hover': { backgroundColor: themeColors?.backgroundPrimary || '#e0e0e0' }
            }}>
              <ArrowBackIcon />
            </IconButton>
          )}
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary' }}>
              Update Factory Exit Status
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Update and track factory exit status for transport orders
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
                backgroundColor: '#FFF3E0'
              }}>
                <FactoryIcon sx={{ color: '#F57C00', fontSize: 20 }} />
              </Box>
              <Typography variant="h5" fontWeight="600">
                Update Factory Exit Status
              </Typography>
            </Box>

            <Divider />

            <Typography variant="body2" color="text.secondary">
              {selectedJob
                ? "Click the button below to update the factory exit status for the selected transport job."
                : "Please select a transport job from the card above to continue."
              }
            </Typography>

            {/* Job Details Summary */}
            {selectedJob && (
              <Paper sx={{ 
                p: 2, 
                backgroundColor: themeColors?.backgroundSecondary || '#f8f9fa',
                border: '1px solid #E6EEF6'
              }}>
                <Typography variant="subtitle2" fontWeight="600" sx={{ mb: 1.5 }}>
                  Job Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Job ID</Typography>
                    <Typography variant="body2" fontWeight="medium">{selectedJob.id}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Vehicle ID</Typography>
                    <Typography variant="body2" fontWeight="medium">{selectedJob.vehicleId || 'N/A'}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Tenant ID</Typography>
                    <Typography variant="body2" fontWeight="medium">{selectedJob.tenantId || 'N/A'}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Geofence ID</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {selectedJob.transportOrders?.[0]?.geofencePointDTO?.geofenceId || 'N/A'}
                    </Typography>
                  </Grid>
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
              disabled={sending || !selectedJob}
              sx={{ 
                py: 1.5,
                backgroundColor: themeColors?.primary || '#F57C00',
                '&:hover': { backgroundColor: themeColors?.primaryDark || '#E65100' },
                '&:disabled': {
                  backgroundColor: '#E0E0E0',
                  color: '#9E9E9E'
                }
              }}
            >
              {sending ? 'Updating Status...' : 'Update Factory Exit Status'}
            </Button>

            {/* Status Update Details */}
            {selectedJob && (
              <Paper sx={{ 
                p: 1.5, 
                backgroundColor: '#FFF3E0',
                border: '1px solid #FFB74D'
              }}>
                <Typography variant="caption" color="text.primary" sx={{ display: 'block', mb: 0.5, fontWeight: 500 }}>
                  Factory Exit Update Information:
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.75rem', lineHeight: 1.5 }}>
                  Job ID: {selectedJob.id} • Vehicle ID: {selectedJob.vehicleId || 'N/A'} • Tenant ID: {selectedJob.tenantId || 'N/A'}
                  <br />
                  Geofence ID: {selectedJob.transportOrders?.[0]?.geofencePointDTO?.geofenceId || 'N/A'}
                  <br />
                  <Typography variant="caption" sx={{ fontSize: '0.7rem', fontStyle: 'italic', mt: 0.5, display: 'block' }}>
                    Note: UNIT, ZONE, POS_TIME, SPEED, and LOCATION will be filled by the backend system.
                  </Typography>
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

export default FactoryExitUpdateScreen;

