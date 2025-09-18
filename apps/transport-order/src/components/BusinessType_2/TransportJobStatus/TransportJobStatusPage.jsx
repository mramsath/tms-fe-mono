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
  TextField,
  InputAdornment,
  FormControl,
  Select,
  MenuItem as SelectMenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Stack,
  Drawer,
  Tooltip,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  MoreVert as MoreVertIcon,
  LocalShipping as LocalShippingIcon,
  LocationOn as LocationOnIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  Delete as DeleteIcon,
  ViewList as ViewListIcon,
  ViewModule as ViewModuleIcon,
  Download as DownloadIcon,
  Search as SearchIcon,
  InfoOutlined as InfoOutlinedIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import LoadScreen from './LoadScreen';
import { SnackbarComponentMUI } from '@tms/shared';
import { getAllVehicles, getAllCustomers } from '../../../services/TransportOrderService';
import { getAllTransportJobsByFilter } from '../../../services/TransportJobService';

const TransportJobStatusPage = () => {
  const [transportJobs, setTransportJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [viewMode, setViewMode] = useState('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [globalFilters, setGlobalFilters] = useState({
    branch: 'All Branches',
    vehicle: 'All Vehicles',
    status: 'All Status',
    date: new Date(),
  });
  const [vehicles, setVehicles] = useState([]); // loaded from API
  const [selectedVehicleId, setSelectedVehicleId] = useState('ALL');
  const [branches, setBranches] = useState([]);
  const [selectedBranchId, setSelectedBranchId] = useState('ALL');
  const [showLoad, setShowLoad] = useState(false);
  const [loadJob, setLoadJob] = useState(null);

  const getStatusCounts = () => {
    const counts = {
      'On-Route': 0,
      'Dispatched': 0,
      'Delayed': 0,
      'Not Started': 0,
      'Critical': 0,
    };
    
    transportJobs.forEach(job => {
      if (counts[job.status] !== undefined) {
        counts[job.status]++;
      }
    });
    
    return [
      { status: 'All', count: transportJobs.length, color: '#666666' },
      { status: 'On-Route', count: counts['On-Route'], color: '#1976D2' },
      { status: 'Dispatched', count: counts['Dispatched'], color: '#388E3C' },
      { status: 'Delayed', count: counts['Delayed'], color: '#F57C00' },
      { status: 'Not Started', count: counts['Not Started'], color: '#7B1FA2' },
      { status: 'Critical', count: counts['Critical'], color: '#D32F2F' },
    ];
  };

  const jobStatuses = getStatusCounts();

  const statusLegend = [
    { label: 'On-Route', color: '#1976D2' },
    { label: 'Dispatched', color: '#388E3C' },
    { label: 'Delayed', color: '#F57C00' },
    { label: 'Not Started', color: '#7B1FA2' },
    { label: 'Critical', color: '#D32F2F' },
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
      // Additional data to match the design
      ...Array.from({ length: 6 }, (_, i) => ({
        id: 7 + i,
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
      })),
    ];

    const fetchTransportJobs = async () => {
      try {
        setLoading(true);
        const params = { page: 0, size: 20 };
        const filterPayload = {};
        if (selectedVehicleId && selectedVehicleId !== 'ALL') {
          filterPayload.vehicleId = selectedVehicleId;
        }
        if (selectedBranchId && selectedBranchId !== 'ALL') {
          filterPayload.branchIDs = [selectedBranchId];
        }
        const response = await getAllTransportJobsByFilter(filterPayload, params);
        const content = response.data || [];
        // Map API fields to UI model
        const mapped = content.map(job => ({
          id: job.id,
          vehicle: job.vehicleRegistration || job.vehicleName || '-',
          vehicleType: job.vehicleType || 'Truck',
          route: job.routeName || '-',
          destination: job.endLocation || '-',
          progress: 0,
          currentSteps: 0,
          totalSteps: 0,
          currentLocation: job.startLocation || '-',
          driver: { name: job.driverName || '-', avatar: null },
          status: job.transportJobStatus || 'PENDING',
          routeType: 'Standard',
        }));
        setTransportJobs(mapped);
      } catch (error) {
        console.error('Error fetching transport jobs:', error);
        setError('Failed to fetch transport jobs');
      } finally {
        setLoading(false);
      }
    };

    const fetchVehicles = async () => {
      try {
        const res = await getAllVehicles({ page: 0, size: 1000 });
        const list = res.content || [];
        setVehicles(list);
      } catch (e) {
        console.error('Error fetching vehicles:', e);
        setVehicles([]);
      }
    };

    const fetchBranches = async () => {
      try {
        const res = await getAllCustomers({ page: 0, size: 1000 });
        const customersList = res.content || [];
        const allBranches = [];
        customersList.forEach(customer => {
          if (customer.branchLocations && Array.isArray(customer.branchLocations)) {
            customer.branchLocations.forEach(branch => {
              if (branch && branch.id && branch.branchName) {
                allBranches.push({ id: branch.id, branchName: branch.branchName });
              }
            });
          }
        });
        // dedupe by id
        const unique = allBranches.filter((b, i, self) => i === self.findIndex(x => x.id === b.id));
        setBranches(unique);
      } catch (e) {
        console.error('Error fetching branches:', e);
        setBranches([]);
      }
    };

    fetchVehicles();
    fetchBranches();
    fetchTransportJobs();
  }, [selectedVehicleId, selectedBranchId]);

  const openDetails = (job) => {
    setSelectedJob(job);
    setDetailsOpen(true);
  };

  const closeDetails = () => {
    setDetailsOpen(false);
  };

  const formatDrawerDate = (date) => {
    try {
      const d = date instanceof Date ? date : new Date(date);
      return d.toLocaleDateString(undefined, {
        weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
      });
    } catch {
      return '';
    }
  };

  const formatSelectedDate = (date) => {
    try {
      const d = date instanceof Date ? date : new Date(date);
      return d.toLocaleDateString(undefined, {
        weekday: 'long', 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric'
      });
    } catch {
      return '';
    }
  };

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

  const handleViewModeChange = (event, newMode) => {
    if (newMode !== null) {
      setViewMode(newMode);
    }
  };

  const handleExport = () => {
    setSnackbar({
      open: true,
      message: 'Export functionality will be implemented here',
      severity: 'info',
    });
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
    ? transportJobs.filter(job => 
        !searchQuery || 
        job.vehicle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.driver.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.route.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.currentLocation.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : transportJobs.filter(job => 
        job.status === selectedStatus &&
        (!searchQuery || 
         job.vehicle.toLowerCase().includes(searchQuery.toLowerCase()) ||
         job.driver.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
         job.route.toLowerCase().includes(searchQuery.toLowerCase()) ||
         job.currentLocation.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (showLoad) {
    return (
      <LoadScreen onBack={() => setShowLoad(false)} job={loadJob} />
    );
  }

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '90vh',
      overflow: 'hidden',
      backgroundColor: '#f7f7f7'
    }}>
      <Box sx={{ p: 3 }}>
      {/* Header with Controls on same line */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start', 
        mb: 1,
        flexWrap: 'wrap',
        gap: 2
      }}>
        {/* Header Left Side */}
        <Box>
          <Typography variant="h5" 
            sx={{ 
              fontWeight: 600,
              color: 'text.primary'
            }}>
            Transport Jobs Status
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            {formatSelectedDate(globalFilters.date)} • {transportJobs.length} active jobs
          </Typography>
        </Box>

        {/* Search Bar with View Toggle and Export - Right Side */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        
          <TextField
            size="small"
            placeholder="Search here"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ 
              backgroundColor: 'white',
              minWidth: 200,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              }
            }}
          />
          
          {/* View Toggle Buttons */}
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={handleViewModeChange}
            size="small"
          >
            <ToggleButton value="list" sx={{ px: 2 }}>
              <ViewListIcon sx={{ mr: 1 }} />
              List
            </ToggleButton>
            <ToggleButton value="grid" sx={{ px: 2 }}>
              <ViewModuleIcon sx={{ mr: 1 }} />
              Grid
            </ToggleButton>
          </ToggleButtonGroup>

          {/* Export Button */}
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={handleExport}
            sx={{ 
              backgroundColor: '#1976D2',
              '&:hover': { backgroundColor: '#1565C0' }
            }}
          >
            Export
          </Button>
        </Box>
      </Box>



      {/* Status Legend and Global Filters on same line */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        mb: 1,
        flexWrap: 'wrap',
        gap: 2
      }}>
        {/* Status Legend - Left side */}
        <Box>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
            {statusLegend.map((item) => (
              <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    backgroundColor: item.color,
                  }}
                />
                <Typography variant="body2" color="text.secondary">
                  {item.label}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>

        {/* Global Filters - Right side */}
        <Box>
          <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'nowrap', gap: 0.5, alignItems: 'center' }}>
            {/* Date Picker - placed before All Branches per spec */}
            <Box sx={{ minWidth: 160, width: 160 }}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  value={globalFilters.date}
                  onChange={(newDate) =>
                    setGlobalFilters({ ...globalFilters, date: newDate })
                  }
                  slotProps={{
                    textField: {
                      size: "small",
                      fullWidth: true,
                      sx: {
                        backgroundColor: "white",
                        "& .MuiOutlinedInput-root": {
                          borderRadius: 2,
                          height: "40px",
                          "& fieldset": {
                            border: "1px solid #E0E0E0",
                          },
                          "&:hover fieldset": {
                            border: "1px solid #E0E0E0",
                          },
                          "&.Mui-focused fieldset": {
                            border: "1px solid #1976D2",
                          },
                        },
                        "& .MuiInputBase-input": {
                          padding: "8px 12px",
                          fontSize: "0.875rem",
                        },
                        "& .MuiInputAdornment-root": {
                          height: "40px",
                        },
                      }
                    }
                  }}
                />
              </LocalizationProvider>
            </Box>

            <FormControl
              size="small"
              sx={{
                minWidth: 160,
                width: 160,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  height: "40px",
                  "& fieldset": {
                    border: "1px solid #E0E0E0",
                  },
                  "&:hover fieldset": {
                    border: "1px solid #E0E0E0",
                  },
                  "&.Mui-focused fieldset": {
                    border: "1px solid #1976D2",
                  },
                },
                "& .MuiInputBase-input": {
                  padding: "8px 12px",
                  fontSize: "0.875rem",
                },
              }}
            >
              <Select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                displayEmpty
                sx={{ backgroundColor: "white" }}
              >
                <SelectMenuItem value="ALL">All Branches</SelectMenuItem>
                {branches.map(b => (
                  <SelectMenuItem key={b.id} value={b.id}>{b.branchName}</SelectMenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl 
              size="small" 
              sx={{
                minWidth: 160,
                width: 160,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  height: "40px",
                  "& fieldset": {
                    border: "1px solid #E0E0E0",
                  },
                  "&:hover fieldset": {
                    border: "1px solid #E0E0E0",
                  },
                  "&.Mui-focused fieldset": {
                    border: "1px solid #1976D2",
                  },
                },
                "& .MuiInputBase-input": {
                  padding: "8px 12px",
                  fontSize: "0.875rem",
                },
              }}
            >
              <Select
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
                displayEmpty
                sx={{ backgroundColor: 'white' }}
              >
                <SelectMenuItem value="ALL">All Vehicles</SelectMenuItem>
                {vehicles.map(v => (
                  <SelectMenuItem key={v.id} value={v.id}>
                    {v.registrationNumber || v.vehicleRegistration || v.name || v.id}
                  </SelectMenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl 
              size="small" 
              sx={{
                minWidth: 160,
                width: 160,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  height: "40px",
                  "& fieldset": {
                    border: "1px solid #E0E0E0",
                  },
                  "&:hover fieldset": {
                    border: "1px solid #E0E0E0",
                  },
                  "&.Mui-focused fieldset": {
                    border: "1px solid #1976D2",
                  },
                },
                "& .MuiInputBase-input": {
                  padding: "8px 12px",
                  fontSize: "0.875rem",
                },
              }}
            >
              <Select
                value={globalFilters.status}
                onChange={(e) => setGlobalFilters({ ...globalFilters, status: e.target.value })}
                displayEmpty
                sx={{ backgroundColor: 'white' }}
              >
                <SelectMenuItem value="All Status">All Status</SelectMenuItem>
                <SelectMenuItem value="On-Route">On-Route</SelectMenuItem>
                <SelectMenuItem value="Dispatched">Dispatched</SelectMenuItem>
                <SelectMenuItem value="Delayed">Delayed</SelectMenuItem>
                <SelectMenuItem value="Not Started">Not Started</SelectMenuItem>
                <SelectMenuItem value="Critical">Critical</SelectMenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Box>
      </Box>

      {/* Alert Notification */}
      {/* {showAlert && (
        <Alert 
          severity="warning" 
          sx={{ 
            mb: 3,
            backgroundColor: '#FFF3E0',
            color: '#E65100',
            '& .MuiAlert-icon': { color: '#E65100' }
          }}
          action={
            <IconButton
              color="inherit"
              size="small"
              onClick={() => setShowAlert(false)}
            >
              <CloseIcon />
            </IconButton>
          }
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <WarningIcon />
            2 vehicles delayed • 1 vehicle need attention
          </Box>
        </Alert>
      )} */}

      {/* Status Tabs and Search */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        mb: 1,
        flexWrap: 'wrap',
        gap: 2
      }}>
        {/* Status Tabs */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {jobStatuses.map((statusItem) => (
                         <Button
               key={statusItem.status}
               variant={selectedStatus === statusItem.status ? "contained" : "outlined"}
               size="small"
               onClick={() => handleStatusClick(statusItem.status)}
               sx={{
                 borderRadius: 2,
                 px: 1,
                 py: 0.5,
                 minWidth: 'auto',
                 ...(selectedStatus === statusItem.status && {
                   backgroundColor: '#1976D2',
                   '&:hover': { backgroundColor: '#1565C0' }
                 })
               }}
             >
              {statusItem.status}
              <Box
                sx={{
                  ml: 1,
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  backgroundColor: 'white',
                  color: statusItem.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.6rem',
                  fontWeight: 'bold',
                }}
              >
                {statusItem.count}
              </Box>
            </Button>
          ))}
        </Box>

      </Box>
      </Box>

      {/* Jobs Display - Table or Grid - Scrollable */}
      <Box sx={{ px: 3, pb: 3, flexGrow: 1, overflow: 'hidden' }}>
       {loading ? (
         <TableContainer component={Paper} sx={{ borderRadius: 2, height: '100%', overflow: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
           <Typography>Loading transport job status...</Typography>
         </TableContainer>
       ) : viewMode === 'list' ? (
         <TableContainer component={Paper} sx={{ borderRadius: 2, height: '100%', overflow: 'auto' }}>
           <Table stickyHeader>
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
                     <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                       <Tooltip title="Load">
                         <IconButton size="small" onClick={() => { setLoadJob(job); setShowLoad(true); }} title="Load">
                           <Inventory2Icon />
                         </IconButton>
                       </Tooltip>
                       <IconButton size="small" onClick={() => openDetails(job)} title="Info">
                         <InfoOutlinedIcon />
                       </IconButton>
                       <IconButton
                         size="small"
                         onClick={(event) => handleMenuClick(event, job)}
                         title="Actions"
                       >
                         <MoreVertIcon />
                       </IconButton>
                     </Box>
                   </TableCell>
                 </TableRow>
               ))}
             </TableBody>
           </Table>
         </TableContainer>
       ) : (
         <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 2, height: '100%', overflow: 'auto' }}>
           {filteredJobs.map((job) => (
             <Paper key={job.id} sx={{ p: 2, borderRadius: 2 }}>
               <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                   <LocalShippingIcon sx={{ color: '#053E7F' }} />
                   <Box>
                     <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                       {job.vehicle}
                     </Typography>
                     <Typography variant="caption" color="text.secondary">
                       {job.vehicleType}
                     </Typography>
                   </Box>
                 </Box>
                 <IconButton
                   size="small"
                   onClick={(event) => handleMenuClick(event, job)}
                 >
                   <MoreVertIcon />
                 </IconButton>
               </Box>
               
               <Box sx={{ mb: 2 }}>
                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                   <Box sx={{ transform: 'rotate(180deg)' }}>↺</Box>
                   <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                     {job.route}
                   </Typography>
                 </Box>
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
                     ml: 1,
                   }}
                 />
               </Box>
               
               <Box sx={{ mb: 2 }}>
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
               
               <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                   <LocationOnIcon sx={{ color: '#F57C00', fontSize: 16 }} />
                   <Typography variant="body2">
                     {job.currentLocation}
                   </Typography>
                 </Box>
                 
                 <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                   <Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>
                     {job.driver.name.split(' ').map(n => n[0]).join('')}
                   </Avatar>
                   <Typography variant="body2">
                     {job.driver.name}
                   </Typography>
                 </Box>
               </Box>
               
               <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                 <Chip
                   label={job.status}
                   size="small"
                   sx={{
                     ...getStatusColor(job.status),
                     fontWeight: 'medium',
                   }}
                 />
               </Box>
             </Paper>
           ))}
         </Box>
       )}
      </Box>

      {/* Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => { if (selectedJob) openDetails(selectedJob); handleMenuClose(); }}>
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

      {/* Right-side Details Drawer */}
      <Drawer anchor="right" open={detailsOpen} onClose={closeDetails} PaperProps={{ sx: { width: 520 } }}>
        {/* Drawer Header */}
        <Box sx={{ p: 2, borderBottom: '1px solid #E6EEF6', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton onClick={closeDetails} size="small"><ArrowBackIcon /></IconButton>
            <Typography variant="body1" color="text.secondary">Details</Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">{formatDrawerDate(globalFilters.date)}</Typography>
        </Box>

        {selectedJob && (
          <Box sx={{ p: 2 }}>
            {/* Vehicle + Driver Row with Profile Images */}
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-start', gap: 4, mb: 3 }}>
              {/* Vehicle Profile Image - Larger and more prominent */}
              <Box sx={{ textAlign: 'center' }}>
                <Box sx={{ 
                  width: 60, 
                  height: 60, 
                  backgroundColor: '#f8f9fa', 
                  borderRadius: 2, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  border: '2px solid #e9ecef',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  mb: 1
                }}>
                  <LocalShippingIcon sx={{ color: '#053E7F', fontSize: 32 }} />
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'medium', mb: 0.5, textAlign: 'center' }}>
                  Heavy Truck
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#212529', textAlign: 'center' }}>
                  {selectedJob.vehicle}
                </Typography>
              </Box>
              
              {/* Driver Profile Image - Larger and more prominent */}
              <Box sx={{ textAlign: 'center' }}>
                <Box sx={{ 
                  width: 60, 
                  height: 60, 
                  backgroundColor: '#f8f9fa', 
                  borderRadius: '50%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  border: '2px solid #e9ecef',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  mb: 1
                }}>
                  <Avatar sx={{ width: 56, height: 56, fontSize: 18, backgroundColor: '#6c757d', fontWeight: 'bold' }}>
                    {selectedJob.driver.name.split(' ').map(n => n[0]).join('')}
                  </Avatar>
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 'medium', color: '#212529', textAlign: 'center' }}>
                  {selectedJob.driver.name}
                </Typography>
              </Box>
              
              {/* Delivery Points Summary - Near user profile */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
                <Box sx={{ 
                  px: 2, 
                  py: 1, 
                  backgroundColor: '#f8f9fa', 
                  borderRadius: 2,
                  border: '1px solid #e9ecef'
                }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'medium' }}>
                    Total delivery points: 4
                  </Typography>
                </Box>
                <Box sx={{ 
                  px: 2, 
                  py: 1, 
                  backgroundColor: '#f8f9fa', 
                  borderRadius: 2,
                  border: '1px solid #e9ecef'
                }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'medium' }}>
                    Pending deliver points: 3
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Route Cards (mocked segments using selectedJob data) */}
            {[
              { name: 'Bambalapitiya', id: '456', status: 'Dispatched', progress: 100, arrival: '10:00 am', dispatched: '12.30 pm', from: 'Chatham Street', to: 'Bambalapitiya' },
              { name: 'Horana', id: '467', status: 'In Progress', progress: 60, arrival: '10:00 am', dispatched: '-', from: 'Bambalapitiya', to: 'Horana' },
              { name: 'Wellawatte', id: '567', status: 'Not Started', progress: 0, arrival: '10:00 am', dispatched: '-', from: 'Horana', to: 'Wellawatte' },
              { name: 'Slave Island', id: '678', status: 'Not Started', progress: 0, arrival: '10:00 am', dispatched: '-', from: 'Wellawatte', to: 'Slave Island' }
            ].map((seg, idx) => (
              <Paper key={idx} variant="outlined" sx={{ 
                p: 2, 
                mb: 2, 
                borderRadius: 2, 
                borderColor: idx === 1 ? '#2979FF' : '#E6EEF6', 
                boxShadow: 'none',
                backgroundColor: idx === 0 ? '#F8F9FF' : 'white'
              }}>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocalShippingIcon sx={{ color: '#2979FF' }} />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 'medium' }}>{seg.name}</Typography>
                      <Typography variant="caption" color="text.secondary">#{seg.id}</Typography>
                    </Box>
                    {seg.status === 'Dispatched' && (
                      <Chip label="Dispatched" size="small" sx={{ backgroundColor: '#E8F5E9', color: '#388E3C' }} />
                    )}
                    {seg.status === 'In Progress' && (
                      <Chip label="In Progress" size="small" sx={{ backgroundColor: '#E3F2FD', color: '#1976D2' }} />
                    )}
                    {seg.status === 'Not Started' && (
                      <Chip label="Not Started" size="small" sx={{ backgroundColor: '#F5F5F5', color: '#666' }} />
                    )}
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" align="right">Arrival time {seg.arrival}</Typography>
                    <Typography variant="caption" color="text.secondary" align="right" sx={{ display: 'block', mt: 0.5 }}>Dispatched time {seg.dispatched}</Typography>
                  </Box>
                </Box>

                <Box sx={{ mt: 2 }}>
                  <LinearProgress 
                    variant="determinate" 
                    value={seg.progress} 
                    sx={{ 
                      height: 8, 
                      borderRadius: 4,
                      backgroundColor: seg.progress === 0 ? '#E0E0E0' : '#E3F2FD',
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: seg.progress === 100 ? '#4CAF50' : '#2979FF'
                      }
                    }} 
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ float: 'right' }}>{seg.progress}%</Typography>
                </Box>

                <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ transform: 'rotate(180deg)', fontSize: '16px' }}>↺</Box>
                  <Box>
                    <Typography variant="body2">{seg.from}</Typography>
                    <Typography variant="caption" color="text.secondary">{seg.to}</Typography>
                  </Box>
                  <Box sx={{ ml: 'auto' }}>
                    <Button size="small" variant="contained" color="primary" sx={{ textTransform: 'none', px: 2 }}>Details</Button>
                  </Box>
                </Box>
              </Paper>
            ))}
          </Box>
        )}
      </Drawer>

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
