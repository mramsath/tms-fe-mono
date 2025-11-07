import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Chip, Button, IconButton, Snackbar, Alert } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DirectionsIcon from '@mui/icons-material/Directions';
import { getTransportJob, getDistanceToGeofence, confirmTransportJob } from '../../../services/TransportJobService';
import { PageLoader } from '@tms/shared';

// Simple loading spinner component
const LoadingSpinner = ({ size = 20, color = '#1976D2', showMessage = true }) => (
  <Box 
    sx={{ 
      width: size, 
      height: size, 
      border: `2px solid ${color}20`,
      borderTop: `2px solid ${color}`,
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      '@keyframes spin': {
        '0%': { transform: 'rotate(0deg)' },
        '100%': { transform: 'rotate(360deg)' }
      }
    }} 
  />
);

const LoadCard = ({ title, id, status, progress, itemsTotal, itemsCount, arrivalTime, dispatchTime, items, distance, duration, onConfirm, confirming, distanceLoading }) => {
  const getStatusIconBg = () => {
    const s = (status || '').toUpperCase();
    if (s === 'COMPLETED') return '#006355';
    if (s === 'IN_PROGRESS') return '#276CB9';
    if (s === 'DISPATCHED') return '#006355';
    return '#666666';
  };

  const getStatusChip = () => {
    const base = {
      height: 40,
      borderRadius: 1,
      fontSize: '16px',
      fontWeight: 500,
      px: 1.25,
    };
    const s = (status || '').toUpperCase();
    if (s === 'COMPLETED')
      return (
        <Chip
          label="Completed"
          size="small"
          sx={{
            ...base,
            backgroundColor: '#006355',
            color: '#FFFFFF',
            fontSize: '14px',
          }}
        />
      );
    if (s === 'IN_PROGRESS')
      return (
        <Chip
          label="In Progress"
          size="small"
          sx={{
            ...base,
            backgroundColor: '#276CB9',
            color: '#FFFFFF',
            fontSize: '14px',
          }}
        />
      );
    if (s === 'DISPATCHED')
      return (
        <Chip
          label="Dispatched"
          size="small"
          sx={{
            ...base,
            backgroundColor: '#006355',
            color: '#FFFFFF',
            fontSize: '14px',
          }}
        />
      );
    if (s === 'PENDING')
      return (
        <Chip
          label="Pending"
          size="small"
          sx={{
            ...base,
            backgroundColor: '#666666',
            color: '#FFFFFF',
            fontSize: '14px',
          }}
        />
      );
    return (
      <Chip
        label="Not Started"
        size="small"
        sx={{
          ...base,
          backgroundColor: '#666666',
          color: '#FFFFFF',
          fontSize: '14px',
        }}
      />
    );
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

  return (
    <Paper
      variant="outlined"
      sx={{ p: 2, mb: 2, borderRadius: 2, borderColor: '#E6EEF6' }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        {/* Left: stop name and id */}
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}
        >
          <Box
            sx={{
              backgroundColor: getStatusIconBg(),
              width: 36,
              height: 36,
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LocalShippingIcon sx={{ color: '#FFFFFF' }} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, lineHeight: 1.2, fontSize: '18px' }}
            >
              {title}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              fontSize={'12px'}
            >
              #{id}
            </Typography>
          </Box>
        </Box>

        {/* Right: schedule info and status chip grouped together */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {/* Distance and duration badges */}
          {(distance || distanceLoading || duration || distanceLoading) && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {/* Distance Badge */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  backgroundColor: '#E3F2FD',
                  border: '1px solid #1976D2',
                  borderRadius: 1,
                  px: 1,
                  py: 0.25,
                  minWidth: 40, // keeps consistent width even when loading
                  justifyContent: 'center',
                }}
              >
                {distanceLoading ? (
                  <LoadingSpinner
                    size={10}
                    color="#1976D2"
                    showMessage={false}
                  />
                ) : (
                  <>
                    <DirectionsIcon sx={{ fontSize: 12, color: '#1976D2' }} />
                    <Typography
                      variant="caption"
                      sx={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#1976D2',
                      }}
                    >
                      {formatDistance(distance)}
                    </Typography>
                  </>
                )}
              </Box>

              {/* Duration Badge */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  backgroundColor: '#FFF3E0',
                  border: '1px solid #F57C00',
                  borderRadius: 1,
                  px: 1,
                  py: 0.25,
                  minWidth: 40,
                  justifyContent: 'center',
                }}
              >
                {distanceLoading ? (
                  <LoadingSpinner
                    size={10}
                    color="#F57C00"
                    showMessage={false}
                  />
                ) : (
                  <Typography
                    variant="caption"
                    sx={{ fontSize: '12px', fontWeight: 600, color: '#F57C00' }}
                  >
                    <span role="img" aria-label="clock">
                      ⏱️
                    </span>{' '}
                    {formatDuration(duration)}
                  </Typography>
                )}
              </Box>
            </Box>
          )}
          {getStatusChip()}
        </Box>
      </Box>
      <hr style={{ border: '1px solid #8BC1FD80', margin: '20px 0' }} />
      {/* <Box sx={{ mb: 2, mt:4 }}>
        <Box sx={{ position: 'relative' }}>
          <LinearProgress 
            variant="determinate" 
            value={progress} 
            sx={{ 
              height: 8, 
              borderRadius: 4,
              backgroundColor: progress === 0 ? '#E0E0E0' : '#E3F2FD',
              '& .MuiLinearProgress-bar': {
                backgroundColor: progress === 100 ? '#4CAF50' : '#2979FF',
              },
            }} 
          />
          <Typography 
            variant="caption" 
            color="text.secondary" 
            sx={{ 
              position: 'absolute',
              top: -20,
              right: 0,
              fontSize: '12px',
              fontWeight: 500
            }}
          >
            {progress}%
          </Typography>
        </Box>
      </Box> */}
      <Typography variant="caption" color="#313131" fontSize={'14px'}>
        Order Items
      </Typography>
      <Box
        sx={{
          p: 1.5,
          borderRadius: 1,
          backgroundColor: '#DDEDFF',
          border: '1px solid #276CB9',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 1,
            mt: 1,
          }}
        >
          {(items || []).map((it, i) => (
            <Typography
              key={i}
              variant="caption"
              fontSize={'14px'}
              color="#0E4E97"
              fontWeight={600}
            >
              {it.name}
              {it.qty != null ? ` - ${it.qty}` : ''}
              {it.unit ? ` ${it.unit}` : ''}
            </Typography>
          ))}
          {(!items || items.length === 0) && (
            <Typography
              variant="caption"
              fontSize={'14px'}
              color="#0E4E97"
              fontWeight={600}
            >
              No items
            </Typography>
          )}
        </Box>
        <hr style={{ border: '1px solid #8BC1FD80' }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
          <Typography
            variant="caption"
            fontSize={'18px'}
            fontWeight={600}
            color="#0E4E97"
          >
            Total
          </Typography>

          <Typography
            variant="caption"
            fontSize={'18px'}
            fontWeight={600}
            color="#0E4E97"
          >
            {itemsTotal} ({itemsCount} items)
          </Typography>
        </Box>
      </Box>
      {/* Only show Confirm button if status is not DISPATCHED or COMPLETED */}
      {status && !['DISPATCHED', 'COMPLETED'].includes(status.toUpperCase()) && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Button
            size="small"
            variant="contained"
            sx={{
              backgroundColor: '#4CAF50',
              '&:hover': { backgroundColor: '#45a049' },
            }}
            onClick={() => onConfirm && onConfirm(id)}
            disabled={confirming}
          >
            {confirming ? 'Confirming...' : 'Confirm'}
          </Button>
        </Box>
      )}
    </Paper>
  );
};

const LoadScreen = () => {
  const [loading, setLoading] = useState(true);
  const [job, setJob] = useState(null);
  const [segments, setSegments] = useState([]);
  const [allowedIds, setAllowedIds] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [currentJobId, setCurrentJobId] = useState(null);
  const [segmentsDistance, setSegmentsDistance] = useState({});
  const [confirming, setConfirming] = useState(false);
  const [distanceLoading, setDistanceLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'error' });

  const parseJobIdFromUrl = () => {
    try {
      // Prefer pathname like /load/:id
      const pathMatch = window.location.pathname.match(/\/load\/(\d+)/);
      if (pathMatch && pathMatch[1]) return pathMatch[1];

      // Fallback: host-style ?tab=Transport Job Status/load/:id
      const params = new URLSearchParams(window.location.search);
      const tab = (params.get('tab') || '').toLowerCase();
      const tabMatch = tab.match(/transport job status\/load\/(\d+)/);
      if (tabMatch && tabMatch[1]) return tabMatch[1];
    } catch {
      void 0;
    }
    return null;
  };

  const buildLoadUrl = (id) => {
    try {
      const params = new URLSearchParams(window.location.search);
      const hasTab = params.has('tab');
      if (hasTab) {
        return `/?tab=Transport%20Job%20Status/load/${id}`;
      }
    } catch {
      void 0;
    }
    return `/load/${id}`;
  };

  // Track URL changes to detect navigation
  useEffect(() => {
    const jobId = parseJobIdFromUrl();
    setCurrentJobId(jobId);
  }, []);

  // Poll for URL changes (handles navigation via window.location.href)
  useEffect(() => {
    const checkUrlChange = () => {
      const jobId = parseJobIdFromUrl();
      if (jobId !== currentJobId) {
        setCurrentJobId(jobId);
      }
    };

    const intervalId = setInterval(checkUrlChange, 100);
    return () => clearInterval(intervalId);
  }, [currentJobId]);

  useEffect(() => {
    const jobId = currentJobId;
    if (!jobId) {
      setLoading(false);
      return;
    }

    // Enforce: Only allow viewing jobs that are listed from the Job Status screen
    try {
      const idsJson = sessionStorage.getItem('tms_job_ids');
      const ids = idsJson ? JSON.parse(idsJson) : [];
      const jobIdNum = Number(jobId);
      const isAllowed =
        Array.isArray(ids) && ids.some((id) => Number(id) === jobIdNum);
      if (!isAllowed) {
        setLoading(false);
        window.location.href = '/?tab=Transport%20Job%20Status';
        return;
      }

      // Track allowed ids and the current index; keep session index in sync
      setAllowedIds(ids);
      const idx = ids.findIndex((id) => Number(id) === jobIdNum);
      setCurrentIndex(idx);
      sessionStorage.setItem('tms_job_index', String(idx));
    } catch {
      void 0;
    }

    const fetchJob = async () => {
      try {
        setLoading(true);
        const data = await getTransportJob(jobId);
        setJob(data || null);

        // Build segments from transportOrders if available (dedupe by branch/delivery name)
        const orders = (data && data.transportOrders) || [];
        const uniqueOrders = [];
        const seenKeys = new Set();
        orders.forEach((o) => {
          const key = String(
            o.branchName ||
              o.deliveryLocationName ||
              o.customerName ||
              o.id ||
              ''
          ).toLowerCase();
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            uniqueOrders.push(o);
          }
        });
        const mapped = uniqueOrders.map((o) => {
          const status = String(o.orderStatus || 'PENDING');
          let progress = 0;
          if (status === 'COMPLETED') progress = 100;
          else if (status === 'IN_PROGRESS') progress = 60;
          else if (status === 'DISPATCHED') progress = 40;
          else if (status === 'PENDING') progress = 0;
          else progress = 0;

          // Derive items summary
          const packageList = o.packageDTOS || [];
          const items = packageList.flatMap((p) => p.transportItemDTOS || []);
          const itemsCount = items.length;
          const itemsTotal = items.reduce(
            (sum, it) => sum + (Number(it.totalItemQty) || 0),
            0
          );

          // Flatten items with product names and units
          const flattenedItems = items.map((it) => {
            const name =
              (it.product && (it.product.name || it.product.itemCode)) ||
              'Item';
            const qty =
              it.totalItemQty != null ? Number(it.totalItemQty) : null;
            const unitRaw =
              (it.product && (it.product.baseUom || it.product.uom)) ||
              undefined;
            const unit =
              typeof unitRaw === 'string' && unitRaw.toLowerCase() === 'piece'
                ? 'pieces'
                : unitRaw;
            return { name, qty, unit };
          });

          // Times
          const formatTime = (value) => {
            if (!value) return '';
            try {
              const d = new Date(value);
              if (isNaN(d.getTime())) return String(value);
              return d
                .toLocaleTimeString(undefined, {
                  hour: '2-digit',
                  minute: '2-digit',
                })
                .toLowerCase();
            } catch {
              return String(value);
            }
          };
          const arrivalTime = o.deliveryDateFrom
            ? formatTime(o.deliveryDateFrom)
            : o.orderDate
            ? formatTime(o.orderDate)
            : '';
          const dispatchTime = o.orderDate ? formatTime(o.orderDate) : '';

          return {
            title: o.branchName || o.customerName || 'Location',
            id: o.id,
            status: status, // Use the actual orderStatus from API
            progress,
            itemsTotal,
            itemsCount,
            arrivalTime,
            dispatchTime,
            items: flattenedItems,
          };
        });

        setSegments(mapped);
      } catch {
        setJob(null);
        setSegments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [currentJobId]);

  // Fetch distance data for all segments
  const fetchDistanceData = async (jobData, segmentsData) => {
    if (!jobData || !segmentsData.length) return;

    const vehicleName = jobData.vehicleName || jobData.vehicleRegistration;
    if (!vehicleName) return;

    try {
      setDistanceLoading(true); // start loader

      const distancePromises = segmentsData.map(async (segment, index) => {
        const order = jobData.transportOrders?.find((o) => o.id === segment.id);
        if (!order?.geofencePointDTO?.geofenceId)
          return { index, distance: null, duration: null };

        try {
          const distanceData = await getDistanceToGeofence(
            vehicleName,
            order.geofencePointDTO.geofenceId
          );
          return {
            index,
            distance: distanceData.distanceInMeters,
            duration: distanceData.durationInSeconds,
          };
        } catch (error) {
          console.error(`Error fetching distance for segment ${index}:`, error);
          return { index, distance: null, duration: null };
        }
      });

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

      setSegmentsDistance(distanceMap);
    } catch (error) {
      console.error('Error fetching distance data:', error);
    } finally {
      setDistanceLoading(false); // stop loader
    }
  };

  // Fetch distance data when segments are updated
  useEffect(() => {
    if (job && segments.length > 0) {
      fetchDistanceData(job, segments);
    }
  }, [job, segments]);

  // Handle individual transport job confirmation
  const handleConfirmJob = async (orderId) => {
    try {
      setConfirming(true);
      await confirmTransportJob([orderId]);
      
      // Refetch the job data to update the UI with new status
      if (currentJobId) {
        const updatedJob = await getTransportJob(currentJobId);
        setJob(updatedJob);
        
        // Rebuild segments with updated data
        const orders = (updatedJob && updatedJob.transportOrders) || [];
        const uniqueOrders = [];
        const seenKeys = new Set();
        orders.forEach((o) => {
          const key = String(o.branchName || o.deliveryLocationName || o.customerName || o.id || '').toLowerCase();
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            uniqueOrders.push(o);
          }
        });
        
        const mapped = uniqueOrders.map((o) => {
          const status = String(o.orderStatus || 'PENDING');
          let progress = 0;
          if (status === 'COMPLETED') progress = 100;
          else if (status === 'IN_PROGRESS') progress = 60;
          else if (status === 'DISPATCHED') progress = 40;
          else if (status === 'PENDING') progress = 0;
          else progress = 0;

          const packageList = o.packageDTOS || [];
          const items = packageList.flatMap((p) => (p.transportItemDTOS || []));
          const itemsCount = items.length;
          const itemsTotal = items.reduce((sum, it) => sum + (Number(it.totalItemQty) || 0), 0);

          const flattenedItems = items.map((it) => {
            const name = (it.product && (it.product.name || it.product.itemCode)) || 'Item';
            const qty = it.totalItemQty != null ? Number(it.totalItemQty) : null;
            const unitRaw = (it.product && (it.product.baseUom || it.product.uom)) || undefined;
            const unit = typeof unitRaw === 'string' && unitRaw.toLowerCase() === 'piece' ? 'pieces' : unitRaw;
            return { name, qty, unit };
          });

          const formatTime = (value) => {
            if (!value) return '';
            try {
              const d = new Date(value);
              if (isNaN(d.getTime())) return String(value);
              return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }).toLowerCase();
            } catch { return String(value); }
          };
          const arrivalTime = o.deliveryDateFrom ? formatTime(o.deliveryDateFrom) : (o.orderDate ? formatTime(o.orderDate) : '');
          const dispatchTime = o.orderDate ? formatTime(o.orderDate) : '';

          return {
            title: o.branchName || o.customerName || 'Location',
            id: o.id,
            status: status,
            progress,
            itemsTotal,
            itemsCount,
            arrivalTime,
            dispatchTime,
            items: flattenedItems,
          };
        });

        setSegments(mapped);
        
        // Show success message
        setSnackbar({
          open: true,
          message: 'Transport job confirmed successfully',
          severity: 'success'
        });
      }
    } catch (error) {
      console.error('Error confirming transport job:', error);
      
      // Extract error message from API response
      let errorMessage = 'Failed to confirm transport job';
      if (error.response && error.response.data && error.response.data.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error'
      });
    } finally {
      setConfirming(false);
    }
  };

  // Handle confirming all transport jobs
  const handleConfirmAll = async () => {
    try {
      setConfirming(true);
      
      // Collect only unconfirmed order IDs from all allowed jobs
      const unconfirmedOrderIds = [];
      
      if (Array.isArray(allowedIds) && allowedIds.length > 0) {
        // Fetch all jobs and collect their unconfirmed order IDs
        const jobPromises = allowedIds.map(jobId => getTransportJob(jobId));
        const allJobs = await Promise.all(jobPromises);
        
        // Extract only unconfirmed order IDs from all jobs
        allJobs.forEach(jobData => {
          if (jobData && jobData.transportOrders && Array.isArray(jobData.transportOrders)) {
            jobData.transportOrders.forEach(order => {
              if (order.id) {
                const status = String(order.orderStatus || 'PENDING').toUpperCase();
                // Only include orders that are not DISPATCHED or COMPLETED
                if (!['DISPATCHED', 'COMPLETED'].includes(status)) {
                  unconfirmedOrderIds.push(order.id);
                }
              }
            });
          }
        });
      }
      
      // Check if there are any unconfirmed jobs
      if (unconfirmedOrderIds.length === 0) {
        setSnackbar({
          open: true,
          message: 'All transport jobs are already confirmed',
          severity: 'error'
        });
        return;
      }
      
      // Confirm only the unconfirmed jobs
      await confirmTransportJob(unconfirmedOrderIds);
      
      // Refetch the current job data to update the UI
      if (currentJobId) {
        const updatedJob = await getTransportJob(currentJobId);
        setJob(updatedJob);
        
        // Rebuild segments with updated data
        const orders = (updatedJob && updatedJob.transportOrders) || [];
        const uniqueOrders = [];
        const seenKeys = new Set();
        orders.forEach((o) => {
          const key = String(o.branchName || o.deliveryLocationName || o.customerName || o.id || '').toLowerCase();
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            uniqueOrders.push(o);
          }
        });
        
        const mapped = uniqueOrders.map((o) => {
          const status = String(o.orderStatus || 'PENDING');
          let progress = 0;
          if (status === 'COMPLETED') progress = 100;
          else if (status === 'IN_PROGRESS') progress = 60;
          else if (status === 'DISPATCHED') progress = 40;
          else if (status === 'PENDING') progress = 0;
          else progress = 0;

          const packageList = o.packageDTOS || [];
          const items = packageList.flatMap((p) => (p.transportItemDTOS || []));
          const itemsCount = items.length;
          const itemsTotal = items.reduce((sum, it) => sum + (Number(it.totalItemQty) || 0), 0);

          const flattenedItems = items.map((it) => {
            const name = (it.product && (it.product.name || it.product.itemCode)) || 'Item';
            const qty = it.totalItemQty != null ? Number(it.totalItemQty) : null;
            const unitRaw = (it.product && (it.product.baseUom || it.product.uom)) || undefined;
            const unit = typeof unitRaw === 'string' && unitRaw.toLowerCase() === 'piece' ? 'pieces' : unitRaw;
            return { name, qty, unit };
          });

          const formatTime = (value) => {
            if (!value) return '';
            try {
              const d = new Date(value);
              if (isNaN(d.getTime())) return String(value);
              return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }).toLowerCase();
            } catch { return String(value); }
          };
          const arrivalTime = o.deliveryDateFrom ? formatTime(o.deliveryDateFrom) : (o.orderDate ? formatTime(o.orderDate) : '');
          const dispatchTime = o.orderDate ? formatTime(o.orderDate) : '';

          return {
            title: o.branchName || o.customerName || 'Location',
            id: o.id,
            status: status,
            progress,
            itemsTotal,
            itemsCount,
            arrivalTime,
            dispatchTime,
            items: flattenedItems,
          };
        });

        setSegments(mapped);
        
        // Show success message
        setSnackbar({
          open: true,
          message: 'All unconfirmed transport jobs confirmed successfully',
          severity: 'success'
        });
      }
    } catch (error) {
      console.error('Error confirming all transport jobs:', error);
      
      // Extract error message from API response
      let errorMessage = 'Failed to confirm all transport jobs';
      if (error.response && error.response.data && error.response.data.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error'
      });
    } finally {
      setConfirming(false);
    }
  };

  // Handle closing the snackbar
  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar({ ...snackbar, open: false });
  };

  const navigateRelative = (delta) => {
    try {
      const idsJson = sessionStorage.getItem('tms_job_ids');
      const idxStr = sessionStorage.getItem('tms_job_index');
      const ids = idsJson ? JSON.parse(idsJson) : null;
      const idx = idxStr ? parseInt(idxStr, 10) : NaN;
      if (Array.isArray(ids) && !isNaN(idx)) {
        const nextIdx = idx + delta;
        if (nextIdx >= 0 && nextIdx < ids.length) {
          sessionStorage.setItem('tms_job_index', String(nextIdx));
          const nextId = ids[nextIdx];
          window.location.href = buildLoadUrl(nextId);
          return;
        }
      }
    } catch {
      void 0;
    }
    // Fallback: numeric +/- if list not available
    const currentId = parseInt(parseJobIdFromUrl(), 10);
    if (!isNaN(currentId)) {
      const target = currentId + delta;
      if (target > 0) window.location.href = buildLoadUrl(target);
    }
  };

  const handleBack = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tab = (params.get('tab') || '').toLowerCase();
      if (tab.startsWith('transport job status/load')) {
        window.location.href = '/?tab=Transport%20Job%20Status';
        return;
      }
    } catch {
      void 0;
    }
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = '/?tab=Transport%20Job%20Status';
    }
  };

  // const getStatusChip = (status = 'Dispatched') => {
  //   const base = { height: 40, borderRadius: 1, fontSize: '16px', fontWeight: 500, px: 1.25 };
  //   if (status === 'COMPLETED') return <Chip label="Completed" size="small" sx={{ ...base, backgroundColor: '#006355', color: '#FFFFFF', fontSize: "14px" }} />;
  //   if (status === 'IN_PROGRESS') return <Chip label="In Progress" size="small" sx={{ ...base, backgroundColor: '#276CB9', color: '#FFFFFF', fontSize: "14px" }} />;
  //   if (status === 'DISPATCHED') return <Chip label="Dispatched" size="small" sx={{ ...base, backgroundColor: '#006355', color: '#FFFFFF', fontSize: "14px" }} />;
  //   if (status === 'PENDING') return <Chip label="Pending" size="small" sx={{ ...base, backgroundColor: '#666666', color: '#FFFFFF', fontSize: "14px" }} />;
  //   return <Chip label="Not Started" size="small" sx={{ ...base, backgroundColor: '#666666', color: '#FFFFFF', fontSize: "14px" }} />;
  // };

  // Calculate overall progress based on completed orders vs total orders
  // const getTransportJobProgress = () => {
  //   if (!job || !job.transportOrders || !Array.isArray(job.transportOrders)) {
  //     return 0;
  //   }
  //
  //   const totalOrders = job.transportOrders.length;
  //   if (totalOrders === 0) return 0;
  //
  //   const completedOrders = job.transportOrders.filter(order =>
  //     (order.orderStatus || '').toUpperCase() === 'COMPLETED'
  //   ).length;
  //
  //   return Math.round((completedOrders / totalOrders) * 100);
  // };

  // const totalProgress = getTransportJobProgress();
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        backgroundColor: '#f7f7f7',
      }}
    >
      {/* Fixed Header */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          backgroundColor: '#f7f7f7',
          p: 3,
          pb: 2,
          borderBottom: '1px solid #E6EEF6',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton size="small" onClick={handleBack}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '18px' }}>
              {job?.vehicleRegistration ||
                job?.vehicleName ||
                job?.routeName ||
                'Load'}
              {currentIndex >= 0 && allowedIds.length > 0
                ? ` (Job ${currentIndex + 1} of ${allowedIds.length})`
                : ''}
            </Typography>
          </Box>
          <Box display={'flex'} alignItems={'center'} gap={1.5}>
            {/* <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>

            {getStatusChip(job?.transportJobStatus)}
          </Box> */}
          {/* Confirm All Button - Only show on last job */}
          {currentIndex >= 0 && allowedIds.length > 0 && currentIndex === allowedIds.length - 1 && (
            <Button
              variant="contained"
              sx={{
                backgroundColor: '#4CAF50',
                '&:hover': { backgroundColor: '#45a049' },
                minWidth: '120px',
                height: '36px',
                fontSize: '14px',
                fontWeight: 500
              }}
              onClick={handleConfirmAll}
              disabled={confirming}
            >
              {confirming ? 'Confirming...' : 'Confirm All'}
            </Button>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton
              size="small"
              onClick={() => navigateRelative(-1)}
              title="Previous Job"
              disabled={!(Array.isArray(allowedIds) && currentIndex > 0)}
            >
              <ArrowBackIosNewIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => navigateRelative(1)}
              title="Next Job"
              disabled={!(Array.isArray(allowedIds) && currentIndex >= 0 && currentIndex < allowedIds.length - 1)}
            >
              <ArrowForwardIosIcon fontSize="small" />
            </IconButton>
          </Box>
          </Box>
        </Box>
      </Box>

      {/* Scrollable Content Area */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          p: 3,
          pt: 1,
        }}
      >
        {/* <Box sx={{ position: 'relative', flex: 1 ,mb:2, mt:4 }}>
             <LinearProgress
               variant="determinate"
               value={totalProgress}
               sx={{
                 height: 8,
                 borderRadius: 4,
                 backgroundColor: totalProgress === 0 ? '#E0E0E0' : '#E3F2FD',
                 '& .MuiLinearProgress-bar': {
                   backgroundColor: totalProgress === 100 ? '#4CAF50' : '#2979FF',
                 },
               }}
             />
             <Typography
               variant="caption"
               color="text.secondary"
               sx={{
                 position: 'absolute',
                 top: -20,
                 right: 0,
                 fontSize: '12px',
                 fontWeight: 500
               }}
             >
               {totalProgress}%
             </Typography>
           </Box> */}
        <hr style={{ border: '1px solid #8BC1FD80', margin: '20px 0' }} />

      {loading ? (
        <PageLoader
          message="Loading transport job details..."
          height="400px"
        />
      ) : segments.length > 0 ? (
        segments.map((seg, idx) => {
          const distanceData = segmentsDistance[idx] || {};
          return (
            <LoadCard
              key={idx}
              {...seg}
              distance={distanceData.distance}
              duration={distanceData.duration}
              onConfirm={handleConfirmJob}
              confirming={confirming}
              distanceLoading={distanceLoading}
            />
          );
        })
      ) : (
        <Typography color="text.secondary">No load data available for this job.</Typography>
      )}

        {/* <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
        <Button variant="contained">Print</Button>
      </Box> */}
      </Box>

      {/* Snackbar for error messages */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default LoadScreen;
