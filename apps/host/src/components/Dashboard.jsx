import React, { useState, useEffect } from 'react';
import MainFrame from './MainFrame';
import MainContent from './main_content/MainContent';
import Card from './main_content/Card';
import Chart from './main_content/Chart';
import Table from './main_content/Table';
import RecentOrdersTable from './main_content/RecentOrdersTable';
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
import { getDashboardData } from '../services/DashboardService';
import { getTenantColors, PageLoader, LoadingOverlay } from '@tms/shared';

const Dashboard = ({ userInfo }) => {
  const tenantColors = getTenantColors(userInfo?.email);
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
          height="400px"
          variant="dotted-circle"
          size={60}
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
  const { summary, vehicles, drivers, performance, notifications } = dashboardData;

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

  // const handleCreateOrder = () => {
  //   navigate('/transport-order/create');
  // };


  return (
    <MainContent scrollable={false}>
      {/* Summary Cards */}
      <Box sx={{ 
        gridArea: 'notifications', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: 1.5, 
        mt: 1,
        px: { xs: 1.5, sm: 2, md: 2.5 }, // Reduced horizontal padding
        py: 1.5, // Reduced vertical padding
        backgroundColor: tenantColors.cardsContainerBackground,
        borderRadius: '16px',
        transition: 'all 0.3s ease'
      }}>
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          mb: 0.5
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography 
              variant="h5" 
              sx={{ 
                fontWeight: 600,
                color: tenantColors.textPrimary,
                transition: 'color 0.3s ease'
              }}
            >
              Dashboard Overview
            </Typography>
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
            startIcon={refreshing ? <CircularProgress size={16} /> : <RefreshIcon />}
            onClick={handleRefresh}
            disabled={refreshing}
            sx={{ 
              minWidth: '120px',
              borderColor: tenantColors.primary,
              color: tenantColors.primary,
              '&:hover': {
                borderColor: tenantColors.primaryDark,
                backgroundColor: tenantColors.hover,
              },
              transition: 'all 0.3s ease'
            }}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </Box>
        <Box sx={{ 
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr', // 1 column on mobile
            sm: 'repeat(2, 1fr)', // 2 columns on small screens
            md: isTabletLandscape ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)', // 2 columns on tablet landscape, 3 on tablet portrait
            lg: 'repeat(3, 1fr)' // 4 columns on large screens
          },
          gap: { 
            xs: 1.5, 
            sm: 2, 
            md: 2.5,
            lg: 5
          },
        }}>
          {/* Active Orders Card */}
          <Card 
            title={t("activeOrders")} 
            content={summary.activeOrders.toString()} 
            icon={<AssignmentIcon sx={{ fontSize: isTabletLandscape ? 32 : 40 }} />}
            trend={summary.activeOrders > 20 ? 'up' : 'down'}
            trendValue={`${Math.abs(summary.activeOrders - 20)}%`}
            userEmail={userInfo?.email}
          />
          
          {/* Vehicle Card */}
          <Card 
            title={t("vehicle")} 
            content={`${vehicles.availableVehicles}/${vehicles.totalVehicles}`} 
            icon={<DirectionsCarIcon sx={{ fontSize: isTabletLandscape ? 32 : 40 }} />}
            trend={vehicles.availableVehicles > vehicles.totalVehicles * 0.6 ? 'up' : 'down'}
            trendValue={`${Math.round(vehicles.utilizationRate)}%`}
            userEmail={userInfo?.email}
          />
          
          {/* Drivers Card */}
          <Card 
            title={t("drivers")} 
            content={`${drivers.availableDrivers}/${drivers.totalDrivers}`} 
            icon={<PersonIcon sx={{ fontSize: isTabletLandscape ? 32 : 40 }} />}
            trend={drivers.availableDrivers > drivers.totalDrivers * 0.6 ? 'up' : 'down'}
            trendValue={`${Math.round(drivers.utilizationRate)}%`}
            userEmail={userInfo?.email}
          />
          
          {/* On-time Delivery Card */}
          {/* <Card 
            title={t("onTimeDelivery")} 
            content={`${performance.onTimeDelivery}%`} 
            icon={<LocalShippingIcon sx={{ fontSize: isTabletLandscape ? 32 : 40 }} />}
            trend={performance.onTimeDelivery > 90 ? 'up' : 'down'}
            trendValue={`${Math.abs(performance.onTimeDelivery - 90)}%`}
            userEmail={userInfo?.email}
          /> */}
        </Box>
      </Box>

      {/* Recent Orders Table - Full Width */}
      <Box sx={{ 
        width: '100%', 
        mt: 1.5, // Reduced top margin
        gridColumn: '1 / -1', // This ensures it spans the full width
        px: { 
          xs: 1.5, 
          sm: 2, 
          md: isTabletLandscape ? 1.5 : 2.5, // Reduced padding on tablet landscape
          lg: 2.5 
        },
        py: 1.5, // Reduced vertical padding
        // Prevent page scrolling by containing the table
        overflow: 'hidden',
        // Set a maximum height to fit within viewport - adjust for tablet landscape
        maxHeight: isTabletLandscape ? 'calc(100vh - 180px)' : 'calc(100vh - 200px)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <RecentOrdersTable 
          userEmail={userInfo?.email}
          title={t("recentOrders")}
        />
      </Box>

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