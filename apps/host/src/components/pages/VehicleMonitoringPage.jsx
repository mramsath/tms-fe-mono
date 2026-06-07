import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Paper,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SensorsIcon from '@mui/icons-material/Sensors';
import MainContent from '../main_content/MainContent';
import WialonSummaryBar from '../wialon-monitoring/WialonSummaryBar';
import WialonFleetList from '../wialon-monitoring/WialonFleetList';
import WialonAlertsPanel from '../wialon-monitoring/WialonAlertsPanel';
import WialonMaintenancePanel from '../wialon-monitoring/WialonMaintenancePanel';
import WialonUnitAlertsPanel from '../wialon-monitoring/WialonUnitAlertsPanel';
import {
  FLEET_LIST_WIDTH,
  MAINTENANCE_PANEL_WIDTH,
  ALERTS_PANEL_WIDTH,
  SIDE_PANELS_GAP,
} from '../wialon-monitoring/wialonLayoutConstants';
import { getWialonMonitoringData } from '../../services/WialonMonitoringService';
import { getTenantColors, PageLoader } from '@tms/shared';
import { getTrackingTypography } from '../vehicle-tracking/vehicleTrackingTheme';

const WialonVehicleDetailPanel = lazy(() => import('../wialon-monitoring/WialonVehicleDetailPanel'));

const PlaceholderPanel = ({ message, tenantColors, text }) => (
  <Paper
    elevation={0}
    sx={{
      flex: 1,
      height: '100%',
      minHeight: 200,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '10px',
      border: `1px dashed ${tenantColors.borderLight}`,
      backgroundColor: text.panelHeaderBg,
      p: 2,
    }}
  >
    <Typography sx={{ ...text.muted, textAlign: 'center', fontSize: '0.85rem' }}>{message}</Typography>
  </Paper>
);

const VehicleMonitoringPage = ({ userInfo }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('md', 'lg'));
  const tenantColors = getTenantColors(userInfo?.tenantId);
  const text = getTrackingTypography(tenantColors);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [selectedUnitId, setSelectedUnitId] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [mobilePanelTab, setMobilePanelTab] = useState(0);

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      const result = await getWialonMonitoringData();
      setData(result);
      setSelectedUnitId((prev) => {
        const list = result?.vehicles || [];
        if (list.length === 0) return null;
        if (prev && list.some((v) => v.id === prev)) return prev;
        return list[0].id;
      });
    } catch (err) {
      console.error(err);
      setError('Failed to load Wialon monitoring data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const vehicles = data?.vehicles || [];
  const selectedUnit = vehicles.find((v) => v.id === selectedUnitId) || null;

  const handleUnitSelect = (id) => {
    setSelectedUnitId(id);
    setActiveTab(0);
    setMobilePanelTab(0);
  };

  const renderDetailPanel = () =>
    selectedUnit ? (
      <Suspense fallback={<CircularProgress size={28} sx={{ m: 'auto' }} />}>
        <WialonVehicleDetailPanel
          unit={selectedUnit}
          onClose={() => {
            const first = vehicles[0]?.id;
            setSelectedUnitId(first ?? null);
          }}
          userEmail={userInfo?.email}
          compact={isMobile}
        />
      </Suspense>
    ) : (
      <PlaceholderPanel
        message="Select a unit to view sensors, connectivity and parameters"
        tenantColors={tenantColors}
        text={text}
      />
    );

  const detailPanelWrap = { flex: 1, minWidth: 0, minHeight: 0, height: '100%', width: '100%', display: 'flex' };

  const fixedSidePanelShell = (width) => ({
    flex: '0 0 auto',
    flexShrink: 0,
    width,
    minWidth: width,
    maxWidth: width,
    height: '100%',
    minHeight: 0,
    display: 'flex',
    boxSizing: 'border-box',
  });

  const renderSidePanels = () => (
    <Box
      sx={{
        display: 'flex',
        gap: SIDE_PANELS_GAP,
        flex: '0 0 auto',
        flexShrink: 0,
        height: '100%',
        minHeight: 0,
      }}
    >
      <Box sx={fixedSidePanelShell(ALERTS_PANEL_WIDTH)}>
        <WialonUnitAlertsPanel unit={selectedUnit} userEmail={userInfo?.email} />
      </Box>
      <Box sx={fixedSidePanelShell(MAINTENANCE_PANEL_WIDTH)}>
        <WialonMaintenancePanel unit={selectedUnit} userEmail={userInfo?.email} />
      </Box>
    </Box>
  );

  const renderDesktopPanels = () => {
    if (isTablet) {
      return (
        <Box sx={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box sx={detailPanelWrap}>{renderDetailPanel()}</Box>
          <Box
            sx={{
              flexShrink: 0,
              height: { md: 260, lg: 280 },
              display: 'flex',
              gap: SIDE_PANELS_GAP,
              minHeight: 0,
            }}
          >
            <Box sx={fixedSidePanelShell(ALERTS_PANEL_WIDTH)}>
              <WialonUnitAlertsPanel unit={selectedUnit} userEmail={userInfo?.email} />
            </Box>
            <Box sx={{ ...fixedSidePanelShell(MAINTENANCE_PANEL_WIDTH), flex: 1, maxWidth: 'none', width: 'auto', minWidth: MAINTENANCE_PANEL_WIDTH }}>
              <WialonMaintenancePanel unit={selectedUnit} userEmail={userInfo?.email} />
            </Box>
          </Box>
        </Box>
      );
    }

    return (
      <Box sx={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', gap: 1 }}>
        <Box sx={detailPanelWrap}>{renderDetailPanel()}</Box>
        {renderSidePanels()}
      </Box>
    );
  };

  const renderMobilePanels = () => (
    <Box sx={{ flex: 1, minHeight: 0, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
      {selectedUnit && (
        <Tabs
          value={mobilePanelTab}
          onChange={(_, v) => setMobilePanelTab(v)}
          variant="fullWidth"
          sx={{
            flexShrink: 0,
            minHeight: 32,
            borderBottom: `1px solid ${tenantColors.borderLight}`,
            '& .MuiTab-root': { minHeight: 32, fontSize: '0.7rem', fontWeight: 600, px: 0.5, py: 0.5 },
          }}
        >
          <Tab label="Telemetry" />
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                Alerts
                {(selectedUnit.alerts?.length ?? 0) > 0 && (
                  <Chip
                    label={selectedUnit.alerts.length}
                    size="small"
                    sx={{
                      height: 16,
                      fontSize: '0.6rem',
                      backgroundColor: tenantColors.error,
                      color: '#fff',
                    }}
                  />
                )}
              </Box>
            }
          />
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                Maintenance
                {(selectedUnit.maintenance || []).some((m) => m.status === 'OVERDUE') && (
                  <Box
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: tenantColors.error,
                    }}
                  />
                )}
              </Box>
            }
          />
        </Tabs>
      )}
      <Box sx={{ flex: 1, minHeight: 0, minWidth: 0, display: 'flex', overflow: 'hidden' }}>
        {!selectedUnit ? (
          <PlaceholderPanel
            message="Select a unit above to view telemetry, alerts and maintenance"
            tenantColors={tenantColors}
            text={text}
          />
        ) : mobilePanelTab === 0 ? (
          renderDetailPanel()
        ) : mobilePanelTab === 1 ? (
          <Box sx={detailPanelWrap}>
            <WialonUnitAlertsPanel unit={selectedUnit} userEmail={userInfo?.email} />
          </Box>
        ) : (
          <Box sx={detailPanelWrap}>
            <WialonMaintenancePanel unit={selectedUnit} userEmail={userInfo?.email} />
          </Box>
        )}
      </Box>
    </Box>
  );

  if (loading) {
    return (
      <MainContent>
        <PageLoader
          message="Loading Wialon monitoring..."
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
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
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
          p: { xs: 1, sm: 1.5, md: 2 },
          boxSizing: 'border-box',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1,
            mb: { xs: 1, sm: 1.5 },
            flexShrink: 0,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <SensorsIcon sx={{ color: tenantColors.primary }} />
            <Typography
              sx={{ ...text.accent, fontWeight: 800, fontSize: { xs: '0.95rem', sm: '1.15rem' } }}
            >
              Vehicle Monitoring
            </Typography>
            <Chip
              label="Wialon"
              size="small"
              variant="outlined"
              sx={{
                borderColor: tenantColors.primary,
                color: tenantColors.primaryDark || tenantColors.primary,
                display: { xs: 'none', sm: 'flex' },
              }}
            />
            <Chip label="Simulated" size="small" sx={{ fontSize: '0.6rem', display: { xs: 'none', sm: 'flex' } }} />
          </Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={refreshing ? <CircularProgress size={14} /> : <RefreshIcon />}
            onClick={() => fetchData(true)}
            disabled={refreshing}
            sx={{ borderColor: tenantColors.primary, color: tenantColors.primary }}
          >
            Refresh
          </Button>
        </Box>

        {data?.lastUpdated && (
          <Typography variant="caption" sx={{ ...text.muted, mb: 1, flexShrink: 0, display: { xs: 'none', sm: 'block' } }}>
            Last sync: {new Date(data.lastUpdated).toLocaleString()}
          </Typography>
        )}

        <WialonSummaryBar summary={data?.summary} userEmail={userInfo?.email} />

        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          sx={{
            mb: { xs: 0.75, sm: 1 },
            flexShrink: 0,
            minHeight: 36,
            '& .MuiTab-root': { minHeight: 36, fontSize: { xs: '0.75rem', sm: '0.8rem' }, fontWeight: 600 },
          }}
        >
          <Tab label="Fleet Monitor" />
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                Fleet Alerts
                {(data?.summary?.activeAlerts ?? 0) > 0 && (
                  <Chip
                    label={data.summary.activeAlerts}
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: '0.65rem',
                      backgroundColor: tenantColors.error,
                      color: '#fff',
                    }}
                  />
                )}
              </Box>
            }
          />
        </Tabs>

        {activeTab === 0 && (
          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              gap: { xs: 1, sm: 1.5 },
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                width: { xs: '100%', md: FLEET_LIST_WIDTH },
                minWidth: { md: FLEET_LIST_WIDTH },
                maxWidth: { md: FLEET_LIST_WIDTH },
                flexShrink: 0,
                height: { xs: 'auto', md: '100%' },
                maxHeight: { xs: 130, sm: 150, md: 'none' },
                minHeight: { xs: 120, md: 0 },
              }}
            >
              <WialonFleetList
                vehicles={vehicles}
                selectedUnitId={selectedUnitId}
                onUnitSelect={handleUnitSelect}
                userEmail={userInfo?.email}
              />
            </Box>

            <Box sx={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex' }}>
              {isMobile ? renderMobilePanels() : renderDesktopPanels()}
            </Box>
          </Box>
        )}

        {activeTab === 1 && (
          <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
            <WialonAlertsPanel
              vehicles={vehicles}
              onUnitSelect={(id) => handleUnitSelect(id)}
              userEmail={userInfo?.email}
            />
          </Box>
        )}
      </Box>
    </MainContent>
  );
};

export default VehicleMonitoringPage;
