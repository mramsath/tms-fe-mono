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
} from '@tms/shared';
import AdminCreateUser from './AdminCreateUser';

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

  const fetchUsers = useCallback(async () => {
    if (!userInfo?.tenantId) {
      console.warn('No tenant ID found for user');
      return;
    }

    setLoading(true);
    try {
      const usersData = await getUsersByTenantId(userInfo.tenantId);
      const userArray = Array.isArray(usersData)
        ? usersData
        : Array.isArray(usersData?.data)
        ? usersData.data
        : [];
      setUsers(userArray);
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
  }, [userInfo?.tenantId]);

  useEffect(() => {
    if (userInfo?.tenantId) {
      fetchUsers();
    }
  }, [userInfo?.tenantId, fetchUsers]);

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

  // Filter users based on search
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

  if (loading) {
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
        p: { xs: 2, sm: 2.5, md: 3 },
        bgcolor: tenantColors.background,
        minHeight: '100%',
      }}
    >
      {/* Stats & Search Section */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.5, sm: 2, md: 2.5 },
          mb: { xs: 2.5, sm: 3, md: 3 },
          borderRadius: '16px',
          border: `1px solid ${tenantColors.borderColor}`,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row', md: 'row' },
          alignItems: { xs: 'stretch', sm: 'center', md: 'center' },
          gap: { xs: 1.5, sm: 2, md: 2 },
          bgcolor: tenantColors.cardBackground,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            bgcolor: tenantColors.backgroundTertiary,
            px: { xs: 1.5, sm: 2 },
            py: { xs: 0.75, sm: 1 },
            borderRadius: '10px',
            width: { xs: '100%', sm: '100%', md: '400px' },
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
              fontSize: { xs: '1.25rem', sm: '1.5rem' },
            }}
          />
          <InputBase
            placeholder="Search by name, email or username..."
            fullWidth
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{
              fontSize: { xs: '0.8rem', sm: '0.875rem', md: '0.875rem' },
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
            px: { xs: 0, sm: 0, md: 2 },
          }}
        >
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setShowCreateForm(true)}
            sx={{
              bgcolor: tenantColors.primary,
              '&:hover': {
                bgcolor: tenantColors.primaryDark || tenantColors.primary,
              },
              textTransform: 'none',
              borderRadius: '10px',
              px: { xs: 2, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              fontWeight: { xs: '0.85rem', sm: '0.95rem' },
              fontSize: { xs: '0.85rem', sm: '0.95rem' },
              boxShadow:
                '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
              whiteSpace: 'nowrap',
            }}
          >
            Create New User
          </Button>
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: tenantColors.textMuted,
                fontWeight: 600,
                display: 'block',
                mb: -0.5,
                fontSize: { xs: '0.65rem', sm: '0.75rem' },
              }}
            >
              TOTAL USERS
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: tenantColors.primary,
                fontSize: { xs: '1.25rem', sm: '1.5rem' },
              }}
            >
              {users.length}
            </Typography>
          </Box>
          <Divider orientation="vertical" flexItem sx={{ my: 1 }} />
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: tenantColors.textMuted,
                fontWeight: 600,
                display: 'block',
                mb: -0.5,
                fontSize: { xs: '0.65rem', sm: '0.75rem' },
              }}
            >
              ACTIVE
            </Typography>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: tenantColors.success || '#059669',
                fontSize: { xs: '1.25rem', sm: '1.5rem' },
              }}
            >
              {users.filter((u) => u.enabled).length}
            </Typography>
          </Box>
        </Stack>
      </Paper>

      {/* Table Section */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: '16px',
          border: `1px solid ${tenantColors.borderColor}`,
          overflow: 'auto',
          boxShadow:
            '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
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
                  py: { xs: 1.5, sm: 2, md: 2.5 },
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
                  py: { xs: 1.5, sm: 2, md: 2.5 },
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
                  py: { xs: 1.5, sm: 2, md: 2.5 },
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
                  py: { xs: 1.5, sm: 2, md: 2.5 },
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
                  py: { xs: 1.5, sm: 2, md: 2.5 },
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
                  py: { xs: 1.5, sm: 2, md: 2.5 },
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
                  py: { xs: 1.5, sm: 2, md: 2.5 },
                  px: { xs: 1, sm: 1.5, md: 2 },
                  fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.875rem' },
                }}
              >
                ACTIONS
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredUsers.length === 0 ? (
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
              filteredUsers.map((user, index) => (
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
                          bgcolor:
                            index % 2 === 0
                              ? tenantColors.backgroundTertiary
                              : tenantColors.primaryLight || '#EDE9FE',
                          color:
                            index % 2 === 0 ? tenantColors.primary : '#7C3AED',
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
                            color: tenantColors.textPrimary,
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
                            color: tenantColors.textMuted,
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
                        color: tenantColors.textPrimary,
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
                        color: tenantColors.primary,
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
                              label={role}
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
                        <Typography variant="caption" color="text.secondary">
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
                          color: tenantColors.primary,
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
                          color: user.enabled
                            ? tenantColors.success || '#059669'
                            : tenantColors.error || '#DC2626',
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
