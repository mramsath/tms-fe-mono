import React, { useState, useEffect } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Chip,
  LinearProgress,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Alert,
  Button,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  LocalShipping as LocalShippingIcon,
  LocationOn as LocationOnIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { StatusIndicators, SnackbarComponentMUI } from '@tms/shared';

const TransportJobStatusPage = () => {
  const [transportJobs, setTransportJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const jobStatuses = [
    { status: 'All', count: 12 },
    { status: 'On-Route', count: 4 },
    { status: 'Dispatched', count: 6 },
    { status: 'Delayed', count: 2 },
    { status: 'Not Started', count: 6 },
    { status: 'Critical', count: 0 },
  ];

  useEffect(() => {
    const mockTransportJobs = [
      {
        id: 1,
        vehicle: 'WPL 1234',
        vehicleType: 'Heavy Truck',
        route: 'Chatham Street',
        destination: 'Slave Island',
        progress: 60,
        currentSteps: 3,
        totalSteps: 5,
        currentLocation: 'Kolonnawa',
        driver: {
          name: 'N.M Ramesh',
          avatar: null,
        },
        status: 'Delayed',
        routeType: 'Express',
      },
      {
        id: 2,
        vehicle: 'WPL 5678',
        vehicleType: 'Heavy Truck',
        route: 'Galle Road',
        destination: 'Mount Lavinia',
        progress: 80,
        currentSteps: 4,
        totalSteps: 5,
        currentLocation: 'Dehiwala',
        driver: {
          name: 'K.S Silva',
          avatar: null,
        },
        status: 'On-Route',
        routeType: 'Standard',
      },
      {
        id: 3,
        vehicle: 'WPL 9012',
        vehicleType: 'Heavy Truck',
        route: 'Kandy Road',
        destination: 'Kandy',
        progress: 20,
        currentSteps: 1,
        totalSteps: 5,
        currentLocation: 'Kadawatha',
        driver: {
          name: 'P.L Fernando',
          avatar: null,
        },
        status: 'Dispatched',
        routeType: 'Express',
      },
      {
        id: 4,
        vehicle: 'WPL 3456',
        vehicleType: 'Medium Truck',
        route: 'Negombo Road',
        destination: 'Negombo',
        progress: 0,
        currentSteps: 0,
        totalSteps: 4,
        currentLocation: 'Not Started',
        driver: {
          name: 'A.B Perera',
          avatar: null,
        },
        status: 'Not Started',
        routeType: 'Standard',
      },
      {
        id: 5,
        vehicle: 'WPL 7890',
        vehicleType: 'Heavy Truck',
        route: 'Colombo-Galle',
        destination: 'Galle',
        progress: 45,
        currentSteps: 2,
        totalSteps: 6,
        currentLocation: 'Panadura',
        driver: {
          name: 'M.D Gamage',
          avatar: null,
        },
        status: 'On-Route',
        routeType: 'Express',
      },
      {
        id: 6,
        vehicle: 'WPL 2468',
        vehicleType: 'Medium Truck',
        route: 'Kurunegala Road',
        destination: 'Kurunegala',
        progress: 90,
        currentSteps: 5,
        totalSteps: 5,
        currentLocation: 'Kurunegala',
        driver: {
          name: 'S.P Wijesinghe',
          avatar: null,
        },
        status: 'Delayed',
        routeType: 'Standard',
      },
    ];

    const fetchTransportJobs = async () => {
      try {
        setLoading(true);
        // For now using mock data, but you can replace with API call
        // const response = await getAllTransportJobs();
        // setTransportJobs(response.content || []);
        
        // Simulate API delay
        setTimeout(() => {
          setTransportJobs(mockTransportJobs);
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching transport jobs:', error);
        setError('Failed to fetch transport jobs');
        setLoading(false);
      }
    };

    fetchTransportJobs();
  }, []);

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
    // Filter logic can be implemented here
  };

  const handleMenuClick = (event, job) => {
    setAnchorEl(event.currentTarget);
    setSelectedJob(job);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedJob(null);
  };

  const handleAction = (action) => {
    if (selectedJob) {
      setSnackbar({
        open: true,
        message: `${action} action performed on job ${selectedJob.id}`,
        severity: 'success',
      });
    }
    handleMenuClose();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'On-Route':
        return { backgroundColor: '#E3F2FD', color: '#1976D2' };
      case 'Dispatched':
        return { backgroundColor: '#E8F5E9', color: '#388E3C' };
      case 'Delayed':
        return { backgroundColor: '#FFF3E0', color: '#F57C00' };
      case 'Not Started':
        return { backgroundColor: '#F3E5F5', color: '#7B1FA2' };
      case 'Critical':
        return { backgroundColor: '#FFEBEE', color: '#D32F2F' };
      default:
        return { backgroundColor: '#F5F5F5', color: '#666666' };
    }
  };

  const getRouteTypeColor = (routeType) => {
    switch (routeType) {
      case 'Express':
        return { backgroundColor: '#E8F5E9', color: '#388E3C' };
      case 'Standard':
        return { backgroundColor: '#E3F2FD', color: '#1976D2' };
      default:
        return { backgroundColor: '#F5F5F5', color: '#666666' };
    }
  };

  const filteredJobs = selectedStatus === 'All' 
    ? transportJobs 
    : transportJobs.filter(job => job.status === selectedStatus);

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Loading transport job status...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, backgroundColor: '#f7f7f7', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
          Transport Jobs Status
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Monday, August 22nd 2025 • {filteredJobs.length} active jobs
        </Typography>
      </Box>

      {/* Status Filters */}
      <Box sx={{ mb: 3 }}>
        <StatusIndicators
          statuses={jobStatuses}
          selectedStatus={selectedStatus}
          handleStatusClick={handleStatusClick}
        />
      </Box>

      {/* Alert */}
      {transportJobs.some(job => job.status === 'Delayed') && (
        <Alert 
          severity="warning" 
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small">
              View Details
            </Button>
          }
        >
          2 vehicles delayed • 1 vehicle need attention
        </Alert>
      )}

      {/* Jobs Table */}
      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#fafafa' }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Vehicle</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Route</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Progress</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Current Location</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Driver</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredJobs.map((job) => (
              <TableRow key={job.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocalShippingIcon sx={{ color: '#053E7F' }} />
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                        {job.vehicle}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {job.vehicleType}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ transform: 'rotate(180deg)' }}>
                      ↺
                    </Box>
                    <Box>
                      <Typography variant="subtitle2">
                        {job.route}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                          {job.destination}
                        </Typography>
                        <Chip
                          label={job.routeType}
                          size="small"
                          variant="outlined"
                          sx={{
                            ...getRouteTypeColor(job.routeType),
                            fontSize: '0.6rem',
                            height: '16px',
                          }}
                        />
                      </Box>
                    </Box>
                  </Box>
                </TableCell>
                
                <TableCell>
                  <Box sx={{ width: '100%', maxWidth: 120 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="caption">{job.progress}%</Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={job.progress}
                      sx={{
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: '#e0e0e0',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: job.status === 'Delayed' ? '#F57C00' : '#1976D2',
                        },
                      }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {job.currentSteps} of {job.totalSteps} stops
                    </Typography>
                  </Box>
                </TableCell>
                
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocationOnIcon sx={{ color: '#F57C00', fontSize: 16 }} />
                    <Typography variant="body2">
                      {job.currentLocation}
                    </Typography>
                  </Box>
                </TableCell>
                
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>
                      {job.driver.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                    <Typography variant="body2">
                      {job.driver.name}
                    </Typography>
                  </Box>
                </TableCell>
                
                <TableCell>
                  <Chip
                    label={job.status}
                    size="small"
                    sx={{
                      ...getStatusColor(job.status),
                      fontWeight: 'medium',
                    }}
                  />
                </TableCell>
                
                <TableCell>
                  <IconButton
                    size="small"
                    onClick={(event) => handleMenuClick(event, job)}
                  >
                    <MoreVertIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleAction('View')}>
          <VisibilityIcon sx={{ mr: 1, fontSize: 16 }} />
          View Details
        </MenuItem>
        <MenuItem onClick={() => handleAction('Edit')}>
          <EditIcon sx={{ mr: 1, fontSize: 16 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={() => handleAction('Delete')}>
          <DeleteIcon sx={{ mr: 1, fontSize: 16 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Snackbar */}
      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default TransportJobStatusPage;
