import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Box,
  IconButton,
  Tooltip,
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
  Button,
  Stack,
  Divider,
  CircularProgress,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';
import {
  getUsersByTenantId,
  deleteUser,
  SnackbarComponentMUI,
  PageLoader,
  ConfirmationDialog,
  getTenantColors,
  PaginationComponent,
} from '@tms/shared';
import AdminCreateUser from './AdminCreateUser';
import { prettifyRole } from './roleUtils';

const TenantUsersPage = ({ userInfo, onUserCreated }) => {
  const tenantColors = getTenantColors(userInfo?.email);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({
    open: false,
    userId: null,
    userName: '',
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const fetchUsers = useCallback(async () => {
    if (!userInfo?.tenantId) {
      console.warn('No tenant ID found for user');
      return;
    }

    setLoading(true);
    try {
      const response = await getUsersByTenantId(userInfo.tenantId, {
        page: currentPage - 1,
        size: pageSize,
      });
      const data = response?.data;
      let userArray = [];
      let total = 0;

      if (data?.content && Array.isArray(data.content)) {
        // Server-side pagination (Page object)
        userArray = data.content;
        total = data.totalElements;
      } else if (Array.isArray(data)) {
        // Flat list - likely backend ignoring pagination params or returning all records
        userArray = data;
        total = data.length;
      } else if (Array.isArray(data?.data)) {
        // Some other wrapper format
        userArray = data.data;
        total = data.total || userArray.length;
      }

      setUsers(userArray);
      // For server-side pagination, we set the total from response.
      // For client-side (flat list), we set it initially, but the render logic will override for filtered views
      setTotalItems(total);
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([]);
      setSnackbar({
        open: true,
        message: 'Failed to load users',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [userInfo?.tenantId, currentPage, pageSize]);

  useEffect(() => {
    if (userInfo?.tenantId) {
      fetchUsers();
    }
  }, [userInfo?.tenantId, fetchUsers, currentPage, pageSize, searchQuery]);

  // Reset to first page when search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const handlePageChange = (event, newPage) => {
    // Handle both signatures: (page) or (event, page)
    const page = typeof event === 'number' ? event : newPage;
    setCurrentPage(page);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1); // Reset to first page when page size changes
  };

  const handleShowSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleUserCreated = (isUpdate = false) => {
    setShowCreateForm(false);
    setEditingUser(null);
    fetchUsers();
    // Don't show snackbar here - AdminCreateUser already handles it with the correct message
    if (onUserCreated) onUserCreated();
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setShowCreateForm(true);
  };

  const handleDelete = (user) => {
    setDeleteConfirm({
      open: true,
      userId: user.userId || user.id,
      userName: user.userName || user.username || user.email || 'this user',
    });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.userId) return;

    try {
      await deleteUser(deleteConfirm.userId);
      setUsers(
        users.filter(
          (user) => (user.userId || user.id) !== deleteConfirm.userId
        )
      );
      handleShowSnackbar('User deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting user:', error);
      handleShowSnackbar(
        error?.response?.data?.message || 'Failed to delete user',
        'error'
      );
    } finally {
      setDeleteConfirm({ open: false, userId: null, userName: '' });
    }
  };

  // Helper function to format roles
  const formatRoles = (user) => {
    const roles = user.roles || user.realmRoles || [];
    if (!Array.isArray(roles)) return [];
    return roles.filter(
      (role) => role && role.toLowerCase() !== 'default-roles-tms_dev'
    );
  };

  // Client-side filtering
  const filteredUsers = useMemo(() => {
    if (!searchQuery) return users;
    const query = searchQuery.toLowerCase();
    return users.filter(
      (user) =>
        (user.userName?.toLowerCase() || '').includes(query) ||
        (user.firstName?.toLowerCase() || '').includes(query) ||
        (user.lastName?.toLowerCase() || '').includes(query) ||
        (user.email?.toLowerCase() || '').includes(query)
    );
  }, [users, searchQuery]);

  // Determine if we are doing client-side pagination (flat list)
  // If users.length is significantly larger than pageSize, we have a flat list.
  const isClientSidePagination = users.length > pageSize;

  // Calculate the slice for display
  const displayUsers = isClientSidePagination
    ? filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : filteredUsers;

  // Update effective total items for pagination component
  const effectiveTotalItems = isClientSidePagination ? filteredUsers.length : totalItems;

  // Helper function to get initials for avatar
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
    return { bg: '#F0FDF4', text: '#15803D', border: '#BBF7D0' };
  };

  const getPermissionsCount = (user) => {
    const perms = user?.permissions;
    if (Array.isArray(perms)) return perms.length;
    return 0;
  };

  const getPermissionsList = (user) => {
    const perms = user?.permissions;
    if (Array.isArray(perms)) return perms.filter(Boolean);
    return [];
  };

  if (showCreateForm) {
    return (
      <AdminCreateUser
        userInfo={userInfo}
        initialUser={editingUser}
        onBack={() => {
          setShowCreateForm(false);
          setEditingUser(null);
        }}
        onUserCreated={handleUserCreated}
        initialTenantId={userInfo?.tenantId}
      />
    );
  }

  if (loading && !users.length && !searchQuery) {
    return (
      <PageLoader
        message="Loading users..."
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
        gap: 2, // Added gap to handle vertical spacing consistently
      }}
    >
      {/* Header Section */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: '12px', // Matched to Branches.jsx
          border: `1px solid ${tenantColors.borderColor}`,
          p: 2, // Standardized padding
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
            placeholder="Search by name, email or username..."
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
          direction={{ xs: 'row', sm: 'row', md: 'row' }}
          spacing={{ xs: 2, sm: 3, md: 3 }}
          sx={{
            width: { xs: '100%', md: 'auto' },
            px: { xs: 0, sm: 0, md: 1 },
            justifyContent: { xs: 'space-between', md: 'flex-end' },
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
              TOTAL USERS
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: tenantColors.primary,
                fontSize: { xs: '1.05rem', sm: '1.2rem' },
              }}
            >
              {users.length}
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
              {users.filter((u) => u.enabled).length}
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon fontSize="small" />}
            onClick={() => setShowCreateForm(true)}
            sx={{
              ml: { xs: 'auto', md: 1.5 },
              bgcolor: tenantColors.primary,
              '&:hover': {
                bgcolor: tenantColors.primaryDark || tenantColors.primary,
              },
              textTransform: 'none',
              borderRadius: '10px',
              px: { xs: 1.75, sm: 2 },
              height: { xs: 36, sm: 38, md: 40 },
              fontWeight: 600,
              fontSize: { xs: '0.75rem', sm: '0.8rem' },
              boxShadow:
                '0 4px 6px -1px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.08)',
              whiteSpace: 'nowrap',
            }}
          >
            Create User
          </Button>
        </Stack>
      </Paper>

      {/* Table Section */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: '12px', // Matched to Branches.jsx
          border: `1px solid ${tenantColors.borderColor}`,
          overflow: 'auto',
          boxShadow:
            '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          flex: 1,
        }}
      >
        <Table stickyHeader sx={{ minWidth: { xs: 600, sm: 800, md: 'auto' } }}>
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
                USER
              </TableCell>
              <TableCell
                sx={{
                  bgcolor: tenantColors.backgroundTertiary,
                  color: tenantColors.textMuted,
                  fontWeight: 600,
                  py: { xs: 1, sm: 1.25, md: 1.5 },
                  px: { xs: 1, sm: 1.5, md: 2 },
                  fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.875rem' },
                  display: { xs: 'none', sm: 'table-cell' },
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
                  display: { xs: 'none', md: 'table-cell' },
                }}
              >
                TENANT
              </TableCell>
              <TableCell
                sx={{
                  bgcolor: tenantColors.backgroundTertiary,
                  color: tenantColors.textMuted,
                  fontWeight: 600,
                  py: { xs: 1, sm: 1.25, md: 1.5 },
                  px: { xs: 1, sm: 1.5, md: 2 },
                  fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.875rem' },
                  display: { xs: 'none', sm: 'table-cell' },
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
                  display: { xs: 'none', md: 'table-cell' },
                }}
              >
                PERMISSIONS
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
              <TableCell
                align="right"
                sx={{
                  bgcolor: tenantColors.backgroundTertiary,
                  color: tenantColors.textMuted,
                  fontWeight: 600,
                  py: { xs: 1, sm: 1.25, md: 1.5 },
                  px: { xs: 1, sm: 1.5, md: 2 },
                  fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.875rem' },
                }}
              >
                ACTIONS
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 10 }}>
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
            ) : displayUsers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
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
                        ? 'No users matching your search'
                        : 'No users found'}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              displayUsers.map((user, index) => (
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
                    <Stack
                      direction="row"
                      spacing={{ xs: 1, sm: 1.5, md: 2 }}
                      alignItems="center"
                    >
                      <Avatar
                        sx={{
                          width: { xs: 32, sm: 36, md: 40 },
                          height: { xs: 32, sm: 36, md: 40 },
                          bgcolor: tenantColors.primary,
                          color: '#fff',
                          fontSize: '0.875rem',
                          fontWeight: 700,
                        }}
                      >
                        {getInitials(user)}
                      </Avatar>
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            color: '#000',
                            fontSize: {
                              xs: '0.8rem',
                              sm: '0.875rem',
                              md: '0.95rem',
                            },
                          }}
                        >
                          {user.firstName && user.lastName
                            ? `${user.firstName} ${user.lastName}`
                            : user.firstName ||
                            user.lastName ||
                            user.userName ||
                            '-'}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            color: '#000',
                            fontSize: { xs: '0.65rem', sm: '0.75rem' },
                          }}
                        >
                          @{user.userName || user.username}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell
                    sx={{
                      py: { xs: 1.25, sm: 1.5, md: 2 },
                      px: { xs: 1, sm: 1.5, md: 2 },
                      display: { xs: 'none', sm: 'table-cell' },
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
                      display: { xs: 'none', md: 'table-cell' },
                    }}
                  >
                    <Chip
                      label={user.tenantId || user.attributes?.tenet_id || '-'}
                      size="small"
                      sx={{
                        bgcolor: tenantColors.backgroundTertiary,
                        color: '#000',
                        fontWeight: 600,
                        borderRadius: '6px',
                        fontSize: { xs: '0.65rem', sm: '0.75rem' },
                      }}
                    />
                  </TableCell>
                  <TableCell
                    sx={{
                      py: { xs: 1.25, sm: 1.5, md: 2 },
                      px: { xs: 1, sm: 1.5, md: 2 },
                      display: { xs: 'none', sm: 'table-cell' },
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
                      display: { xs: 'none', md: 'table-cell' },
                    }}
                  >
                    <Tooltip
                      title={
                        getPermissionsCount(user) > 0 ? (
                          <Box sx={{ maxWidth: 360, maxHeight: 240, overflow: 'auto', p: 0.5 }}>
                            {getPermissionsList(user).map((p) => (
                              <Typography
                                key={p}
                                variant="caption"
                                sx={{ display: 'block', fontFamily: 'monospace' }}
                              >
                                {p}
                              </Typography>
                            ))}
                          </Box>
                        ) : (
                          'No permissions'
                        )
                      }
                      arrow
                      placement="top"
                    >
                      <Chip
                        label={`${getPermissionsCount(user)}`}
                        size="small"
                        sx={{
                          bgcolor: tenantColors.backgroundTertiary,
                          color: '#000',
                          fontWeight: 700,
                          borderRadius: '6px',
                          fontSize: { xs: '0.65rem', sm: '0.75rem' },
                          cursor: 'help',
                        }}
                      />
                    </Tooltip>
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
                  <TableCell
                    align="right"
                    sx={{
                      py: { xs: 1.25, sm: 1.5, md: 2 },
                      px: { xs: 0.5, sm: 1, md: 2 },
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={0.5}
                      justifyContent="flex-end"
                    >
                      <Tooltip title="Edit User">
                        <IconButton
                          size="small"
                          onClick={() => handleEdit(user)}
                          sx={{
                            color: tenantColors.textMuted,
                            '&:hover': {
                              bgcolor: tenantColors.backgroundTertiary,
                              color: tenantColors.primary,
                            },
                            padding: { xs: '4px', sm: '6px', md: '8px' },
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete User">
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(user)}
                          sx={{
                            color: tenantColors.textMuted,
                            '&:hover': {
                              bgcolor: '#FEE2E2',
                              color: tenantColors.error || '#EF4444',
                            },
                            padding: { xs: '4px', sm: '6px', md: '8px' },
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <PaginationComponent
        totalItems={effectiveTotalItems}
        pageSize={pageSize}
        currentPage={currentPage}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        first={currentPage === 1}
        last={currentPage >= Math.ceil(effectiveTotalItems / pageSize)}
        empty={effectiveTotalItems === 0}
      />

      <ConfirmationDialog
        visible={deleteConfirm.open}
        onAccept={confirmDelete}
        onReject={() =>
          setDeleteConfirm({ open: false, userId: null, userName: '' })
        }
        message={`Are you sure you want to delete user "${deleteConfirm.userName}"? This action cannot be undone.`}
        header="Delete User"
      />

      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default TenantUsersPage;
