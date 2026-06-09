import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import GpsFixedOutlinedIcon from '@mui/icons-material/GpsFixedOutlined';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { GenericSearch, PageLoader, getTenantColors } from '@tms/shared';
import MainContent from '../main_content/MainContent';
import {
  fetchAllBranchLocations,
  partitionBranchesByGeofence,
} from '../../services/BranchGeofenceService';

const TAB = {
  MISSING: 0,
  ALL: 1,
};

const BranchGeofencesPage = ({ userInfo }) => {
  const tenantColors = getTenantColors(userInfo?.tenantId);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState(TAB.MISSING);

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

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  const { withoutGeofence, withGeofence } = useMemo(
    () => partitionBranchesByGeofence(branches),
    [branches]
  );

  const sourceList = activeTab === TAB.MISSING ? withoutGeofence : branches;

  const filteredItems = useMemo(() => {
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

  const openBranches = () => {
    window.setActiveTab?.('Branches');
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
              Branch Geofences
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Branches missing a geofence and full list with assigned geofence names.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
            <Chip
              icon={
                withoutGeofence.length > 0 ? (
                  <WarningAmberRoundedIcon />
                ) : (
                  <CheckCircleOutlineIcon />
                )
              }
              label={`${withoutGeofence.length} without geofence · ${withGeofence.length} assigned`}
              color={withoutGeofence.length > 0 ? 'warning' : 'success'}
              variant="outlined"
              size="small"
            />
            <Button
              variant="outlined"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={() => loadBranches(true)}
              disabled={refreshing}
            >
              Refresh
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={openBranches}
              sx={{
                backgroundColor: tenantColors.primary,
                '&:hover': {
                  backgroundColor: tenantColors.primaryDark || tenantColors.primary,
                },
              }}
            >
              Open Branches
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
              icon={<WarningAmberRoundedIcon sx={{ fontSize: 18 }} />}
              iconPosition="start"
              label={`Missing Geofence (${withoutGeofence.length})`}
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
                  activeTab === TAB.MISSING
                    ? 'Search branches without geofence…'
                    : 'Search branches or geofence names…'
                }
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

            {filteredItems.length > 0 && (
              <TableContainer sx={{ maxHeight: 'min(560px, calc(100vh - 320px))' }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, width: 48 }}>#</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Branch</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Code</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>City</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Phone</TableCell>
                      {showGeofenceColumn ? (
                        <>
                          <TableCell sx={{ fontWeight: 700 }}>Geofence</TableCell>
                          <TableCell sx={{ fontWeight: 700, width: 100 }}>Geofence ID</TableCell>
                        </>
                      ) : (
                        <TableCell sx={{ fontWeight: 700, width: 120 }}>Status</TableCell>
                      )}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredItems.map((row, index) => (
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
                        ) : (
                          <TableCell>
                            <Chip
                              label="Missing"
                              size="small"
                              color="warning"
                              variant="outlined"
                              sx={{ height: 22, fontSize: '0.7rem' }}
                            />
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </Paper>
      </Box>
    </MainContent>
  );
};

export default BranchGeofencesPage;
