import React, { useState, useEffect, useCallback, useMemo, Suspense, lazy } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Collapse,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import MainContent from '../main_content/MainContent';
import VehicleTrackingMap from '../vehicle-tracking/VehicleTrackingMap';
import VehicleListSidebar from '../vehicle-tracking/VehicleListSidebar';
import {
  getVehicleTrackingData,
  getVehicleLiveLocation,
  getFleetTrackingStatus,
  mapLiveLocationToGps,
  deriveTrackingStatus,
  mergeFleetStatusIntoVehicles,
  hydrateFleetGpsLocations,
  FLEET_STATUS_POLL_MS,
  getVehicleTransportJobDetails,
  summarizeOrdersByStatus,
} from '../../services/VehicleTrackingService';
import { getTenantColors, PageLoader } from '@tms/shared';
import { getTrackingTypography } from '../vehicle-tracking/vehicleTrackingTheme';

const VehicleDetailPanel = lazy(() => import('../vehicle-tracking/VehicleDetailPanel'));

const SIDEBAR_WIDTH = 240;
const DETAIL_PANEL_WIDTH = 340;
const LIST_ZOOM_LEVEL = 15;
const SELECTED_VEHICLE_LIVE_POLL_MS = 10000;

const VehicleTrackingPage = ({ userInfo }) => {
  const tenantColors = getTenantColors(userInfo?.tenantId);
  const text = getTrackingTypography(tenantColors);
  const [vehicles, setVehicles] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [fleetRefreshKey, setFleetRefreshKey] = useState(0);
  const [listFocusedVehicleId, setListFocusedVehicleId] = useState(null);
  const [detailVehicleId, setDetailVehicleId] = useState(null);
  const [zoomTargetVehicleId, setZoomTargetVehicleId] = useState(null);
  const [zoomTriggerKey, setZoomTriggerKey] = useState(0);
  const [statusFilter, setStatusFilter] = useState(null);
  const [mapFitKey, setMapFitKey] = useState(0);
  const [liveGpsLoading, setLiveGpsLoading] = useState(false);
  const [liveGpsError, setLiveGpsError] = useState(null);
  const [fleetGpsLoading, setFleetGpsLoading] = useState(false);
  const [vehicleOrders, setVehicleOrders] = useState([]);
  const [vehicleJobMeta, setVehicleJobMeta] = useState({
    routeName: null,
    jobStatus: null,
    driverName: null,
  });
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState(null);

  const liveTrackVehicleId = detailVehicleId ?? listFocusedVehicleId;

  const handleListVehicleSelect = useCallback((vehicleId) => {
    setListFocusedVehicleId(vehicleId);
    setDetailVehicleId(vehicleId);
    setZoomTargetVehicleId(vehicleId);
    setZoomTriggerKey((key) => key + 1);
    setLiveGpsError(null);

    if (!vehicleId) {
      setLiveGpsLoading(false);
      return;
    }

    const target = vehicles.find((vehicle) => vehicle.id === vehicleId);
    setLiveGpsLoading(target?.gps?.latitude == null || target?.gps?.longitude == null);
  }, [vehicles]);

  const handleMapVehicleSelect = useCallback((vehicleId) => {
    setDetailVehicleId(vehicleId);
    setListFocusedVehicleId(vehicleId);
    setLiveGpsLoading(Boolean(vehicleId));
    setLiveGpsError(null);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setDetailVehicleId(null);
    setLiveGpsError(null);

    if (!listFocusedVehicleId) {
      setLiveGpsLoading(false);
      return;
    }

    const target = vehicles.find((vehicle) => vehicle.id === listFocusedVehicleId);
    setLiveGpsLoading(target?.gps?.latitude == null || target?.gps?.longitude == null);
  }, [listFocusedVehicleId, vehicles]);

  const handleStatusFilterChange = useCallback((filter) => {
    setStatusFilter(filter);

    if (filter == null) {
      setListFocusedVehicleId(null);
      setDetailVehicleId(null);
      setZoomTargetVehicleId(null);
      setMapFitKey((key) => key + 1);
    }
  }, []);

  const loadFleetGps = useCallback(async (vehicleList) => {
    if (!vehicleList.length) {
      return vehicleList;
    }

    setFleetGpsLoading(true);
    try {
      const hydrated = await hydrateFleetGpsLocations(vehicleList);
      setVehicles(hydrated);
      return hydrated;
    } catch (err) {
      console.warn('[VehicleTracking] fleet GPS hydrate failed', err);
      return vehicleList;
    } finally {
      setFleetGpsLoading(false);
    }
  }, []);

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const data = await getVehicleTrackingData();
      const baseVehicles = data.vehicles || [];
      setLastUpdated(data.lastUpdated);
      setFleetRefreshKey((key) => key + 1);

      try {
        const fleetData = await getFleetTrackingStatus();
        const merged = mergeFleetStatusIntoVehicles(baseVehicles, fleetData.vehicles, null);
        setVehicles(merged);
        setLastUpdated(fleetData.lastUpdated || data.lastUpdated);
        await loadFleetGps(merged);
      } catch (fleetErr) {
        console.warn('[VehicleTracking] initial fleet status failed', fleetErr);
        setVehicles(baseVehicles);
        await loadFleetGps(baseVehicles);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load vehicle tracking data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [loadFleetGps]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    let cancelled = false;

    const pollFleetStatus = async () => {
      try {
        const data = await getFleetTrackingStatus();
        if (cancelled) return;

        setVehicles((prev) => mergeFleetStatusIntoVehicles(prev, data.vehicles, liveTrackVehicleId));
        setLastUpdated((current) => {
          if (liveTrackVehicleId) {
            return current;
          }
          return data.lastUpdated || current;
        });
      } catch (err) {
        console.warn('[VehicleTracking] fleet status poll failed', err);
      }
    };

    pollFleetStatus();
    const intervalId = window.setInterval(pollFleetStatus, FLEET_STATUS_POLL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [liveTrackVehicleId]);

  useEffect(() => {
    if (!liveTrackVehicleId) {
      setLiveGpsLoading(false);
      return undefined;
    }

    let cancelled = false;
    let hasGpsFix = false;

    setLiveGpsLoading(true);
    setLiveGpsError(null);

    const pollLiveLocation = async () => {
      try {
        const location = await getVehicleLiveLocation(liveTrackVehicleId);
        if (cancelled) return;

        hasGpsFix = true;
        const gps = mapLiveLocationToGps(location);
        setLiveGpsLoading(false);
        setLiveGpsError(null);
        setVehicles((prev) =>
          prev.map((vehicle) =>
            vehicle.id === liveTrackVehicleId
              ? {
                  ...vehicle,
                  gps,
                  status: deriveTrackingStatus(gps, vehicle.syncedWithWialon),
                }
              : vehicle
          )
        );
        if (liveTrackVehicleId === zoomTargetVehicleId) {
          setZoomTriggerKey((key) => key + 1);
        }
        setLastUpdated(gps.lastUpdated);
      } catch (err) {
        if (cancelled) return;
        setLiveGpsLoading(false);
        if (!hasGpsFix) {
          const message =
            err?.response?.data?.message ||
            err?.message ||
            'Unable to fetch live GPS from Wialon';
          setLiveGpsError(`${message}. Retrying…`);
        }
        console.warn('[VehicleTracking] live location poll failed', err);
      }
    };

    pollLiveLocation();
    const intervalId = window.setInterval(pollLiveLocation, SELECTED_VEHICLE_LIVE_POLL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [liveTrackVehicleId, zoomTargetVehicleId]);

  const detailVehicleForJobs = useMemo(
    () => vehicles.find((entry) => entry.id === detailVehicleId) || null,
    [vehicles, detailVehicleId]
  );

  useEffect(() => {
    if (!detailVehicleForJobs) {
      setVehicleOrders([]);
      setVehicleJobMeta({ routeName: null, jobStatus: null, driverName: null });
      setOrdersLoading(false);
      setOrdersError(null);
      return undefined;
    }

    let cancelled = false;

    const loadVehicleJobDetails = async () => {
      setOrdersLoading(true);
      setOrdersError(null);

      try {
        const details = await getVehicleTransportJobDetails(detailVehicleForJobs);
        if (cancelled) return;

        setVehicleOrders(details.orders || []);
        setVehicleJobMeta({
          routeName: details.routeName,
          jobStatus: details.jobStatus,
          driverName: details.driverName,
        });
      } catch (err) {
        if (cancelled) return;
        console.warn('[VehicleTracking] transport job details failed', err);
        setVehicleOrders([]);
        setVehicleJobMeta({ routeName: null, jobStatus: null, driverName: null });
        setOrdersError(
          err?.response?.data?.message ||
            err?.message ||
            'Unable to load transport orders for this vehicle.'
        );
      } finally {
        if (!cancelled) {
          setOrdersLoading(false);
        }
      }
    };

    loadVehicleJobDetails();

    return () => {
      cancelled = true;
    };
  }, [detailVehicleForJobs?.id]);

  const detailVehicle = detailVehicleForJobs;
  const detailVehicleWithOrders = detailVehicle
    ? {
        ...detailVehicle,
        driver: {
          ...(detailVehicle.driver || {}),
          name:
            detailVehicle.driver?.name ||
            vehicleJobMeta.driverName ||
            'Unassigned',
        },
        orders: vehicleOrders,
        routeName: vehicleJobMeta.routeName,
        transportJobStatus: vehicleJobMeta.jobStatus,
      }
    : null;
  const isDetailOpen = Boolean(detailVehicleId);

  const filteredVehicles = useMemo(() => {
    if (!statusFilter) {
      return vehicles;
    }
    return vehicles.filter((vehicle) => vehicle.status === statusFilter);
  }, [vehicles, statusFilter]);

  const statusCounts = useMemo(
    () =>
      vehicles.reduce((acc, vehicle) => {
        acc[vehicle.status] = (acc[vehicle.status] || 0) + 1;
        return acc;
      }, {}),
    [vehicles]
  );

  const waitingForGps =
    Boolean(detailVehicleId) &&
    liveGpsLoading &&
    (detailVehicle?.gps?.latitude == null || detailVehicle?.gps?.longitude == null);
  const showGpsError =
    Boolean(detailVehicleId) &&
    Boolean(liveGpsError) &&
    (detailVehicle?.gps?.latitude == null || detailVehicle?.gps?.longitude == null);

  const selectedOrderSummary = useMemo(
    () => summarizeOrdersByStatus(vehicleOrders),
    [vehicleOrders]
  );

  if (loading) {
    return (
      <MainContent>
        <PageLoader
          message="Loading vehicle tracking..."
          height="100%"
          variant="dotted-circle"
          size={60}
          color={tenantColors.primary}
          backgroundColor="transparent"
        />
      </MainContent>
    );
  }

  if (error) {
    return (
      <MainContent>
        <Box sx={{ p: 3 }}>
          <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
          <Button variant="contained" onClick={() => fetchData()} startIcon={<RefreshIcon />}>
            Retry
          </Button>
        </Box>
      </MainContent>
    );
  }

  return (
    <MainContent scrollable={false}>
      <Box
        className="dashboard-layout"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          minHeight: 0,
          p: { xs: 1.5, sm: 2 },
          boxSizing: 'border-box',
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1,
            mb: 1.5,
            flexShrink: 0,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <MyLocationIcon sx={{ color: tenantColors.primary }} />
            <Typography
              variant="h6"
              sx={{
                ...text.accent,
                fontSize: { xs: '1rem', sm: '1.15rem' },
                fontWeight: 800,
              }}
            >
              Vehicle Tracking
            </Typography>
            <Chip
              label={
                fleetGpsLoading
                  ? 'Loading fleet GPS…'
                  : waitingForGps
                    ? 'Acquiring GPS…'
                    : detailVehicleId
                      ? `Live GPS · every ${SELECTED_VEHICLE_LIVE_POLL_MS / 1000}s`
                      : `Fleet status · every ${FLEET_STATUS_POLL_MS / 1000}s`
              }
              size="small"
              icon={
                fleetGpsLoading || waitingForGps ? (
                  <CircularProgress size={12} sx={{ color: 'inherit !important' }} />
                ) : undefined
              }
              variant="outlined"
              sx={{
                fontSize: '0.7rem',
                borderColor: tenantColors.primary,
                color: tenantColors.primaryDark || tenantColors.primary,
              }}
            />
          </Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={refreshing ? <CircularProgress size={14} /> : <RefreshIcon />}
            onClick={() => fetchData(true)}
            disabled={refreshing || fleetGpsLoading}
            sx={{ fontSize: '0.8rem' }}
          >
            Refresh
          </Button>
        </Box>

        {lastUpdated && (
          <Typography variant="caption" sx={{ ...text.muted, mb: 1, flexShrink: 0 }}>
            Last updated:{' '}
            <Box component="span" sx={{ ...text.body, fontSize: '0.75rem' }}>
              {new Date(lastUpdated).toLocaleString()}
            </Box>
          </Typography>
        )}

        {/* Layout: [Fleet list] [Map + detail panel on the right] */}
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 1.5,
            overflow: 'hidden',
          }}
        >
          {/* Fleet list — fixed width on desktop */}
          <Box
            sx={{
              width: { xs: '100%', md: SIDEBAR_WIDTH },
              flexShrink: 0,
              minHeight: { xs: 220, md: 0 },
              height: { md: '100%' },
            }}
          >
            <VehicleListSidebar
              vehicles={vehicles}
              selectedVehicleId={listFocusedVehicleId}
              statusFilter={statusFilter}
              statusCounts={statusCounts}
              onStatusFilterChange={handleStatusFilterChange}
              onVehicleSelect={handleListVehicleSelect}
              userEmail={userInfo?.email}
            />
          </Box>

          {/* Map + detail panel */}
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              minHeight: { xs: 360, md: 0 },
              height: { md: '100%' },
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              gap: 1.5,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                flex: 1,
                minWidth: 0,
                minHeight: { xs: 360, md: 0 },
                height: { md: '100%' },
                transition: 'flex 0.3s ease',
              }}
            >
              <VehicleTrackingMap
                vehicles={filteredVehicles}
                selectedVehicleId={detailVehicleId}
                selectedVehicle={detailVehicle}
                zoomTargetVehicleId={zoomTargetVehicleId}
                zoomTriggerKey={zoomTriggerKey}
                zoomLevel={LIST_ZOOM_LEVEL}
                onVehicleSelect={handleMapVehicleSelect}
                layoutKey={isDetailOpen ? `open-${detailVehicleId}` : 'closed'}
                fleetRefreshKey={`${fleetRefreshKey}-${mapFitKey}`}
                statusFilter={statusFilter}
                userEmail={userInfo?.email}
                waitingForGps={waitingForGps}
                gpsError={showGpsError ? liveGpsError : null}
                ordersLoading={ordersLoading}
                ordersError={ordersError}
                selectedOrderSummary={selectedOrderSummary}
              />
            </Box>

            {/* Desktop detail panel — right of map */}
            <Collapse
              in={isDetailOpen}
              orientation="horizontal"
              timeout={300}
              sx={{
                display: { xs: 'none', md: 'flex' },
                flexShrink: 0,
                '& .MuiCollapse-wrapperInner': {
                  width: DETAIL_PANEL_WIDTH,
                },
              }}
            >
              <Box
                sx={{
                  width: DETAIL_PANEL_WIDTH,
                  height: '100%',
                  flexShrink: 0,
                }}
              >
                {detailVehicle && (
                  <Suspense
                    fallback={
                      <Box
                        sx={{
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: '10px',
                          border: `1px solid ${tenantColors.borderLight}`,
                          backgroundColor: tenantColors.cardBackground,
                        }}
                      >
                        <CircularProgress size={28} sx={{ color: tenantColors.primary }} />
                      </Box>
                    }
                  >
                    <VehicleDetailPanel
                      vehicle={detailVehicleWithOrders}
                      onClose={handleCloseDetail}
                      userEmail={userInfo?.email}
                      gpsLoading={waitingForGps}
                      gpsError={showGpsError ? liveGpsError : null}
                      ordersLoading={ordersLoading}
                      ordersError={ordersError}
                    />
                  </Suspense>
                )}
              </Box>
            </Collapse>

            {/* Mobile detail panel — below map */}
            <Collapse in={isDetailOpen} timeout={300} sx={{ display: { xs: 'block', md: 'none' }, flexShrink: 0 }}>
              <Box sx={{ minHeight: 280 }}>
                {detailVehicle && (
                  <Suspense
                    fallback={
                      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                        <CircularProgress size={28} sx={{ color: tenantColors.primary }} />
                      </Box>
                    }
                  >
                    <VehicleDetailPanel
                      vehicle={detailVehicleWithOrders}
                      onClose={handleCloseDetail}
                      userEmail={userInfo?.email}
                      gpsLoading={waitingForGps}
                      gpsError={showGpsError ? liveGpsError : null}
                      ordersLoading={ordersLoading}
                      ordersError={ordersError}
                    />
                  </Suspense>
                )}
              </Box>
            </Collapse>
          </Box>
        </Box>
      </Box>
    </MainContent>
  );
};

export default VehicleTrackingPage;
