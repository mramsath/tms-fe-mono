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
import { Calendar } from 'primereact/calendar';
import { GenericSearch, PageLoader, getTenantColors } from '@tms/shared';
import MainContent from '../main_content/MainContent';
import {
  getUnassignedBranches,
  getUnassignedDrivers,
  getUnassignedVehiclesForDate,
} from '../../services/UnassignedResourcesService';

const PAGE_CONFIG = {
  branches: {
    title: 'Unassigned Branches',
    subtitle:
      'Branches that are not linked to any route. Assign them from Routes setup or edit an existing route.',
    emptyTitle: 'All branches are on a route',
    emptyMessage: 'Every branch is assigned to at least one route.',
    actionLabel: 'Open Routes',
    actionTab: 'Routes',
    fetch: () => getUnassignedBranches(),
    showDate: false,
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
    title: 'Unassigned Vehicles',
    subtitle:
      'Active vehicles with no transport job scheduled for the selected date.',
    emptyTitle: 'All vehicles are assigned today',
    emptyMessage:
      'Every active vehicle is linked to a job on this date.',
    actionLabel: 'Open Job Planning',
    actionTab: 'Job Planning',
    fetch: (date) => getUnassignedVehiclesForDate(date),
    showDate: true,
    searchPlaceholder: 'Search vehicles…',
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
        row.name,
        row.vehicleName,
        row.status,
      ]
        .filter(Boolean)
        .join(' '),
    getRowKey: (row, index) => row.id || `vehicle-${index}`,
  },
  drivers: {
    title: 'Unassigned Drivers',
    subtitle:
      'Active drivers not paired with any vehicle. Assign them from the Drivers page.',
    emptyTitle: 'All drivers have a vehicle',
    emptyMessage: 'Every active driver is paired with a vehicle.',
    actionLabel: 'Open Drivers',
    actionTab: 'Drivers',
    fetch: () => getUnassignedDrivers(),
    showDate: false,
    searchPlaceholder: 'Search drivers…',
    columns: [
      {
        id: 'name',
        label: 'Driver',
        render: (row) => row.name || row.driverName || '—',
      },
      {
        id: 'phone',
        label: 'Phone',
        render: (row) => row.phone || row.mobile || row.contactNumber || '—',
      },
      {
        id: 'license',
        label: 'License',
        render: (row) => row.licenseNumber || row.drivingLicenseNo || '—',
      },
      {
        id: 'status',
        label: 'Status',
        render: (row) => row.status || row.driverStatus || '—',
      },
    ],
    getSearchText: (row) =>
      [row.name, row.driverName, row.phone, row.mobile, row.licenseNumber]
        .filter(Boolean)
        .join(' '),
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

  const loadItems = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setError(null);
        const data = await config.fetch(
          config.showDate ? selectedDate : undefined
        );
        setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(`Failed to load unassigned ${type}:`, err);
        setError(`Could not load unassigned ${type}. Please try again.`);
        setItems([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [config, selectedDate, type]
  );

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((row) =>
      config.getSearchText(row).toLowerCase().includes(q)
    );
  }, [config, items, search]);

  const navigateTo = (tabLabel) => {
    if (typeof window !== 'undefined' && window.setActiveTab) {
      window.setActiveTab(tabLabel);
    }
  };

  if (loading) {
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
                filteredItems.length > 0 ? (
                  <WarningAmberRoundedIcon />
                ) : (
                  <CheckCircleOutlineIcon />
                )
              }
              label={
                config.showDate
                  ? `${filteredItems.length} unassigned · ${formatDisplayDate(selectedDate)}`
                  : `${filteredItems.length} unassigned`
              }
              color={filteredItems.length > 0 ? 'warning' : 'success'}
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
            p: 2,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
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

          {!error && filteredItems.length === 0 && (
            <Alert severity="success" icon={<CheckCircleOutlineIcon />}>
              <Typography variant="subtitle2" fontWeight={700}>
                {config.emptyTitle}
              </Typography>
              <Typography variant="body2">{config.emptyMessage}</Typography>
            </Alert>
          )}

          {filteredItems.length > 0 && (
            <TableContainer sx={{ maxHeight: 'calc(100vh - 320px)' }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, width: 56 }}>#</TableCell>
                    {config.columns.map((col) => (
                      <TableCell key={col.id} sx={{ fontWeight: 700 }}>
                        {col.label}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredItems.map((row, index) => (
                    <TableRow key={config.getRowKey(row, index)} hover>
                      <TableCell>{index + 1}</TableCell>
                      {config.columns.map((col) => (
                        <TableCell key={col.id}>{col.render(row)}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      </Box>
    </MainContent>
  );
};

export default UnassignedResourcesPage;
