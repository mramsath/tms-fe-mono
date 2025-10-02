import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Chip, LinearProgress, Button, IconButton } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { getTransportJob } from '../../../services/TransportJobService';

const LoadCard = ({ title, id, status, progress, itemsTotal, itemsCount, arrivalTime, dispatchTime, items }) => {
  const getStatusChip = () => {
    const base = { height: 22, borderRadius: 999, fontSize: '0.72rem', fontWeight: 600, px: 1.25 };
    if (status === 'Dispatched') return <Chip label="Dispatched" size="small" sx={{ ...base, backgroundColor: '#E8F5E9', color: '#2E7D32' }} />;
    if (status === 'In Progress') return <Chip label="In Progress" size="small" sx={{ ...base, backgroundColor: '#E3F2FD', color: '#1976D2' }} />;
    return <Chip label="Not Started" size="small" sx={{ ...base, backgroundColor: '#F5F5F5', color: '#666666' }} />;
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2, borderColor: '#E6EEF6' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        {/* Left: stop name and id */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <LocalShippingIcon sx={{ color: '#2979FF' }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>{title}</Typography>
            <Typography variant="caption" color="text.secondary">#{id}</Typography>
          </Box>
        </Box>

        {/* Right: schedule info and status chip grouped together */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
            <AccessTimeIcon sx={{ fontSize: 16 }} />
            <Typography variant="caption">Arrival {arrivalTime || '-'}</Typography>
            <Typography variant="caption" sx={{ mx: 0.5 }}>|</Typography>
            <Typography variant="caption">Dispatch {dispatchTime || '-'}</Typography>
          </Box>
          {getStatusChip()}
        </Box>
      </Box>

      <Box sx={{ mt: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ flex: 1 }}>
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
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ minWidth: 28, textAlign: 'right' }}>{progress}%</Typography>
        </Box>
      </Box>

      <Box sx={{ mt: 2, p: 1.5, borderRadius: 1, backgroundColor: '#F3F8FF' }}>
        <Typography variant="caption" color="text.secondary">Order Items</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mt: 1 }}>
          {(items || []).map((it, i) => (
            <Typography key={i} variant="caption">{it.name}{it.qty != null ? ` - ${it.qty}` : ''}{it.unit ? ` ${it.unit}` : ''}</Typography>
          ))}
          {(!items || items.length === 0) && (
            <Typography variant="caption" color="text.secondary">No items</Typography>
          )}
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
          <Typography variant="caption">{itemsTotal} ({itemsCount} items)</Typography>
        </Box>
      </Box>
    </Paper>
  );
};

const LoadScreen = () => {
  const [loading, setLoading] = useState(true);
  const [job, setJob] = useState(null);
  const [segments, setSegments] = useState([]);
  const [allowedIds, setAllowedIds] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);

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
    } catch { void 0; }
    return null;
  };

  const buildLoadUrl = (id) => {
    try {
      const params = new URLSearchParams(window.location.search);
      const hasTab = params.has('tab');
      if (hasTab) {
        return `/?tab=Transport%20Job%20Status/load/${id}`;
      }
    } catch { void 0; }
    return `/load/${id}`;
  };

  useEffect(() => {
    const jobId = parseJobIdFromUrl();
    if (!jobId) {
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
        const data = await getTransportJob(jobId);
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
            const unit = (it.product && (it.product.baseUom || it.product.uom)) || undefined;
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
            status: status === 'PENDING' ? 'Not Started' : (status === 'IN_PROGRESS' ? 'In Progress' : (status === 'COMPLETED' ? 'Dispatched' : status)),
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
  }, []);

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
    } catch { void 0; }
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
    } catch { void 0; }
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = '/?tab=Transport%20Job%20Status';
    }
  };

  return (
    <Box sx={{ p: 3, backgroundColor: '#f7f7f7', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton size="small" onClick={handleBack}><ArrowBackIcon /></IconButton>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {job?.vehicleRegistration || job?.vehicleName || job?.routeName || 'Load'}
            {currentIndex >= 0 ? ` (Seq #${currentIndex + 1})` : ''}
          </Typography>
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

      {loading ? (
        <Typography>Loading...</Typography>
      ) : segments.length > 0 ? (
        segments.map((seg, idx) => (
          <LoadCard key={idx} {...seg} />
        ))
      ) : (
        <Typography color="text.secondary">No load data available for this job.</Typography>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
        <Button variant="contained">Print</Button>
      </Box>
    </Box>
  );
};

export default LoadScreen;


