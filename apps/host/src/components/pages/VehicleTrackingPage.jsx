import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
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
import VehicleTrackingMap, { STATUS_LABELS } from '../vehicle-tracking/VehicleTrackingMap';
import VehicleListSidebar from '../vehicle-tracking/VehicleListSidebar';
import {
  getVehicleTrackingData,
  getVehicleLiveLocation,
  getFleetTrackingStatus,
  mapLiveLocationToGps,
  deriveTrackingStatus,
  mergeFleetStatusIntoVehicles,
  LIVE_LOCATION_POLL_MS,
  FLEET_STATUS_POLL_MS,
} from '../../services/VehicleTrackingService';
import { getTenantColors, PageLoader } from '@tms/shared';
import { getStatusColorForTenant, getTrackingTypography } from '../vehicle-tracking/vehicleTrackingTheme';

const VehicleDetailPanel = lazy(() => import('../vehicle-tracking/VehicleDetailPanel'));

const SIDEBAR_WIDTH = 240;
const DETAIL_PANEL_WIDTH = 340;

const VehicleTrackingPage = ({ userInfo }) => {
  const tenantColors = getTenantColors(userInfo?.tenantId);
  const text = getTrackingTypography(tenantColors);
  const [vehicles, setVehicles] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [fleetRefreshKey, setFleetRefreshKey] = useState(0);
  const [selectedVehicleId, setSelectedVehicleId] = useState(null);
  const [liveGpsLoading, setLiveGpsLoading] = useState(false);
  const [liveGpsError, setLiveGpsError] = useState(null);

  const handleVehicleSelect = useCallback((vehicleId) => {
    setSelectedVehicleId(vehicleId);
    setLiveGpsLoading(Boolean(vehicleId));
    setLiveGpsError(null);
    setVehicles((prev) =>
      prev.map((vehicle) => ({
        ...vehicle,
        gps: null,
      }))
    );
  }, []);

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const data = await getVehicleTrackingData();
      setVehicles(data.vehicles || []);
      setLastUpdated(data.lastUpdated);
      setFleetRefreshKey((key) => key + 1);
    } catch (err) {
      console.error(err);
      setError('Failed to load vehicle tracking data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    let cancelled = false;

    const pollFleetStatus = async () => {
      try {
        const data = await getFleetTrackingStatus();
        if (cancelled) return;

        setVehicles((prev) => mergeFleetStatusIntoVehicles(prev, data.vehicles, selectedVehicleId));
        setLastUpdated((current) => {
          if (selectedVehicleId) {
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
  }, [selectedVehicleId]);

  useEffect(() => {
    if (!selectedVehicleId) {
      return undefined;
    }

    let cancelled = false;
    let hasGpsFix = false;

    setLiveGpsLoading(true);
    setLiveGpsError(null);

    const pollLiveLocation = async () => {
      try {
        const location = await getVehicleLiveLocation(selectedVehicleId);
        if (cancelled) return;

        hasGpsFix = true;
        const gps = mapLiveLocationToGps(location);
        setLiveGpsLoading(false);
        setLiveGpsError(null);
        setVehicles((prev) =>
          prev.map((vehicle) =>
            vehicle.id === selectedVehicleId
              ? {
                  ...vehicle,
                  gps,
                  status: deriveTrackingStatus(gps, vehicle.syncedWithWialon),
                }
              : vehicle
          )
        );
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
    const intervalId = window.setInterval(pollLiveLocation, LIVE_LOCATION_POLL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [selectedVehicleId]);

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId) || null;
  const isDetailOpen = Boolean(selectedVehicleId);
  const waitingForGps =
    Boolean(selectedVehicleId) &&
    liveGpsLoading &&
    (selectedVehicle?.gps?.latitude == null || selectedVehicle?.gps?.longitude == null);
  const showGpsError =
    Boolean(selectedVehicleId) &&
    Boolean(liveGpsError) &&
    (selectedVehicle?.gps?.latitude == null || selectedVehicle?.gps?.longitude == null);

  const statusCounts = vehicles.reduce(
    (acc, v) => {
      acc[v.status] = (acc[v.status] || 0) + 1;
      return acc;
    },
    {}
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
                waitingForGps
                  ? 'Acquiring GPS…'
                  : selectedVehicleId
                    ? `Live GPS · every ${LIVE_LOCATION_POLL_MS / 1000}s`
                    : `Fleet status · every ${FLEET_STATUS_POLL_MS / 1000}s`
              }
              size="small"
              icon={waitingForGps ? <CircularProgress size={12} sx={{ color: 'inherit !important' }} /> : undefined}
              variant="outlined"
              sx={{
                fontSize: '0.7rem',
                borderColor: tenantColors.primary,
                color: tenantColors.primaryDark || tenantColors.primary,
              }}
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            {Object.entries(statusCounts).map(([status, count]) => {
              const statusColor = getStatusColorForTenant(status, tenantColors);
              return (
              <Chip
                key={status}
                label={`${STATUS_LABELS[status] || status}: ${count}`}
                size="small"
                sx={{
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  backgroundColor: `${statusColor}18`,
                  color: statusColor,
                }}
              />
              );
            })}
            <Button
              variant="outlined"
              size="small"
              startIcon={refreshing ? <CircularProgress size={14} /> : <RefreshIcon />}
              onClick={() => fetchData(true)}
              disabled={refreshing}
              sx={{ fontSize: '0.8rem' }}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        {lastUpdated && (
          <Typography variant="caption" sx={{ ...text.muted, mb: 1, flexShrink: 0 }}>
            Last updated:{' '}
            <Box component="span" sx={{ ...text.body, fontSize: '0.75rem' }}>
              {new Date(lastUpdated).toLocaleString()}
            </Box>
          </Typography>
        )}

        {/* Layout: [Fleet list] [Detail panel — slides in] [Map — flexes] */}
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
              selectedVehicleId={selectedVehicleId}
              onVehicleSelect={handleVehicleSelect}
              userEmail={userInfo?.email}
            />
          </Box>

          {/* Detail panel — opens beside fleet list, pushes map right */}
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
              {selectedVehicle && (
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
                    vehicle={selectedVehicle}
                    onClose={() => handleVehicleSelect(null)}
                    userEmail={userInfo?.email}
                    gpsLoading={waitingForGps}
                    gpsError={showGpsError ? liveGpsError : null}
                  />
                </Suspense>
              )}
            </Box>
          </Collapse>

          {/* Mobile detail panel — stacked between list and map */}
          <Collapse in={isDetailOpen} timeout={300} sx={{ display: { xs: 'block', md: 'none' }, flexShrink: 0 }}>
            <Box sx={{ minHeight: 280 }}>
              {selectedVehicle && (
                <Suspense
                  fallback={
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                      <CircularProgress size={28} sx={{ color: tenantColors.primary }} />
                    </Box>
                  }
                >
                  <VehicleDetailPanel
                    vehicle={selectedVehicle}
                    onClose={() => handleVehicleSelect(null)}
                    userEmail={userInfo?.email}
                    gpsLoading={waitingForGps}
                    gpsError={showGpsError ? liveGpsError : null}
                  />
                </Suspense>
              )}
            </Box>
          </Collapse>

          {/* Map — expands when detail panel closes, shrinks when it opens */}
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
              vehicles={vehicles}
              selectedVehicleId={selectedVehicleId}
              selectedVehicle={selectedVehicle}
              onVehicleSelect={handleVehicleSelect}
              layoutKey={isDetailOpen ? `open-${selectedVehicleId}` : 'closed'}
              fleetRefreshKey={fleetRefreshKey}
              userEmail={userInfo?.email}
              waitingForGps={waitingForGps}
              gpsError={showGpsError ? liveGpsError : null}
            />
          </Box>
        </Box>
      </Box>
    </MainContent>
  );
};

export default VehicleTrackingPage;
