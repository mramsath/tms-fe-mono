import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  IconButton,
  Snackbar,
  Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DirectionsIcon from '@mui/icons-material/Directions';
import {
  getTransportJob,
  confirmTransportJob,
} from '../../../services/TransportJobServicesV2';
import { getOrderDistancesTimes } from '../../../services/TransportOrderService';
import { PageLoader } from '@tms/shared';
import {
  ORDER_STATUSES,
  ORDER_STATUS_DISPLAY_NAMES,
  STATUS_COLORS,
} from '../../../constants/transportOrderConstants';

// Simple loading spinner component
const LoadingSpinner = ({
  size = 20,
  color = '#1976D2',
  showMessage = true,
}) => (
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
        '100%': { transform: 'rotate(360deg)' },
      },
    }}
  />
);

const normalizeOrderStatusKey = (status) => {
  const normalized = (status || '').toUpperCase();
  return Object.values(ORDER_STATUSES).includes(normalized)
    ? normalized
    : ORDER_STATUSES.PENDING;
};

const getOrderStatusMeta = (status) => {
  const key = normalizeOrderStatusKey(status);
  const colors = STATUS_COLORS[key] || STATUS_COLORS[ORDER_STATUSES.PENDING];
  const label =
    ORDER_STATUS_DISPLAY_NAMES[key] ||
    ORDER_STATUS_DISPLAY_NAMES[ORDER_STATUSES.PENDING];
  return { key, label, colors };
};

const normalizeUnitLabel = (unit) => {
  if (!unit) return '';
  return String(unit).toLowerCase() === 'piece' ? 'pieces' : unit;
};

const buildOrderItems = (order) => {
  const packages = Array.isArray(order?.packageDTOS) ? order.packageDTOS : [];
  const flattened = [];

  packages.forEach((pkg, pkgIdx) => {
    const packageQty = pkg?.packageQty != null ? Number(pkg.packageQty) : null;
    const unit = normalizeUnitLabel(pkg?.uom);
    const transportItems = Array.isArray(pkg?.transportItemDTOS)
      ? pkg.transportItemDTOS
      : [];

    if (transportItems.length) {
      transportItems.forEach((item, itemIdx) => {
        const itemQty =
          item?.totalItemQty != null ? Number(item.totalItemQty) : null;
        const name =
          item?.product?.name ||
          item?.product?.itemCode ||
          pkg?.description ||
          `Item ${itemIdx + 1}`;
        const normalizedUnit = normalizeUnitLabel(
          item?.product?.baseUom || item?.product?.uom || unit
        );
        flattened.push({
          name,
          packageQty,
          itemQty,
          unit: normalizedUnit,
        });
      });
    } else {
      flattened.push({
        name: pkg?.description || `Package ${pkgIdx + 1}`,
        packageQty,
        itemQty: packageQty,
        unit,
      });
    }
  });

  return flattened;
};

const LoadCard = ({
  title,
  id,
  status,
  progress,
  itemsTotal,
  itemsCount,
  arrivalTime,
  dispatchTime,
  items,
  distance,
  duration,
  onConfirm,
  confirming,
  distanceLoading,
}) => {
  const statusMeta = getOrderStatusMeta(status);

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
              backgroundColor: statusMeta.colors.backgroundColor,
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
          <Chip
            label={statusMeta.label}
            size="small"
            sx={{
              height: 40,
              borderRadius: 1,
              fontSize: '14px',
              fontWeight: 500,
              px: 1.25,
              backgroundColor: statusMeta.colors.backgroundColor,
              color: statusMeta.colors.color,
            }}
          />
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
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5,
            mt: 1,
          }}
        >
          {Array.isArray(items) && items.length > 0 ? (
            items.map((it, i) => (
              <Box
                key={`${it.name}-${i}`}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '100%',
                }}
              >
                <Typography
                  variant="caption"
                  fontSize="14px"
                  color="#0E4E97"
                  sx={{ fontWeight: 600 }}
                >
                  {it.name}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                  }}
                >
                  {it.packageQty != null && (
                    <Typography
                      variant="caption"
                      fontSize="14px"
                      color="#0E4E97"
                      sx={{ fontWeight: 500 }}
                    >
                      {it.packageQty}
                    </Typography>
                  )}
                  {it.packageQty != null && it.itemQty != null && (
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
                  )}
                  {it.itemQty != null && (
                    <Typography
                      variant="caption"
                      fontSize="14px"
                      color="#0E4E97"
                      sx={{ fontWeight: 500 }}
                    >
                      {it.itemQty}
                      {it.unit ? ` ${it.unit}` : ''}
                    </Typography>
                  )}
                </Box>
              </Box>
            ))
          ) : (
            <Typography
              variant="caption"
              fontSize="14px"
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
            {itemsTotal ?? 0} ({itemsCount ?? 0} items)
          </Typography>
        </Box>
      </Box>
      {/* Only show Confirm button if status is not DISPATCHED */}
      {status && !['LOADED'].includes(status.toUpperCase()) && (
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
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'error',
  });

  const parseJobIdFromUrl = () => {
    try {
      // Prefer pathname like /load/:id
      const pathMatch = window.location.pathname.match(/\/load\/(\d+)/);
      if (pathMatch && pathMatch[1]) return pathMatch[1];

      // Fallback: host-style ?tab=.../load/:id
      const params = new URLSearchParams(window.location.search);
      const tab = (params.get('tab') || '').toLowerCase();

      // Support both legacy "transport job status" and newer "job tracking" tab labels
      const tabMatch = tab.match(
        /(?:transport job status|job tracking)\/load\/(\d+)/
      );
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
        return `/?tab=Job%20Tracking/load/${id}`;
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
        window.location.href = '/?tab=Job%20Tracking';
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
          if (status === 'DELIVERED') progress = 100;
          else if (status === 'DISPATCHED') progress = 40;
          else if (status === 'PENDING') progress = 0;
          else progress = 0;

          const flattenedItems = buildOrderItems(o);
          const itemsCount = flattenedItems.length;
          const itemsTotal = flattenedItems.reduce(
            (sum, item) => sum + (Number(item.itemQty) || 0),
            0
          );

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

        // Fetch distance data and align segment order with route sequence
        if (mapped.length) {
          await fetchDistanceData(data, mapped);
        }
      } catch {
        setJob(null);
        setSegments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [currentJobId]);

  // Fetch distance/time for all segments similar to InfoScreen implementation
  const fetchDistanceData = async (jobData, segmentsData) => {
    if (
      !jobData?.vehicleId ||
      !Array.isArray(segmentsData) ||
      !segmentsData.length
    )
      return;

    const orderIds = segmentsData
      .map((segment) => segment?.id)
      .filter((orderId) => orderId != null);

    if (!orderIds.length) return;

    try {
      setDistanceLoading(true);
      const results = await getOrderDistancesTimes(jobData.vehicleId, orderIds);

      const distanceMapByOrderId = {};
      const sequence = [];

      (results || []).forEach((entry) => {
        if (entry?.orderId != null) {
          distanceMapByOrderId[entry.orderId] = {
            distance: entry.distanceInMeters ?? null,
            duration: entry.durationInSeconds ?? null,
          };
          sequence.push(entry.orderId);
        }
      });

      setSegmentsDistance(distanceMapByOrderId);

      // Helper to get route-based index for an order id
      const getOrderSortIndex = (orderId) => {
        const idx = sequence.indexOf(orderId);
        return idx === -1 ? Number.POSITIVE_INFINITY : idx;
      };

      // Re-order segments based on the route sequence from API (like InfoScreen)
      setSegments((prev) => {
        const base = Array.isArray(prev) && prev.length ? prev : segmentsData;
        const sorted = [...base].sort(
          (a, b) => getOrderSortIndex(a?.id) - getOrderSortIndex(b?.id)
        );
        return sorted;
      });
    } catch (error) {
      console.error('Error fetching distance data:', error);
    } finally {
      setDistanceLoading(false);
    }
  };

  // NOTE: Distance data is fetched explicitly after segments are built/refreshed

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
          if (status === 'DELIVERED') progress = 100;
          else if (status === 'DISPATCHED') progress = 40;
          else if (status === 'PENDING') progress = 0;
          else progress = 0;

          const flattenedItems = buildOrderItems(o);
          const itemsCount = flattenedItems.length;
          const itemsTotal = flattenedItems.reduce(
            (sum, item) => sum + (Number(item.itemQty) || 0),
            0
          );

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

        // Refresh distance data & route order after confirmation
        if (mapped.length) {
          await fetchDistanceData(updatedJob, mapped);
        }

        // Show success message
        setSnackbar({
          open: true,
          message: 'Transport job confirmed successfully',
          severity: 'success',
        });
      }
    } catch (error) {
      console.error('Error confirming transport job:', error);

      // Extract error message from API response
      let errorMessage = 'Failed to confirm transport job';
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      setSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error',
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
        const jobPromises = allowedIds.map((jobId) => getTransportJob(jobId));
        const allJobs = await Promise.all(jobPromises);

        // Extract only unconfirmed order IDs from all jobs
        allJobs.forEach((jobData) => {
          if (
            jobData &&
            jobData.transportOrders &&
            Array.isArray(jobData.transportOrders)
          ) {
            jobData.transportOrders.forEach((order) => {
              if (order.id) {
                const status = String(
                  order.orderStatus || 'PENDING'
                ).toUpperCase();
                // Only include orders that are not DISPATCHED
                if (!['DISPATCHED'].includes(status)) {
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
          severity: 'error',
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
          if (status === 'DELIVERED') progress = 100;
          else if (status === 'DISPATCHED') progress = 40;
          else if (status === 'PENDING') progress = 0;
          else progress = 0;

          const flattenedItems = buildOrderItems(o);
          const itemsCount = flattenedItems.length;
          const itemsTotal = flattenedItems.reduce(
            (sum, item) => sum + (Number(item.itemQty) || 0),
            0
          );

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

        // Refresh distance data & route order after confirming all
        if (mapped.length) {
          await fetchDistanceData(updatedJob, mapped);
        }

        // Show success message
        setSnackbar({
          open: true,
          message: 'All unconfirmed transport jobs confirmed successfully',
          severity: 'success',
        });
      }
    } catch (error) {
      console.error('Error confirming all transport jobs:', error);

      // Extract error message from API response
      let errorMessage = 'Failed to confirm all transport jobs';
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      setSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error',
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
      const rawTab = params.get('tab') || '';
      const tab = rawTab.toLowerCase();

      // Handle both encoded and plain "Job Tracking/load" prefixes
      if (
        tab.startsWith('job tracking/load') ||
        rawTab.startsWith('Job%20Tracking/load')
      ) {
        window.location.href = '/?tab=Job%20Tracking';
        return;
      }
    } catch {
      void 0;
    }
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = '/?tab=Job%20Tracking';
    }
  };

  const jobHeaderLabel =
    job?.routeName ||
    job?.vehicleRegistration ||
    job?.vehicleName ||
    (job?.id ? `Load ${job.id}` : 'Load');

  const jobIndexLabel =
    currentIndex >= 0 && allowedIds.length > 0
      ? `Job ${currentIndex + 1} of ${allowedIds.length}`
      : '';

  const branchCountLabel =
    segments.length > 0
      ? `${segments.length} branch${segments.length === 1 ? '' : 'es'}`
      : '';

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
            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 600, fontSize: '18px' }}
              >
                {jobHeaderLabel}
                {jobIndexLabel ? (
                  <Box
                    component="span"
                    sx={{
                      ml: 1,
                      fontWeight: 400,
                      color: 'text.secondary',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    ({jobIndexLabel})
                  </Box>
                ) : null}
              </Typography>
              {branchCountLabel ? (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mt: 0.5 }}
                >
                  {branchCountLabel}
                </Typography>
              ) : null}
            </Box>
          </Box>
          <Box display={'flex'} alignItems={'center'} gap={1.5}>
            {/* <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>

            {getStatusChip(job?.transportJobStatus)}
          </Box> */}
            {/* Confirm All Button - Only show on last job */}
            {currentIndex >= 0 &&
              allowedIds.length > 0 &&
              currentIndex === allowedIds.length - 1 && (
                <Button
                  variant="contained"
                  sx={{
                    backgroundColor: '#4CAF50',
                    '&:hover': { backgroundColor: '#45a049' },
                    minWidth: '120px',
                    height: '36px',
                    fontSize: '14px',
                    fontWeight: 500,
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
                disabled={
                  !(
                    Array.isArray(allowedIds) &&
                    currentIndex >= 0 &&
                    currentIndex < allowedIds.length - 1
                  )
                }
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
          <Typography color="text.secondary">
            No load data available for this job.
          </Typography>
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
