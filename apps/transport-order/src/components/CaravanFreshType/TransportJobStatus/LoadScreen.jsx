import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  IconButton,
  Collapse,
  Snackbar,
  Alert,
  Card,
  CardContent,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CloseIcon from '@mui/icons-material/Close';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DirectionsIcon from '@mui/icons-material/Directions';
import {
  getTransportJob,
} from '../../../services/TransportJobServicesV2';
import {
  confirmOrdersWithOptionalAdjustments,
  clearAdjustmentsForOrders,
  getEffectivePackageQty,
  getPackageAdjustmentKey,
  getPackageId,
} from '../../../utils/loadConfirmUtils';
import PackageQtyControls from './PackageQtyControls';
import { getOrderDistancesTimes } from '../../../services/TransportOrderService';
import { PageLoader, SnackbarComponentMUI, useGoogleMapsEnabled } from '@tms/shared';
import {
  ORDER_STATUSES,
  ORDER_STATUS_DISPLAY_NAMES,
  STATUS_COLORS,
} from '../../../constants/transportOrderConstants';
import { getAllPackageTypes } from '../../../services/packageTypeService';
import { colorNameToHex } from '../../../utils/packingUtils';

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

const buildOrderPackages = (order, packageDefinitions = []) => {
  const packages = Array.isArray(order?.packageDTOS) ? order.packageDTOS : [];

  return packages.map((pkg, pkgIdx) => {
    const defaultName = pkg?.description || `Package ${pkgIdx + 1}`;

    // Match package definition to get correct color
    const pkgDef = packageDefinitions.find(
      (d) =>
        Number(d.packageTypeId ?? d.id) === Number(pkg.packageTypeId ?? pkg.id)
    );

    const colorAttr = pkgDef?.attributes?.find(
      (attr) => attr.name?.toLowerCase() === 'color'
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

    const transportItems = Array.isArray(pkg?.transportItemDTOS)
      ? pkg.transportItemDTOS
      : [];

    const itemsList = transportItems.map((item) => {
      const name =
        item?.product?.name || item?.product?.itemCode || defaultName;

      const getVal = (v) =>
        v && typeof v === 'object' && v.parsedValue != null ? v.parsedValue : v;
      const rawQty =
        getVal(item?.totalItemQty) ??
        getVal(item?.qty) ??
        getVal(item?.itemQty) ??
        getVal(item?.qtyPerPack) ??
        getVal(item?.quantity);

      const itemQty = rawQty != null ? Number(rawQty) : null;
      const unit = normalizeUnitLabel(
        item?.product?.baseUom || item?.product?.uom || pkg?.uom
      );

      return { name, itemQty, unit };
    });

    if (itemsList.length === 0) {
      itemsList.push({
        name: defaultName,
        itemQty: pkg?.packageQty != null ? Number(pkg.packageQty) : null,
        unit: normalizeUnitLabel(pkg?.uom),
      });
    }

    return {
      packageId: getPackageId(pkg),
      packageTypeId: pkg.packageTypeId ?? pkg.id,
      displayName: pkgDef?.name || pkg.type || 'Package',
      colorCode: colorHex,
      packageQty: pkg?.packageQty != null ? Number(pkg.packageQty) : 0,
      originalPackageQty: pkg?.packageQty != null ? Number(pkg.packageQty) : 0,
      adjustedPackageQty:
        pkg?.adjustedPackageQty != null
          ? Number(pkg.adjustedPackageQty)
          : null,
      items: itemsList,
    };
  });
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

/** Total crates for a branch = sum of effective package qty (includes adjustments). */
const getOrderCrateCount = (order, packageAdjustments = {}) => {
  const packages = Array.isArray(order?.packageDTOS) ? order.packageDTOS : [];
  const orderId = order?.id;
  return packages.reduce(
    (sum, pkg) =>
      sum +
      (orderId
        ? getEffectivePackageQty(pkg, orderId, packageAdjustments)
        : pkg?.packageQty != null
        ? Number(pkg.packageQty)
        : 0),
    0
  );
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
  packages,
  distance,
  duration,
  onConfirm,
  confirming,
  confirmingJobs,
  distanceLoading,
  googleMapsEnabled,
  vehicleName,
  packageAdjustments = {},
  onPackageQtyChange,
  editable = false,
}) => {
  const statusMeta = getOrderStatusMeta(status);
  const [expanded, setExpanded] = useState(false);
  const crateCount =
    Array.isArray(packages) && packages.length > 0
      ? packages.reduce(
          (sum, group) =>
            sum +
            getEffectivePackageQty(
              group,
              id,
              packageAdjustments
            ),
          0
        )
      : itemsCount ?? 0;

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
              width: 40,
              height: 40,
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <LocalShippingIcon sx={{ color: '#FFFFFF' }} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Box display="flex">
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  lineHeight: 1.2,
                  fontSize: '18px',
                }}
              >
                {title} - {crateCount} Crates
              </Typography>
            </Box>
            <Typography
              variant="caption"
              color="text.secondary"
              fontSize={'12px'}
            >
              #{id}
            </Typography>
          </Box>
        </Box>

        {/* Right: schedule info and confirm action */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
          }}
        >

  {/* {vehicleName && (
    <Typography
      variant="body2"
      sx={{
        fontWeight: 600,
        lineHeight: 1.2,
        fontSize: '18px',
        color: '#313131',
        whiteSpace: 'nowrap',
      }}
    >
      {vehicleName}
    </Typography>
  )} */}
          {/* Distance and duration badges */}
          {googleMapsEnabled &&
            (distance || distanceLoading || duration || distanceLoading) && (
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
                      sx={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#F57C00',
                      }}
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
          {status && ['PLANNED'].includes(status.toUpperCase()) && (
            <Button
              size="small"
              variant="contained"
              sx={{
                height: 40,
                minWidth: 104,
                borderRadius: 1,
                backgroundColor: '#4CAF50',
                '&:hover': { backgroundColor: '#45a049' },
              }}
              onClick={() => onConfirm && onConfirm(id)}
              disabled={confirming || confirmingJobs.has(id)}
            >
              {confirmingJobs.has(id) ? 'Confirming...' : 'Confirm'}
            </Button>
          )}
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
      <Box sx={{ mb: 1, display: 'block' }}>
        <Typography variant="caption" color="#313131" fontSize={'14px'}>
          Order Packages
        </Typography>
      </Box>
      <Box display="flex" flexWrap="wrap" gap={2}>
        {Array.isArray(packages) && packages.length > 0 ? (
          packages.map((group, gIdx) => {
            const effectiveQty = getEffectivePackageQty(
              group,
              id,
              packageAdjustments
            );
            return (
            <Card
              key={gIdx}
              variant="outlined"
              sx={{
                flex: '1 1 200px',
                minWidth: 200,
                // maxWidth: 320,
                border: `2px solid ${group.colorCode}`,
                borderRadius: 2,
                bgcolor: `${group.colorCode}08`,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <CardContent
                sx={{ p: '16px 2px 16px 8px!important', flexGrow: 1 }}
              >
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  // flexWrap="wrap"
                  // gap={0.5}
                >
                  <Box
                    display="flex"
                    alignItems="baseline"
                    gap={1}
                    // flexWrap="wrap"
                  >
                    <Typography
                      variant="subtitle2"
                      fontWeight={600}
                      sx={{ color: group.colorCode, fontSize: '18px' }}
                    >
                      {group.displayName}
                    </Typography>
                    {editable && onPackageQtyChange ? (
                      <PackageQtyControls
                        qty={effectiveQty}
                        originalQty={group.originalPackageQty ?? group.packageQty}
                        onChange={(nextQty) =>
                          onPackageQtyChange(
                            id,
                            group.packageId,
                            nextQty
                          )
                        }
                        colorCode={group.colorCode}
                      />
                    ) : (
                    <Typography
                      component="span"
                      sx={{
                        fontSize: '18px',
                        fontWeight: 700,
                        color: group.colorCode,
                        lineHeight: 1.2,
                      }}
                    >
                      {effectiveQty}
                    </Typography>
                    )}
                  </Box>
                  <IconButton
                    size="small"
                    onClick={() => setExpanded((prev) => !prev)}
                    aria-label={
                      expanded
                        ? 'Collapse product details'
                        : 'Expand product details'
                    }
                    sx={{
                      color: group.colorCode,
                      transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 180ms ease',
                    }}
                  >
                    <ExpandMoreIcon fontSize="small" />
                  </IconButton>
                </Box>

                <Collapse in={expanded} timeout="auto" unmountOnExit>
                  <Box
                    mt={1}
                    pt={1}
                    borderTop={1}
                    borderColor={`${group.colorCode}40`}
                  >
                    {group.items.length > 0 ? (
                      group.items.map((it, i) => (
                        <Box
                          key={`${it.name}-${i}`}
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            py: 0.5,
                            px: 1,
                            mb: 0.5,
                            bgcolor: `${group.colorCode}15`,
                            borderRadius: 1,
                          }}
                        >
                          <Typography variant="body2" component="span" flex={1}>
                            {it.name}:{' '}
                            <strong>
                              {it.itemQty != null
                                ? it.itemQty
                                : group.packageQty || 0}
                            </strong>
                          </Typography>
                        </Box>
                      ))
                    ) : (
                      <Typography
                        variant="body2"
                        sx={{ color: '#6B7280', px: 1 }}
                      >
                        No product details
                      </Typography>
                    )}
                  </Box>
                </Collapse>
              </CardContent>
            </Card>
            );
          })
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
      {/* <Box
        sx={{
          p: 1.5,
          mt: 2,
          borderRadius: 1,
          backgroundColor: '#DDEDFF',
          border: '1px solid #276CB9',
        }}
      >
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Typography
            variant="caption"
            fontSize="18px"
            fontWeight={600}
            color="#0E4E97"
          >
            Total -
          </Typography>

          <Typography
            variant="caption"
            fontSize="18px"
            fontWeight={600}
            color="#0E4E97"
          >
            {itemsCount ?? 0} Crates
          </Typography>
        </Box>
      </Box> */}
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
  const [confirmingJobs, setConfirmingJobs] = useState(new Set());
  const [distanceLoading, setDistanceLoading] = useState(false);
  const [packageDefinitions, setPackageDefinitions] = useState([]);
  const [packageAdjustments, setPackageAdjustments] = useState({});
  const [snackbar, setSnackbar] = useState({
    severity: 'error',
  });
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

  useEffect(() => {
    let cancelled = false;
    getAllPackageTypes({ page: 0, size: 9999 })
      .then((res) => {
        if (!cancelled) setPackageDefinitions(res?.content ?? []);
      })
      .catch(console.error);
    return () => {
      cancelled = true;
    };
  }, []);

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
          const itemsCount = getOrderCrateCount(o, packageAdjustments);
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
            vehicleName: o.vehicleRegistration || o.vehicleName || '',
            items: flattenedItems,
            rawOrder: o,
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentJobId]);

  // Fetch distance/time for all segments similar to InfoScreen implementation
  const fetchDistanceData = async (jobData, segmentsData) => {
    if (!googleMapsEnabled) return;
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
      setConfirmingJobs((prev) => new Set(prev).add(orderId));
      const orders = (job && job.transportOrders) || [];
      await confirmOrdersWithOptionalAdjustments(
        [orderId],
        orders,
        packageAdjustments
      );
      setPackageAdjustments((prev) =>
        clearAdjustmentsForOrders(prev, [orderId])
      );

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
          const itemsCount = getOrderCrateCount(o, packageAdjustments);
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
            rawOrder: o,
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
      setConfirmingJobs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(orderId);
        return newSet;
      });
    }
  };

  // Check if all orders in the current job are confirmed
  const areAllOrdersConfirmed = () => {
    if (!job || !job.transportOrders || !Array.isArray(job.transportOrders)) {
      return false;
    }

    // Treat these statuses as "already confirmed"
    const confirmedStates = new Set([
      ORDER_STATUSES.DISPATCHED,
      ORDER_STATUSES.DELIVERED,
      ORDER_STATUSES.COMPLETED,
      ORDER_STATUSES.CONFIRMED,
      ORDER_STATUSES.LOADED,
    ]);

    return job.transportOrders.every((order) => {
      const status = String(order.orderStatus || 'PENDING').toUpperCase();
      return confirmedStates.has(status);
    });
  };

  // Handle confirming all transport jobs for the current job only
  const handleConfirmAll = async () => {
    try {
      setConfirming(true);

      // Collect only unconfirmed order IDs from the CURRENT job
      const unconfirmedOrderIds = [];

      if (job && job.transportOrders && Array.isArray(job.transportOrders)) {
        job.transportOrders.forEach((order) => {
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

      // Check if there are any unconfirmed jobs
      if (unconfirmedOrderIds.length === 0) {
        setSnackbar({
          open: true,
          message: 'All transport orders are already confirmed',
          severity: 'info',
        });
        return;
      }

      // Confirm only the unconfirmed jobs from the current job
      const orders = (job && job.transportOrders) || [];
      await confirmOrdersWithOptionalAdjustments(
        unconfirmedOrderIds,
        orders,
        packageAdjustments
      );
      setPackageAdjustments((prev) =>
        clearAdjustmentsForOrders(prev, unconfirmedOrderIds)
      );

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
          const itemsCount = getOrderCrateCount(o, packageAdjustments);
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
            rawOrder: o,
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
          message: 'All transport orders confirmed successfully',
          severity: 'success',
        });
      }
    } catch (error) {
      console.error('Error confirming all transport jobs:', error);

      // Extract error message from API response
      let errorMessage = 'Failed to confirm all transport orders';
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
const vehicleNumber =
  job?.vehicleRegistration || job?.vehicleName || '';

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
  const multipleAllowedJobs =
    Array.isArray(allowedIds) && new Set(allowedIds.filter(Boolean)).size > 1;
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
<>
  {jobHeaderLabel}

  {vehicleNumber && (
    <>
      <Box
        component="span"
        sx={{
          mx: 0.5,
          color: 'inherit',
          fontWeight: 'inherit',
        }}
      >
        -
      </Box>

      <Box
        component="span"
        sx={{
          color: '#1976D2',
          fontWeight: 600,
        }}
      >
        {vehicleNumber}
      </Box>
    </>
  )}
</>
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
                  sx={{ display: 'block', fontSize: '16px' }}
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
            {/* Confirm All Button - Only show if the current job has orders and not all are confirmed */}
            {currentIndex >= 0 &&
              allowedIds.length > 0 &&
              job &&
              job.transportOrders &&
              Array.isArray(job.transportOrders) &&
              job.transportOrders.length > 0 &&
              !areAllOrdersConfirmed() && (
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
                disabled={confirming || confirmingJobs.size > 0}
              >
                {confirming ? 'Confirming...' : 'Confirm All'}
              </Button>
            )}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {multipleAllowedJobs && (
                <>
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
                </>
              )}
              <IconButton
                size="small"
                onClick={() => {
                  window.location.href = '/?tab=Job%20Tracking';
                }}
                title="Close"
              >
                <CloseIcon fontSize="small" />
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
        <hr
          style={{ border: '1px solid #8BC1FD80', margin: '0px 0px 20px 0px' }}
        />

        {loading ? (
          <PageLoader
            message="Loading transport job details..."
            height="400px"
          />
        ) : segments.length > 0 ? (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)', // 👈 2 columns
              gap: 2,
            }}
          >
            {segments.map((seg, idx) => {
              const distanceData = segmentsDistance[seg.id] || {};

              return (
                <LoadCard
                  key={idx}
                  {...seg}
                  packages={buildOrderPackages(
                    seg.rawOrder,
                    packageDefinitions
                  )}
                  distance={distanceData.distance}
                  duration={distanceData.duration}
                  onConfirm={handleConfirmJob}
                  confirming={confirming}
                  confirmingJobs={confirmingJobs}
                  distanceLoading={distanceLoading}
                  googleMapsEnabled={googleMapsEnabled}
                  packageAdjustments={packageAdjustments}
                  onPackageQtyChange={handlePackageQtyChange}
                  editable={String(seg.status || '').toUpperCase() === 'PLANNED'}
                />
              );
            })}
          </Box>
        ) : (
          <Typography color="text.secondary">
            No load data available for this job.
          </Typography>
        )}
      </Box>

      {/* Snackbar for error messages */}
      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={handleCloseSnackbar}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default LoadScreen;
