import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Chip,
  Snackbar,
  Alert,
  Collapse,
} from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DirectionsIcon from '@mui/icons-material/Directions';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { getOrderDistancesTimes } from '../../../services/TransportOrderService';
import {
  getAllTransportJobsByFilter,
} from '../../../services/TransportJobServicesV2';
import {
  confirmOrdersWithOptionalAdjustments,
  clearAdjustmentsForOrders,
  getEffectivePackageQty,
  getPackageAdjustmentKey,
  getPackageId,
} from '../../../utils/loadConfirmUtils';
import PackageQtyControls from './PackageQtyControls';
import {
  ORDER_STATUSES,
  STATUS_COLORS,
  ORDER_STATUS_DISPLAY_NAMES,
} from '../../../constants/transportOrderConstants';
import { getAllPackageTypes } from '../../../services/packageTypeService';
import { colorNameToHex } from '../../../utils/packingUtils';
import { useGoogleMapsEnabled } from '@tms/shared';

const NON_CONFIRMABLE_ORDER_STATUSES = new Set([
  ORDER_STATUSES.DELIVERED,
  ORDER_STATUSES.DISPATCHED,
  ORDER_STATUSES.CANCELLED,
  ORDER_STATUSES.LOADED,
]);
const COMPLETED_ORDER_STATUSES = new Set([ORDER_STATUSES.DELIVERED]);
const LOADED_STATUS = ORDER_STATUSES.LOADED;
const NEW_LOAD_FILTER_PARAMS_KEY = 'tms_new_load_filter_params';
const NEW_LOAD_JOBS_KEY = 'tms_new_load_jobs';

const normalizeStatus = (status) => (status || '').toUpperCase();

const isConfirmableStatus = (status) => {
  const normalized = normalizeStatus(status);

  if (!normalized) {
    return true;
  }

  return !NON_CONFIRMABLE_ORDER_STATUSES.has(normalized);
};

const getConfirmableOrderIds = (orders = []) =>
  (orders || [])
    .filter((order) => isConfirmableStatus(order?.orderStatus))
    .map((order) => order?.id)
    .filter((id) => id != null);

// Simple loading spinner component
const LoadingSpinner = ({ size = 20, color = '#1976D2' }) => (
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

const NewLoadScreen = () => {
  const [transportJobs, setTransportJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterParams, setFilterParams] = useState({});

  const formattedCurrentDate = useMemo(() => {
    try {
      return new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  }, []);

  const buildNewLoadFilterBody = (filters = {}) => {
    const body = {
      filterFields: [],
      page: 0,
      size: 1000,
      sort: 'id,desc',
      ...(filters.search ? { allSearchValue: filters.search } : {}),
    };

    if (filters.date) {
      body.filterFields.push({ key: 'jobDate', keyValue: filters.date });
    } else {
      body.filterFields.push({
        key: 'jobDate',
        keyValue: new Date().toISOString().split('T')[0],
      });
    }
    if (filters.scheduleTime && filters.scheduleTime !== 'ALL') {
      body.filterFields.push({
        key: 'routeScheduleTime',
        keyValue: filters.scheduleTime,
      });
    }
    if (filters.vehicleId) {
      body.filterFields.push({
        key: 'vehicleId',
        keyValue: String(filters.vehicleId),
      });
    }
    if (filters.branchId) {
      body.filterFields.push({
        key: 'branchId',
        keyValue: String(filters.branchId),
      });
    }
    if (filters.transportJobStatus) {
      body.filterFields.push({
        key: 'transportJobStatus',
        keyValue: filters.transportJobStatus,
      });
    }

    return body;
  };

  const fetchTransportJobs = async (filters = {}, isRefresh = false) => {
    if (!isRefresh) {
      setLoading(true);
    }

    try {
      const body = buildNewLoadFilterBody(filters);
      const response = await getAllTransportJobsByFilter(body, {});
      const content = response.content || [];
      const jobs = Array.isArray(content)
        ? content
            .map((job) => ({
              id: job.id,
              vehicle:
                job.vehicleRegistration || job.vehicleName || job.vehicle || '-',
              transportOrders: job.transportOrders || [],
              vehicleId: job.vehicleId,
              vehicleName: job.vehicleName,
              vehicleRegistration: job.vehicleRegistration,
              routeName: job.routeName,
              driverName: job.driverName,
              status:
                job.transportJobStatus || job.status || ORDER_STATUSES.PENDING,
              tenantId: job.tenantId,
              deliveredAt: job.deliveredAt,
              dispatchedAt: job.dispatchedAt,
            }))
            .filter(
              (job) => normalizeStatus(job.status) !== ORDER_STATUSES.PENDING
            )
        : [];
      setTransportJobs(jobs);
    } catch (error) {
      console.error(
        'Error fetching transport jobs for new load screen:',
        error
      );
      setTransportJobs([]);
    } finally {
      if (!isRefresh) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const loadFiltersAndJobs = async () => {
      try {
        const storedFilters = sessionStorage.getItem(
          NEW_LOAD_FILTER_PARAMS_KEY
        );
        const parsedFilters = storedFilters ? JSON.parse(storedFilters) : {};
        setFilterParams(parsedFilters || {});

        const storedJobs = sessionStorage.getItem(NEW_LOAD_JOBS_KEY);
        if (storedJobs) {
          const parsed = JSON.parse(storedJobs);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setTransportJobs(parsed);
            setLoading(false);
            return;
          }
        }

        await fetchTransportJobs(parsedFilters || {});
      } catch (error) {
        console.error('Error loading new load screen filters:', error);
        setTransportJobs([]);
        setLoading(false);
      }
    };

    loadFiltersAndJobs();
  }, []);

  const handleBack = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tab = (params.get('tab') || '').toLowerCase();
      if (tab.startsWith('job tracking')) {
        window.location.href = '/?tab=Job Tracking';
        return;
      }
    } catch {
      void 0;
    }
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = '/?tab=Job Tracking';
    }
  };

  const handleRefresh = async () => {
    try {
      await fetchTransportJobs(filterParams, true);
    } catch (error) {
      console.error(
        'Error refreshing transport jobs for new load screen:',
        error
      );
    }
  };

  const updateOrdersStatusLocally = (orderIds = [], status = LOADED_STATUS) => {
    if (!Array.isArray(orderIds) || !orderIds.length) {
      return;
    }
    const normalizedIds = orderIds
      .map((id) => Number(id))
      .filter((id) => !Number.isNaN(id));
    if (!normalizedIds.length) {
      return;
    }
    const idSet = new Set(normalizedIds);
    setTransportJobs((prevJobs) => {
      let hasChanges = false;
      const updatedJobs = prevJobs.map((job) => {
        let jobChanged = false;
        const updatedOrders = (job.transportOrders || []).map((order) => {
          const orderId = Number(order?.id);
          if (idSet.has(orderId)) {
            jobChanged = true;
            hasChanges = true;
            return {
              ...order,
              orderStatus: status,
            };
          }
          return order;
        });
        if (jobChanged) {
          return {
            ...job,
            transportOrders: updatedOrders,
            status: deriveStatusFromOrders(updatedOrders),
          };
        }
        return job;
      });
      if (hasChanges) {
        return updatedJobs;
      }
      return prevJobs;
    });
  };

  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar({ ...snackbar, open: false });
  };

  const [currentPage, setCurrentPage] = useState(0);
  const [ordersDistance, setOrdersDistance] = useState({});
  const [distanceLoading, setDistanceLoading] = useState({});
  const [confirming, setConfirming] = useState({});
  const [confirmAllLoading, setConfirmAllLoading] = useState(false);
  const [fetchedJobIds, setFetchedJobIds] = useState(new Set());
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [packageDefinitions, setPackageDefinitions] = useState([]);
  const [expandedPackages, setExpandedPackages] = useState(new Set());
  const [packageAdjustments, setPackageAdjustments] = useState({});

  // Fetch package definitions for color mapping
  useEffect(() => {
    const fetchPackageDefs = async () => {
      try {
        const defs = await getAllPackageTypes();
        setPackageDefinitions(defs?.content || []);
      } catch (error) {
        console.error('Error fetching package definitions:', error);
      }
    };
    fetchPackageDefs();
  }, []);

  const googleMapsEnabled = useGoogleMapsEnabled();

  const handlePackageQtyChange = (orderId, packageId, nextQty) => {
    if (orderId == null || packageId == null) return;
    setPackageAdjustments((prev) => ({
      ...prev,
      [getPackageAdjustmentKey(orderId, packageId)]: Math.max(
        0,
        Number(nextQty) || 0
      ),
    }));
  };

  const itemsPerPage = 4;
  const totalPages = Math.ceil(transportJobs.length / itemsPerPage);
  const startIndex = currentPage * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentJobs = transportJobs.slice(startIndex, endIndex);

  // Fetch distance data for all visible jobs (order-level)
  useEffect(() => {
    const fetchDistanceData = async () => {
      if (!googleMapsEnabled) return;
      const visibleJobs = currentJobs;

      for (const job of visibleJobs) {
        // Skip if already fetched, loading, or missing required data
        if (
          !job?.transportOrders?.length ||
          !job?.vehicleId ||
          fetchedJobIds.has(job.id) ||
          distanceLoading[job.id]
        ) {
          continue;
        }

        const orderIds = [];
        job.transportOrders.forEach((order) => {
          const geofenceId = order?.geofencePointDTO?.geofenceId;
          if (geofenceId) {
            orderIds.push({ orderId: order.id, geofenceId });
          }
        });

        if (!orderIds.length) {
          // Mark as fetched even if no valid orders to prevent retry
          setFetchedJobIds((prev) => new Set([...prev, job.id]));
          continue;
        }

        // Mark as loading
        setDistanceLoading((prev) => ({ ...prev, [job.id]: true }));

        try {
          const results = await getOrderDistancesTimes(
            job.vehicleId,
            orderIds.map((o) => o.orderId)
          );
          const distanceMap = {};
          (results || []).forEach((r) => {
            if (r.orderId) {
              distanceMap[r.orderId] = {
                distance: r.distanceInMeters,
                duration: r.durationInSeconds,
              };
            }
          });

          setOrdersDistance((prev) => ({
            ...prev,
            ...distanceMap,
          }));

          // Mark as successfully fetched
          setFetchedJobIds((prev) => new Set([...prev, job.id]));
        } catch (error) {
          console.error(
            `Error fetching distance/time for job ${job.id}:`,
            error
          );
          // Mark as fetched to prevent infinite retries on error
          setFetchedJobIds((prev) => new Set([...prev, job.id]));
        } finally {
          setDistanceLoading((prev) => ({ ...prev, [job.id]: false }));
        }
      }
    };

    fetchDistanceData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, googleMapsEnabled]);

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(0, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1));
  };

  const formatDistance = (distanceInMeters) => {
    if (!distanceInMeters) return '0 km';
    const km = distanceInMeters / 1000;
    return `${km.toFixed(1)} km`;
  };

  const formatDuration = (durationInSeconds) => {
    if (!durationInSeconds) return '0m';
    const hours = Math.floor(durationInSeconds / 3600);
    const minutes = Math.floor((durationInSeconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const deriveStatusFromOrders = (orders = []) => {
    if (!orders.length) return ORDER_STATUSES.PENDING;

    const normalized = orders.map((order) =>
      normalizeStatus(order?.orderStatus || ORDER_STATUSES.PENDING)
    );

    const hasPending = normalized.some(
      (status) =>
        isConfirmableStatus(status) && status !== ORDER_STATUSES.PLANNED
    );
    const hasPlanned = normalized.some(
      (status) => status === ORDER_STATUSES.PLANNED
    );
    const hasDispatched = normalized.includes(ORDER_STATUSES.DISPATCHED);
    const hasCancelled = normalized.includes(ORDER_STATUSES.CANCELLED);
    const hasCompleted = normalized.some((status) =>
      COMPLETED_ORDER_STATUSES.has(status)
    );
    const hasLoaded = normalized.includes(LOADED_STATUS);

    if (normalized.every((status) => COMPLETED_ORDER_STATUSES.has(status))) {
      return ORDER_STATUSES.DELIVERED;
    }

    if (
      normalized.length > 0 &&
      normalized.every(
        (status) =>
          status === LOADED_STATUS || COMPLETED_ORDER_STATUSES.has(status)
      )
    ) {
      return LOADED_STATUS;
    }

    if (normalized.every((status) => status === ORDER_STATUSES.CANCELLED)) {
      return ORDER_STATUSES.CANCELLED;
    }

    if (hasLoaded && !hasPending && !hasPlanned) {
      return LOADED_STATUS;
    }

    if (!hasPending && !hasPlanned && hasDispatched) {
      return ORDER_STATUSES.DISPATCHED;
    }

    if (
      (hasPending || hasPlanned) &&
      (hasDispatched || hasCompleted || hasCancelled)
    ) {
      return ORDER_STATUSES.DISPATCHED;
    }

    if (hasPlanned && !hasPending) {
      return ORDER_STATUSES.PLANNED;
    }

    if (hasPending) {
      return ORDER_STATUSES.PENDING;
    }

    if (hasCompleted) {
      return ORDER_STATUSES.DELIVERED;
    }

    if (hasCancelled) {
      return ORDER_STATUSES.CANCELLED;
    }

    return normalized[0] || ORDER_STATUSES.PENDING;
  };

  const getStatusChip = (status) => {
    const base = {
      height: 28,
      borderRadius: 1,
      fontSize: '12px',
      fontWeight: 600,
      px: 1.5,
    };
    const statusUpper = (status || '').toUpperCase();

    // Get colors from constants, fallback to default if not found
    const statusColors =
      STATUS_COLORS[statusUpper] || STATUS_COLORS[ORDER_STATUSES.PENDING];
    const displayName =
      ORDER_STATUS_DISPLAY_NAMES[statusUpper] ||
      ORDER_STATUS_DISPLAY_NAMES[ORDER_STATUSES.PENDING] ||
      'Pending';

    return (
      <Chip
        label={displayName}
        size="small"
        sx={{
          ...base,
          backgroundColor: statusColors.backgroundColor,
          color: statusColors.color,
        }}
      />
    );
  };

  // Ported from LoadScreen.jsx for consistent grouping logic
  const buildOrderPackages = (order, packageDefinitions = []) => {
    const packages = Array.isArray(order?.packageDTOS) ? order.packageDTOS : [];
    if (!packages.length) return [];

    return packages.map((pkg, pkgIdx) => {
      const defaultName = pkg?.description || `Package ${pkgIdx + 1}`;

      // Match package definition to get correct color
      const pkgDef = packageDefinitions.find(
        (d) =>
          Number(d.packageTypeId ?? d.id) ===
          Number(pkg.packageTypeId ?? pkg.id)
      );

      const attr = pkgDef?.attributes || [];
      const colorAttr = attr.find(
        (a) =>
          a.name?.toLowerCase() === 'color' ||
          a.attributeName?.toLowerCase() === 'color'
      );

      let colorName = colorAttr?.value;
      if (!colorName) {
        const lower = String(
          pkg?.type || pkgDef?.name || pkg?.description || ''
        ).toLowerCase();
        if (lower.includes('red')) colorName = 'red';
        else if (lower.includes('green')) colorName = 'green';
        else if (lower.includes('blue')) colorName = 'blue';
        else if (lower.includes('yellow')) colorName = 'yellow';
      }

      const colorHex = colorNameToHex(colorName || '#757575');
      const displayName = pkgDef?.name || pkg.type || 'Package';
      const packageQty = Number(pkg.packageQty) || 0;

      const transportItems = pkg.transportItemDTOS || [];
      const itemsList = transportItems.map((item) => {
        const name =
          item?.product?.name || item?.product?.itemCode || defaultName;

        const getVal = (v) =>
          v && typeof v === 'object' && v.parsedValue != null
            ? v.parsedValue
            : v;
        const rawQty =
          getVal(item?.totalItemQty) ??
          getVal(item?.qty) ??
          getVal(item?.itemQty) ??
          getVal(item?.qtyPerPack) ??
          getVal(item?.quantity);

        const itemQty = rawQty != null ? Number(rawQty) : null;
        return { name, itemQty };
      });

      if (itemsList.length === 0) {
        itemsList.push({
          name: defaultName,
          itemQty: pkg?.packageQty != null ? Number(pkg.packageQty) : null,
        });
      }

      return {
        packageId: getPackageId(pkg),
        packageTypeId: pkg.packageTypeId ?? pkg.id,
        displayName,
        colorCode: colorHex,
        packageQty,
        originalPackageQty: packageQty,
        adjustedPackageQty:
          pkg?.adjustedPackageQty != null
            ? Number(pkg.adjustedPackageQty)
            : null,
        items: itemsList,
        type: pkg.type,
      };
    });
  };

  // Group orders by branch/delivery point
  const getBranchGroups = (job) => {
    const groups = {};
    (job.transportOrders || []).forEach((order) => {
      const branchName =
        order?.branchName ||
        order?.deliveryLocationName ||
        order?.orderName ||
        'Unknown Branch';
      const key = branchName.toLowerCase();

      if (!groups[key]) {
        groups[key] = {
          branchName,
          orders: [],
        };
      }
      groups[key].orders.push(order);
    });
    return Object.values(groups);
  };

  // Package rows per order within a branch (supports qty adjustments)
  const getBranchPackageRows = (branchGroup, packageAdjustments = {}) => {
    const rows = [];
    let totalPackages = 0;
    let totalItems = 0;

    (branchGroup?.orders || []).forEach((order) => {
      const orderPackages = buildOrderPackages(order, packageDefinitions);
      const canEdit = isConfirmableStatus(order?.orderStatus);

      orderPackages.forEach((pkg) => {
        const effectiveQty = getEffectivePackageQty(
          { ...pkg, packageQty: pkg.originalPackageQty ?? pkg.packageQty },
          order.id,
          packageAdjustments
        );
        totalPackages += effectiveQty;

        (pkg.items || []).forEach((it) => {
          if (it.itemQty != null) {
            totalItems += it.itemQty;
          } else {
            totalItems += effectiveQty;
          }
        });

        rows.push({
          ...pkg,
          orderId: order.id,
          effectiveQty,
          canEdit,
        });
      });
    });

    return { rows, totalPackages, totalItems };
  };

  // Get distance/duration for a branch group (sum of all orders in the group)
  const getBranchDistance = (branchGroup, jobId) => {
    let totalDistance = 0;
    let totalDuration = 0;
    let hasData = false;
    let isLoading = false;

    branchGroup.orders.forEach((order) => {
      const distData = ordersDistance[order.id];
      if (distData) {
        totalDistance += distData.distance || 0;
        totalDuration += distData.duration || 0;
        hasData = true;
      }
      if (distanceLoading[jobId]) {
        isLoading = true;
      }
    });

    return {
      distance: totalDistance,
      duration: totalDuration,
      hasData,
      isLoading,
    };
  };

  const handleConfirm = async (orderIds = [], groupKey, branchOrders = []) => {
    const pendingOrderIds = (orderIds || []).filter(Boolean);

    if (!pendingOrderIds.length) {
      setSnackbar({
        open: true,
        message: 'All orders in this branch are already confirmed.',
        severity: 'info',
      });
      return;
    }

    setConfirming((prev) => ({ ...prev, [groupKey]: true }));
    try {
      await confirmOrdersWithOptionalAdjustments(
        pendingOrderIds,
        branchOrders,
        packageAdjustments
      );
      setPackageAdjustments((prev) =>
        clearAdjustmentsForOrders(prev, pendingOrderIds)
      );
      updateOrdersStatusLocally(pendingOrderIds);
      setSnackbar({
        open: true,
        message: 'Order confirmed successfully!',
        severity: 'success',
      });
    } catch (error) {
      console.error('Error confirming order:', error);
      setSnackbar({
        open: true,
        message: 'Failed to confirm order. Please try again.',
        severity: 'error',
      });
    } finally {
      setConfirming((prev) => ({ ...prev, [groupKey]: false }));
    }
  };

  const handleConfirmAll = async () => {
    const pendingOrderIds = Array.from(
      new Set(
        transportJobs.flatMap((job) =>
          getConfirmableOrderIds(job?.transportOrders)
        )
      )
    ).filter(Boolean);

    if (!pendingOrderIds.length) {
      setSnackbar({
        open: true,
        message: 'No unconfirmed transport jobs found.',
        severity: 'info',
      });
      return;
    }

    const allOrders = transportJobs.flatMap((job) => job?.transportOrders || []);

    setConfirmAllLoading(true);
    try {
      await confirmOrdersWithOptionalAdjustments(
        pendingOrderIds,
        allOrders,
        packageAdjustments
      );
      setPackageAdjustments((prev) =>
        clearAdjustmentsForOrders(prev, pendingOrderIds)
      );
      updateOrdersStatusLocally(pendingOrderIds);
      setSnackbar({
        open: true,
        message: 'All pending transport jobs confirmed successfully!',
        severity: 'success',
      });
    } catch (error) {
      console.error('Error confirming all jobs:', error);
      setSnackbar({
        open: true,
        message: 'Failed to confirm all transport jobs. Please try again.',
        severity: 'error',
      });
    } finally {
      setConfirmAllLoading(false);
    }
  };

  const anyPendingOrders = transportJobs.some(
    (job) => getConfirmableOrderIds(job?.transportOrders).length > 0
  );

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
              All Vehicle Jobs
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {formattedCurrentDate}
            </Typography>
            {anyPendingOrders && (
              <Button
                size="small"
                variant="contained"
                sx={{
                  backgroundColor: '#4CAF50',
                  textTransform: 'none',
                  '&:hover': { backgroundColor: '#45a049' },
                }}
                onClick={handleConfirmAll}
                disabled={confirmAllLoading}
              >
                {confirmAllLoading ? 'Confirming...' : 'Confirm All'}
              </Button>
            )}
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
        {loading ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              minHeight: '300px',
            }}
          >
            <LocalShippingIcon
              sx={{
                fontSize: 64,
                color: '#E0E0E0',
                mb: 2,
              }}
            />
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              Loading transport jobs...
            </Typography>
          </Box>
        ) : transportJobs.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              minHeight: '300px',
            }}
          >
            <LocalShippingIcon
              sx={{
                fontSize: 64,
                color: '#E0E0E0',
                mb: 2,
              }}
            />
            <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
              No transport job
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              textAlign="center"
            >
              There are currently no transport jobs available to display.
            </Typography>
          </Box>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 2,
            }}
          >
            {currentJobs.map((job) => {
              const branchGroups = getBranchGroups(job);
              return (
                <Box
                  key={job.id}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                    border: '2px solid #1976D2',
                    borderRadius: '8px',
                  }}
                >
                  {/* Common Header for the Job (once per job) - Always show vehicle name */}
                  <Box
                    sx={{
                      backgroundColor: '#1976D2',
                      borderRadius: 0,
                      p: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      position: 'sticky',
                      top: 0,
                      zIndex: 10,
                    }}
                  >
                    {/* Vehicle Icon & Name */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box
                        sx={{
                          backgroundColor: '#FFFFFF',
                          width: 36,
                          height: 36,
                          borderRadius: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <LocalShippingIcon sx={{ color: '#1976D2' }} />
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 400,
                          fontSize: '18px',
                          color: '#FFFFFF',
                        }}
                      >
                        {job.routeName ? `${job.routeName} - ${job.vehicle}` : job.vehicle}
                      </Typography>
                    </Box>

                    {/* Job Number */}
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 500,
                        fontSize: '14px',
                        color: '#FFFFFF',
                      }}
                    >
                      Job {startIndex + currentJobs.indexOf(job) + 1} of{' '}
                      {transportJobs.length}
                    </Typography>
                  </Box>

                  {branchGroups.length > 0 ? (
                    branchGroups.map((branchGroup, branchIdx) => {
                      const { rows: packages, totalPackages, totalItems } =
                        getBranchPackageRows(branchGroup, packageAdjustments);
                      const showOrderLabels =
                        (branchGroup.orders || []).length > 1;
                      const distanceData = getBranchDistance(
                        branchGroup,
                        job.id
                      );
                      const groupKey = `${job.id}-${branchIdx}`;
                      const branchStatus = deriveStatusFromOrders(
                        branchGroup.orders
                      );
                      const pendingOrderIds = getConfirmableOrderIds(
                        branchGroup.orders
                      );

                      return (
                        <Paper
                          key={`${job.id}-${branchIdx}`}
                          variant="outlined"
                          sx={{
                            p: 2,
                            borderRadius: 0,
                            border: 'none',
                            display: 'flex',
                            flexDirection: 'column',
                          }}
                        >
                          {/* Branch Name & Status Row */}
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              mb: 2,
                              flexShrink: 0,
                            }}
                          >
                            {/* Branch Info */}
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                              }}
                            >
                              <Box
                                sx={{
                                  width: 32,
                                  height: 32,
                                  backgroundColor: '#E3F2FD',
                                  borderRadius: 1,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <span role="img" aria-label="building">
                                  🏢
                                </span>
                              </Box>
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 600, fontSize: '14px' }}
                              >
                                {branchGroup.branchName}
                              </Typography>
                            </Box>

                            {/* Status Chip */}
                            {getStatusChip(branchStatus)}
                          </Box>

                          <hr
                            style={{
                              border: '1px solid #8BC1FD80',
                              margin: '10px 0',
                            }}
                          />

                          {/* Order Items - Scrollable Section */}
                          <Box
                            sx={{
                              flex: 1,
                              display: 'flex',
                              flexDirection: 'column',
                              minHeight: 0, // Important for flex scrolling
                              overflow: 'hidden',
                            }}
                          >
                            <Typography
                              variant="body2"
                              color="#313131"
                              fontSize={'14px'}
                              sx={{ mb: 1, flexShrink: 0 }}
                            >
                              Order Packages
                            </Typography>
                            <Box
                              sx={{
                                borderRadius: 1,
                                border: '1px solid #E0E0E0',
                                overflow: 'hidden',
                                display: 'flex',
                                flexDirection: 'column',
                                flex: 1,
                                minHeight: 0, // Important for flex scrolling
                              }}
                            >
                              {/* Items List - Scrollable */}
                              <Box
                                sx={{
                                  backgroundColor: '#FFFFFF',
                                  flex: 1,
                                  overflowY: 'auto',
                                  overflowX: 'hidden',
                                  minHeight: 0, // Important for flex scrolling
                                }}
                              >
                                {packages.map((pkg, pIdx) => {
                                  const packageKey = `${job.id}-${branchIdx}-${pkg.orderId}-${pIdx}`;
                                  const isExpanded = expandedPackages.has(packageKey);
                                  return (
                                    <Box
                                      key={packageKey}
                                      sx={{
                                        mb: 2,
                                        mx: 1,
                                        mt: pIdx === 0 ? 1 : 0,
                                        border: `2px solid ${pkg.colorCode}`,
                                        borderRadius: 2,
                                        backgroundColor: `${pkg.colorCode}08`,
                                        overflow: 'hidden',
                                      }}
                                    >
                                      {showOrderLabels && (
                                        <Typography
                                          variant="caption"
                                          sx={{
                                            display: 'block',
                                            px: 1.5,
                                            pt: 1,
                                            color: 'text.secondary',
                                            fontWeight: 600,
                                          }}
                                        >
                                          Order #{pkg.orderId}
                                        </Typography>
                                      )}
                                      {/* Package Header - Matching LoadScreen exactly */}
                                      <Box
                                        sx={{
                                          p: 1.5,
                                          display: 'flex',
                                          justifyContent: 'space-between',
                                          alignItems: 'center',
                                        }}
                                      >
                                        <Typography
                                          variant="subtitle2"
                                          sx={{
                                            color: pkg.colorCode,
                                            fontSize: '15px',
                                            fontWeight: 600,
                                          }}
                                        >
                                          {pkg.displayName}
                                        </Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                          {pkg.canEdit ? (
                                            <PackageQtyControls
                                              qty={pkg.effectiveQty}
                                              originalQty={
                                                pkg.originalPackageQty ??
                                                pkg.packageQty
                                              }
                                              onChange={(nextQty) =>
                                                handlePackageQtyChange(
                                                  pkg.orderId,
                                                  pkg.packageId,
                                                  nextQty
                                                )
                                              }
                                              colorCode={pkg.colorCode}
                                              size="small"
                                            />
                                          ) : (
                                          <Typography
                                            sx={{
                                              fontSize: '1rem',
                                              fontWeight: 700,
                                              color: pkg.colorCode,
                                            }}
                                          >
                                            {pkg.effectiveQty}
                                          </Typography>
                                          )}
                                          <IconButton
                                            size="small"
                                            onClick={() => {
                                              setExpandedPackages(prev => {
                                                const newSet = new Set(prev);
                                                if (newSet.has(packageKey)) {
                                                  newSet.delete(packageKey);
                                                } else {
                                                  newSet.add(packageKey);
                                                }
                                                return newSet;
                                              });
                                            }}
                                            aria-label={isExpanded ? 'Collapse product details' : 'Expand product details'}
                                            sx={{
                                              color: pkg.colorCode,
                                              transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                                              transition: 'transform 180ms ease',
                                            }}
                                          >
                                            <ExpandMoreIcon fontSize="small" />
                                          </IconButton>
                                        </Box>
                                      </Box>

                                      {/* Package Items */}
                                      <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                        <Box
                                          sx={{
                                            px: 1.5,
                                            pb: 1,
                                            borderTop: 1,
                                            borderColor: `${pkg.colorCode}40`,
                                          }}
                                        >
                                          {pkg.items.map((it, iIdx) => (
                                            <Box
                                              key={iIdx}
                                              sx={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                gap: 1,
                                                px: 1,
                                                py: 0.5,
                                                mt: 0.5,
                                                bgcolor: `${pkg.colorCode}15`,
                                                borderRadius: 1,
                                              }}
                                            >
                                              <Typography
                                                variant="body2"
                                                sx={{
                                                  whiteSpace: 'nowrap',
                                                  overflow: 'hidden',
                                                  textOverflow: 'ellipsis',
                                                  minWidth: 0,
                                                  flex: 1,
                                                }}
                                              >
                                                {it.name}:{' '}
                                                <strong>
                                                  {it.itemQty != null
                                                    ? it.itemQty
                                                    : pkg.packageQty || 0}
                                                </strong>
                                              </Typography>
                                            </Box>
                                          ))}
                                        </Box>
                                      </Collapse>
                                    </Box>
                                  );
                                })}
                                {packages.length === 0 && (
                                  <Box sx={{ px: 2, py: 1 }}>
                                    <Typography
                                      variant="body2"
                                      fontSize={'14px'}
                                      color="#999999"
                                    >
                                      No items
                                    </Typography>
                                  </Box>
                                )}
                              </Box>

                              {/* Total Section - Fixed at bottom of scrollable area */}
                              <Box
                                sx={{
                                  backgroundColor: '#E3F2FD',
                                  borderTop: '1px solid #E0E0E0',
                                  px: 2,
                                  py: 1.5,
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                <Typography
                                  variant="body2"
                                  fontSize={'18px'}
                                  fontWeight={600}
                                  color="#1976D2"
                                  sx={{ whiteSpace: 'nowrap' }}
                                >
                                  Total
                                </Typography>
                                <Typography
                                  variant="body2"
                                  fontSize={'18px'}
                                  fontWeight={600}
                                  color="#1976D2"
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {totalPackages}{' '}
                                  <span role="img" aria-label="package">
                                    📦
                                  </span>{' '}
                                  ( {totalItems} items )
                                </Typography>
                              </Box>
                            </Box>
                          </Box>

                          {/* Confirm Button - Fixed at bottom of card */}
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'center',
                              mt: 2,
                              flexShrink: 0,
                            }}
                          >
                            <Button
                              fullWidth
                              size="small"
                              variant="contained"
                              sx={{
                                backgroundColor: '#4CAF50',
                                '&:hover': { backgroundColor: '#45a049' },
                              }}
                              onClick={() =>
                                handleConfirm(
                                  pendingOrderIds,
                                  groupKey,
                                  branchGroup.orders
                                )
                              }
                              disabled={
                                confirming[groupKey] ||
                                pendingOrderIds.length === 0
                              }
                            >
                              {confirming[groupKey]
                                ? 'Confirming...'
                                : 'Confirm'}
                            </Button>
                          </Box>
                        </Paper>
                      );
                    })
                  ) : (
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        borderRadius: 0,
                        border: 'none',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <Box
                        sx={{
                          flex: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ textAlign: 'center' }}
                        >
                          No branches assigned to this vehicle
                        </Typography>
                      </Box>

                      {/* Confirm Button - Disabled when no branches */}
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          mt: 2,
                          flexShrink: 0,
                        }}
                      >
                        <Button
                          fullWidth
                          size="small"
                          variant="contained"
                          sx={{
                            backgroundColor: '#4CAF50',
                            '&:hover': { backgroundColor: '#45a049' },
                          }}
                          disabled={true}
                        >
                          Confirm
                        </Button>
                      </Box>
                    </Paper>
                  )}
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      {/* Navigation Footer */}
      {totalPages > 1 && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            p: 2,
            borderTop: '1px solid #E0E0E0',
            backgroundColor: '#f7f7f7',
          }}
        >
          <IconButton
            onClick={handlePrevPage}
            disabled={currentPage === 0}
            sx={{
              backgroundColor: '#E3F2FD',
              '&:hover': { backgroundColor: '#BBDEFB' },
              '&:disabled': { backgroundColor: '#F5F5F5' },
            }}
          >
            <ArrowBackIosNewIcon />
          </IconButton>
          <Typography
            variant="body2"
            sx={{ minWidth: 100, textAlign: 'center' }}
          >
            Page {currentPage + 1} of {totalPages}
          </Typography>
          <IconButton
            onClick={handleNextPage}
            disabled={currentPage === totalPages - 1}
            sx={{
              backgroundColor: '#E3F2FD',
              '&:hover': { backgroundColor: '#BBDEFB' },
              '&:disabled': { backgroundColor: '#F5F5F5' },
            }}
          >
            <ArrowForwardIosIcon />
          </IconButton>
        </Box>
      )}

      {/* Snackbar for feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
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

export default NewLoadScreen;
