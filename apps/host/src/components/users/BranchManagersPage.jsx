import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Typography,
  Avatar,
  InputBase,
  Stack,
  Divider,
  CircularProgress,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PersonIcon from '@mui/icons-material/Person';
import {
  getUsersByTenantId,
  SnackbarComponentMUI,
  PageLoader,
  getTenantColors,
  PaginationComponent,
} from '@tms/shared';
import { prettifyRole } from './roleUtils';

const BranchManagersPage = ({ userInfo }) => {
  const tenantColors = getTenantColors(userInfo?.email);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fetchUsers = useCallback(async () => {
    if (!userInfo?.tenantId) {
      console.warn('No tenant ID found for user');
      return;
    }

    setLoading(true);
    try {
      // Fetch up to 1000 users so we can filter roles client-side
      const response = await getUsersByTenantId(userInfo.tenantId, {
        page: 0,
        size: 1000,
      });
      const data = response?.data;
      let userArray = [];

      if (data?.content && Array.isArray(data.content)) {
        userArray = data.content;
      } else if (Array.isArray(data)) {
        userArray = data;
      } else if (Array.isArray(data?.data)) {
        userArray = data.data;
      }

      setAllUsers(userArray);
    } catch (error) {
      console.error('Error fetching users:', error);
      setAllUsers([]);
      setSnackbar({
        open: true,
        message: 'Failed to load users',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [userInfo?.tenantId]);

  useEffect(() => {
    if (userInfo?.tenantId) {
      fetchUsers();
    }
  }, [userInfo?.tenantId, fetchUsers]);

  // Reset page when search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const handlePageChange = (event, newPage) => {
    const page = typeof event === 'number' ? event : newPage;
    setCurrentPage(page);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  const handleSnackbarClose = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  // Helper function to format roles
  const formatRoles = (user) => {
    const roles = user.roles || user.realmRoles || [];
    if (!Array.isArray(roles)) return [];
    return roles.filter(
      (role) => role && role.toLowerCase() !== 'default-roles-tms_dev'
    );
  };

  // Check if a user has a branch manager role
  const isBranchManager = useCallback((user) => {
    const roles = formatRoles(user);
    return roles.some((role) => {
      const r = role.toLowerCase();
      return r === 'branch-manager' || r === 'branchmanager' || r === 'manager';
    });
  }, []);

  // Filter for branch managers
  const branchManagers = useMemo(() => {
    return allUsers.filter(isBranchManager);
  }, [allUsers, isBranchManager]);

  // Client-side search implementation
  const filteredManagers = useMemo(() => {
    if (!searchQuery) return branchManagers;
    const q = searchQuery.toLowerCase().trim();
    return branchManagers.filter((user) => {
      const firstName = user.firstName || '';
      const lastName = user.lastName || '';
      const name = `${firstName} ${lastName}`.toLowerCase();
      const username = (user.userName || user.username || '').toLowerCase();
      const email = (user.email || '').toLowerCase();
      const roles = formatRoles(user).map((r) => String(r).toLowerCase());

      return (
        name.includes(q) ||
        username.includes(q) ||
        email.includes(q) ||
        roles.some((role) => role.includes(q))
      );
    });
  }, [branchManagers, searchQuery]);

  // Client-side pagination implementation
  const displayManagers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return filteredManagers.slice(start, end);
  }, [filteredManagers, currentPage, pageSize]);

  const totalItems = filteredManagers.length;

const getBranches = (user) => {
  if (user.branchName) {
    return [user.branchName];
  }

  const branches = user.branchList || user.assignedBranches || [];

  if (Array.isArray(branches)) {
    return branches
      .map((branch) =>
        typeof branch === 'string'
          ? branch
          : branch.name || branch.branchName || branch.branchCode
      )
      .filter(Boolean);
  }

  return [];
};

  const getInitials = (user) => {
    if (user.firstName && user.lastName)
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    if (user.firstName) return user.firstName[0].toUpperCase();
    if (user.userName) return user.userName[0].toUpperCase();
    return <PersonIcon />;
  };

  const getRoleColor = (role) => {
    const r = role.toLowerCase();
    if (r === 'admin' || r === 'superadmin')
      return { bg: '#EEF2FF', text: '#4338CA', border: '#C7D2FE' };
    if (r === 'branch-manager' || r === 'branchmanager' || r === 'manager')
      return { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' };
    return { bg: '#F9FAFB', text: '#374151', border: '#E5E7EB' };
  };

  if (loading && !allUsers.length) {
    return (
      <PageLoader
        message="Loading branch managers..."
        color={tenantColors.primary}
        backgroundColor={tenantColors.background}
      />
    );
  }

  return (
    <Box
      sx={{
        width: '100%',
        p: { xs: 2, sm: 2.5, md: 1 },
        bgcolor: tenantColors.background,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        gap: 2,
      }}
    >
      {/* Header Section */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: '12px',
          border: `1px solid ${tenantColors.borderColor}`,
          p: 2,
          bgcolor: tenantColors.cardBackground,
          flexShrink: 0,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row', md: 'row' },
          alignItems: { xs: 'stretch', sm: 'center', md: 'center' },
          gap: { xs: 1, sm: 1.25, md: 1.5 },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            bgcolor: tenantColors.backgroundTertiary,
            px: { xs: 1.25, sm: 1.5 },
            py: { xs: 0.5, sm: 0.6 },
            borderRadius: '10px',
            width: { xs: '100%', sm: '100%', md: '360px' },
            border: '1px solid transparent',
            '&:focus-within': {
              border: `1px solid ${tenantColors.primary}`,
              bgcolor: tenantColors.cardBackground,
              boxShadow: `0 0 0 3px ${tenantColors.shadow}`,
            },
          }}
        >
          <SearchIcon
            sx={{
              color: tenantColors.textMuted,
              mr: 1,
              fontSize: { xs: '1.1rem', sm: '1.25rem' },
            }}
          />
          <InputBase
            placeholder="Search by name, email or role..."
            fullWidth
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{
              fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.8rem' },
              fontWeight: 500,
              '& input::placeholder': {
                color: tenantColors.textMuted,
                opacity: 1,
              },
            }}
          />
        </Box>

        <Box sx={{ flex: 1, display: { xs: 'none', md: 'block' } }} />

        <Stack
          direction="row"
          spacing={{ xs: 2, sm: 3, md: 3 }}
          sx={{
            px: { xs: 0, sm: 0, md: 1 },
            alignItems: 'center',
          }}
        >
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: tenantColors.textMuted,
                fontWeight: 600,
                display: 'block',
                mb: -0.5,
                fontSize: { xs: '0.6rem', sm: '0.7rem' },
              }}
            >
              TOTAL MANAGERS
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: tenantColors.primary,
                fontSize: { xs: '1.05rem', sm: '1.2rem' },
              }}
            >
              {totalItems}
            </Typography>
          </Box>
          <Divider orientation="vertical" flexItem sx={{ my: 0.75 }} />
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: tenantColors.textMuted,
                fontWeight: 600,
                display: 'block',
                mb: -0.5,
                fontSize: { xs: '0.6rem', sm: '0.7rem' },
              }}
            >
              ACTIVE
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: tenantColors.success || '#059669',
                fontSize: { xs: '1.05rem', sm: '1.2rem' },
              }}
            >
              {filteredManagers.filter((m) => m.enabled).length}
            </Typography>
          </Box>
        </Stack>
      </Paper>

      {/* Table Section */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: '12px',
          border: `1px solid ${tenantColors.borderColor}`,
          overflow: 'auto',
          boxShadow:
            '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          flex: 1,
        }}
      >
        <Table stickyHeader sx={{ minWidth: { xs: 750, sm: 950, md: 'auto' } }}>
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  bgcolor: tenantColors.backgroundTertiary,
                  color: tenantColors.textMuted,
                  fontWeight: 600,
                  py: { xs: 1, sm: 1.25, md: 1.5 },
                  px: { xs: 1, sm: 1.5, md: 2 },
                  fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.875rem' },
                }}
              >
                BRANCH
              </TableCell>
              <TableCell
                sx={{
                  bgcolor: tenantColors.backgroundTertiary,
                  color: tenantColors.textMuted,
                  fontWeight: 600,
                  py: { xs: 1, sm: 1.25, md: 1.5 },
                  px: { xs: 1, sm: 1.5, md: 2 },
                  fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.875rem' },
                }}
              >
                BRANCH MANAGER
              </TableCell>
              <TableCell
                sx={{
                  bgcolor: tenantColors.backgroundTertiary,
                  color: tenantColors.textMuted,
                  fontWeight: 600,
                  py: { xs: 1, sm: 1.25, md: 1.5 },
                  px: { xs: 1, sm: 1.5, md: 2 },
                  fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.875rem' },
                }}
              >
                EMAIL
              </TableCell>
              <TableCell
                sx={{
                  bgcolor: tenantColors.backgroundTertiary,
                  color: tenantColors.textMuted,
                  fontWeight: 600,
                  py: { xs: 1, sm: 1.25, md: 1.5 },
                  px: { xs: 1, sm: 1.5, md: 2 },
                  fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.875rem' },
                }}
              >
                ROLES
              </TableCell>
              <TableCell
                sx={{
                  bgcolor: tenantColors.backgroundTertiary,
                  color: tenantColors.textMuted,
                  fontWeight: 600,
                  py: { xs: 1, sm: 1.25, md: 1.5 },
                  px: { xs: 1, sm: 1.5, md: 2 },
                  fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.875rem' },
                }}
              >
                STATUS
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 10 }}>
                  <CircularProgress
                    size={40}
                    thickness={4}
                    sx={{ color: tenantColors.primary }}
                  />
                  <Typography
                    variant="body2"
                    sx={{ mt: 2, color: tenantColors.textMuted, fontWeight: 500 }}
                  >
                    Loading data...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : displayManagers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  align="center"
                  sx={{ py: { xs: 6, sm: 8, md: 10 } }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      opacity: 0.5,
                    }}
                  >
                    <PersonIcon
                      sx={{
                        fontSize: { xs: 48, sm: 56, md: 64 },
                        mb: 2,
                        color: tenantColors.textMuted,
                      }}
                    />
                    <Typography
                      variant="h6"
                      color="text.secondary"
                      sx={{
                        fontSize: { xs: '0.95rem', sm: '1rem', md: '1.25rem' },
                      }}
                    >
                      {searchQuery
                        ? 'No branch managers matching your search'
                        : 'No branch managers found'}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              displayManagers.map((user, index) => (
                <TableRow
                  key={user.userId || user.id || index}
                  sx={{
                    '&:hover': { bgcolor: tenantColors.backgroundTertiary },
                    transition: 'all 0.2s',
                  }}
                >

<TableCell
  sx={{
    py: { xs: 1.25, sm: 1.5, md: 2 },
    px: { xs: 1, sm: 1.5, md: 2 },
  }}
>
  <Typography
    variant="body2"
    sx={{
      color: '#000',
      fontWeight: 500,
      fontSize: {
        xs: '0.75rem',
        sm: '0.8rem',
        md: '0.875rem',
      },
    }}
  >
    {getBranches(user).length > 0 ? getBranches(user).join(', ') : '-'}
  </Typography>
</TableCell>
<TableCell
  sx={{
    py: { xs: 1.25, sm: 1.5, md: 2 },
    px: { xs: 1, sm: 1.5, md: 2 },
  }}
>
  <Typography
    variant="body2"
    sx={{
      color: '#000',
      fontWeight: 500,
      fontSize: {
        xs: '0.75rem',
        sm: '0.8rem',
        md: '0.875rem',
      },
    }}
  >
    {user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`
      : user.firstName || user.lastName || user.userName || user.username || '-'}
  </Typography>
</TableCell>
                  <TableCell
                    sx={{
                      py: { xs: 1.25, sm: 1.5, md: 2 },
                      px: { xs: 1, sm: 1.5, md: 2 },
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: '#000',
                        fontWeight: 500,
                        fontSize: {
                          xs: '0.75rem',
                          sm: '0.8rem',
                          md: '0.875rem',
                        },
                      }}
                    >
                      {user.email || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell
                    sx={{
                      py: { xs: 1.25, sm: 1.5, md: 2 },
                      px: { xs: 1, sm: 1.5, md: 2 },
                    }}
                  >
                    <Stack direction="row" spacing={0.5} flexWrap="wrap">
                      {formatRoles(user).length > 0 ? (
                        formatRoles(user).map((role, idx) => {
                          const colors = getRoleColor(role);
                          return (
                            <Chip
                              key={idx}
                              label={prettifyRole(role)}
                              size="small"
                              sx={{
                                height: '22px',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                bgcolor: colors.bg,
                                color: colors.text,
                                border: `1px solid ${colors.border}`,
                                borderRadius: '6px',
                              }}
                            />
                          );
                        })
                      ) : (
                        <Typography variant="caption" color="#000">
                          -
                        </Typography>
                      )}
                    </Stack>
                  </TableCell>
                  <TableCell
                    sx={{
                      py: { xs: 1.25, sm: 1.5, md: 2 },
                      px: { xs: 1, sm: 1.5, md: 2 },
                    }}
                  >
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: user.enabled
                            ? tenantColors.success || '#10B981'
                            : tenantColors.error || '#EF4444',
                        }}
                      />
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          color: '#000',
                          fontSize: {
                            xs: '0.75rem',
                            sm: '0.8rem',
                            md: '0.875rem',
                          },
                        }}
                      >
                        {user.enabled ? 'Enabled' : 'Disabled'}
                      </Typography>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination Section */}
      <Box sx={{ flexShrink: 0, borderTop: `1px solid ${tenantColors.borderColor}` }}>
        <PaginationComponent
          totalItems={totalItems}
          pageSize={pageSize}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          first={currentPage === 1}
          last={currentPage >= Math.ceil(totalItems / pageSize)}
          empty={totalItems === 0}
        />
      </Box>

      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={handleSnackbarClose}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default BranchManagersPage;
