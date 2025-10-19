import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Chip, Button, IconButton } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import { getTransportJob, confirmTransportJob } from '../../../services/TransportJobService';
import { PageLoader } from '@tms/shared';

const LoadCard = ({ title, id, status, progress, itemsTotal, itemsCount, arrivalTime, dispatchTime, items, onConfirmSuccess }) => {
  const [submitting, setSubmitting] = useState(false);
  const getStatusIconBg = () => {
    const s = (status || '').toUpperCase();
    if (s === 'COMPLETED') return '#006355';
    if (s === 'IN_PROGRESS') return '#276CB9';
    if (s === 'DISPATCHED') return '#006355';
    return '#666666';
  };
  
  const getStatusChip = () => {
    const base = { height: 40, borderRadius: 1, fontSize: '16px', fontWeight: 500, px: 1.25 };
    const s = (status || '').toUpperCase();
    if (s === 'COMPLETED') return <Chip label="Completed" size="small" sx={{ ...base, backgroundColor: '#006355', color: '#FFFFFF', fontSize: "14px" }} />;
    if (s === 'IN_PROGRESS') return <Chip label="In Progress" size="small" sx={{ ...base, backgroundColor: '#276CB9', color: '#FFFFFF', fontSize: "14px" }} />;
    if (s === 'DISPATCHED') return <Chip label="Dispatched" size="small" sx={{ ...base, backgroundColor: '#006355', color: '#FFFFFF', fontSize: "14px" }} />;
    if (s === 'PENDING') return <Chip label="Pending" size="small" sx={{ ...base, backgroundColor: '#666666', color: '#FFFFFF', fontSize: "14px" }} />;
    return <Chip label="Not Started" size="small" sx={{ ...base, backgroundColor: '#666666', color: '#FFFFFF', fontSize: "14px" }} />;
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2, borderColor: '#E6EEF6' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        {/* Left: stop name and id */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <Box sx={{
            backgroundColor: getStatusIconBg(),
            width: 36,
            height: 36,
            borderRadius: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <LocalShippingIcon sx={{ color: '#FFFFFF' }} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2,fontSize:"18px" }}>{title}</Typography>
            <Typography variant="caption" color="text.secondary" fontSize={"12px"}>#{id}</Typography>
          </Box>
        </Box>

        {/* Right: schedule info and status chip grouped together */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {/* <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
            <AccessTimeIcon sx={{ fontSize: 16 }} />
            <Typography variant="caption">Arrival {arrivalTime || '-'}</Typography>
            <Typography variant="caption" sx={{ mx: 0.5 }}>|</Typography>
            <Typography variant="caption">Dispatch {dispatchTime || '-'}</Typography>
          </Box> */}
          {getStatusChip()}
        </Box>
      </Box>
      <hr style={{ border: '1px solid #8BC1FD80' ,margin:"20px 0"}} />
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
      <Typography variant="caption" color="#313131" fontSize={"14px"}>Order Items</Typography>
      <Box sx={{  p: 1.5, borderRadius: 1, backgroundColor: '#DDEDFF',border: "1px solid #276CB9" }}>
       
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mt: 1 }}>
          {(items || []).map((it, i) => (
            <Typography key={i} variant="caption" fontSize={"14px"} color='#0E4E97' fontWeight={600}>{it.name}{it.qty != null ? ` - ${it.qty}` : ''}{it.unit ? ` ${it.unit}` : ''}</Typography>
          ))}
          {(!items || items.length === 0) && (
            <Typography variant="caption" fontSize={"14px"} color='#0E4E97' fontWeight={600}>No items</Typography>
          )}
        </Box>
        <hr style={{ border: '1px solid #8BC1FD80' }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
        <Typography variant="caption" fontSize={"18px"} fontWeight={600} color='#0E4E97'>Total</Typography>

          <Typography variant="caption" fontSize={"18px"} fontWeight={600} color='#0E4E97'>{itemsTotal} ({itemsCount} items)</Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
        <Button 
          size="small" 
          variant="contained" 
          disabled={submitting || status === 'DISPATCHED' || status === 'COMPLETED'} 
          onClick={async () => {
            try {
              setSubmitting(true);
              await confirmTransportJob(id);
              // Call refresh callback after successful confirmation
              if (onConfirmSuccess) {
                onConfirmSuccess();
              }
            } catch (e) {
              // swallow; LoadScreen has no snackbar here
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {status === 'DISPATCHED' || status === 'COMPLETED' ? 'Confirmed' : 'Confirm'}
        </Button>
      </Box>
    </Paper>
  );
};

const LoadScreen = ({ jobId: propJobId, onBack }) => {
  const [loading, setLoading] = useState(true);
  const [job, setJob] = useState(null);
  const [segments, setSegments] = useState([]);
  const [allowedIds, setAllowedIds] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [confirmingAll, setConfirmingAll] = useState(false);
  const [hasUnconfirmedOrders, setHasUnconfirmedOrders] = useState(false);
  const [currentJobId, setCurrentJobId] = useState(() => {
    // Initialize from URL on component mount
    try {
      const pathMatch = window.location.pathname.match(/\/load\/(\d+)/);
      if (pathMatch && pathMatch[1]) return pathMatch[1];
      
      const params = new URLSearchParams(window.location.search);
      const tab = (params.get('tab') || '').toLowerCase();
      const tabMatch = tab.match(/transport job status\/load\/(\d+)/);
      if (tabMatch && tabMatch[1]) return tabMatch[1];
    } catch { void 0; }
    return null;
  });

  // Check if we're in standalone mode (has Router context) or federated mode
  const isStandaloneMode = () => {
    try {
      // Try to access React Router context
      const params = new URLSearchParams(window.location.search);
      return !params.has('tab');
    } catch {
      return false;
    }
  };

  const parseJobIdFromUrl = () => {
    try {
      // First try pathname like /load/:id (standalone mode)
      const pathMatch = window.location.pathname.match(/\/load\/(\d+)/);
      if (pathMatch && pathMatch[1]) return pathMatch[1];

      // Fallback: host-style ?tab=Transport Job Status/load/:id (federated mode)
      const params = new URLSearchParams(window.location.search);
      const tab = (params.get('tab') || '').toLowerCase();
      const tabMatch = tab.match(/transport job status\/load\/(\d+)/);
      if (tabMatch && tabMatch[1]) return tabMatch[1];
    } catch { void 0; }
    return null;
  };


  const navigateToLoad = (id) => {
    // Pure state-based navigation for both federated and standalone modes
    setCurrentJobId(id);
    setLoading(true);
    
    // Update session storage and current index
    const idsJson = sessionStorage.getItem('tms_job_ids');
    const ids = idsJson ? JSON.parse(idsJson) : [];
    const newIndex = ids.findIndex(jobId => Number(jobId) === Number(id));
    if (newIndex >= 0) {
      setCurrentIndex(newIndex);
      sessionStorage.setItem('tms_job_index', String(newIndex));
    }
    
    // If we have an onBack callback, we're in state-based mode
    // We need to communicate the new job ID to the parent
    if (onBack && window.parent && window.parent !== window) {
      // In federated mode, communicate with parent
      window.parent.postMessage({ 
        type: 'NAVIGATE_TO_LOAD', 
        jobId: id,
        target: 'TransportJobStatus' 
      }, '*');
    }
  };

  useEffect(() => {
    // Priority: propJobId (from parent) > currentJobId (state) > parseJobIdFromUrl (URL)
    const jobId = propJobId || currentJobId || parseJobIdFromUrl();
    console.log('LoadScreen useEffect - propJobId:', propJobId, 'currentJobId:', currentJobId, 'parsedJobId:', parseJobIdFromUrl(), 'final jobId:', jobId);
    if (!jobId) {
      console.log('No jobId found, setting loading to false');
      setLoading(false);
      return;
    }

    // Enforce: Only allow viewing jobs that are listed from the Job Status screen
    try {
      const idsJson = sessionStorage.getItem('tms_job_ids');
      const ids = idsJson ? JSON.parse(idsJson) : [];
      const jobIdNum = Number(jobId);
      const isAllowed = Array.isArray(ids) && ids.some((id) => Number(id) === jobIdNum);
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
    } catch { void 0; }

    const fetchJob = async () => {
      try {
        setLoading(true);
        console.log('Fetching job data for jobId:', jobId); // Debug log
        const data = await getTransportJob(jobId);
        console.log('Job data received:', data); // Debug log
        setJob(data || null);

        // Build segments from transportOrders if available (dedupe by branch/delivery name)
        const orders = (data && data.transportOrders) || [];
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

          // Derive items summary
          const packageList = o.packageDTOS || [];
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

          // Times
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
  }, [propJobId, currentJobId]);

  // Check for unconfirmed orders when allowedIds change
  useEffect(() => {
    if (allowedIds.length > 0) {
      checkForUnconfirmedOrders();
    }
  }, [allowedIds]);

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
          navigateToLoad(nextId);
          return;
        }
      }
    } catch { void 0; }
    // Fallback: numeric +/- if list not available
    const currentId = parseInt(parseJobIdFromUrl(), 10);
    if (!isNaN(currentId)) {
      const target = currentId + delta;
      if (target > 0) navigateToLoad(target);
    }
  };

  const handleBack = () => {
    // Pure state-based navigation - go back to job status page
    if (onBack) {
      // Use the callback from parent component (state-based navigation)
      onBack();
    } else {
      // Fallback for direct URL access or other scenarios
      if (window.parent && window.parent !== window) {
        // If in iframe (federated), communicate with parent
        window.parent.postMessage({ type: 'NAVIGATE_BACK', target: 'TransportJobStatus' }, '*');
      } else {
        // Standalone mode - use browser back or go to home
        if (window.history.length > 1) {
          window.history.back();
        } else {
          // Fallback to home - but this should be handled by routing
          console.log('Should navigate back to Transport Job Status page');
        }
      }
    }
  };

  const checkForUnconfirmedOrders = async () => {
    if (allowedIds.length === 0) {
      setHasUnconfirmedOrders(false);
      return;
    }

    try {
      let hasUnconfirmed = false;
      
      // Check all jobs for unconfirmed orders
      for (const jobId of allowedIds) {
        try {
          const jobData = await getTransportJob(jobId);
          if (jobData && jobData.transportOrders) {
            const orders = jobData.transportOrders;
            const uniqueOrders = [];
            const seenKeys = new Set();
            
            orders.forEach((o) => {
              const key = String(o.branchName || o.deliveryLocationName || o.customerName || o.id || '').toLowerCase();
              if (!seenKeys.has(key)) {
                seenKeys.add(key);
                uniqueOrders.push(o);
              }
            });
            
            // Check if any order is IN_PROGRESS
            const hasInProgress = uniqueOrders.some(o => String(o.orderStatus || 'PENDING') === 'IN_PROGRESS');
            if (hasInProgress) {
              hasUnconfirmed = true;
              break; // Found at least one unconfirmed order, no need to check further
            }
          }
        } catch (error) {
          console.error(`Error checking job ${jobId}:`, error);
        }
      }
      
      setHasUnconfirmedOrders(hasUnconfirmed);
    } catch (error) {
      console.error('Error checking for unconfirmed orders:', error);
      setHasUnconfirmedOrders(false);
    }
  };

  const refreshJobData = async () => {
    const jobId = parseJobIdFromUrl();
    if (!jobId) return;

    try {
      const data = await getTransportJob(jobId);
      setJob(data || null);
      
      // Update segments with new statuses
      const orders = (data && data.transportOrders) || [];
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
      
      // Check for unconfirmed orders after refresh
      await checkForUnconfirmedOrders();
    } catch (error) {
      console.error('Error refreshing job data:', error);
    }
  };

  const handleConfirmAll = async () => {
    try {
      setConfirmingAll(true);
      
      // Get order IDs from ALL jobs in the sequence, not just current job
      const allOrderIds = [];
      
      // Fetch data from all allowed job IDs
      for (const jobId of allowedIds) {
        try {
          const jobData = await getTransportJob(jobId);
          if (jobData && jobData.transportOrders) {
            // Process orders from this job
            const orders = jobData.transportOrders;
            const uniqueOrders = [];
            const seenKeys = new Set();
            
            orders.forEach((o) => {
              const key = String(o.branchName || o.deliveryLocationName || o.customerName || o.id || '').toLowerCase();
              if (!seenKeys.has(key)) {
                seenKeys.add(key);
                uniqueOrders.push(o);
              }
            });
            
            // Add IN_PROGRESS order IDs from this job
            const jobOrderIds = uniqueOrders
              .filter(o => String(o.orderStatus || 'PENDING') === 'IN_PROGRESS')
              .map(o => o.id);
            
            allOrderIds.push(...jobOrderIds);
          }
        } catch (error) {
          console.error(`Error fetching job ${jobId}:`, error);
        }
      }
      
      // If no orders need confirmation, return early
      if (allOrderIds.length === 0) {
        setConfirmingAll(false);
        return;
      }
      
      await confirmTransportJob(allOrderIds);
      
      // Refresh the current job data to update statuses
      await refreshJobData();
    } catch (error) {
      console.error('Error confirming all jobs:', error);
    } finally {
      setConfirmingAll(false);
    }
  };

  const getStatusChip = (status = 'Dispatched') => {
    const base = { height: 40, borderRadius: 1, fontSize: '16px', fontWeight: 500, px: 1.25 };
    if (status === 'COMPLETED') return <Chip label="Completed" size="small" sx={{ ...base, backgroundColor: '#006355', color: '#FFFFFF', fontSize: "14px" }} />;
    if (status === 'IN_PROGRESS') return <Chip label="In Progress" size="small" sx={{ ...base, backgroundColor: '#276CB9', color: '#FFFFFF', fontSize: "14px" }} />;
    if (status === 'DISPATCHED') return <Chip label="Dispatched" size="small" sx={{ ...base, backgroundColor: '#006355', color: '#FFFFFF', fontSize: "14px" }} />;
    if (status === 'PENDING') return <Chip label="Pending" size="small" sx={{ ...base, backgroundColor: '#666666', color: '#FFFFFF', fontSize: "14px" }} />;
    return <Chip label="Not Started" size="small" sx={{ ...base, backgroundColor: '#666666', color: '#FFFFFF', fontSize: "14px" }} />;
  };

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
    <Box sx={{ p: 3, backgroundColor: '#f7f7f7', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton size="small" onClick={handleBack}><ArrowBackIcon /></IconButton>
          <Typography variant="h6" sx={{ fontWeight: 600 ,fontSize:"18px"}}>
            {job?.vehicleRegistration || job?.vehicleName || job?.routeName || 'Load'}
            {currentIndex >= 0 && allowedIds.length > 0 ? ` (Job ${currentIndex + 1} of ${allowedIds.length})` : ''}
          </Typography>
        </Box>
        <Box display={"flex"} alignItems={"center"} gap={1.5}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        
          {getStatusChip(job?.transportJobStatus)}
        </Box>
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
      <hr style={{ border: '1px solid #8BC1FD80' ,margin:"20px 0"}} />

      {/* Confirm All Button - Show when at final job */}
      {!loading && segments.length > 0 && currentIndex >= 0 && currentIndex === allowedIds.length - 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <Button
            variant="contained"
            size="large"
            disabled={confirmingAll || !hasUnconfirmedOrders}
            onClick={handleConfirmAll}
            sx={{
              backgroundColor: hasUnconfirmedOrders ? '#1976D2' : '#BDBDBD',
              color: hasUnconfirmedOrders ? 'white' : '#757575',
              px: 4,
              py: 1.5,
              fontSize: '16px',
              fontWeight: 600,
              borderRadius: 2,
              '&:hover': {
                backgroundColor: hasUnconfirmedOrders ? '#1565C0' : '#BDBDBD',
              },
              '&:disabled': {
                backgroundColor: '#BDBDBD',
                color: '#757575',
              }
            }}
          >
            {confirmingAll ? 'Confirming All...' : 
             hasUnconfirmedOrders ? 'Confirm All Orders' : 'All Orders Confirmed'}
          </Button>
        </Box>
      )}

      {loading ? (
        <PageLoader 
          message="Loading transport job details..." 
          height="400px"
        />
      ) : segments.length > 0 ? (
        segments.map((seg, idx) => (
          <LoadCard key={idx} {...seg} onConfirmSuccess={refreshJobData} />
        ))
      ) : (
        <Typography color="text.secondary">No load data available for this job.</Typography>
      )}

      {/* <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
        <Button variant="contained">Print</Button>
      </Box> */}
    </Box>
  );
};

export default LoadScreen;


