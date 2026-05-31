import React, { useState, useEffect } from 'react';
import MainContent from '../main_content/MainContent';
import Card from '../main_content/Card';
import Chart from '../main_content/Chart';
import Table from '../main_content/Table';
import RecentOrdersTable from '../main_content/RecentOrdersTable';
import ActionRequiredBanner from '../main_content/ActionRequiredBanner';
import DashboardSection from '../main_content/DashboardSection';
import MetricPanel from '../main_content/MetricPanel';
import BranchDistributionTable from '../main_content/BranchDistributionTable';
import PerformanceMetricsCard from '../main_content/PerformanceMetricsCard';
// import Notifications from './main_content/Notifications';
// import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Box, Typography, Button, CircularProgress, Alert, Snackbar, Chip, useMediaQuery } from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PersonIcon from '@mui/icons-material/Person';
import AssignmentIcon from '@mui/icons-material/Assignment';
import RefreshIcon from '@mui/icons-material/Refresh';
import WorkIcon from '@mui/icons-material/Work';
import ScheduleIcon from '@mui/icons-material/Schedule';
import PeopleIcon from '@mui/icons-material/People';
import { getDashboardData } from '../../services/DashboardService';
import { getTenantColors, PageLoader, LoadingOverlay } from '@tms/shared';

const Dashboard = ({ userInfo }) => {
  const tenantColors = getTenantColors(userInfo?.tenantId);
  const { t } = useTranslation();
  // const navigate = useNavigate();
  
  // Responsive breakpoints
  const isMobile = useMediaQuery('(max-width: 850px)');
  const isTablet = useMediaQuery('(min-width: 851px) and (max-width: 1199px)');
  const isTabletLandscape = useMediaQuery('(min-width: 851px) and (max-width: 1199px) and (orientation: landscape)');
  const isDesktop = useMediaQuery('(min-width: 1200px)');
  
  
  // State management
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  // Fetch dashboard data
  const fetchDashboardData = async (showRefreshIndicator = false) => {
    try {
      if (showRefreshIndicator) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const data = await getDashboardData({
        dateRange: '30d',
        recentOrdersLimit: 10,
        period: '30d'
      });

      setDashboardData(data);
      
      if (showRefreshIndicator) {
        setSnackbarMessage('Dashboard data refreshed successfully');
        setSnackbarOpen(true);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
      setSnackbarMessage('Failed to refresh dashboard data');
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Handle refresh
  const handleRefresh = () => {
    fetchDashboardData(true);
  };

  // Handle snackbar close
  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  // Loading state
  if (loading) {
    return (
      <MainContent>
        <PageLoader 
          message="Loading dashboard data..." 
          height="100%"
          variant="dotted-circle"
          size={60}
          color={tenantColors.primary}
          backgroundColor="transparent"
        />
      </MainContent>
    );
  }

  // Error state
  if (error) {
    return (
      <MainContent>
        <Box sx={{ p: 3 }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
          <Button 
            variant="contained" 
            onClick={() => fetchDashboardData()}
            startIcon={<RefreshIcon />}
          >
            Retry
          </Button>
        </Box>
      </MainContent>
    );
  }

  // No data state
  if (!dashboardData) {
    return (
      <MainContent>
        <Box sx={{ p: 3 }}>
          <Alert severity="info">
            No dashboard data available.
          </Alert>
        </Box>
      </MainContent>
    );
  }

  // Extract data from API response
  const { 
    summary, 
    vehicles, 
    drivers, 
    performance, 
    notifications,
    orderStatusBreakdown,
    timeBasedStats,
    priorityDistribution,
    deliveryMetrics,
    transportJobMetrics,
    branchDistribution,
    customerMetrics,
    performanceMetrics,
    alertIndicators
  } = dashboardData;

  const todaysOrderCount = (timeBasedStats?.ordersCreatedToday ?? summary?.activeOrders) ?? 0;

  // Check if backend is down (all data is empty/zero)
  const isBackendDown = todaysOrderCount === 0 && 
    vehicles?.totalVehicles === 0 && 
    drivers?.totalDrivers === 0 &&
    (!orderStatusBreakdown || orderStatusBreakdown.length === 0) &&
    (!branchDistribution || branchDistribution.length === 0);

  const deliveryPerformanceData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'On-time Deliveries',
        data: [85, 88, 90, 87, 92, 95],
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 2
      },
      {
        label: 'Delayed Deliveries',
        data: [15, 12, 10, 13, 8, 5],
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 2
      }
    ]
  };

  const vehicleUtilizationData = {
    labels: ['VH-001', 'VH-002', 'VH-003', 'VH-004', 'VH-005', 'VH-006'],
    datasets: [
      {
        label: 'Utilization Rate (%)',
        data: [85, 92, 78, 88, 95, 82],
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2
      }
    ]
  };

  const driverPerformanceData = {
    labels: ['John Doe', 'Sarah Smith', 'Mike Johnson', 'Emma Wilson', 'David Brown', 'Lisa Anderson'],
    datasets: [
      {
        label: 'On-time Delivery Rate (%)',
        data: [95, 88, 92, 85, 90, 87],
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 2
      }
    ]
  };

  // Prepare order status breakdown chart data
  const orderStatusChartData = orderStatusBreakdown && orderStatusBreakdown.length > 0 ? {
    labels: orderStatusBreakdown.map(item => item.status),
    datasets: [
      {
        label: 'Orders by Status',
        data: orderStatusBreakdown.map(item => item.count),
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
        ],
        borderWidth: 2,
      },
    ],
  } : null;

  // Prepare priority distribution chart data
  const priorityChartData = priorityDistribution ? {
    labels: ['High Priority', 'Medium Priority', 'Low Priority'],
    datasets: [
      {
        label: 'Priority Distribution',
        data: [
          priorityDistribution.highPriorityCount || 0,
          priorityDistribution.mediumPriorityCount || 0,
          priorityDistribution.lowPriorityCount || 0,
        ],
        backgroundColor: [
          'rgba(244, 67, 54, 0.6)',
          'rgba(255, 152, 0, 0.6)',
          'rgba(76, 175, 80, 0.6)',
        ],
        borderColor: [
          'rgba(244, 67, 54, 1)',
          'rgba(255, 152, 0, 1)',
          'rgba(76, 175, 80, 1)',
        ],
        borderWidth: 2,
      },
    ],
  } : null;

  // Prepare time-based stats chart data
  const timeBasedStatsData = timeBasedStats ? {
    labels: ['Today', 'This Week', 'This Month'],
    datasets: [
      {
        label: 'Orders Created',
        data: [
          timeBasedStats.ordersCreatedToday || 0,
          timeBasedStats.ordersCreatedThisWeek || 0,
          timeBasedStats.ordersCreatedThisMonth || 0,
        ],
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2,
      },
    ],
  } : null;

  const pageSx = {
    width: '100%',
    maxWidth: '100%',
    boxSizing: 'border-box',
    px: { xs: 1.5, sm: 2, md: 2.5 },
    position: 'relative',
    zIndex: 1,
  };

  const metricGridSx = {
    display: 'grid',
    gap: { xs: 1, sm: 1.25, md: 1.5 },
    width: '100%',
    boxSizing: 'border-box',
  };

  const vehicleActive = vehicles.activeVehicles || vehicles.availableVehicles || 0;
  const driverActive = drivers.activeDrivers || drivers.availableDrivers || 0;
  const completionRate = performanceMetrics?.completionRate ?? 0;

  return (
    <MainContent scrollable={false}>
      <Box
        className="dashboard-layout"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100%',
          height: '100%',
          overflowY: 'auto',
        }}
      >
      {/* Backend Down Warning */}
      {isBackendDown && (
        <Box sx={{ ...pageSx, mt: 1 }}>
          <Alert severity="warning">
            Backend service is currently unavailable.
          </Alert>
        </Box>
      )}

      {/* Page Header */}
      <Box sx={{ ...pageSx, mt: 1.5, mb: 2, flexShrink: 0 }}>
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: tenantColors.textPrimary,
                fontSize: { xs: '1.1rem', sm: '1.25rem' },
              }}
            >
              Dashboard Overview
            </Typography>
            {!isBackendDown && (
              <Chip
                label="Live Data"
                sx={{
                  backgroundColor: tenantColors.success,
                  color: 'white',
                  border: `1px solid ${tenantColors.success}`,
                }}
                size="small"
                variant="filled"
              />
            )}
          </Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={refreshing ? <CircularProgress size={14} /> : <RefreshIcon sx={{ fontSize: 16 }} />}
            onClick={handleRefresh}
            disabled={refreshing}
            sx={{
              borderColor: tenantColors.primary,
              color: tenantColors.primary,
              fontSize: '0.8rem',
              '&:hover': {
                borderColor: tenantColors.primaryDark,
                backgroundColor: tenantColors.hover,
              },
            }}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </Box>
      </Box>

      {/* Action Required Banner */}
      {alertIndicators && (
        <Box sx={{ ...pageSx, mb: 2.5, flexShrink: 0 }}>
          <ActionRequiredBanner
            alertIndicators={alertIndicators}
            userEmail={userInfo?.email}
          />
        </Box>
      )}

      {/* Hero KPIs */}
      <Box sx={{
        ...pageSx,
        mb: 3,
        p: { xs: 1.5, sm: 2 },
        backgroundColor: tenantColors.cardsContainerBackground,
        borderRadius: '12px',
        flexShrink: 0,
      }}>
        <DashboardSection
          title="Today's Snapshot"
          subtitle="Key metrics at a glance"
          userEmail={userInfo?.email}
        >
          <Box sx={{
            ...metricGridSx,
            gridTemplateColumns: {
              xs: 'repeat(2, 1fr)',
              sm: 'repeat(3, 1fr)',
              lg: 'repeat(5, 1fr)',
            },
          }}>
            <Card
              variant="hero"
              title={t('activeOrders')}
              content={todaysOrderCount.toString()}
              subtitle="Created today"
              icon={<AssignmentIcon />}
              userEmail={userInfo?.email}
              onClick={() => window.setActiveTab?.('Transport Order')}
            />
            <Card
              variant="hero"
              title="Scheduled Today"
              content={(deliveryMetrics?.scheduledForToday ?? 0).toString()}
              subtitle="Deliveries planned"
              icon={<LocalShippingIcon />}
              userEmail={userInfo?.email}
            />
            <Card
              variant="hero"
              title={t('vehicle')}
              content={`${vehicleActive}/${vehicles.totalVehicles || 0}`}
              subtitle={`${Math.round(vehicles.utilizationRate || 0)}% in use`}
              icon={<DirectionsCarIcon />}
              userEmail={userInfo?.email}
              onClick={() => window.setActiveTab?.('Vehicles')}
            />
            <Card
              variant="hero"
              title={t('drivers')}
              content={`${driverActive}/${drivers.totalDrivers || 0}`}
              subtitle={`${Math.round(drivers.utilizationRate || 0)}% active`}
              icon={<PersonIcon />}
              userEmail={userInfo?.email}
              onClick={() => window.setActiveTab?.('Driver')}
            />
            <Card
              variant="hero"
              title="Completion Rate"
              content={`${completionRate.toFixed(0)}%`}
              subtitle={`${performanceMetrics?.ordersCompletedToday ?? 0} completed today`}
              icon={<AssignmentIcon />}
              userEmail={userInfo?.email}
            />
          </Box>
        </DashboardSection>
      </Box>

      {/* Deliveries & Transport Jobs — combined */}
      {(deliveryMetrics || transportJobMetrics) && (
        <Box sx={{ ...pageSx, mb: 3, flexShrink: 0 }}>
          <DashboardSection
            title="Deliveries & Transport Jobs"
            subtitle="Upcoming deliveries and current job status"
            userEmail={userInfo?.email}
          >
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
              gap: { xs: 1.5, md: 2 },
            }}>
              {deliveryMetrics && (
                <MetricPanel
                  title="Upcoming Deliveries"
                  icon={<ScheduleIcon />}
                  userEmail={userInfo?.email}
                  items={[
                    { label: 'Next 24 Hours', value: deliveryMetrics.upcomingDeliveries24h || 0 },
                    { label: 'Next 7 Days', value: deliveryMetrics.upcomingDeliveries7Days || 0 },
                  ]}
                />
              )}
              {transportJobMetrics && (
                <MetricPanel
                  title="Job Status"
                  icon={<WorkIcon />}
                  userEmail={userInfo?.email}
                  items={[
                    { label: 'Total Jobs', value: transportJobMetrics.totalJobs || 0 },
                    { label: 'Active', value: transportJobMetrics.activeJobs || 0 },
                    { label: 'In Progress', value: transportJobMetrics.inProgressJobs || 0 },
                    { label: 'Pending', value: transportJobMetrics.pendingJobs || 0 },
                    { label: 'Completed Today', value: transportJobMetrics.completedJobsToday || 0 },
                  ]}
                />
              )}
            </Box>
          </DashboardSection>
        </Box>
      )}

      {/* Recent Orders — fills remaining viewport space */}
      <Box sx={{
        ...pageSx,
        mb: 3,
        flex: '1 1 auto',
        minHeight: { xs: 420, sm: 'calc(100dvh - 500px)' },
        display: 'flex',
        flexDirection: 'column',
      }}>
        <DashboardSection
          title={t('recentOrders')}
          subtitle="Latest transport orders across all branches"
          userEmail={userInfo?.email}
          fillHeight
        >
          <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <RecentOrdersTable
              userEmail={userInfo?.email}
              hideTitle
            />
          </Box>
        </DashboardSection>
      </Box>

      {/* Customers & Branches */}
      {(customerMetrics || performanceMetrics || (branchDistribution && branchDistribution.length > 0)) && (
        <Box sx={{ ...pageSx, mb: 3, flexShrink: 0 }}>
          <DashboardSection
            title="Customers & Branches"
            subtitle="Customer activity and branch distribution"
            userEmail={userInfo?.email}
          >
            <Box sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              gap: { xs: 1.5, md: 2 },
              alignItems: 'stretch',
            }}>
              <Box sx={{
                flex: { md: '1 1 55%' },
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(2, 1fr)',
                  sm: 'repeat(3, 1fr)',
                },
                gap: { xs: 1, sm: 1.25 },
              }}>
                {customerMetrics && (
                  <>
                    <Card
                      title="Total Customers"
                      content={(customerMetrics.totalUniqueCustomers || 0).toString()}
                      icon={<PeopleIcon sx={{ fontSize: 18 }} />}
                      userEmail={userInfo?.email}
                    />
                    <Card
                      title="Customers with Active Orders"
                      content={(customerMetrics.customersWithActiveOrders || 0).toString()}
                      icon={<PeopleIcon sx={{ fontSize: 18 }} />}
                      userEmail={userInfo?.email}
                    />
                  </>
                )}
                {performanceMetrics && (
                  <PerformanceMetricsCard
                    metrics={performanceMetrics}
                    userEmail={userInfo?.email}
                  />
                )}
              </Box>
              {branchDistribution && branchDistribution.length > 0 && (
                <Box sx={{ flex: { md: '1 1 45%' } }}>
                  <BranchDistributionTable
                    data={branchDistribution}
                    userEmail={userInfo?.email}
                  />
                </Box>
              )}
            </Box>
          </DashboardSection>
        </Box>
      )}

      {/* Analytics */}
      {(orderStatusChartData || priorityChartData || timeBasedStatsData) && (
        <Box sx={{ ...pageSx, mb: 3, flexShrink: 0 }}>
          <DashboardSection
            title="Analytics & Trends"
            subtitle="Order status, priority, and volume over time"
            userEmail={userInfo?.email}
            collapsible
            defaultExpanded={false}
          >
            <Box sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: { xs: 1.5, sm: 2 },
            }}>
              {orderStatusChartData && (
                <Box sx={{ flex: '1 1 280px', minWidth: '260px' }}>
                  <Chart
                    title="Order Status Breakdown"
                    data={orderStatusChartData}
                    type="pie"
                    userEmail={userInfo?.email}
                  />
                </Box>
              )}
              {priorityChartData && (
                <Box sx={{ flex: '1 1 280px', minWidth: '260px' }}>
                  <Chart
                    title="Priority Distribution"
                    data={priorityChartData}
                    type="doughnut"
                    userEmail={userInfo?.email}
                  />
                </Box>
              )}
              {timeBasedStatsData && (
                <Box sx={{ flex: '1 1 280px', minWidth: '260px' }}>
                  <Chart
                    title="Orders Created Over Time"
                    data={timeBasedStatsData}
                    type="bar"
                    userEmail={userInfo?.email}
                  />
                </Box>
              )}
            </Box>
          </DashboardSection>
        </Box>
      )}

      {/* Performance Charts - 3 Column Layout */}
      {/* <Box sx={{ 
        display: 'flex', 
        flexWrap: 'wrap', 
        gap: 2, 
        mt: 2,
        width: '100%',
        gridColumn: '1 / -1',
        '& > *': { 
          flex: { 
            xs: '1 1 100%', 
            md: '1 1 calc(33.333% - 16px)' 
          },
          minWidth: { xs: '100%', md: 'calc(33.333% - 16px)' }
        }
      }}> */}
        {/* Delivery Performance Chart */}
        {/* <Box sx={{ width: '100%' }}>
          <Chart 
            title={t("deliveryPerformance")} 
            data={deliveryPerformanceData} 
            type="line"
          />
        </Box> */}
        
        {/* Vehicle Utilization Chart */}
        {/* <Box sx={{ width: '100%' }}>
          <Chart 
            title={t("vehicleUtilization")} 
            data={vehicleUtilizationData} 
            type="bar"
          />
        </Box> */}

        {/* Driver Performance Chart */}
        {/* <Box sx={{ width: '100%' }}>
          <Chart 
            title={t("driverPerformance")} 
            data={driverPerformanceData} 
            type="bar"
          />
        </Box> */}
      {/* </Box> */}
      
      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleSnackbarClose} 
          severity={error ? 'error' : 'success'}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
      </Box>
    </MainContent>
  );
};

export default Dashboard;
