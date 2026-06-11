import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SyncIcon from '@mui/icons-material/Sync';
import AddBusinessOutlinedIcon from '@mui/icons-material/AddBusinessOutlined';
import AddLocationAltOutlinedIcon from '@mui/icons-material/AddLocationAltOutlined';
import GpsFixedOutlinedIcon from '@mui/icons-material/GpsFixedOutlined';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import { GenericSearch, PageLoader, SnackbarComponentMUI, ModalView, getTenantColors } from '@tms/shared';
import MainContent from '../main_content/MainContent';
import GeofenceDrawer from '../geofences/GeofenceDrawer';
import {
  fetchAllBranchLocations,
  fetchCustomers,
  fetchGeofencesWithAssignmentStatus,
  syncGeofencesFromWialon,
  createBranchFromGeofence,
  partitionBranchesByGeofence,
} from '../../services/BranchGeofenceService';

const TAB = {
  GEOFENCES: 0,
  MISSING: 1,
  ALL: 2,
};

const compareValues = (a, b, order) => {
  const aVal = a == null ? '' : String(a).toLowerCase();
  const bVal = b == null ? '' : String(b).toLowerCase();
  const cmp = aVal.localeCompare(bVal, undefined, {
    sensitivity: 'base',
    numeric: true,
  });
  return order === 'asc' ? cmp : -cmp;
};

const sortRows = (rows, orderBy, order, getValue) => {
  const list = [...rows];
  list.sort((a, b) => compareValues(getValue(a), getValue(b), order));
  return list;
};

const SortableHeader = ({ column, label, orderBy, order, onSort, sx, align }) => (
  <TableCell align={align} sx={{ fontWeight: 700, ...sx }}>
    <TableSortLabel
      active={orderBy === column}
      direction={orderBy === column ? order : 'asc'}
      onClick={() => onSort(column)}
    >
      {label}
    </TableSortLabel>
  </TableCell>
);

const BranchGeofencesPage = ({ userInfo }) => {
  const tenantColors = getTenantColors(userInfo?.tenantId);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [branches, setBranches] = useState([]);
  const [geofences, setGeofences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [geofencesLoading, setGeofencesLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [creatingGeofenceId, setCreatingGeofenceId] = useState(null);
  const [error, setError] = useState(null);
  const [geofencesError, setGeofencesError] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState(TAB.GEOFENCES);
  const [orderBy, setOrderBy] = useState('branchName');
  const [order, setOrder] = useState('asc');
  const [geofenceOrderBy, setGeofenceOrderBy] = useState('name');
  const [geofenceOrder, setGeofenceOrder] = useState('asc');
  const [showGeofenceModal, setShowGeofenceModal] = useState(false);

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const list = await fetchCustomers();
        setCustomers(list);
        if (list.length > 0) {
          const firstId = list[0].customerId ?? list[0].id;
          setSelectedCustomerId(String(firstId));
        }
      } catch (err) {
        console.error('Failed to load customers:', err);
      }
    };

    loadCustomers();
  }, []);

  const loadBranches = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const params = {};
      if (userInfo?.tenantId) {
        params.tenantId = userInfo.tenantId;
      }

      const data = await fetchAllBranchLocations(params);
      setBranches(data);
    } catch (err) {
      console.error('Failed to load branch geofence data:', err);
      setError('Could not load branches. Please try again.');
      setBranches([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userInfo?.tenantId]);

  const loadGeofences = useCallback(async (customerId = selectedCustomerId) => {
    if (!customerId) {
      setGeofences([]);
      return;
    }

    try {
      setGeofencesLoading(true);
      setGeofencesError(null);

      const data = await fetchGeofencesWithAssignmentStatus(customerId);
      setGeofences(data);
    } catch (err) {
      console.error('Failed to load geofences:', err);
      setGeofencesError('Could not load geofences. Please try again.');
      setGeofences([]);
    } finally {
      setGeofencesLoading(false);
    }
  }, [selectedCustomerId]);

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  useEffect(() => {
    if (selectedCustomerId) {
      loadGeofences(selectedCustomerId);
    }
  }, [selectedCustomerId, loadGeofences]);

  const { withoutGeofence, withGeofence } = useMemo(
    () => partitionBranchesByGeofence(branches),
    [branches]
  );

  const unassignedGeofenceCount = useMemo(
    () => geofences.filter((geofence) => geofence.isUnassigned).length,
    [geofences]
  );

  const sourceList =
    activeTab === TAB.MISSING
      ? withoutGeofence
      : activeTab === TAB.ALL
        ? branches
        : [];

  const filteredBranches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sourceList;
    return sourceList.filter((row) =>
      [
        row.branchName,
        row.branchCode,
        row.city,
        row.phoneNumber,
        row.geofenceName,
        row.geofenceId,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [search, sourceList]);

  const filteredGeofences = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return geofences;
    return geofences.filter((row) =>
      [
        row.name,
        row.type,
        row.description,
        row.id,
        row.customerId,
        row.isUnassigned ? 'unassigned' : 'assigned',
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [search, geofences]);

  const branchSortValue = useCallback(
    (row) => {
      switch (orderBy) {
        case 'branchCode':
          return row.branchCode;
        case 'city':
          return row.city;
        case 'phoneNumber':
          return row.phoneNumber;
        case 'geofenceName':
          return row.geofenceName;
        case 'geofenceId':
          return row.geofenceId;
        case 'status':
          return row.hasGeofence ? 'assigned' : 'missing';
        case 'branchName':
        default:
          return row.branchName;
      }
    },
    [orderBy]
  );

  const geofenceSortValue = useCallback(
    (row) => {
      switch (geofenceOrderBy) {
        case 'type':
          return row.type;
        case 'description':
          return row.description;
        case 'id':
          return row.id;
        case 'customerId':
          return row.customerId;
        case 'assignment':
          return row.isUnassigned ? 'unassigned' : 'assigned';
        case 'action':
          return row.isUnassigned ? 'create branch' : 'linked';
        case 'rowNum':
          return row.id;
        case 'name':
        default:
          return row.name;
      }
    },
    [geofenceOrderBy]
  );

  const sortedBranches = useMemo(
    () => sortRows(filteredBranches, orderBy, order, branchSortValue),
    [filteredBranches, order, orderBy, branchSortValue]
  );

  const sortedGeofences = useMemo(
    () =>
      sortRows(filteredGeofences, geofenceOrderBy, geofenceOrder, geofenceSortValue),
    [filteredGeofences, geofenceOrder, geofenceOrderBy, geofenceSortValue]
  );

  const handleBranchSort = (column) => {
    if (orderBy === column) {
      setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setOrderBy(column);
    setOrder('asc');
  };

  const handleGeofenceSort = (column) => {
    if (geofenceOrderBy === column) {
      setGeofenceOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setGeofenceOrderBy(column);
    setGeofenceOrder('asc');
  };

  const handleRefresh = () => {
    loadBranches(true);
    if (selectedCustomerId) {
      loadGeofences(selectedCustomerId);
    }
  };

  const handleSyncWialon = async () => {
    if (!selectedCustomerId) {
      setSnackbar({
        open: true,
        message: 'Please select a customer first.',
        severity: 'warning',
      });
      return;
    }

    setIsSyncing(true);
    try {
      const synced = await syncGeofencesFromWialon(selectedCustomerId);
      const syncedCount = Array.isArray(synced) ? synced.length : 0;
      await loadGeofences(selectedCustomerId);
      await loadBranches(true);

      setSnackbar({
        open: true,
        message:
          syncedCount > 0
            ? `Wialon sync completed. ${syncedCount} geofence${syncedCount !== 1 ? 's' : ''} synced.`
            : 'Wialon sync completed successfully.',
        severity: 'success',
      });
    } catch (err) {
      console.error('Wialon sync failed:', err);
      setSnackbar({
        open: true,
        message: 'Error syncing with Wialon. Please try again.',
        severity: 'error',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCreateBranchFromGeofence = async (geofence) => {
    if (!selectedCustomerId || !geofence?.id || !geofence.isUnassigned) return;

    setCreatingGeofenceId(geofence.id);
    try {
      await createBranchFromGeofence(selectedCustomerId, geofence);
      setSnackbar({
        open: true,
        message: `Branch "${geofence.name}" created from geofence.`,
        severity: 'success',
      });
      await loadGeofences(selectedCustomerId);
      await loadBranches(true);
    } catch (err) {
      console.error('Failed to create branch from geofence:', err);
      setSnackbar({
        open: true,
        message:
          err?.response?.data?.message ||
          'Failed to create branch from geofence.',
        severity: 'error',
      });
    } finally {
      setCreatingGeofenceId(null);
    }
  };

  const handleGeofenceCreated = async () => {
    setShowGeofenceModal(false);
    setSnackbar({
      open: true,
      message: 'Geofence created successfully.',
      severity: 'success',
    });
    if (selectedCustomerId) {
      await loadGeofences(selectedCustomerId);
    }
  };

  const handleOpenNewGeofence = () => {
    if (!selectedCustomerId) {
      setSnackbar({
        open: true,
        message: 'Please select a customer first.',
        severity: 'warning',
      });
      return;
    }
    setShowGeofenceModal(true);
  };

  if (loading && !refreshing) {
    return (
      <PageLoader
        message="Loading branches…"
        variant="dotted-circle"
        size={60}
        color={tenantColors.primary || '#053E7F'}
        height="100%"
      />
    );
  }

  const showGeofenceColumn = activeTab === TAB.ALL;
  const showMissingStatusColumn = activeTab === TAB.MISSING;
  const isGeofencesTab = activeTab === TAB.GEOFENCES;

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
              Wialon Geofences
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              All geofences for the selected customer, branches missing assignment, and full branch list.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel id="branch-geofence-customer-label">Customer</InputLabel>
              <Select
                labelId="branch-geofence-customer-label"
                label="Customer"
                value={selectedCustomerId}
                onChange={(event) => setSelectedCustomerId(event.target.value)}
              >
                {customers.map((customer) => {
                  const id = customer.customerId ?? customer.id;
                  return (
                    <MenuItem key={id} value={String(id)}>
                      {customer.customerName || customer.name || `Customer ${id}`}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
            <Chip
              icon={
                withoutGeofence.length > 0 ? (
                  <WarningAmberRoundedIcon />
                ) : (
                  <CheckCircleOutlineIcon />
                )
              }
              label={`${geofences.length} geofences · ${unassignedGeofenceCount} unassigned · ${withoutGeofence.length} branches missing · ${withGeofence.length} assigned`}
              color={withoutGeofence.length > 0 ? 'warning' : 'success'}
              variant="outlined"
              size="small"
            />
            <Button
              variant="outlined"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
              disabled={refreshing || geofencesLoading}
            >
              Refresh
            </Button>
            <Button
              variant="outlined"
              size="small"
              startIcon={isSyncing ? <CircularProgress size={14} /> : <SyncIcon />}
              onClick={handleSyncWialon}
              disabled={isSyncing || !selectedCustomerId}
            >
              {isSyncing ? 'Syncing…' : 'Sync Wialon'}
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddLocationAltOutlinedIcon />}
              onClick={handleOpenNewGeofence}
              disabled={!selectedCustomerId}
              sx={{
                backgroundColor: tenantColors.primary,
                '&:hover': {
                  backgroundColor: tenantColors.primaryDark || tenantColors.primary,
                },
              }}
            >
              New Geofence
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
          <Tabs
            value={activeTab}
            onChange={(_event, value) => {
              setActiveTab(value);
              setSearch('');
              if (value === TAB.GEOFENCES) {
                setGeofenceOrderBy('name');
                setGeofenceOrder('asc');
              } else {
                setOrderBy('branchName');
                setOrder('asc');
              }
            }}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              px: 1,
              borderBottom: '1px solid',
              borderColor: 'divider',
              minHeight: 44,
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                minHeight: 44,
                fontSize: '0.85rem',
              },
            }}
          >
            <Tab
              icon={<MapOutlinedIcon sx={{ fontSize: 18 }} />}
              iconPosition="start"
              label={`Geofences (${geofences.length})`}
            />
            <Tab
              icon={<WarningAmberRoundedIcon sx={{ fontSize: 18 }} />}
              iconPosition="start"
              label={`Branches without Geofence (${withoutGeofence.length})`}
            />
            <Tab
              icon={<GpsFixedOutlinedIcon sx={{ fontSize: 18 }} />}
              iconPosition="start"
              label={`All Branches (${branches.length})`}
            />
          </Tabs>

          <Box sx={{ p: 2 }}>
            <Box sx={{ maxWidth: 360, mb: 2 }}>
              <GenericSearch
                placeholder={
                  isGeofencesTab
                    ? 'Search geofences…'
                    : activeTab === TAB.MISSING
                      ? 'Search branches without geofence…'
                      : 'Search branches or geofence names…'
                }
                value={search}
                onSearch={setSearch}
              />
            </Box>

            {error && !isGeofencesTab && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {geofencesError && isGeofencesTab && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {geofencesError}
              </Alert>
            )}

            {isGeofencesTab && !selectedCustomerId && (
              <Alert severity="info" sx={{ mb: 2 }}>
                Select a customer to view geofences.
              </Alert>
            )}

            {isGeofencesTab && geofencesLoading && (
              <Alert severity="info" sx={{ mb: 2 }}>
                Loading geofences…
              </Alert>
            )}

            {isGeofencesTab && !geofencesLoading && selectedCustomerId && sortedGeofences.length === 0 && (
              <Alert severity="info">
                <Typography variant="subtitle2" fontWeight={700}>
                  No geofences found
                </Typography>
                <Typography variant="body2">
                  Sync from Wialon or adjust your search to find geofences.
                </Typography>
              </Alert>
            )}

            {!isGeofencesTab && !error && sortedBranches.length === 0 && (
              <Alert
                severity={activeTab === TAB.MISSING ? 'success' : 'info'}
                icon={
                  activeTab === TAB.MISSING ? (
                    <CheckCircleOutlineIcon />
                  ) : undefined
                }
              >
                <Typography variant="subtitle2" fontWeight={700}>
                  {activeTab === TAB.MISSING
                    ? 'Every branch has a geofence'
                    : 'No branches found'}
                </Typography>
                <Typography variant="body2">
                  {activeTab === TAB.MISSING
                    ? 'All branches are linked to a geofence.'
                    : 'Try adjusting your search or refresh the list.'}
                </Typography>
              </Alert>
            )}

            {isGeofencesTab && sortedGeofences.length > 0 && (
              <TableContainer sx={{ maxHeight: 'min(560px, calc(100vh - 320px))' }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <SortableHeader
                        column="rowNum"
                        label="#"
                        orderBy={geofenceOrderBy}
                        order={geofenceOrder}
                        onSort={handleGeofenceSort}
                        sx={{ width: 48 }}
                      />
                      <SortableHeader
                        column="name"
                        label="Geofence"
                        orderBy={geofenceOrderBy}
                        order={geofenceOrder}
                        onSort={handleGeofenceSort}
                      />
                      <SortableHeader
                        column="type"
                        label="Type"
                        orderBy={geofenceOrderBy}
                        order={geofenceOrder}
                        onSort={handleGeofenceSort}
                      />
                      <SortableHeader
                        column="description"
                        label="Description"
                        orderBy={geofenceOrderBy}
                        order={geofenceOrder}
                        onSort={handleGeofenceSort}
                      />
                      <SortableHeader
                        column="id"
                        label="ID"
                        orderBy={geofenceOrderBy}
                        order={geofenceOrder}
                        onSort={handleGeofenceSort}
                        sx={{ width: 100 }}
                      />
                      <SortableHeader
                        column="assignment"
                        label="Branch Link"
                        orderBy={geofenceOrderBy}
                        order={geofenceOrder}
                        onSort={handleGeofenceSort}
                        sx={{ width: 130 }}
                      />
                      <SortableHeader
                        column="action"
                        label="Action"
                        orderBy={geofenceOrderBy}
                        order={geofenceOrder}
                        onSort={handleGeofenceSort}
                        sx={{ width: 150 }}
                        align="right"
                      />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sortedGeofences.map((row, index) => {
                      const isCreating = creatingGeofenceId === row.id;

                      return (
                      <TableRow key={row.id || index} hover>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{row.name}</TableCell>
                        <TableCell sx={{ textTransform: 'capitalize' }}>
                          {row.type}
                        </TableCell>
                        <TableCell>{row.description || '—'}</TableCell>
                        <TableCell>{row.id ?? '—'}</TableCell>
                        <TableCell>
                          <Chip
                            label={row.isUnassigned ? 'Unassigned' : 'Assigned'}
                            size="small"
                            color={row.isUnassigned ? 'warning' : 'success'}
                            variant="outlined"
                            sx={{ height: 22, fontSize: '0.7rem' }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          {row.isUnassigned ? (
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={
                                isCreating ? (
                                  <CircularProgress size={14} color="inherit" />
                                ) : (
                                  <AddBusinessOutlinedIcon sx={{ fontSize: 16 }} />
                                )
                              }
                              disabled={Boolean(creatingGeofenceId)}
                              onClick={() => handleCreateBranchFromGeofence(row)}
                              sx={{
                                backgroundColor: tenantColors.primary,
                                '&:hover': {
                                  backgroundColor:
                                    tenantColors.primaryDark || tenantColors.primary,
                                },
                              }}
                            >
                              {isCreating ? 'Creating…' : 'Create Branch'}
                            </Button>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              —
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {!isGeofencesTab && sortedBranches.length > 0 && (
              <TableContainer sx={{ maxHeight: 'min(560px, calc(100vh - 320px))' }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, width: 48 }}>#</TableCell>
                      <SortableHeader
                        column="branchName"
                        label="Branch"
                        orderBy={orderBy}
                        order={order}
                        onSort={handleBranchSort}
                      />
                      <SortableHeader
                        column="branchCode"
                        label="Code"
                        orderBy={orderBy}
                        order={order}
                        onSort={handleBranchSort}
                      />
                      <SortableHeader
                        column="city"
                        label="City"
                        orderBy={orderBy}
                        order={order}
                        onSort={handleBranchSort}
                      />
                      <SortableHeader
                        column="phoneNumber"
                        label="Phone"
                        orderBy={orderBy}
                        order={order}
                        onSort={handleBranchSort}
                      />
                      {showGeofenceColumn ? (
                        <>
                          <SortableHeader
                            column="geofenceName"
                            label="Geofence"
                            orderBy={orderBy}
                            order={order}
                            onSort={handleBranchSort}
                          />
                          <SortableHeader
                            column="geofenceId"
                            label="Geofence ID"
                            orderBy={orderBy}
                            order={order}
                            onSort={handleBranchSort}
                            sx={{ width: 100 }}
                          />
                        </>
                      ) : null}
                      {showMissingStatusColumn ? (
                        <SortableHeader
                          column="status"
                          label="Status"
                          orderBy={orderBy}
                          order={order}
                          onSort={handleBranchSort}
                          sx={{ width: 120 }}
                        />
                      ) : null}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sortedBranches.map((row, index) => (
                      <TableRow key={row.id || index} hover>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{row.branchName}</TableCell>
                        <TableCell>{row.branchCode || '—'}</TableCell>
                        <TableCell>{row.city || '—'}</TableCell>
                        <TableCell>{row.phoneNumber || '—'}</TableCell>
                        {showGeofenceColumn ? (
                          <>
                            <TableCell>
                              {row.hasGeofence ? (
                                row.geofenceName || '—'
                              ) : (
                                <Chip
                                  label="Not assigned"
                                  size="small"
                                  color="warning"
                                  variant="outlined"
                                  sx={{ height: 22, fontSize: '0.7rem' }}
                                />
                              )}
                            </TableCell>
                            <TableCell>{row.geofenceId ?? '—'}</TableCell>
                          </>
                        ) : null}
                        {showMissingStatusColumn ? (
                          <TableCell>
                            <Chip
                              label="Missing"
                              size="small"
                              color="warning"
                              variant="outlined"
                              sx={{ height: 22, fontSize: '0.7rem' }}
                            />
                          </TableCell>
                        ) : null}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </Paper>
      </Box>

      <ModalView
        open={showGeofenceModal}
        onClose={() => setShowGeofenceModal(false)}
        maxWidth="lg"
        title="Add New Geofence"
        hideActions
        contentSx={{ p: 2, minHeight: 520 }}
      >
        {showGeofenceModal && (
          <GeofenceDrawer
            customerId={selectedCustomerId}
            existingGeofences={geofences.map((geofence) => ({
              ...geofence,
              geofenceType: geofence.type,
              geofencePoints: geofence.points,
            }))}
            isActive={showGeofenceModal}
            onGeofenceCreated={handleGeofenceCreated}
          />
        )}
      </ModalView>

      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </MainContent>
  );
};

export default BranchGeofencesPage;
