import React, { useState, useEffect, useCallback } from 'react';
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
  Popover,
} from '@mui/material';
import { Calendar } from 'primereact/calendar';
import {
  LocalShipping as LocalShippingIcon,
  LocationOn as LocationOnIcon,
  ViewList as ViewListIcon,
  ViewModule as ViewModuleIcon,
  Download as DownloadIcon,
  Search as SearchIcon,
  ArrowBack as ArrowBackIcon,
  Refresh as RefreshIcon,
  ChevronLeft,
  ChevronRight,
  CalendarToday,
} from '@mui/icons-material';
import LoadScreenComponent from './LoadScreen';
import InfoScreen from './InfoScreen';
import NewLoadScreen from './NewLoadScreen';
import {
  SnackbarComponentMUI,
  PageLoader,
  LoadingSpinner,
  getTenantColors,
} from '@tms/shared';
import {
  getAllVehicles,
  getAllCustomers,
} from '../../../services/TransportOrderService';
import { getAllTransportJobsByFilter } from '../../../services/TransportJobService';

const TransportJobStatusPage = ({ loadView, userEmail }) => {
  const [transportJobs, setTransportJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // const [selectedStatus, setSelectedStatus] = useState('All'); // Commented out - not used anymore
  const [selectedJob, setSelectedJob] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [viewMode, setViewMode] = useState('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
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
  const [selectedJobStatus, setSelectedJobStatus] = useState('IN_PROGRESS'); // PENDING, IN_PROGRESS, COMPLETED, CANCELLED
  const [refreshing, setRefreshing] = useState(false);
  const [showNewLoadScreen, setShowNewLoadScreen] = useState(false);

  // Date navigation state
  const [anchorEl, setAnchorEl] = useState(null);
  const openCalendar = Boolean(anchorEl);

  const themeColors = getTenantColors(userEmail);

  // const getStatusCounts = () => {
  //   const counts = {
  //     'On-Route': 0,
  //     'Dispatched': 0,
  //     'Delayed': 0,
  //     'Not Started': 0,
  //     'Critical': 0,
  //   };
  //
  //   transportJobs.forEach(job => {
  //     if (counts[job.status] !== undefined) {
  //       counts[job.status]++;
  //     }
  //   });
  //
  //   return [
  //     { status: 'All', count: transportJobs.length, color: '#666666' },
  //     { status: 'On-Route', count: counts['On-Route'], color: '#1976D2' },
  //     { status: 'Dispatched', count: counts['Dispatched'], color: '#388E3C' },
  //     { status: 'Delayed', count: counts['Delayed'], color: '#F57C00' },
  //     { status: 'Not Started', count: counts['Not Started'], color: '#7B1FA2' },
  //     { status: 'Critical', count: counts['Critical'], color: '#D32F2F' },
  //   ];
  // };

  // const jobStatuses = getStatusCounts(); // Commented out - not used anymore

  const statusLegend = [
    // { label: 'All', color: '#666666' },
    { label: 'Pending', color: '#666666' },
    { label: 'In Progress', color: '#276CB9' },
    { label: 'Completed', color: '#006355' },
    { label: 'Cancelled', color: '#C62828' },
  ];

  // Debounce the search query to avoid excessive API calls
  useEffect(() => {
    const handler = setTimeout(
      () => setDebouncedSearch(searchQuery.trim()),
      400
    );
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Fetch transport jobs function - moved outside useEffect to be accessible by handleRefresh
  const fetchTransportJobs = useCallback(
    async (isRefresh = false) => {
      try {
        if (!isRefresh) {
          setLoading(true);
        }
        const body = {
          filterFields: [],
          page: 0,
          size: 20,
          sort: 'id,desc',
          ...(debouncedSearch ? { allSearchValue: debouncedSearch } : {}),
        };
        if (globalFilters?.date) {
          const range = formatAssignedAtRange(globalFilters.date);
          if (range) {
            body.filterFields.push({ key: 'createdAt', keyValue: range });
          }
        }
        if (selectedVehicleId && selectedVehicleId !== 'ALL') {
          body.filterFields.push({
            key: 'vehicleId',
            keyValue: String(selectedVehicleId),
          });
        }
        if (selectedBranchId && selectedBranchId !== 'ALL') {
          body.filterFields.push({
            key: 'branchId',
            keyValue: String(selectedBranchId),
          });
        }
        if (selectedJobStatus && selectedJobStatus !== 'ALL') {
          body.filterFields.push({
            key: 'transportJobStatus',
            keyValue: selectedJobStatus,
          });
        }
        const response = await getAllTransportJobsByFilter(body, {});
        const content = response.data || [];
        // Map API fields to UI model
        const mapped = content.map((job) => {
          // Calculate progress based on order status
          const orders = job.transportOrders || [];
          const totalOrders = orders.length;
          const completedOrders = orders.filter((order) => {
            const status = order.orderStatus?.toUpperCase();
            return status === 'COMPLETED' || status === 'DELIVERED';
          }).length;
          const progressPercentage =
            totalOrders > 0
              ? Math.round((completedOrders / totalOrders) * 100)
              : 0;

          // Group orders by delivery point to get accurate delivery point count
          const deliveryPointGroups = {};
          orders.forEach((order) => {
            const deliveryPointName =
              order?.branchName ||
              order?.deliveryLocationName ||
              order?.orderName ||
              'Unknown Delivery Point';
            const key = deliveryPointName.toLowerCase();

            if (!deliveryPointGroups[key]) {
              deliveryPointGroups[key] = {
                name: deliveryPointName,
                orders: [],
              };
            }
            deliveryPointGroups[key].orders.push(order);
          });

          const deliveryPoints = Object.values(deliveryPointGroups);
          const totalDeliveryPoints = deliveryPoints.length;

          return {
            id: job.id,
            vehicle: job.vehicleRegistration || job.vehicleName || '-',
            vehicleType: job.vehicleType || 'Truck',
            route: job.routeName || '-',
            destination: job.endLocation || '-',
            deliveryPoint:
              job.deliveryPoint ||
              job.deliveryLocation ||
              job.branchName ||
              '-',
            progress: progressPercentage,
            currentSteps: completedOrders,
            totalSteps: totalOrders,
            currentLocation: job.startLocation || '-',
            driver: { name: job.driverName || '-', avatar: null },
            status: job.transportJobStatus || 'PENDING',
            routeType: 'Standard',
            transportOrders: orders,
            deliveryPoints: deliveryPoints, // Add delivery points for tooltip
            totalDeliveryPoints: totalDeliveryPoints, // Add delivery point count
            // Preserve original properties for Wialon notification
            vehicleId: job.vehicleId,
            vehicleName: job.vehicleName,
            vehicleRegistration: job.vehicleRegistration,
            routeName: job.routeName,
            driverName: job.driverName,
            tenantId: job.tenantId,
            deliveredAt: job.deliveredAt,
            dispatchedAt: job.dispatchedAt,
          };
        });
        setTransportJobs(mapped);
      } catch (error) {
        console.error('Error fetching transport jobs:', error);
        setError('Failed to fetch transport jobs');
      } finally {
        if (!isRefresh) {
          setLoading(false);
        }
      }
    },
    [
      debouncedSearch,
      globalFilters.date,
      selectedVehicleId,
      selectedBranchId,
      selectedJobStatus,
    ]
  );

  useEffect(() => {
    // No need for URL detection - the host application handles routing
    // and passes loadView prop when needed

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
        customersList.forEach((customer) => {
          if (
            customer.branchLocations &&
            Array.isArray(customer.branchLocations)
          ) {
            customer.branchLocations.forEach((branch) => {
              if (branch && branch.id && branch.branchName) {
                allBranches.push({
                  id: branch.id,
                  branchName: branch.branchName,
                });
              }
            });
          }
        });
        // dedupe by id
        const unique = allBranches.filter(
          (b, i, self) => i === self.findIndex((x) => x.id === b.id)
        );
        setBranches(unique);
      } catch (e) {
        console.error('Error fetching branches:', e);
        setBranches([]);
      }
    };

    fetchVehicles();
    fetchBranches();
    fetchTransportJobs();
  }, [
    selectedVehicleId,
    selectedBranchId,
    selectedJobStatus,
    debouncedSearch,
    globalFilters.date,
    fetchTransportJobs,
  ]);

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
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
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
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  const formatAssignedAtRange = (date) => {
    try {
      const d = date instanceof Date ? date : new Date(date);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd} 00:00:00&${yyyy}-${mm}-${dd} 23:59:59`;
    } catch {
      return '';
    }
  };

  // Date navigation functions
  const navigateDate = useCallback((direction) => {
    setGlobalFilters((prev) => {
      const newDate = new Date(prev.date);

      if (direction === 'left') {
        newDate.setDate(newDate.getDate() - 1);
      } else {
        newDate.setDate(newDate.getDate() + 1);
      }

      return { ...prev, date: newDate };
    });
  }, []);

  const handleCalendarClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCalendarClose = () => {
    setAnchorEl(null);
  };

  const handleDateSelect = (date) => {
    setGlobalFilters({ ...globalFilters, date: date });
    handleCalendarClose();
  };

  // Format date for display (similar to transport job page)
  const formatDateDisplay = (date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    // Reset time to compare only dates
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    const compareToday = new Date(today);
    compareToday.setHours(0, 0, 0, 0);
    const compareYesterday = new Date(yesterday);
    compareYesterday.setHours(0, 0, 0, 0);
    const compareTomorrow = new Date(tomorrow);
    compareTomorrow.setHours(0, 0, 0, 0);

    if (compareDate.getTime() === compareToday.getTime()) {
      return 'Today';
    } else if (compareDate.getTime() === compareYesterday.getTime()) {
      return 'Yesterday';
    } else if (compareDate.getTime() === compareTomorrow.getTime()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    }
  };

  // const handleStatusClick = (status) => {
  //   setSelectedStatus(status);
  //   // Filter logic can be implemented here
  // };

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === 'ArrowLeft') {
        navigateDate('left');
      } else if (event.key === 'ArrowRight') {
        navigateDate('right');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [navigateDate]);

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

  const handleRefresh = async () => {
    // console.log('Refresh button clicked');
    setRefreshing(true);
    try {
      // console.log('Calling fetchTransportJobs with isRefresh=true');
      await fetchTransportJobs(true); // Pass true to indicate it's a refresh
      // console.log('Refresh successful');
      setSnackbar({
        open: true,
        message: 'Transport jobs data refreshed successfully',
        severity: 'success',
      });
    } catch (error) {
      console.error('Refresh failed:', error);
      setSnackbar({
        open: true,
        message: 'Failed to refresh transport jobs data',
        severity: 'error',
      });
    } finally {
      setRefreshing(false);
    }
  };

  const formatStatus = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING':
        return 'Pending';
      case 'IN_PROGRESS':
        return 'In Progress';
      case 'DISPATCHED':
        return 'Dispatched';
      case 'DELIVERED':
        return 'Delivered';
      case 'COMPLETED':
        return 'Completed';
      case 'CANCELLED':
        return 'Cancelled';
      case 'ON_ROUTE':
        return 'On Route';
      case 'DELAYED':
        return 'Delayed';
      case 'CRITICAL':
        return 'Critical';
      default:
        return status || 'Unknown';
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING':
        return { backgroundColor: '#666666', color: '#FFFFFF' };
      case 'IN_PROGRESS':
        return { backgroundColor: '#276CB9', color: '#FFFFFF' };
      case 'DISPATCHED':
        return { backgroundColor: '#006355', color: '#FFFFFF' };
      case 'DELIVERED':
        return { backgroundColor: '#4CAF50', color: '#FFFFFF' };
      case 'COMPLETED':
        return { backgroundColor: '#006355', color: '#FFFFFF' };
      case 'CANCELLED':
        return { backgroundColor: '#C62828', color: '#FFFFFF' };
      case 'ON_ROUTE':
        return { backgroundColor: '#276CB9', color: '#FFFFFF' };
      case 'DELAYED':
        return { backgroundColor: '#E65100', color: '#FFFFFF' };
      case 'CRITICAL':
        return { backgroundColor: '#C62828', color: '#FFFFFF' };
      default:
        return { backgroundColor: '#666666', color: '#FFFFFF' };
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
  console.log({ transportJobs });

  const filteredJobs = transportJobs.filter(
    (job) =>
      !searchQuery ||
      job.vehicle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.driver.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.route.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.deliveryPoint.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.currentLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (job.transportOrders &&
        job.transportOrders.some(
          (order) =>
            (order.branchName &&
              order.branchName
                .toLowerCase()
                .includes(searchQuery.toLowerCase())) ||
            (order.deliveryLocationName &&
              order.deliveryLocationName
                .toLowerCase()
                .includes(searchQuery.toLowerCase()))
        ))
  );

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (loadView) {
    return <LoadScreenComponent />;
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '90vh',
        overflow: 'hidden',
        backgroundColor: themeColors?.backgroundTertiary || '#f7f7f7',
      }}
    >
      <Box sx={{ p: 3 }}>
        {/* Header with Controls on same line */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 1,
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          {/* Header Left Side */}
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 600,
                color: 'text.primary',
              }}
            >
              Transport Jobs Status
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              {formatSelectedDate(globalFilters.date)} • {transportJobs.length}{' '}
              active jobs
            </Typography>
          </Box>

          {/* Search Bar with Refresh, View Toggle and Export - Right Side */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {/* Refresh Button */}
            <Button
              variant="outlined"
              size="small"
              startIcon={
                refreshing ? (
                  <LoadingSpinner
                    variant="dotted-circle"
                    size={16}
                    color="#053E7F"
                  />
                ) : (
                  <RefreshIcon />
                )
              }
              onClick={handleRefresh}
              disabled={refreshing}
              sx={{
                minWidth: '120px',
                height: '40px',
              }}
            >
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </Button>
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
                },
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
                '&:hover': { backgroundColor: '#1565C0' },
              }}
            >
              Export
            </Button>
          </Box>
        </Box>

        {/* Status Legend and Global Filters on same line */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 1,
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          {/* Status Legend - Left side */}
          <Box>
            <Stack
              direction="row"
              spacing={1}
              sx={{ flexWrap: 'wrap', gap: 1 }}
            >
              {statusLegend.map((item) => (
                <Box
                  key={item.label}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                >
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
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Stack
              direction="row"
              spacing={0.5}
              sx={{ flexWrap: 'nowrap', gap: 0.5, alignItems: 'center' }}
            >
              {/* Date Navigation with Left/Right Arrows */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.25,
                  bgcolor: 'white',
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'grey.300',
                  p: 0.25,
                  minWidth: 160,
                  width: 160,
                  height: '40px',
                  '&:hover': { borderColor: 'grey.400' },
                }}
              >
                <Tooltip title="Previous Day">
                  <IconButton
                    onClick={() => navigateDate('left')}
                    size="small"
                    sx={{
                      color: 'text.primary',
                      p: 0.25,
                      minWidth: '20px',
                      width: '20px',
                      height: '20px',
                    }}
                  >
                    <ChevronLeft sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Select Date">
                  <Box
                    onClick={handleCalendarClick}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      px: 1,
                      py: 0.5,
                      cursor: 'pointer',
                      '&:hover': { bgcolor: 'grey.100' },
                      flex: 1,
                      minWidth: 0,
                      justifyContent: 'center',
                      borderRadius: 0.5,
                      gap: 0.5,
                    }}
                  >
                    <CalendarToday
                      sx={{
                        color: 'text.primary',
                        fontSize: 14,
                        flexShrink: 0,
                      }}
                    />
                    <Typography
                      variant="body2"
                      color="text.primary"
                      fontWeight="medium"
                      sx={{
                        fontSize: '0.875rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        flexGrow: 1,
                        textAlign: 'center',
                      }}
                    >
                      {formatDateDisplay(globalFilters.date)}
                    </Typography>
                  </Box>
                </Tooltip>

                <Tooltip title="Next Day">
                  <IconButton
                    onClick={() => navigateDate('right')}
                    size="small"
                    sx={{
                      color: 'text.primary',
                      p: 0.25,
                      minWidth: '20px',
                      width: '20px',
                      height: '20px',
                    }}
                  >
                    <ChevronRight sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </Box>

              <FormControl
                size="small"
                sx={{
                  minWidth: 160,
                  width: 160,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    height: '40px',
                    '& fieldset': {
                      border: '1px solid #E0E0E0',
                    },
                    '&:hover fieldset': {
                      border: '1px solid #E0E0E0',
                    },
                    '&.Mui-focused fieldset': {
                      border: '1px solid #1976D2',
                    },
                  },
                  '& .MuiInputBase-input': {
                    padding: '8px 12px',
                    fontSize: '0.875rem',
                  },
                }}
              >
                <Select
                  value={selectedBranchId}
                  onChange={(e) => setSelectedBranchId(e.target.value)}
                  displayEmpty
                  sx={{ backgroundColor: 'white' }}
                >
                  <SelectMenuItem value="ALL">All Branches</SelectMenuItem>
                  {branches.map((b) => (
                    <SelectMenuItem key={b.id} value={b.id}>
                      {b.branchName}
                    </SelectMenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl
                size="small"
                sx={{
                  minWidth: 160,
                  width: 160,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    height: '40px',
                    '& fieldset': {
                      border: '1px solid #E0E0E0',
                    },
                    '&:hover fieldset': {
                      border: '1px solid #E0E0E0',
                    },
                    '&.Mui-focused fieldset': {
                      border: '1px solid #1976D2',
                    },
                  },
                  '& .MuiInputBase-input': {
                    padding: '8px 12px',
                    fontSize: '0.875rem',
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
                  {vehicles.map((v) => (
                    <SelectMenuItem key={v.id} value={v.id}>
                      {v.registrationNumber ||
                        v.vehicleRegistration ||
                        v.name ||
                        v.id}
                    </SelectMenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl
                size="small"
                sx={{
                  minWidth: 160,
                  width: 160,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    height: '40px',
                    '& fieldset': {
                      border: '1px solid #E0E0E0',
                    },
                    '&:hover fieldset': {
                      border: '1px solid #E0E0E0',
                    },
                    '&.Mui-focused fieldset': {
                      border: '1px solid #1976D2',
                    },
                  },
                  '& .MuiInputBase-input': {
                    padding: '8px 12px',
                    fontSize: '0.875rem',
                  },
                }}
              >
                <Select
                  value={selectedJobStatus}
                  onChange={(e) => setSelectedJobStatus(e.target.value)}
                  displayEmpty
                  sx={{ backgroundColor: 'white' }}
                >
                  <SelectMenuItem value="ALL">All Status</SelectMenuItem>
                  <SelectMenuItem value="PENDING">Pending</SelectMenuItem>
                  <SelectMenuItem value="IN_PROGRESS">
                    In Progress
                  </SelectMenuItem>
                  <SelectMenuItem value="COMPLETED">Completed</SelectMenuItem>
                  <SelectMenuItem value="CANCELLED">Cancelled</SelectMenuItem>
                </Select>
              </FormControl>

              {/* New Load Screen Button */}
              <Button
                variant="outlined"
                startIcon={<LocalShippingIcon />}
                onClick={() => setShowNewLoadScreen(true)}
                sx={{
                  borderColor: '#1976D2',
                  color: '#1976D2',
                  height: '40px',
                  '&:hover': {
                    borderColor: '#1565C0',
                    backgroundColor: '#E3F2FD',
                  },
                }}
              >
                Load
              </Button>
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

        {/* Status Tabs and Search - Commented Out */}
        {/* <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        mb: 1,
        flexWrap: 'wrap',
        gap: 2
      }}>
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
      </Box> */}
      </Box>

      {/* Jobs Display - Table or Grid - Scrollable */}
      <Box sx={{ px: 3, pb: 3, flexGrow: 1, overflow: 'hidden' }}>
        {loading ? (
          <PageLoader
            message="Loading transport job status..."
            height="100%"
            sx={{
              borderRadius: 2,
              backgroundColor: '#fff',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            }}
          />
        ) : viewMode === 'list' ? (
          <TableContainer
            component={Paper}
            sx={{ borderRadius: 2, height: '100%', overflow: 'auto' }}
          >
            <Table stickyHeader>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#fafafa' }}>
                  <TableCell sx={{ fontWeight: 'bold' }}>Job No</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Vehicle</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Route</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>
                    Delivery Point
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Progress</TableCell>
                  {/* <TableCell sx={{ fontWeight: 'bold' }}>Current Location</TableCell> */}
                  <TableCell sx={{ fontWeight: 'bold' }}>Driver</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredJobs.map((job, index) => (
                  <TableRow key={job.id} hover>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 'medium', color: '#666' }}
                      >
                        {index + 1}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <LocalShippingIcon sx={{ color: '#053E7F' }} />
                        <Box>
                          <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 'bold' }}
                          >
                            {job.vehicle}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {job.vehicleType}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <Box sx={{ transform: 'rotate(180deg)' }}>↺</Box>
                        <Box>
                          <Typography variant="subtitle2">
                            {job.route}
                          </Typography>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                            }}
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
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
                      {(() => {
                        const orders =
                          job && Array.isArray(job.transportOrders)
                            ? job.transportOrders
                            : [];
                        const totalCount = orders.length;

                        // Helper function to get status color
                        const getOrderStatusColor = (status) => {
                          switch (status) {
                            case 'COMPLETED':
                              return '#006355'; // Dark teal
                            case 'IN_PROGRESS':
                              return '#276CB9'; // Dark blue
                            case 'PENDING':
                              return '#666666'; // Gray
                            case 'CANCELLED':
                              return '#C62828'; // Dark red
                            default:
                              return '#666666'; // Gray
                          }
                        };

                        return (
                          <Tooltip
                            title={
                              <Box
                                sx={{
                                  p: 1.5,
                                  backgroundColor: 'white',
                                  borderRadius: 1,
                                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                  minWidth: 200,
                                  maxWidth: 300,
                                }}
                              >
                                <Typography
                                  variant="subtitle2"
                                  sx={{
                                    mb: 1,
                                    fontWeight: 'bold',
                                    color: 'text.primary',
                                  }}
                                >
                                  Delivery Points ({job.totalDeliveryPoints})
                                </Typography>
                                {job.deliveryPoints.map(
                                  (deliveryPoint, idx) => (
                                    <Box
                                      key={`${deliveryPoint.name}-${idx}`}
                                      sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        mb: 0.5,
                                      }}
                                    >
                                      <Box
                                        sx={{
                                          width: 8,
                                          height: 8,
                                          borderRadius: '50%',
                                          backgroundColor:
                                            deliveryPoint.orders.every(
                                              (order) => {
                                                const status = (
                                                  order?.orderStatus || ''
                                                ).toUpperCase();
                                                return (
                                                  status === 'COMPLETED' ||
                                                  status === 'DELIVERED'
                                                );
                                              }
                                            )
                                              ? '#006355'
                                              : '#666666',
                                          flexShrink: 0,
                                        }}
                                      />
                                      <Typography
                                        variant="body2"
                                        sx={{ color: 'text.primary' }}
                                      >
                                        {deliveryPoint.name} (
                                        {deliveryPoint.orders.length} order
                                        {deliveryPoint.orders.length !== 1
                                          ? 's'
                                          : ''}
                                        )
                                      </Typography>
                                    </Box>
                                  )
                                )}
                              </Box>
                            }
                            placement="top"
                            arrow
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                cursor: 'pointer',
                                transition: 'all 0.2s ease-in-out',
                                '&:hover': {
                                  backgroundColor: '#f5f5f5',
                                  borderRadius: 1,
                                  transform: 'translateY(-1px)',
                                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                },
                              }}
                            >
                              <LocationOnIcon
                                sx={{ color: '#F57C00', fontSize: 16 }}
                              />
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 'medium' }}
                              >
                                {job.totalDeliveryPoints} delivery points
                              </Typography>
                            </Box>
                          </Tooltip>
                        );
                      })()}
                    </TableCell>

                    <TableCell>
                      <Box sx={{ width: '100%', maxWidth: 120 }}>
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            mb: 0.5,
                          }}
                        >
                          <Typography variant="caption">
                            {job.progress}%
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={job.progress}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: '#e0e0e0',
                            '& .MuiLinearProgress-bar': {
                              backgroundColor:
                                job.progress === 100
                                  ? '#4CAF50'
                                  : job.status === 'Delayed'
                                  ? '#F57C00'
                                  : '#1976D2',
                            },
                          }}
                        />
                        <Typography variant="caption" color="text.secondary">
                          {job.currentSteps} of {job.totalSteps} orders
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* <TableCell>
                     <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                       <LocationOnIcon sx={{ color: '#F57C00', fontSize: 16 }} />
                       <Typography variant="body2">
                         {job.currentLocation}
                       </Typography>
                     </Box>
                   </TableCell> */}

                    <TableCell>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>
                          {job.driver.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </Avatar>
                        <Typography variant="body2">
                          {job.driver.name}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={formatStatus(job.status)}
                        size="small"
                        sx={{
                          ...getStatusColor(job.status),
                          fontWeight: 'medium',
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        {/* Edit Icon - Hidden */}
                        {/* <Tooltip title="Edit">
                        <IconButton size="medium" onClick={() => handleAction('Edit')}>
                          <svg width="20" height="20" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12.2129 1.86328H12.1855C11.9395 1.61719 11.5293 1.61719 11.2832 1.86328L10.4629 2.65625L11.748 3.94141L12.541 3.12109C12.7871 2.875 12.7871 2.46484 12.541 2.19141L12.2129 1.86328ZM5.86914 7.27734C5.78711 7.33203 5.73242 7.44141 5.70508 7.55078L5.24023 9.13672L6.85352 8.69922C6.96289 8.67188 7.04492 8.61719 7.12695 8.53516L10.8184 4.84375L9.56055 3.58594L5.86914 7.27734ZM10.3535 0.933594C11.1191 0.167969 12.3496 0.167969 13.1152 0.933594L13.4707 1.28906C14.2363 2.05469 14.2363 3.28516 13.4707 4.05078L8.05664 9.46484C7.83789 9.68359 7.53711 9.84766 7.20898 9.95703L4.47461 10.7227C4.25586 10.8047 4.00977 10.75 3.8457 10.5586C3.6543 10.3945 3.59961 10.1484 3.6543 9.92969L4.44727 7.19531C4.5293 6.86719 4.7207 6.56641 4.93945 6.34766L10.3535 0.933594ZM2.56055 2H5.62305C5.97852 2 6.2793 2.30078 6.2793 2.65625C6.2793 3.03906 5.97852 3.3125 5.62305 3.3125H2.56055C1.93164 3.3125 1.4668 3.80469 1.4668 4.40625V11.8438C1.4668 12.4727 1.93164 12.9375 2.56055 12.9375H9.99805C10.5996 12.9375 11.0918 12.4727 11.0918 11.8438V8.78125C11.0918 8.42578 11.3652 8.125 11.748 8.125C12.1035 8.125 12.4043 8.42578 12.4043 8.78125V11.8438C12.4043 13.1836 11.3105 14.25 9.99805 14.25H2.56055C1.2207 14.25 0.154297 13.1836 0.154297 11.8438V4.40625C0.154297 3.09375 1.2207 2 2.56055 2Z" fill="#4A4A4A" fillOpacity="0.7"/>
                          </svg>
                        </IconButton>
                      </Tooltip> */}

                        {/* Info Icon */}
                        <Tooltip title="Info">
                          <IconButton
                            size="medium"
                            onClick={() => openDetails(job)}
                          >
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 16 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <rect
                                width="16"
                                height="16"
                                rx="8"
                                fill="#4A4A4A"
                                fillOpacity="0.7"
                              />
                              <path
                                d="M8 3.125C7.03582 3.125 6.09329 3.41091 5.2916 3.94659C4.48991 4.48226 3.86507 5.24363 3.49609 6.13442C3.12711 7.02521 3.03057 8.00541 3.21867 8.95107C3.40678 9.89672 3.87108 10.7654 4.55286 11.4471C5.23464 12.1289 6.10328 12.5932 7.04894 12.7813C7.99459 12.9694 8.97479 12.8729 9.86558 12.5039C10.7564 12.1349 11.5177 11.5101 12.0534 10.7084C12.5891 9.90671 12.875 8.96418 12.875 8C12.8736 6.70749 12.3596 5.46831 11.4456 4.55436C10.5317 3.64042 9.29251 3.12636 8 3.125ZM8 12.125C7.18415 12.125 6.38663 11.8831 5.70827 11.4298C5.02992 10.9766 4.50121 10.3323 4.189 9.57857C3.87679 8.82482 3.7951 7.99542 3.95426 7.19525C4.11343 6.39508 4.5063 5.66008 5.08319 5.08318C5.66008 4.50629 6.39508 4.11342 7.19525 3.95426C7.99543 3.7951 8.82483 3.87679 9.57857 4.189C10.3323 4.50121 10.9766 5.02992 11.4298 5.70827C11.8831 6.38663 12.125 7.18415 12.125 8C12.1238 9.09364 11.6888 10.1421 10.9154 10.9154C10.1421 11.6888 9.09364 12.1238 8 12.125ZM8.75 10.25C8.75 10.3495 8.71049 10.4448 8.64017 10.5152C8.56984 10.5855 8.47446 10.625 8.375 10.625C8.17609 10.625 7.98532 10.546 7.84467 10.4053C7.70402 10.2647 7.625 10.0739 7.625 9.875V8C7.52555 8 7.43016 7.96049 7.35984 7.89016C7.28951 7.81984 7.25 7.72446 7.25 7.625C7.25 7.52554 7.28951 7.43016 7.35984 7.35984C7.43016 7.28951 7.52555 7.25 7.625 7.25C7.82391 7.25 8.01468 7.32902 8.15533 7.46967C8.29598 7.61032 8.375 7.80109 8.375 8V9.875C8.47446 9.875 8.56984 9.91451 8.64017 9.98483C8.71049 10.0552 8.75 10.1505 8.75 10.25ZM7.25 5.9375C7.25 5.82625 7.28299 5.71749 7.3448 5.62499C7.40661 5.53249 7.49446 5.46039 7.59724 5.41782C7.70003 5.37524 7.81313 5.3641 7.92224 5.38581C8.03135 5.40751 8.13158 5.46109 8.21025 5.53975C8.28892 5.61842 8.34249 5.71865 8.36419 5.82776C8.3859 5.93688 8.37476 6.04998 8.33218 6.15276C8.28961 6.25554 8.21751 6.34339 8.12501 6.4052C8.03251 6.46701 7.92375 6.5 7.8125 6.5C7.66332 6.5 7.52024 6.44074 7.41475 6.33525C7.30927 6.22976 7.25 6.08668 7.25 5.9375Z"
                                fill="white"
                              />
                            </svg>
                          </IconButton>
                        </Tooltip>

                        {/* Load Icon */}
                        <Tooltip title="Load">
                          <IconButton
                            size="medium"
                            onClick={() => {
                              try {
                                // Persist the current ordered job ids and selected index for Load screen navigation
                                const ids = filteredJobs.map((j) => j.id);
                                const index = ids.findIndex(
                                  (id) => id === job.id
                                );
                                sessionStorage.setItem(
                                  'tms_job_ids',
                                  JSON.stringify(ids)
                                );
                                sessionStorage.setItem(
                                  'tms_job_index',
                                  String(index)
                                );

                                // Always use tab-based navigation when in host application context
                                window.location.href = `/?tab=Transport%20Job%20Status/load/${job.id}`;
                              } catch {
                                // Fallback to tab-based navigation
                                window.location.href = `/?tab=Transport%20Job%20Status/load/${job.id}`;
                              }
                            }}
                          >
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 16 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13 2.5H3C2.60218 2.5 2.22064 2.65804 1.93934 2.93934C1.65804 3.22064 1.5 3.60218 1.5 4V11C1.5 11.3978 1.65804 11.7794 1.93934 12.0607C2.22064 12.342 2.60218 12.5 3 12.5H13C13.3978 12.5 13.7794 12.342 14.0607 12.0607C14.342 11.7794 14.5 11.3978 14.5 11V4C14.5 3.60218 14.342 3.22064 14.0607 2.93934C13.7794 2.65804 13.3978 2.5 13 2.5ZM13.5 11C13.5 11.1326 13.4473 11.2598 13.3536 11.3536C13.2598 11.4473 13.1326 11.5 13 11.5H3C2.86739 11.5 2.74021 11.4473 2.64645 11.3536C2.55268 11.2598 2.5 11.1326 2.5 11V4C2.5 3.86739 2.55268 3.74021 2.64645 3.64645C2.74021 3.55268 2.86739 3.5 3 3.5H13C13.1326 3.5 13.2598 3.55268 13.3536 3.64645C13.4473 3.74021 13.5 3.86739 13.5 4V11ZM10.5 14C10.5 14.1326 10.4473 14.2598 10.3536 14.3536C10.2598 14.4473 10.1326 14.5 10 14.5H6C5.86739 14.5 5.74021 14.4473 5.64645 14.3536C5.55268 14.2598 5.5 14.1326 5.5 14C5.5 13.8674 5.55268 13.7402 5.64645 13.6464C5.74021 13.5527 5.86739 13.5 6 13.5H10C10.1326 13.5 10.2598 13.5527 10.3536 13.6464C10.4473 13.7402 10.5 13.8674 10.5 14ZM10.2775 7.08375L7.2775 5.08375C7.20218 5.0335 7.11463 5.00464 7.0242 5.00026C6.93376 4.99588 6.84383 5.01614 6.76401 5.05887C6.68418 5.10161 6.61746 5.16521 6.57097 5.24291C6.52447 5.3206 6.49994 5.40946 6.5 5.5V9.5C6.49994 9.59054 6.52447 9.6794 6.57097 9.75709C6.61746 9.83478 6.68418 9.89839 6.76401 9.94113C6.84383 9.98386 6.93376 10.0041 7.0242 9.99974C7.11463 9.99536 7.20218 9.9665 7.2775 9.91625L10.2775 7.91625C10.3461 7.87061 10.4023 7.80873 10.4412 7.73611C10.4801 7.66349 10.5005 7.58238 10.5005 7.5C10.5005 7.41762 10.4801 7.33651 10.4412 7.26389C10.4023 7.19127 10.3461 7.12939 10.2775 7.08375ZM7.5 8.56563V6.4375L9.09875 7.5L7.5 8.56563Z"
                                fill="#4A4A4A"
                              />
                            </svg>
                          </IconButton>
                        </Tooltip>

                        {/* Three-dot menu - commented out */}
                        {/* <IconButton
                        size="small"
                        onClick={(event) => handleMenuClick(event, job)}
                        title="Actions"
                      >
                        <MoreVertIcon />
                      </IconButton> */}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
              gap: 2,
              height: '100%',
              overflow: 'auto',
            }}
          >
            {filteredJobs.map((job) => (
              <Paper key={job.id} sx={{ p: 2, borderRadius: 2 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    mb: 2,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocalShippingIcon sx={{ color: '#053E7F' }} />
                    <Box>
                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 'bold' }}
                      >
                        {job.vehicle}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {job.vehicleType}
                      </Typography>
                    </Box>
                  </Box>
                  {/* Three-dot menu - commented out */}
                  {/* <IconButton
                   size="small"
                   onClick={(event) => handleMenuClick(event, job)}
                 >
                   <MoreVertIcon />
                 </IconButton> */}
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      mb: 1,
                    }}
                  >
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
                  {(() => {
                    const deliveryPoints = job.deliveryPoints || [];
                    const totalCount = deliveryPoints.length;
                    const completedCount = deliveryPoints.filter(
                      (deliveryPoint) => {
                        return deliveryPoint.orders.every((order) => {
                          const status = (
                            order?.orderStatus || ''
                          ).toUpperCase();
                          return (
                            status === 'COMPLETED' || status === 'DELIVERED'
                          );
                        });
                      }
                    ).length;
                    const pendingCount = totalCount - completedCount;

                    // Helper function to get status color
                    const getOrderStatusColor = (status) => {
                      switch (status) {
                        case 'COMPLETED':
                          return '#006355'; // Dark teal
                        case 'DELIVERED':
                          return '#006355'; // Dark teal (same as completed)
                        case 'IN_PROGRESS':
                          return '#276CB9'; // Dark blue
                        case 'PENDING':
                          return '#666666'; // Gray
                        case 'CANCELLED':
                          return '#C62828'; // Dark red
                        default:
                          return '#666666'; // Gray
                      }
                    };

                    return (
                      <Tooltip
                        title={
                          <Box
                            sx={{
                              p: 1.5,
                              backgroundColor: 'white',
                              borderRadius: 1,
                              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                              minWidth: 200,
                              maxWidth: 300,
                            }}
                          >
                            <Typography
                              variant="subtitle2"
                              sx={{
                                mb: 1,
                                fontWeight: 'bold',
                                color: 'text.primary',
                              }}
                            >
                              Delivery Points ({totalCount})
                            </Typography>
                            {orders.map((order, idx) => (
                              <Box
                                key={`${order.id}-${idx}`}
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 1,
                                  mb: 0.5,
                                }}
                              >
                                <Box
                                  sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    backgroundColor: getOrderStatusColor(
                                      order.orderStatus
                                    ),
                                    flexShrink: 0,
                                  }}
                                />
                                <Typography
                                  variant="body2"
                                  sx={{ color: 'text.primary' }}
                                >
                                  {order?.branchName ||
                                    order?.deliveryLocationName ||
                                    'Unknown'}
                                </Typography>
                              </Box>
                            ))}
                          </Box>
                        }
                        placement="top"
                        arrow
                      >
                        <Box
                          sx={{
                            px: 2,
                            py: 1,
                            backgroundColor: '#f8f9fa',
                            borderRadius: 2,
                            border: '1px solid #e9ecef',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease-in-out',
                            '&:hover': {
                              backgroundColor: '#e9ecef',
                              transform: 'translateY(-1px)',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            },
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                            }}
                          >
                            <LocationOnIcon
                              sx={{ color: '#F57C00', fontSize: 16 }}
                            />
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ fontWeight: 'medium' }}
                            >
                              {totalCount} delivery points
                            </Typography>
                          </Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ ml: 3 }}
                          >
                            {completedCount} completed • {pendingCount} pending
                          </Typography>
                        </Box>
                      </Tooltip>
                    );
                  })()}
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      mb: 0.5,
                    }}
                  >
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
                        backgroundColor:
                          job.progress === 100
                            ? '#4CAF50'
                            : job.status === 'Delayed'
                            ? '#F57C00'
                            : '#1976D2',
                      },
                    }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {job.currentSteps} of {job.totalSteps} orders
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocationOnIcon sx={{ color: '#F57C00', fontSize: 16 }} />
                    <Typography variant="body2">
                      {job.currentLocation}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>
                      {job.driver.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </Avatar>
                    <Typography variant="body2">{job.driver.name}</Typography>
                  </Box>
                </Box>

                <Box
                  sx={{
                    mt: 2,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Chip
                    label={formatStatus(job.status)}
                    size="small"
                    sx={{
                      ...getStatusColor(job.status),
                      fontWeight: 'medium',
                    }}
                  />

                  {/* Action Buttons */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {/* Edit Icon - Hidden */}
                    {/* <Tooltip title="Edit">
                    <IconButton size="medium" onClick={() => handleAction('Edit')}>
                      <svg width="20" height="20" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12.2129 1.86328H12.1855C11.9395 1.61719 11.5293 1.61719 11.2832 1.86328L10.4629 2.65625L11.748 3.94141L12.541 3.12109C12.7871 2.875 12.7871 2.46484 12.541 2.19141L12.2129 1.86328ZM5.86914 7.27734C5.78711 7.33203 5.73242 7.44141 5.70508 7.55078L5.24023 9.13672L6.85352 8.69922C6.96289 8.67188 7.04492 8.61719 7.12695 8.53516L10.8184 4.84375L9.56055 3.58594L5.86914 7.27734ZM10.3535 0.933594C11.1191 0.167969 12.3496 0.167969 13.1152 0.933594L13.4707 1.28906C14.2363 2.05469 14.2363 3.28516 13.4707 4.05078L8.05664 9.46484C7.83789 9.68359 7.53711 9.84766 7.20898 9.95703L4.47461 10.7227C4.25586 10.8047 4.00977 10.75 3.8457 10.5586C3.6543 10.3945 3.59961 10.1484 3.6543 9.92969L4.44727 7.19531C4.5293 6.86719 4.7207 6.56641 4.93945 6.34766L10.3535 0.933594ZM2.56055 2H5.62305C5.97852 2 6.2793 2.30078 6.2793 2.65625C6.2793 3.03906 5.97852 3.3125 5.62305 3.3125H2.56055C1.93164 3.3125 1.4668 3.80469 1.4668 4.40625V11.8438C1.4668 12.4727 1.93164 12.9375 2.56055 12.9375H9.99805C10.5996 12.9375 11.0918 12.4727 11.0918 11.8438V8.78125C11.0918 8.42578 11.3652 8.125 11.748 8.125C12.1035 8.125 12.4043 8.42578 12.4043 8.78125V11.8438C12.4043 13.1836 11.3105 14.25 9.99805 14.25H2.56055C1.2207 14.25 0.154297 13.1836 0.154297 11.8438V4.40625C0.154297 3.09375 1.2207 2 2.56055 2Z" fill="#4A4A4A" fillOpacity="0.7"/>
                      </svg>
                    </IconButton>
                  </Tooltip> */}

                    {/* Info Icon */}
                    <Tooltip title="Info">
                      <IconButton
                        size="medium"
                        onClick={() => openDetails(job)}
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <rect
                            width="16"
                            height="16"
                            rx="8"
                            fill="#4A4A4A"
                            fillOpacity="0.7"
                          />
                          <path
                            d="M8 3.125C7.03582 3.125 6.09329 3.41091 5.2916 3.94659C4.48991 4.48226 3.86507 5.24363 3.49609 6.13442C3.12711 7.02521 3.03057 8.00541 3.21867 8.95107C3.40678 9.89672 3.87108 10.7654 4.55286 11.4471C5.23464 12.1289 6.10328 12.5932 7.04894 12.7813C7.99459 12.9694 8.97479 12.8729 9.86558 12.5039C10.7564 12.1349 11.5177 11.5101 12.0534 10.7084C12.5891 9.90671 12.875 8.96418 12.875 8C12.8736 6.70749 12.3596 5.46831 11.4456 4.55436C10.5317 3.64042 9.29251 3.12636 8 3.125ZM8 12.125C7.18415 12.125 6.38663 11.8831 5.70827 11.4298C5.02992 10.9766 4.50121 10.3323 4.189 9.57857C3.87679 8.82482 3.7951 7.99542 3.95426 7.19525C4.11343 6.39508 4.5063 5.66008 5.08319 5.08318C5.66008 4.50629 6.39508 4.11342 7.19525 3.95426C7.99543 3.7951 8.82483 3.87679 9.57857 4.189C10.3323 4.50121 10.9766 5.02992 11.4298 5.70827C11.8831 6.38663 12.125 7.18415 12.125 8C12.1238 9.09364 11.6888 10.1421 10.9154 10.9154C10.1421 11.6888 9.09364 12.1238 8 12.125ZM8.75 10.25C8.75 10.3495 8.71049 10.4448 8.64017 10.5152C8.56984 10.5855 8.47446 10.625 8.375 10.625C8.17609 10.625 7.98532 10.546 7.84467 10.4053C7.70402 10.2647 7.625 10.0739 7.625 9.875V8C7.52555 8 7.43016 7.96049 7.35984 7.89016C7.28951 7.81984 7.25 7.72446 7.25 7.625C7.25 7.52554 7.28951 7.43016 7.35984 7.35984C7.43016 7.28951 7.52555 7.25 7.625 7.25C7.82391 7.25 8.01468 7.32902 8.15533 7.46967C8.29598 7.61032 8.375 7.80109 8.375 8V9.875C8.47446 9.875 8.56984 9.91451 8.64017 9.98483C8.71049 10.0552 8.75 10.1505 8.75 10.25ZM7.25 5.9375C7.25 5.82625 7.28299 5.71749 7.3448 5.62499C7.40661 5.53249 7.49446 5.46039 7.59724 5.41782C7.70003 5.37524 7.81313 5.3641 7.92224 5.38581C8.03135 5.40751 8.13158 5.46109 8.21025 5.53975C8.28892 5.61842 8.34249 5.71865 8.36419 5.82776C8.3859 5.93688 8.37476 6.04998 8.33218 6.15276C8.28961 6.25554 8.21751 6.34339 8.12501 6.4052C8.03251 6.46701 7.92375 6.5 7.8125 6.5C7.66332 6.5 7.52024 6.44074 7.41475 6.33525C7.30927 6.22976 7.25 6.08668 7.25 5.9375Z"
                            fill="white"
                          />
                        </svg>
                      </IconButton>
                    </Tooltip>

                    {/* Load Icon */}
                    <Tooltip title="Load">
                      <IconButton
                        size="medium"
                        onClick={() => {
                          try {
                            // Persist the current ordered job ids and selected index for Load screen navigation
                            const ids = filteredJobs.map((j) => j.id);
                            const index = ids.findIndex((id) => id === job.id);
                            sessionStorage.setItem(
                              'tms_job_ids',
                              JSON.stringify(ids)
                            );
                            sessionStorage.setItem(
                              'tms_job_index',
                              String(index)
                            );

                            // Always use tab-based navigation when in host application context
                            window.location.href = `/?tab=Transport%20Job%20Status/load/${job.id}`;
                          } catch {
                            // Fallback to tab-based navigation
                            window.location.href = `/?tab=Transport%20Job%20Status/load/${job.id}`;
                          }
                        }}
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M13 2.5H3C2.60218 2.5 2.22064 2.65804 1.93934 2.93934C1.65804 3.22064 1.5 3.60218 1.5 4V11C1.5 11.3978 1.65804 11.7794 1.93934 12.0607C2.22064 12.342 2.60218 12.5 3 12.5H13C13.3978 12.5 13.7794 12.342 14.0607 12.0607C14.342 11.7794 14.5 11.3978 14.5 11V4C14.5 3.60218 14.342 3.22064 14.0607 2.93934C13.7794 2.65804 13.3978 2.5 13 2.5ZM13.5 11C13.5 11.1326 13.4473 11.2598 13.3536 11.3536C13.2598 11.4473 13.1326 11.5 13 11.5H3C2.86739 11.5 2.74021 11.4473 2.64645 11.3536C2.55268 11.2598 2.5 11.1326 2.5 11V4C2.5 3.86739 2.55268 3.74021 2.64645 3.64645C2.74021 3.55268 2.86739 3.5 3 3.5H13C13.1326 3.5 13.2598 3.55268 13.3536 3.64645C13.4473 3.74021 13.5 3.86739 13.5 4V11ZM10.5 14C10.5 14.1326 10.4473 14.2598 10.3536 14.3536C10.2598 14.4473 10.1326 14.5 10 14.5H6C5.86739 14.5 5.74021 14.4473 5.64645 14.3536C5.55268 14.2598 5.5 14.1326 5.5 14C5.5 13.8674 5.55268 13.7402 5.64645 13.6464C5.74021 13.5527 5.86739 13.5 6 13.5H10C10.1326 13.5 10.2598 13.5527 10.3536 13.6464C10.4473 13.7402 10.5 13.8674 10.5 14ZM10.2775 7.08375L7.2775 5.08375C7.20218 5.0335 7.11463 5.00464 7.0242 5.00026C6.93376 4.99588 6.84383 5.01614 6.76401 5.05887C6.68418 5.10161 6.61746 5.16521 6.57097 5.24291C6.52447 5.3206 6.49994 5.40946 6.5 5.5V9.5C6.49994 9.59054 6.52447 9.6794 6.57097 9.75709C6.61746 9.83478 6.68418 9.89839 6.76401 9.94113C6.84383 9.98386 6.93376 10.0041 7.0242 9.99974C7.11463 9.99536 7.20218 9.9665 7.2775 9.91625L10.2775 7.91625C10.3461 7.87061 10.4023 7.80873 10.4412 7.73611C10.4801 7.66349 10.5005 7.58238 10.5005 7.5C10.5005 7.41762 10.4801 7.33651 10.4412 7.26389C10.4023 7.19127 10.3461 7.12939 10.2775 7.08375ZM7.5 8.56563V6.4375L9.09875 7.5L7.5 8.56563Z"
                            fill="#4A4A4A"
                          />
                        </svg>
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              </Paper>
            ))}
          </Box>
        )}
      </Box>

      {/* Actions Menu - commented out */}
      {/* <Menu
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
      </Menu> */}

      {/* Right-side Details Drawer */}
      <Drawer
        anchor="right"
        open={detailsOpen}
        onClose={closeDetails}
        PaperProps={{ sx: { width: 520 } }}
      >
        {/* Drawer Header */}
        <Box
          sx={{
            p: 2,
            borderBottom: '1px solid #E6EEF6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton onClick={closeDetails} size="small">
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="body1" color="text.secondary">
              Details
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            {formatDrawerDate(globalFilters.date)}
          </Typography>
        </Box>

        <InfoScreen
          selectedJob={selectedJob}
          globalFilters={globalFilters}
          closeDetails={closeDetails}
          formatDrawerDate={formatDrawerDate}
        />
      </Drawer>

      {/* Date Calendar Popover */}
      <Popover
        open={openCalendar}
        anchorEl={anchorEl}
        onClose={handleCalendarClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
      >
        <Box sx={{ p: 2 }}>
          <Calendar
            value={globalFilters.date}
            onChange={(e) => handleDateSelect(e.value)}
            inline
            showButtonBar
          />
        </Box>
      </Popover>

      {/* Snackbar */}
      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />

      {/* New Load Screen Modal */}
      {showNewLoadScreen && (
        <NewLoadScreen
          transportJobs={filteredJobs}
          onClose={() => setShowNewLoadScreen(false)}
          onRefresh={handleRefresh}
        />
      )}
    </Box>
  );
};

export default TransportJobStatusPage;
