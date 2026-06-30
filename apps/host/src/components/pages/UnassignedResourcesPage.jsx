import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LoginIcon from '@mui/icons-material/Login';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { Calendar } from 'primereact/calendar';
import {
  GenericSearch,
  PageLoader,
  PaginationComponent,
  getTenantColors,
} from '@tms/shared';
import MainContent from '../main_content/MainContent';
import AssignVehicleToDriverModal from './AssignVehicleToDriverModal';
import CreateDriverLoginModal from './CreateDriverLoginModal';
import {
  formatDriverDisplayName,
  getAllDriversPaginated,
  getAssignedVehiclesForDate,
  getDriverAssignedVehicle,
  getDriversWithoutUserAccounts,
  getUnassignedBranches,
  getVehicleShiftTimes,
} from '../../services/UnassignedResourcesService';

const DEFAULT_PAGE_SIZE = 20;

const SCHEDULE_LABELS = {
  MORNING: 'Morning',
  EVENING: 'Evening',
  ON_DEMAND: 'On Demand',
  NIGHT: 'Night',
};

const SCHEDULE_COLORS = {
  MORNING: '#4CAF50',
  EVENING: '#FF9800',
  ON_DEMAND: '#9C27B0',
  NIGHT: '#2196F3',
};

const getScheduleLabel = (schedule) =>
  SCHEDULE_LABELS[schedule] || schedule || 'N/A';

const getScheduleColor = (schedule) =>
  SCHEDULE_COLORS[schedule] || '#9E9E9E';

const navigateToVehiclePage = (registrationPlate) => {
  const registration = registrationPlate?.trim();
  if (!registration) return;

  try {
    sessionStorage.setItem('vehicleFilter', registration);
  } catch {
    // storage may be blocked
  }

  if (typeof window !== 'undefined' && window.setActiveTab) {
    window.setActiveTab('Vehicles');
  }
};

const PAGE_CONFIG = {
  branches: {
    title: 'Unassigned Branches',
    subtitle:
      'Branches that are not linked to any route. Assign them from Routes setup or edit an existing route.',
    emptyTitle: 'All branches are on a route',
    emptyMessage: 'Every branch is assigned to at least one route.',
    actionLabel: 'Open Routes',
    actionTab: 'Routes',
    paginated: false,
    fetch: () => getUnassignedBranches(),
    showDate: false,
    summaryLabel: (count) => `${count} unassigned`,
    searchPlaceholder: 'Search branches…',
    columns: [
      {
        id: 'name',
        label: 'Branch',
        render: (row) =>
          row.branchName || row.name || row.locationName || '—',
      },
      {
        id: 'code',
        label: 'Code',
        render: (row) => row.branchCode || row.code || '—',
      },
      {
        id: 'city',
        label: 'City',
        render: (row) => row.city || row.locationCity || '—',
      },
    ],
    getSearchText: (row) =>
      [row.branchName, row.name, row.locationName, row.branchCode, row.city]
        .filter(Boolean)
        .join(' '),
    getRowKey: (row, index) => row.id || row.branchId || `branch-${index}`,
  },
  vehicles: {
    title: 'Vehicle Allocations',
    subtitle:
      'Vehicles scheduled on transport jobs for the selected date, including assigned shift times.',
    emptyTitle: 'No vehicle allocations for this date',
    emptyMessage:
      'No active vehicles are assigned to a transport job on this date.',
    actionLabel: 'Open Job Planning',
    actionTab: 'Job Planning',
    paginated: true,
    fetch: ({ date, page, size }) =>
      getAssignedVehiclesForDate(date, { page, size }),
    showDate: true,
    summaryLabel: (count, dateLabel) => `${count} allocated · ${dateLabel}`,
    searchPlaceholder: 'Search vehicles on this page…',
    columns: [
      {
        id: 'registration',
        label: 'Registration',
        render: (row) =>
          row.registrationPlate || row.registrationNo || row.plateNumber || '—',
      },
      {
        id: 'name',
        label: 'Name',
        render: (row) => row.name || row.vehicleName || '—',
      },
      {
        id: 'shifts',
        label: 'Shift',
        render: (row) => {
          const shifts = getVehicleShiftTimes(row);
          if (!shifts.length) return '';

          return (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {shifts.map((shift) => (
                <Chip
                  key={shift}
                  label={getScheduleLabel(shift)}
                  size="small"
                  sx={{
                    backgroundColor: getScheduleColor(shift),
                    color: '#fff',
                    fontWeight: 600,
                    fontSize: '11px',
                    height: 22,
                  }}
                />
              ))}
            </Box>
          );
        },
      },
      {
        id: 'capacity',
        label: 'Capacity',
        render: (row) =>
          row.capacity != null && row.capacity !== '' ? row.capacity : '—',
      },
      {
        id: 'status',
        label: 'Status',
        render: (row) => row.status || row.vehicleStatus || '—',
      },
    ],
    getSearchText: (row) =>
      [
        row.registrationPlate,
        row.registrationNo,
        row.plateNumber,
        row.name,
        row.vehicleName,
        row.status,
        ...getVehicleShiftTimes(row),
      ]
        .filter(Boolean)
        .join(' '),
    getRowKey: (row, index) => row.id || `vehicle-${index}`,
  },
  drivers: {
    title: 'Driver Allocation',
    subtitle:
      'Active drivers, vehicle pairings, and system login status. Create a login for drivers who cannot sign in yet.',
    emptyTitle: 'No drivers found',
    emptyMessage: 'There are no active drivers to display.',
    actionLabel: 'Open Drivers',
    actionTab: 'Drivers',
    paginated: true,
    fetch: ({ page, size }) => getAllDriversPaginated({ page, size }),
    showDate: false,
    summaryLabel: (count) => `${count} drivers`,
    searchPlaceholder: 'Search drivers on this page…',
    columns: [
      {
        id: 'name',
        label: 'Driver',
        render: (row) => formatDriverDisplayName(row),
      },
      {
        id: 'assignedTo',
        label: 'Assigned Vehicle',
        render: (row) => {
          const assigned = getDriverAssignedVehicle(row);
          if (!assigned?.registration) {
            return (
              <Typography variant="body2" color="text.secondary">
                Not assigned
              </Typography>
            );
          }

          return (
            <Typography
              component="span"
              onClick={() => navigateToVehiclePage(assigned.registration)}
              sx={{
                color: 'primary.main',
                cursor: 'pointer',
                textDecoration: 'underline',
                fontWeight: 600,
                fontSize: 'inherit',
              }}
            >
              {assigned.label}
            </Typography>
          );
        },
      },
      {
        id: 'phone',
        label: 'Phone',
        render: (row) =>
          row.primaryPhoneNumber ||
          row.secondaryPhoneNumber ||
          row.phone ||
          row.mobile ||
          row.contactNumber ||
          '—',
      },
      {
        id: 'email',
        label: 'Email',
        render: (row) => row.email || '—',
      },
      {
        id: 'license',
        label: 'License',
        render: (row) => row.licenseNumber || row.drivingLicenseNo || '—',
      },
    ],
    getSearchText: (row) => {
      const assigned = getDriverAssignedVehicle(row);
      return [
        formatDriverDisplayName(row),
        row.firstName,
        row.lastName,
        row.primaryPhoneNumber,
        row.secondaryPhoneNumber,
        row.email,
        row.licenseNumber,
        assigned?.label,
        assigned?.registration,
      ]
        .filter(Boolean)
        .join(' ');
    },
    getRowKey: (row, index) => row.id || `driver-${index}`,
  },
};

const formatDisplayDate = (date) =>
  date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const UnassignedResourcesPage = ({ type = 'branches', userInfo }) => {
  const config = PAGE_CONFIG[type] || PAGE_CONFIG.branches;
  const tenantColors = getTenantColors(userInfo?.tenantId);
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [paginationInfo, setPaginationInfo] = useState({
    totalElements: 0,
    first: true,
    last: true,
    empty: true,
  });
  const [withoutLoginDriverIds, setWithoutLoginDriverIds] = useState(new Set());
  const [loginStatusLoading, setLoginStatusLoading] = useState(false);
  const [loginModalDriver, setLoginModalDriver] = useState(null);
  const [assignVehicleModalDriver, setAssignVehicleModalDriver] = useState(null);

  const isDriverAllocation = type === 'drivers';

  const driverHasAssignedVehicle = useCallback(
    (driver) => Boolean(getDriverAssignedVehicle(driver)?.registration),
    []
  );

  const loadDriverLoginStatus = useCallback(async () => {
    if (!isDriverAllocation || !userInfo?.tenantId) {
      setWithoutLoginDriverIds(new Set());
      return;
    }

    setLoginStatusLoading(true);
    try {
      const result = await getDriversWithoutUserAccounts(userInfo.tenantId, {
        page: 0,
        size: 5000,
      });
      const ids = new Set(
        (result?.content || [])
          .map((driver) => Number(driver?.id))
          .filter((id) => !Number.isNaN(id))
      );
      setWithoutLoginDriverIds(ids);
    } catch (err) {
      console.error('Failed to load drivers without user accounts:', err);
      setWithoutLoginDriverIds(new Set());
    } finally {
      setLoginStatusLoading(false);
    }
  }, [isDriverAllocation, userInfo?.tenantId]);

  const driverHasSystemLogin = useCallback(
    (driver) => {
      const driverId = Number(driver?.id);
      if (Number.isNaN(driverId)) return null;
      return !withoutLoginDriverIds.has(driverId);
    },
    [withoutLoginDriverIds]
  );

  const tableColumns = useMemo(() => {
    if (!isDriverAllocation) return config.columns;

    return [
      ...config.columns,
      {
        id: 'systemLogin',
        label: 'System Login',
        render: (row) => {
          if (loginStatusLoading) {
            return (
              <Typography variant="body2" color="text.secondary">
                Checking…
              </Typography>
            );
          }

          const hasLogin = driverHasSystemLogin(row);
          if (hasLogin == null) {
            return '—';
          }

          return hasLogin ? (
            <Chip
              icon={<CheckCircleOutlineIcon />}
              label="Available"
              size="small"
              color="success"
              variant="outlined"
              sx={{ fontWeight: 600 }}
            />
          ) : (
            <Chip
              icon={<WarningAmberRoundedIcon />}
              label="Not available"
              size="small"
              color="warning"
              variant="outlined"
              sx={{ fontWeight: 600 }}
            />
          );
        },
      },
      {
        id: 'actions',
        label: 'Actions',
        render: (row) => {
          const hasVehicle = driverHasAssignedVehicle(row);
          const hasLogin = loginStatusLoading ? null : driverHasSystemLogin(row);
          const showCreateLogin = hasLogin === false;
          const showAssignVehicle = !hasVehicle;

          if (loginStatusLoading && !showAssignVehicle) {
            return '—';
          }

          if (!showCreateLogin && !showAssignVehicle) {
            return '—';
          }

          return (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {showAssignVehicle && (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<DirectionsCarIcon fontSize="small" />}
                  onClick={() => setAssignVehicleModalDriver(row)}
                >
                  Assign vehicle
                </Button>
              )}
              {showCreateLogin && (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<LoginIcon fontSize="small" />}
                  onClick={() => setLoginModalDriver(row)}
                >
                  Create login
                </Button>
              )}
            </Box>
          );
        },
      },
    ];
  }, [
    config.columns,
    driverHasAssignedVehicle,
    driverHasSystemLogin,
    isDriverAllocation,
    loginStatusLoading,
  ]);

  const handleLoginCreated = useCallback((driver) => {
    const driverId = Number(driver?.id);
    if (Number.isNaN(driverId)) return;
    setWithoutLoginDriverIds((prev) => {
      const next = new Set(prev);
      next.delete(driverId);
      return next;
    });
  }, []);

  const loadItems = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError(null);

        if (config.paginated) {
          const result = await config.fetch({
            date: config.showDate ? selectedDate : undefined,
            page: currentPage - 1,
            size: pageSize,
          });
          setItems(Array.isArray(result?.content) ? result.content : []);
          setPaginationInfo({
            totalElements: result?.totalElements ?? 0,
            first: result?.first ?? true,
            last: result?.last ?? true,
            empty: (result?.totalElements ?? 0) === 0,
          });

          if (isDriverAllocation) {
            await loadDriverLoginStatus();
          }
        } else {
          const data = await config.fetch();
          setItems(Array.isArray(data) ? data : []);
          setPaginationInfo({
            totalElements: Array.isArray(data) ? data.length : 0,
            first: true,
            last: true,
            empty: !Array.isArray(data) || data.length === 0,
          });
        }
      } catch (err) {
        console.error(`Failed to load unassigned ${type}:`, err);
        setError(`Could not load unassigned ${type}. Please try again.`);
        setItems([]);
        setPaginationInfo({
          totalElements: 0,
          first: true,
          last: true,
          empty: true,
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [config, currentPage, isDriverAllocation, loadDriverLoginStatus, pageSize, selectedDate, type]
  );

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  useEffect(() => {
    setCurrentPage(1);
    setSearch('');
  }, [type, selectedDate]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((row) =>
      config.getSearchText(row).toLowerCase().includes(q)
    );
  }, [config, items, search]);

  const totalCount = config.paginated
    ? paginationInfo.totalElements
    : filteredItems.length;

  const summaryCount = config.paginated
    ? paginationInfo.totalElements
    : filteredItems.length;

  const chipLabel = config.summaryLabel
    ? config.showDate
      ? config.summaryLabel(summaryCount, formatDisplayDate(selectedDate))
      : config.summaryLabel(summaryCount)
    : config.showDate
      ? `${summaryCount} unassigned · ${formatDisplayDate(selectedDate)}`
      : `${summaryCount} unassigned`;

  const chipColor =
    type === 'branches' ? (summaryCount > 0 ? 'warning' : 'success') : 'default';

  const navigateTo = (tabLabel) => {
    if (typeof window !== 'undefined' && window.setActiveTab) {
      window.setActiveTab(tabLabel);
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    setSearch('');
  };

  const handlePageSizeChange = (size) => {
    setPageSize(Number(size));
    setCurrentPage(1);
    setSearch('');
  };

  if (loading && !refreshing) {
    return (
      <PageLoader
        message="Loading…"
        variant="dotted-circle"
        size={60}
        color={tenantColors.primary || '#053E7F'}
        height="100%"
      />
    );
  }

  const rowOffset = config.paginated ? (currentPage - 1) * pageSize : 0;

  return (
    <MainContent>
      <Box sx={{ p: { xs: 1.5, md: 2 }, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 2,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Box sx={{ minWidth: 240, flex: 1 }}>
            <Typography variant="h6" fontWeight={700}>
              {config.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {config.subtitle}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
            {config.showDate && (
              <Box sx={{ minWidth: 180 }}>
                <Calendar
                  value={selectedDate}
                  onChange={(e) => {
                    const next = e.value ? new Date(e.value) : new Date();
                    next.setHours(0, 0, 0, 0);
                    setSelectedDate(next);
                  }}
                  dateFormat="M dd, yy"
                  showIcon
                  readOnlyInput
                  style={{ width: '100%' }}
                />
              </Box>
            )}
            <Chip
              icon={
                type === 'branches' ? (
                  summaryCount > 0 ? (
                    <WarningAmberRoundedIcon />
                  ) : (
                    <CheckCircleOutlineIcon />
                  )
                ) : undefined
              }
              label={chipLabel}
              color={chipColor}
              variant="outlined"
            />
            <Button
              variant="outlined"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={() => loadItems(true)}
              disabled={refreshing}
            >
              Refresh
            </Button>
            {(config.secondaryActions || []).map((action) => (
              <Button
                key={action.tab}
                variant="outlined"
                size="small"
                onClick={() => navigateTo(action.tab)}
              >
                {action.label}
              </Button>
            ))}
            <Button
              variant="contained"
              size="small"
              onClick={() => navigateTo(config.actionTab)}
              sx={{
                backgroundColor: tenantColors.primary,
                '&:hover': { backgroundColor: tenantColors.primaryDark || tenantColors.primary },
              }}
            >
              {config.actionLabel}
            </Button>
          </Box>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ p: 2, pb: filteredItems.length > 0 ? 0 : 2 }}>
            <Box sx={{ maxWidth: 360, mb: 2 }}>
              <GenericSearch
                placeholder={config.searchPlaceholder}
                value={search}
                onSearch={setSearch}
              />
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {!error && totalCount === 0 && (
              <Alert severity="success" icon={<CheckCircleOutlineIcon />}>
                <Typography variant="subtitle2" fontWeight={700}>
                  {config.emptyTitle}
                </Typography>
                <Typography variant="body2">{config.emptyMessage}</Typography>
              </Alert>
            )}

            {!error && totalCount > 0 && filteredItems.length === 0 && search && (
              <Alert severity="info" sx={{ mb: 2 }}>
                No matches on this page. Try another page or clear the search.
              </Alert>
            )}

            {filteredItems.length > 0 && (
              <TableContainer sx={{ maxHeight: 'calc(100vh - 380px)' }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, width: 56 }}>#</TableCell>
                      {tableColumns.map((col) => (
                        <TableCell key={col.id} sx={{ fontWeight: 700 }}>
                          {col.label}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredItems.map((row, index) => (
                      <TableRow key={config.getRowKey(row, index)} hover>
                        <TableCell>{rowOffset + index + 1}</TableCell>
                        {tableColumns.map((col) => (
                          <TableCell key={col.id}>{col.render(row)}</TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>

          {config.paginated && totalCount > 0 && (
            <PaginationComponent
              totalItems={paginationInfo.totalElements}
              pageSize={pageSize}
              currentPage={currentPage}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
              isLoading={refreshing}
              first={paginationInfo.first}
              last={paginationInfo.last}
              empty={paginationInfo.empty}
            />
          )}
        </Paper>
      </Box>

      {isDriverAllocation && (
        <>
          <CreateDriverLoginModal
            open={Boolean(loginModalDriver)}
            driver={loginModalDriver}
            tenantId={userInfo?.tenantId}
            onClose={() => setLoginModalDriver(null)}
            onSuccess={handleLoginCreated}
          />
          <AssignVehicleToDriverModal
            open={Boolean(assignVehicleModalDriver)}
            driver={assignVehicleModalDriver}
            onClose={() => setAssignVehicleModalDriver(null)}
            onSuccess={() => loadItems(true)}
          />
        </>
      )}
    </MainContent>
  );
};

export default UnassignedResourcesPage;
