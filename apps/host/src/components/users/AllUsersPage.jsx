import React, { useEffect, useState, useMemo } from 'react';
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
  CircularProgress,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import {
  getAllUsers,
  deleteUser,
  SnackbarComponentMUI,
  PageLoader,
  ConfirmationDialog,
  getTenantColors,
  PaginationComponent,
} from '@tms/shared';
import AdminCreateUser from './AdminCreateUser';
import { prettifyRole } from './roleUtils';

const AllUsersPage = ({ userInfo, onUserCreated }) => {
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

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await getAllUsers({
        page: currentPage - 1,
        size: pageSize,
      });

      const data = response?.data;
      let userArray = [];
      let total = 0;

      if (data?.content && Array.isArray(data.content)) {
        userArray = data.content;
        total = data.totalElements;
      } else if (Array.isArray(data)) {
        userArray = data;
        total = data.length;
      } else if (Array.isArray(data?.data)) {
        userArray = data.data;
        total = data.total || userArray.length;
      }

      setUsers(userArray);
      setTotalItems(total);
    } catch (error) {
      console.error('Error fetching all users:', error);
      setUsers([]);
      setSnackbar({
        open: true,
        message: 'Failed to load users',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentPage, pageSize]);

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
    if (onUserCreated) onUserCreated();
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setShowCreateForm(true);
  };

  const handleDelete = (user) => {
    setDeleteConfirm({
      open: true,
      userId: user.id || user.userId,
      userName: user.username || user.userName || user.email || 'this user',
    });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.userId) return;

    try {
      await deleteUser(deleteConfirm.userId);
      setUsers(
        users.filter(
          (user) => (user.id || user.userId) !== deleteConfirm.userId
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
    const roles = user.realmRoles || user.roles || [];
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
        (user.username?.toLowerCase() || '').includes(query) ||
        (user.userName?.toLowerCase() || '').includes(query) ||
        (user.firstName?.toLowerCase() || '').includes(query) ||
        (user.lastName?.toLowerCase() || '').includes(query) ||
        (user.email?.toLowerCase() || '').includes(query)
    );
  }, [users, searchQuery]);

  // Determine if we are doing client-side pagination (flat list)
  const isClientSidePagination = users.length > pageSize;

  // Calculate the slice for display
  const displayUsers = isClientSidePagination
    ? filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : filteredUsers;

  // Update effective total items
  const effectiveTotalItems = isClientSidePagination ? filteredUsers.length : totalItems;

  // Helper function to get initials for avatar
  const getInitials = (user) => {
    if (user.firstName && user.lastName)
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    if (user.firstName) return user.firstName[0].toUpperCase();
    const name = user.username || user.userName;
    if (name) return name[0].toUpperCase();
    return <PersonIcon />;
  };

  const getRoleColor = (role) => {
    const r = role.toLowerCase();
    if (r === 'admin' || r === 'superadmin')
      return { bg: '#FEE2E2', text: '#991B1B', border: '#FECACA' };
    if (r.includes('manager'))
      return { bg: '#FEF3C7', text: '#92400E', border: '#FDE68A' };
    return { bg: '#E0F2FE', text: '#075985', border: '#BAE6FD' };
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
      />
    );
  }

  if (loading && !users.length && !searchQuery) {
    return (
      <PageLoader
        message="Loading all users..."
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
        gap: 2, // Added gap
      }}
    >
      {/* Header Section */}
      <Box sx={{ mb: 0 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={{ xs: 1.5, sm: 2, md: 2 }}
        >
          <Box>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                color: tenantColors.textPrimary,
                mb: 0.5,
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 0.75, sm: 1, md: 1.5 },
                fontSize: { xs: '1.5rem', sm: '1.875rem', md: '2.125rem' },
              }}
            >
              <AdminPanelSettingsIcon
                sx={{
                  fontSize: { xs: 24, sm: 28, md: 32 },
                  color: tenantColors.primary,
                }}
              />
              Global User Directory
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: tenantColors.textMuted,
                fontWeight: 500,
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
              }}
            >
              Viewing all registered users across all tenants (Super Admin
              View).
            </Typography>
          </Box>
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={() => setShowCreateForm(true)}
            sx={{
              bgcolor: tenantColors.primary,
              '&:hover': {
                bgcolor: tenantColors.primaryDark || tenantColors.primary,
              },
              textTransform: 'none',
              borderRadius: '10px',
              px: { xs: 1.5, sm: 2 },
              py: { xs: 0.4, sm: 0.5 },
              fontWeight: 600,
              fontSize: { xs: '0.75rem', sm: '0.8rem' },
              boxShadow:
                '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
              whiteSpace: 'nowrap',
            }}
          >
            Create User
          </Button>
        </Stack>
      </Box>

      {/* Search & Meta Section */}
      <Paper
        elevation={0}
        sx={{
          p: 2, // Standardized padding
          borderRadius: '12px', // Matched to Branches.jsx
          border: `1px solid ${tenantColors.borderColor}`,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'stretch', sm: 'center' },
          gap: { xs: 1, sm: 1.25, md: 1.5 },
          bgcolor: tenantColors.cardBackground,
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
            width: { xs: '100%', sm: '100%', md: '380px' },
            border: '2px solid transparent',
            transition: 'all 0.2s',
            '&:focus-within': {
              borderColor: tenantColors.primary,
              bgcolor: tenantColors.cardBackground,
              boxShadow: `0 0 0 4px ${tenantColors.shadowLight}`,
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
            placeholder="Search across all users..."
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
          spacing={{ xs: 1.5, sm: 2, md: 2 }}
          sx={{ width: { xs: '100%', md: 'auto' }, alignItems: 'center' }}
        >
          <Box align="center">
            <Typography
              variant="caption"
              sx={{
                color: tenantColors.textMuted,
                fontWeight: 600,
                display: 'block',
                mb: 0.5,
                fontSize: { xs: '0.6rem', sm: '0.7rem' },
              }}
            >
              TOTAL USERS
            </Typography>
            <Chip
              label={users.length}
              size="small"
              sx={{
                fontWeight: 700,
                bgcolor: tenantColors.backgroundTertiary,
                color: tenantColors.primary,
                borderRadius: '8px',
                fontSize: { xs: '0.7rem', sm: '0.8rem' },
              }}
            />
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon fontSize="small" />}
            onClick={() => setShowCreateForm(true)}
            sx={{
              ml: 'auto',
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

      {/* Global User Table */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: '12px', // Matched to Branches.jsx
          border: `1px solid ${tenantColors.borderColor}`,
          overflow: 'auto',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
          flex: 1,
        }}
      >
        <Table stickyHeader sx={{ minWidth: { xs: 500, sm: 700, md: 'auto' } }}>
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
                FULL NAME / USERNAME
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
                EMAIL ADDRESS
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
                TENANT ID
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
                SYSTEM ROLES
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
                  colSpan={6}
                  align="center"
                  sx={{ py: { xs: 6, sm: 8, md: 12 } }}
                >
                  <Box sx={{ opacity: 0.4 }}>
                    <SearchIcon
                      sx={{ fontSize: { xs: 40, sm: 44, md: 48 }, mb: 1 }}
                    />
                    <Typography
                      variant="body1"
                      sx={{
                        fontSize: { xs: '0.9rem', sm: '0.95rem', md: '1rem' },
                      }}
                    >
                      No matching users found in directory
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              displayUsers.map((user, index) => (
                <TableRow
                  key={user.id || user.userId || index}
                  sx={{
                    '&:hover': { bgcolor: tenantColors.backgroundTertiary },
                    transition: 'background-color 0.2s',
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
                          width: { xs: 36, sm: 38, md: 42 },
                          height: { xs: 36, sm: 38, md: 42 },
                          bgcolor:
                            index % 3 === 0
                              ? tenantColors.backgroundTertiary
                              : index % 3 === 1
                                ? '#D1FAE5'
                                : '#FEF3C7',
                          color:
                            index % 3 === 0
                              ? tenantColors.primary
                              : index % 3 === 1
                                ? '#065F46'
                                : '#92400E',
                          fontWeight: 700,
                          fontSize: {
                            xs: '0.8rem',
                            sm: '0.85rem',
                            md: '0.9rem',
                          },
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
                            : user.firstName || user.lastName || '-'}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            color: '#000',
                            fontWeight: 500,
                            fontSize: {
                              xs: '0.65rem',
                              sm: '0.7rem',
                              md: '0.75rem',
                            },
                          }}
                        >
                          @{user.username || user.userName}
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
                      {user.email || 'N/A'}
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
                      label={
                        user.attributes?.tenet_id
                          ? Array.isArray(user.attributes.tenet_id)
                            ? user.attributes.tenet_id[0]
                            : user.attributes.tenet_id
                          : user.tenantId || '-'
                      }
                      size="small"
                      sx={{
                        borderRadius: '6px',
                        fontWeight: 600,
                        bgcolor: tenantColors.backgroundTertiary,
                        color: '#000',
                        fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.8rem' },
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
                    <Stack
                      direction="row"
                      spacing={0.5}
                      flexWrap="wrap"
                      gap={0.5}
                    >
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
                                fontSize: {
                                  xs: '0.6rem',
                                  sm: '0.65rem',
                                  md: '0.7rem',
                                },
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
                        <Typography
                          variant="caption"
                          color="#000"
                          sx={{ fontSize: { xs: '0.65rem', sm: '0.7rem' } }}
                        >
                          No Roles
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
                          fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.8rem' },
                          cursor: 'help',
                        }}
                      />
                    </Tooltip>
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
                      <Tooltip title="Edit Global User">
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
                      <Tooltip title="Delete Permanently">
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
        message={`Are you sure you want to delete user "${deleteConfirm.userName}"? This action cannot be undone and will remove the user globally.`}
        header="Global User Deletion"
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

export default AllUsersPage;
