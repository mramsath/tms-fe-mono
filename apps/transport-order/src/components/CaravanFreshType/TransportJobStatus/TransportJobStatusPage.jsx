import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  createTheme,
  ThemeProvider,
} from '@mui/material';
import { Calendar } from 'primereact/calendar';
import {
  LocalShipping as LocalShippingIcon,
  LocationOn as LocationOnIcon,
  FormatListBulleted as ViewListIcon,
  GridView as ViewModuleIcon,
  Download as DownloadIcon,
  FileUpload as UploadIcon,
  Search as SearchIcon,
  ArrowBack as ArrowBackIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import LoadScreenComponent from './LoadScreen';
import InfoScreen from './InfoScreen';
import {
  SnackbarComponentMUI,
  PageLoader,
  LoadingSpinner,
  StatusIndicators,
  GenericSearch,
  getTenantColors,
} from '@tms/shared';
import {
  getAllVehicles,
  getAllCustomers,
} from '../../../services/TransportOrderService';
import { getAllTransportJobsByFilter } from '../../../services/TransportJobServicesV2';
import {
  DEFAULT_JOB_STATUS,
  JOB_STATUS_COLORS,
  JOB_STATUS_LABELS,
  JOB_STATUS_OPTIONS,
  ROUTE_TYPE_COLORS,
  STATUS_LEGEND,
} from '../../../constants/transportJobStatusConstants';
import DateNavigation from '../TransportOrder/DateNavigation';
import JobStatusTable from './JobStatusTable';
import JobStatusCard from './JobStatusCard';
import JobStatusCardDetails from './JobStatusCardDetails';
import { useTranslation } from 'react-i18next';
import { SelectRouteScheduleTime } from '../Common-UI/SelectRouteScheduleTime';

const theme = (tenantColors) =>
  createTheme({
    palette: {
      primary: {
        main: tenantColors?.primary || '#1976d2',
      },
      secondary: {
        main: tenantColors?.secondary || '#dc004e',
      },
      background: {
        default: tenantColors?.backgroundSecondary || '#f4f7fa',
        paper: tenantColors?.cardBackground || '#ffffff',
      },
      // Let text colors be default
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          '@keyframes pulse': {
            '0%': {
              opacity: 1,
            },
            '50%': {
              opacity: 0.5,
            },
            '100%': {
              opacity: 1,
            },
          },
        },
      },
    },
  });

const TransportJobStatusPage = ({ loadView, userEmail }) => {
  const { t } = useTranslation('transportOrder');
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
  const getInitialJobStatus = () => {
    if (typeof window === 'undefined') return DEFAULT_JOB_STATUS;

    try {
      const origin = window.sessionStorage.getItem(
        'tms_job_tracking_origin'
      );
      if (origin === 'planning') {
        window.sessionStorage.removeItem('tms_job_tracking_origin');
        return 'PLANNED';
      }
    } catch {
      // ignore storage access issues
    }

    return DEFAULT_JOB_STATUS;
  };

  const [selectedJobStatus, setSelectedJobStatus] =
    useState(getInitialJobStatus); // PENDING, CANCELLED
  const [refreshing, setRefreshing] = useState(false);
  // Get tenant theme colors
  const themeColors = getTenantColors(userEmail);
  const currentTheme = useMemo(() => theme(themeColors), [themeColors]);
  // Date navigation state
  const [anchorEl, setAnchorEl] = useState(null);
  const openCalendar = Boolean(anchorEl);
  // const getRouteTimeSchedule = (date = new Date()) => {
  //   const hour = date.getHours();
  //   return hour < 12 ? 'MORNING' : 'EVENING';
  // };

    const getRouteTimeSchedule = (date = new Date()) => {
    return 'ALL';
  };

  // ✅ Lazy initialization (best practice)
  const [scheduleTime, setScheduleTime] = useState(() =>
    getRouteTimeSchedule()
  );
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
      console.log({ globalFilters });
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
          // const range = formatAssignedAtRange(globalFilters.date);
          // if (range) {
          //   body.filterFields.push({ key: 'createdAt', keyValue: range });
          // }
          const jobDate = new Date(globalFilters.date)
            .toISOString()
            .split('T')[0]; // YYYY-MM-DD
          body.filterFields.push({ key: 'jobDate', keyValue: jobDate });
        }
        if (scheduleTime && scheduleTime !== 'ALL') {
          body.filterFields.push({
            key: 'routeScheduleTime',
            keyValue: scheduleTime,
          });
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
            return status === 'DELIVERED';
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

          const routeScheduleTime =
            job.routeScheduleTime ||
            orders.find((order) => order.routeScheduleTime)?.routeScheduleTime ||
            'ALL';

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
            driver: { name: job.driverName || '', avatar: null },
            status: job.transportJobStatus || 'PENDING',
            routeType: 'Standard',
            routeScheduleTime,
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
      scheduleTime,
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
        const unique = allBranches
          .filter((b, i, self) => i === self.findIndex((x) => x.id === b.id))
          .sort((a, b) =>
            a.branchName.localeCompare(b.branchName, undefined, {
              numeric: true,
              sensitivity: 'base',
            })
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
      return t('jobTrack.today');
    } else if (compareDate.getTime() === compareYesterday.getTime()) {
      return t('jobTrack.yesterday');
    } else if (compareDate.getTime() === compareTomorrow.getTime()) {
      return t('jobTrack.tomorrow');
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    }
  };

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

  const normalizeStatusKey = (status) =>
    typeof status === 'string' ? status.toUpperCase() : status;

  const formatStatus = (status) => {
    const key = normalizeStatusKey(status);
    return JOB_STATUS_LABELS[key] || status || 'Unknown';
  };

  const getStatusColor = (status) => {
    const key = normalizeStatusKey(status);
    return JOB_STATUS_COLORS[key] || JOB_STATUS_COLORS.DEFAULT;
  };

  const getRouteTypeColor = (routeType) =>
    ROUTE_TYPE_COLORS[routeType] || ROUTE_TYPE_COLORS.DEFAULT;
  const filteredJobs = transportJobs.filter((job) => {
    // General search query match
    const matchesSearch =
      !searchQuery ||
      job.vehicleName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.driverName?.toLowerCase().includes(searchQuery.toLowerCase());

    // Check if any order in this job matches the searchQuery
    const orderMatchesSearch =
      job.transportOrders?.some((order) => {
        return (
          (order.branchName &&
            order.branchName
              .toLowerCase()
              .includes(searchQuery.toLowerCase())) ||
          (order.customerName &&
            order.customerName
              .toLowerCase()
              .includes(searchQuery.toLowerCase()))
        );
      }) ?? false;

    // ✅ Job-level route schedule filter
    const routeMatches =
      scheduleTime === 'ALL' ||
      job.routeScheduleTime === scheduleTime ||
      job.transportOrders?.some((order) => order.routeScheduleTime === scheduleTime) ||
      false;

    // Exclude PENDING status jobs from display
    const isNotPending = job.status !== 'PENDING';

    // Include job if it matches search query AND route schedule AND is not PENDING
    return (matchesSearch || orderMatchesSearch) && routeMatches && isNotPending;
  });

  const hasPlannedJobs = transportJobs?.some((job) => job.status === 'PLANNED');

  const openNewLoadScreen = () => {
    try {
      const filterParams = {
        search: debouncedSearch || searchQuery.trim(),
        scheduleTime,
        date: globalFilters?.date
          ? new Date(globalFilters.date).toISOString().split('T')[0]
          : null,
        vehicleId:
          selectedVehicleId && selectedVehicleId !== 'ALL'
            ? String(selectedVehicleId)
            : null,
        branchId:
          selectedBranchId && selectedBranchId !== 'ALL'
            ? String(selectedBranchId)
            : null,
        transportJobStatus:
          selectedJobStatus && selectedJobStatus !== 'ALL'
            ? selectedJobStatus
            : null,
      };
      sessionStorage.setItem(
        'tms_new_load_filter_params',
        JSON.stringify(filterParams)
      );
    } catch (error) {
      console.error('Error storing new load screen filters:', error);
    }

    if (typeof window !== 'undefined' && window.setActiveTab) {
      window.setActiveTab('Job Tracking/new-load');
      return;
    }

    window.location.href = '/new-load';
  };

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
    <ThemeProvider theme={currentTheme}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '90vh',
          overflow: 'hidden',
          backgroundColor: themeColors?.backgroundTertiary || '#f7f7f7',
        }}
      >
        <Box sx={{ p: 2, pl: 1 }}>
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
                {t('jobTrack.transportJobStatus')}
              </Typography>
              <Typography variant="subtitle1" color="text.secondary">
                {formatSelectedDate(globalFilters.date)}
              </Typography>
            </Box>

            {/* Search Bar with Refresh, View Toggle and Export - Right Side */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {/* <Box
              sx={{
                width: { xs: 160, sm: 180, md: 200 },
                '& > div': {
                  height: { xs: '40px', sm: '38px', md: '36px' },
                },
                '& .MuiTextField-root': {
                  height: { xs: '40px', sm: '38px', md: '36px' },
                  width: '100% !important',
                },
                '& .MuiInputBase-root': {
                  height: { xs: '40px', sm: '38px', md: '36px' },
                  minHeight: { xs: '40px', sm: '38px', md: '36px' },
                },
                '& .MuiOutlinedInput-input': {
                  padding: {
                    xs: '8px 12px',
                    sm: '7px 12px',
                    md: '6px 12px',
                  },
                  fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.875rem' },
                },
                '& > div > div:last-child': {
                  display: 'none',
                },
                '& .MuiOutlinedInput-root': {
                  height: { xs: '40px', sm: '38px', md: '36px' },
                  backgroundColor: 'white',
                  borderRadius: '8px !important',
                  '& fieldset': {
                    borderRadius: '8px !important',
                  },
                },
              }}
            >
              <GenericSearch
                placeholder="Search jobs..."
                onSearch={setSearchQuery}
                value={searchQuery}
                isMobile={false}
              />
            </Box> */}

              {/* Refresh Button */}
              <Button
                variant="outlined"
                size="small"
                startIcon={
                  refreshing ? (
                    <LoadingSpinner
                      variant="dotted-circle"
                      size={16}
                      color={themeColors.primary}
                      showMessage={false}
                    />
                  ) : (
                    <RefreshIcon />
                  )
                }
                onClick={handleRefresh}
                disabled={refreshing}
                sx={{
                  minWidth: '100px',
                  height: '38px',
                  textTransform: 'none',
                  borderColor: themeColors.primary,
                  color: themeColors.primary,
                  '&:hover': {
                    borderColor: themeColors.primary,
                    backgroundColor: `${themeColors.primary}0a`, // very light version of primary for hover
                  },
                }}
              >
                {refreshing ? t('jobTrack.refreshing') : t('jobTrack.refresh')}
              </Button>

              {/* Export Button */}
              {/* <Button
                variant="contained"
                startIcon={<UploadIcon />}
                onClick={handleExport}
                sx={{
                  backgroundColor: themeColors.primary,
                  '&:hover': {
                    backgroundColor:
                      themeColors.primaryDark || themeColors.primary,
                  },
                  textTransform: 'none',
                  height: '38px',
                }}
              >
                {t('jobTrack.export')}
              </Button> */}
              {/* New Load Screen Button */}
              <Button
                variant="outlined"
                startIcon={<LocalShippingIcon />}
                onClick={openNewLoadScreen}
                sx={{
                  borderColor: themeColors.primary,
                  color: themeColors.primary,
                  height: '38px',
                  textTransform: 'none',

                  ...(hasPlannedJobs && {
                    animation: 'pulseRing 1.6s infinite',
                    boxShadow: '0 0 0 0 rgba(0, 255, 102, 0.4)',
                  }),

                  '@keyframes pulseRing': {
                    '0%': {
                      boxShadow: '0 0 0 0 rgba(0, 255, 102, 0.6)',
                    },
                    '70%': {
                      boxShadow: '0 0 0 10px rgba(0, 255, 102, 0)',
                    },
                    '100%': {
                      boxShadow: '0 0 0 0 rgba(0, 255, 102, 0)',
                    },
                  },

                  '&:hover': {
                    borderColor: themeColors.primary,
                    backgroundColor: `${themeColors.primary}0a`,
                  },
                }}
              >
                {t('jobTrack.load')}
              </Button>
              {/* View Toggle Buttons */}
              <ToggleButtonGroup
                value={viewMode}
                exclusive
                onChange={handleViewModeChange}
                size="small"
                sx={{
                  '& .MuiToggleButton-root': {
                    border: '1px solid rgba(0, 0, 0, 0.12)',
                    px: {
                      xs: 1,
                      '@media (min-width: 820px) and (max-width: 1180px)': 1.25,
                      sm: 1.5,
                    },
                    minWidth: {
                      xs: 40,
                      '@media (min-width: 820px) and (max-width: 1180px)': 42,
                      sm: 44,
                    },
                    height: {
                      xs: 36,
                      '@media (min-width: 820px) and (max-width: 1180px)': 37,
                      sm: 38,
                    },
                    '&.Mui-selected': {
                      backgroundColor:
                        themeColors.backgroundTertiary ||
                        'rgba(46, 125, 50, 0.12)',
                      borderColor: themeColors.primary,
                      '&:hover': {
                        backgroundColor:
                          themeColors.backgroundTertiary ||
                          'rgba(46, 125, 50, 0.12)',
                        borderColor: themeColors.primary,
                      },
                    },
                    '&:hover': {
                      backgroundColor: 'action.hover',
                      borderColor: 'black',
                    },
                  },
                }}
              >
                <ToggleButton value="list" aria-label="list view">
                  <ViewListIcon
                    fontSize="small"
                    sx={{
                      fontSize: {
                        xs: '1.1rem',
                        '@media (min-width: 820px) and (max-width: 1180px)':
                          '1.15rem',
                        sm: '1.2rem',
                      },
                    }}
                  />
                </ToggleButton>
                <ToggleButton value="grid" aria-label="grid view">
                  <ViewModuleIcon
                    fontSize="small"
                    sx={{
                      fontSize: {
                        xs: '1.1rem',
                        '@media (min-width: 820px) and (max-width: 1180px)':
                          '1.15rem',
                        sm: '1.2rem',
                      },
                    }}
                  />
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Box>

          {/* Status Legend and Global Filters on same line */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              mb: 1,
              flexWrap: 'wrap',
              // gap: 4,
            }}
          >
            {/* Status Legend and Instructions - Left side */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ flexWrap: 'wrap', gap: 1 }}
              >
                {STATUS_LEGEND.map((item) => (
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
              <Typography
                variant="body2"
                sx={{ color: '#2e7d32', mt: 0.5, mb: { xs: 1, md: 0 } }}
              >
                {t('jobTrack.clickLoadToView')}
              </Typography>
            </Box>

            {/* Global Filters - Right side */}
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
              <Stack
                direction="row"
                spacing={0.5}
                sx={{ flexWrap: 'nowrap', gap: 0.5, alignItems: 'center' }}
              >
                <SelectRouteScheduleTime
                  scheduleTime={scheduleTime}
                  setScheduleTime={setScheduleTime}
                />
                {/* Date Navigation with Left/Right Arrows */}
                <DateNavigation
                  label={formatDateDisplay(globalFilters.date)}
                  onPrev={() => navigateDate('left')}
                  onNext={() => navigateDate('right')}
                  onLabelClick={handleCalendarClick}
                  sx={{ borderRadius: { xs: 1, sm: 2, md: 2 } }}
                  labelSx={{ color: themeColors.primary }}
                />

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
                        border: `1px solid ${themeColors.primary}`,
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
                    <SelectMenuItem value="ALL">
                      {t('jobTrack.allBranches')}
                    </SelectMenuItem>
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
                    minWidth: 100,
                    width: 120,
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
                        border: `1px solid ${themeColors.primary}`,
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
                    <SelectMenuItem value="ALL">
                      {t('jobTrack.allVehicles')}
                    </SelectMenuItem>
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
                    minWidth: 100,
                    width: 120,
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
                        border: `1px solid ${themeColors.primary}`,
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
                    {JOB_STATUS_OPTIONS.map((statusOption) => (
                      <SelectMenuItem
                        key={statusOption.value}
                        value={statusOption.value}
                      >
                        {statusOption.label}
                      </SelectMenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>
            </Box>
          </Box>
        </Box>

        {/* Jobs Display - Table or Grid - Scrollable */}
        <Box sx={{ px: 2, pl: 1, pb: 3, flexGrow: 1, overflow: 'hidden' }}>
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
            <JobStatusTable
              filteredJobs={filteredJobs}
              getRouteTypeColor={getRouteTypeColor}
              formatStatus={formatStatus}
              getStatusColor={getStatusColor}
              openDetails={openDetails}
            />
          ) : (
            <JobStatusCardDetails
              filteredJobs={filteredJobs}
              getRouteTypeColor={getRouteTypeColor}
              formatStatus={formatStatus}
              getStatusColor={getStatusColor}
              openDetails={openDetails}
            />
          )}
        </Box>

        {/* Right-side Details Drawer */}
        <Drawer
          anchor="right"
          open={detailsOpen}
          onClose={closeDetails}
          PaperProps={{ sx: { width: 580 } }}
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
      </Box>
    </ThemeProvider>
  );
};

export default TransportJobStatusPage;
