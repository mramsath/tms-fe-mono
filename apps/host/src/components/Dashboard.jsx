import React, { useState } from 'react';
import MainFrame from './MainFrame';
import MainContent from './main_content/MainContent';
import Card from './main_content/Card';
import Chart from './main_content/Chart';
import Table from './main_content/Table';
import Notifications from './main_content/Notifications';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Box, Typography, Button } from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PersonIcon from '@mui/icons-material/Person';
import AssignmentIcon from '@mui/icons-material/Assignment';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

const Dashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Sample data - in a real app, this would come from API calls
  const transportStats = {
    activeOrders: 24,
    pendingOrders: 12,
    completedOrders: 156,
    totalVehicles: 18,
    availableVehicles: 12,
    totalDrivers: 22,
    availableDrivers: 15,
    onTimeDelivery: 92,
    delayedDelivery: 8
  };

  const notifications = [
    'New transport order #TO-2023-042 created',
    'Vehicle VH-001 is due for maintenance',
    'Driver John Doe completed delivery #TO-2023-038',
    'Route optimization completed for 5 pending orders'
  ];

  const recentOrders = [
    { id: 'TO-2023-042', customer: 'ABC Logistics', status: 'In Progress', vehicle: 'VH-003', driver: 'John Doe', eta: '2 hours' },
    { id: 'TO-2023-041', customer: 'XYZ Corporation', status: 'Pending', vehicle: '-', driver: '-', eta: 'Not assigned' },
    { id: 'TO-2023-040', customer: 'Global Trading', status: 'Completed', vehicle: 'VH-001', driver: 'Jane Smith', eta: 'Completed' },
    { id: 'TO-2023-039', customer: 'Local Distributors', status: 'In Progress', vehicle: 'VH-002', driver: 'Mike Johnson', eta: '4 hours' },
    { id: 'TO-2023-038', customer: 'Regional Suppliers', status: 'Completed', vehicle: 'VH-004', driver: 'Sarah Williams', eta: 'Completed' }
  ];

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

  const handleCreateOrder = () => {
    navigate('/transport-order/create');
  };

  return (
    <MainContent>
      {/* Summary Cards */}
      <Box sx={{ 
        gridArea: 'notifications', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: 1.5, 
        mt: 1,
        px: { xs: 1.5, sm: 2, md: 2.5 }, // Reduced horizontal padding
        py: 1.5 // Reduced vertical padding
      }}>
        <Typography 
          variant="h5" 
          sx={{ 
            fontWeight: 600,
            color: 'text.primary',
            mb: 0.5 // Reduced margin bottom
          }}
        >
          Dashboard Overview
        </Typography>
        <Box sx={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: { xs: 1.5, sm: 2, md: 2.5 }, // Reduced responsive gap
          '& > *': { 
            flex: { 
              xs: '1 1 100%', // Full width on mobile
              sm: '1 1 calc(50% - 8px)', // 2 columns on small screens - reduced gap
              md: '1 1 calc(33.333% - 12px)', // 3 columns on medium screens - reduced gap
              lg: '1 1 calc(25% - 15px)' // 4 columns on large screens - reduced gap
            },
            minWidth: { xs: '100%', sm: 'calc(50% - 8px)', md: 'calc(33.333% - 12px)', lg: 'calc(25% - 15px)' }
          }
        }}>
          {/* Active Orders Card */}
          <Card 
            title={t("activeOrders")} 
            content={transportStats.activeOrders.toString()} 
            icon={<AssignmentIcon sx={{ fontSize: 40, color: '#1e3a8a' }} />}
            trend={transportStats.activeOrders > 20 ? 'up' : 'down'}
            trendValue={`${Math.abs(transportStats.activeOrders - 20)}%`}
          />
          
          {/* Available Vehicles Card */}
          <Card 
            title={t("availableVehicles")} 
            content={`${transportStats.availableVehicles}/${transportStats.totalVehicles}`} 
            icon={<DirectionsCarIcon sx={{ fontSize: 40, color: '#1e3a8a' }} />}
            trend={transportStats.availableVehicles > transportStats.totalVehicles * 0.6 ? 'up' : 'down'}
            trendValue={`${Math.round((transportStats.availableVehicles / transportStats.totalVehicles) * 100)}%`}
          />
          
          {/* Available Drivers Card */}
          <Card 
            title={t("availableDrivers")} 
            content={`${transportStats.availableDrivers}/${transportStats.totalDrivers}`} 
            icon={<PersonIcon sx={{ fontSize: 40, color: '#1e3a8a' }} />}
            trend={transportStats.availableDrivers > transportStats.totalDrivers * 0.6 ? 'up' : 'down'}
            trendValue={`${Math.round((transportStats.availableDrivers / transportStats.totalDrivers) * 100)}%`}
          />
          
          {/* On-time Delivery Card */}
          <Card 
            title={t("onTimeDelivery")} 
            content={`${transportStats.onTimeDelivery}%`} 
            icon={<LocalShippingIcon sx={{ fontSize: 40, color: '#1e3a8a' }} />}
            trend={transportStats.onTimeDelivery > 90 ? 'up' : 'down'}
            trendValue={`${Math.abs(transportStats.onTimeDelivery - 90)}%`}
          />
        </Box>
      </Box>

      {/* Recent Orders Table - Full Width */}
      <Box sx={{ 
        width: '100%', 
        mt: 1.5, // Reduced top margin
        gridColumn: '1 / -1', // This ensures it spans the full width
        px: { xs: 1.5, sm: 2, md: 2.5 }, // Reduced responsive horizontal padding
        py: 1.5, // Reduced vertical padding
        // Add responsive container styling
        overflow: 'hidden'
      }}>
        <Box sx={{
          // Add a subtle background and border radius for better visual separation
          backgroundColor: 'background.paper',
          borderRadius: 2,
          p: { xs: 1.5, sm: 2 }, // Reduced inner padding for the table container
          boxShadow: 1, // Subtle shadow
          border: '1px solid',
          borderColor: 'divider'
        }}>
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            mb: 1.5, // Reduced margin bottom
            flexWrap: 'wrap',
            gap: 1.5 // Reduced gap
          }}>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 600,
                color: 'text.primary'
              }}
            >
              {t("recentOrders")}
            </Typography>
            <Button 
              variant="contained" 
              color="primary" 
              startIcon={<AssignmentIcon />}
              onClick={handleCreateOrder}
              sx={{
                minWidth: 'auto',
                px: 1.5, // Reduced horizontal padding
                py: 0.75 // Reduced vertical padding
              }}
            >
              {t("createOrder")}
            </Button>
          </Box>
          <Table 
            columns={[
              { field: 'id', headerName: t("orderId") },
              { field: 'customer', headerName: t("customer") },
              { field: 'status', headerName: t("status") },
              { field: 'vehicle', headerName: t("vehicle") },
              { field: 'driver', headerName: t("driver") },
              { field: 'eta', headerName: t("eta") }
            ]}
            rows={recentOrders}
          />
        </Box>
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
    </MainContent>
  );
};

export default Dashboard;