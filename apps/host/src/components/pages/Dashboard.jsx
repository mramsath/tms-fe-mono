import React, { useState, useEffect } from 'react';
import MainContent from '../main_content/MainContent';
import Card from '../main_content/Card';
import Chart from '../main_content/Chart';
import Table from '../main_content/Table';
import RecentOrdersTable from '../main_content/RecentOrdersTable';
import AlertBadge from '../main_content/AlertBadge';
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
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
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

  // const handleCreateOrder = () => {
  //   navigate('/transport-order/create');
  // };


  return (
    <MainContent scrollable={true}>
      {/* Backend Down Warning */}
      {isBackendDown && (
        <Box sx={{ 
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          mt: 0.5,
          px: { xs: 0.75, sm: 1, md: 1 },
          position: 'relative',
          zIndex: 1
        }}>
          <Alert severity="warning" sx={{ mb: 0.75 }}>
            Backend service is currently unavailable.
          </Alert>
        </Box>
      )}

      {/* Summary Cards */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: 0.75, 
        mt: 0.5,
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        px: { xs: 0.75, sm: 1, md: 1 }, 
        py: 0.75,
        backgroundColor: tenantColors.cardsContainerBackground,
        borderRadius: '8px',
        transition: 'all 0.3s ease',
        overflow: 'hidden',
        position: 'relative',
        zIndex: 1
      }}>
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          mb: 0.25,
          flexWrap: { xs: 'wrap', sm: 'nowrap' },
          gap: { xs: 0.5, sm: 0 }
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, flexWrap: 'wrap' }}>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 600,
                color: tenantColors.textPrimary,
                transition: 'color 0.3s ease',
                fontSize: { xs: '0.875rem', sm: '1rem' }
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
                  transition: 'all 0.3s ease'
                }}
                size="small" 
                variant="filled"
              />
            )}
            {/* <Chip 
              label="Mixed Data" 
              sx={{ 
                backgroundColor: tenantColors.info,
                color: 'white',
                border: `1px solid ${tenantColors.info}`,
                transition: 'all 0.3s ease'
              }}
              size="small" 
              variant="filled"
              title="Some metrics use real API data, others use sample data"
            /> */}
          </Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={refreshing ? <CircularProgress size={12} /> : <RefreshIcon sx={{ fontSize: 14 }} />}
            onClick={handleRefresh}
            disabled={refreshing}
            sx={{ 
              minWidth: { xs: '70px', sm: '80px' },
              borderColor: tenantColors.primary,
              color: tenantColors.primary,
              fontSize: { xs: '0.65rem', sm: '0.75rem' },
              py: 0.25,
              px: 1,
              '&:hover': {
                borderColor: tenantColors.primaryDark,
                backgroundColor: tenantColors.hover,
              },
              transition: 'all 0.3s ease'
            }}
          >
            {refreshing ? '...' : 'Refresh'}
          </Button>
        </Box>
        <Box sx={{ 
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            sm: 'repeat(3, 1fr)',
            md: 'repeat(6, 1fr)',
            lg: 'repeat(6, 1fr)'
          },
          gap: { 
            xs: 0.5, 
            sm: 0.75, 
            md: 0.75,
            lg: 1
          },
          width: '100%',
          boxSizing: 'border-box'
        }}>
          {/* Today's Orders Card */}
          <Card 
            title={t("activeOrders")} 
            content={todaysOrderCount.toString()} 
            icon={<AssignmentIcon sx={{ fontSize: 20 }} />}
            trend={todaysOrderCount > 20 ? 'up' : 'down'}
            trendValue={`${Math.abs(todaysOrderCount - 20)}%`}
            userEmail={userInfo?.email}
            onClick={() => {
              window.setActiveTab?.('Transport Order');
            }}
          />
          
          {/* Vehicle Card */}
          <Card 
            title={t("vehicle")} 
            content={`${vehicles.activeVehicles || vehicles.availableVehicles}/${vehicles.totalVehicles}`} 
            icon={<DirectionsCarIcon sx={{ fontSize: 20 }} />}
            trend={vehicles.activeVehicles > vehicles.totalVehicles * 0.6 ? 'up' : 'down'}
            trendValue={`${Math.round(vehicles.utilizationRate)}%`}
            userEmail={userInfo?.email}
            onClick={() => {
              window.setActiveTab?.('Vehicles');
            }}
          />
          
          {/* Drivers Card */}
          <Card 
            title={t("drivers")} 
            content={`${drivers.activeDrivers || drivers.availableDrivers}/${drivers.totalDrivers}`} 
            icon={<PersonIcon sx={{ fontSize: 20 }} />}
            trend={drivers.activeDrivers > drivers.totalDrivers * 0.6 ? 'up' : 'down'}
            trendValue={`${Math.round(drivers.utilizationRate)}%`}
            userEmail={userInfo?.email}
            onClick={() => {
              window.setActiveTab?.('Driver');
            }}
          />
          
          {/* Alert Indicators - Overdue Orders */}
          {alertIndicators && (
            <AlertBadge
              label="Overdue Orders"
              count={alertIndicators.overdueOrdersCount || 0}
              severity="error"
              userEmail={userInfo?.email}
            />
          )}
          
          {/* Alert Indicators - High Priority Pending */}
          {alertIndicators && (
            <AlertBadge
              label="High Priority Pending"
              count={alertIndicators.highPriorityPendingCount || 0}
              severity="warning"
              userEmail={userInfo?.email}
            />
          )}
          
          {/* Alert Indicators - Requiring Attention */}
          {alertIndicators && (
            <AlertBadge
              label="Requiring Attention"
              count={alertIndicators.ordersRequiringAttention || 0}
              severity="info"
              userEmail={userInfo?.email}
            />
          )}
        </Box>
      </Box>

      {/* Delivery Metrics and Transport Job Metrics - Same Row */}
      <Box sx={{ 
        width: '100%', 
        maxWidth: '100%',
        boxSizing: 'border-box',
        mt: 0.75,
        px: { xs: 0.75, sm: 1, md: 1 },
        position: 'relative',
        zIndex: 1
      }}>
        <Box sx={{ 
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 0.5, sm: 1 },
          width: '100%',
          boxSizing: 'border-box',
          alignItems: 'flex-start'
        }}>
          {/* Delivery Metrics - Left Side */}
          {deliveryMetrics && (
            <Box sx={{ 
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
              gap: { xs: 0.5, sm: 0.5 },
              flex: { sm: '1 1 50%' },
              width: { xs: '100%', sm: 'auto' }
            }}>
              <Card
                title="Upcoming (24h)"
                content={(deliveryMetrics.upcomingDeliveries24h || 0).toString()}
                icon={<ScheduleIcon sx={{ fontSize: 14 }} />}
                userEmail={userInfo?.email}
              />
              <Card
                title="Upcoming (7 Days)"
                content={(deliveryMetrics.upcomingDeliveries7Days || 0).toString()}
                icon={<ScheduleIcon sx={{ fontSize: 14 }} />}
                userEmail={userInfo?.email}
              />
              <Card
                title="Scheduled Today"
                content={(deliveryMetrics.scheduledForToday || 0).toString()}
                icon={<LocalShippingIcon sx={{ fontSize: 14 }} />}
                userEmail={userInfo?.email}
              />
              <Card
                title="Scheduled This Week"
                content={(deliveryMetrics.scheduledForThisWeek || 0).toString()}
                icon={<LocalShippingIcon sx={{ fontSize: 14 }} />}
                userEmail={userInfo?.email}
              />
            </Box>
          )}

          {/* Transport Job Metrics - Right Side */}
          {transportJobMetrics && (
            <Box sx={{ 
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(5, 1fr)' },
              gap: { xs: 0.5, sm: 0.5 },
              flex: { sm: '1 1 50%' },
              width: { xs: '100%', sm: 'auto' },
              justifyContent: 'flex-end'
            }}>
              <Card
                title="Total Jobs"
                content={(transportJobMetrics.totalJobs || 0).toString()}
                icon={<WorkIcon sx={{ fontSize: 14 }} />}
                userEmail={userInfo?.email}
              />
              <Card
                title="Active Jobs"
                content={(transportJobMetrics.activeJobs || 0).toString()}
                icon={<WorkIcon sx={{ fontSize: 14 }} />}
                userEmail={userInfo?.email}
              />
              <Card
                title="Completed Today"
                content={(transportJobMetrics.completedJobsToday || 0).toString()}
                icon={<WorkIcon sx={{ fontSize: 14 }} />}
                userEmail={userInfo?.email}
              />
              <Card
                title="Pending Jobs"
                content={(transportJobMetrics.pendingJobs || 0).toString()}
                icon={<WorkIcon sx={{ fontSize: 14 }} />}
                userEmail={userInfo?.email}
              />
              <Card
                title="In Progress"
                content={(transportJobMetrics.inProgressJobs || 0).toString()}
                icon={<WorkIcon sx={{ fontSize: 14 }} />}
            userEmail={userInfo?.email}
              />
            </Box>
          )}
        </Box>
      </Box>

      {(customerMetrics || performanceMetrics || (branchDistribution && branchDistribution.length > 0)) && (
        <Box sx={{ 
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          mt: 0.75,
          px: { xs: 0.75, sm: 1, md: 1 },
          position: 'relative',
          zIndex: 1
        }}>
          <Box sx={{ 
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: { xs: 0.75, md: 1 },
            width: '100%',
            boxSizing: 'border-box',
            alignItems: 'stretch'
          }}>
            <Box sx={{ 
              flex: { md: '1 1 55%' },
              width: '100%',
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, 1fr)',
                sm: 'repeat(3, 1fr)',
                md: 'repeat(3, 1fr)'
              },
              gap: { xs: 0.5, sm: 0.75, md: 0.75 }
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
              <Box sx={{ flex: { md: '1 1 45%' }, width: '100%' }}>
                <BranchDistributionTable
                  data={branchDistribution}
                  userEmail={userInfo?.email}
                />
              </Box>
            )}
          </Box>
        </Box>
      )}

      {/* Recent Orders Table - Full Width */}
      <Box sx={{ 
        width: '100%', 
        maxWidth: '100%',
        boxSizing: 'border-box',
        mt: 0.75,
        px: { 
          xs: 0.75, 
          sm: 1, 
          md: 1,
          lg: 1 
        },
        py: 0.75,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        zIndex: 1,
        height: '300px',
        minHeight: '300px',
        maxHeight: '300px'
      }}>
        <RecentOrdersTable 
          userEmail={userInfo?.email}
          title={t("recentOrders")}
        />
      </Box>

      {(orderStatusChartData || priorityChartData || timeBasedStatsData) && (
        <Box sx={{ 
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          mt: 0.75,
          px: { xs: 0.75, sm: 1, md: 1 },
          position: 'relative',
          zIndex: 1
        }}>
          <Box sx={{ 
            display: 'flex',
            flexWrap: 'wrap',
            gap: { xs: 0.75, sm: 1 },
            width: '100%',
            boxSizing: 'border-box'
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
    </MainContent>
  );
};

export default Dashboard;
