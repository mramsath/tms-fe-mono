import React, { useEffect, useState, useCallback, useMemo } from 'react';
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
  Button,
  Stack,
  CircularProgress,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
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
  GenericSearch,
} from '@tms/shared';
import AdminCreateUser from './AdminCreateUser';
import { prettifyRole } from './roleUtils';
import {
  usersPageLayoutSx,
  usersToolbarPaperSx,
  usersTableContainerSx,
  usersTableSectionSx,
  usersPaginationSx,
  tableHeaderCellSx,
  tableBodyCellSx,
  tableBodyRowSx,
  getRoleChipSx,
  neutralChipSx,
  actionIconButtonSx,
  deleteActionIconButtonSx,
  statLabelSx,
  statValueSx,
  createUserButtonSx,
} from './usersPageStyles';
import SortableUserTableHeader from './SortableUserTableHeader';
import UserRoleFilterSelect from './UserRoleFilterSelect';
import { filterUsersByRole } from './userRoleFilterUtils';
import {
  getPermissionsCount,
  getPermissionsList,
  sortUsers,
  toggleSort,
} from './usersTableUtils';

const TenantUsersPage = ({ userInfo, onUserCreated, embedded = false, initialRoleFilter = 'ALL' }) => {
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
  const [sortField, setSortField] = useState('email');
  const [sortDirection, setSortDirection] = useState('asc');
  const [roleFilter, setRoleFilter] = useState(initialRoleFilter);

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
        search: searchQuery || undefined,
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
  }, [userInfo?.tenantId, currentPage, pageSize, searchQuery]);

  useEffect(() => {
    if (userInfo?.tenantId) {
      fetchUsers();
    }
  }, [userInfo?.tenantId, fetchUsers, currentPage, pageSize, searchQuery]);

  // Reset to first page when search query or role filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter]);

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

  // Server-side search and pagination with client-side column sorting + role filter
  const roleFilteredUsers = useMemo(
    () => filterUsersByRole(users, roleFilter),
    [users, roleFilter]
  );

  const displayUsers = useMemo(
    () => sortUsers(roleFilteredUsers, sortField, sortDirection),
    [roleFilteredUsers, sortField, sortDirection]
  );
  const effectiveTotalItems =
    roleFilter === 'ALL' ? totalItems : roleFilteredUsers.length;

  const handleSort = (field) => {
    const next = toggleSort(sortField, sortDirection, field);
    setSortField(next.sortField);
    setSortDirection(next.sortDirection);
  };

  // Helper function to get initials for avatar
  const getInitials = (user) => {
    if (user.firstName && user.lastName)
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    if (user.firstName) return user.firstName[0].toUpperCase();
    if (user.userName) return user.userName[0].toUpperCase();
    return <PersonIcon />;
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
    <Box sx={usersPageLayoutSx}>
      <Paper elevation={0} sx={usersToolbarPaperSx}>
        <Box sx={{ flex: { xs: '1 1 100%', md: '0 0 280px' }, minWidth: 0 }}>
          <GenericSearch
            placeholder="Search by name, email or username..."
            value={searchQuery}
            onSearch={setSearchQuery}
            debounceMs={400}
          />
        </Box>

        <UserRoleFilterSelect
          value={roleFilter}
          onChange={setRoleFilter}
          sx={{ flex: { xs: '1 1 100%', md: '0 0 auto' } }}
        />

        <Box sx={{ flex: 1, display: { xs: 'none', md: 'block' } }} />

        <Stack
          direction="row"
          spacing={2}
          sx={{
            width: { xs: '100%', md: 'auto' },
            alignItems: 'center',
            justifyContent: { xs: 'space-between', md: 'flex-end' },
          }}
        >
          <Box>
            <Typography variant="caption" sx={statLabelSx}>
              Total Users
            </Typography>
            <Typography sx={statValueSx(tenantColors)}>{totalItems}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" sx={statLabelSx}>
              Active
            </Typography>
            <Typography
              sx={{
                ...statValueSx(tenantColors),
                color: tenantColors.success || 'success.main',
              }}
            >
              {roleFilteredUsers.filter((u) => u.enabled).length}
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon fontSize="small" />}
            onClick={() => setShowCreateForm(true)}
            sx={createUserButtonSx(tenantColors)}
          >
            Create User
          </Button>
        </Stack>
      </Paper>

      <Box sx={usersTableSectionSx}>
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            ...usersTableContainerSx,
            maxHeight: embedded ? '100%' : { xs: 'calc(100vh - 300px)', md: 'calc(100vh - 280px)' },
          }}
        >
          <Table stickyHeader sx={{ minWidth: { xs: 600, sm: 800 } }}>
            <TableHead>
              <TableRow>
                <SortableUserTableHeader
                  label="User"
                  field="user"
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                />
                <SortableUserTableHeader
                  label="Email"
                  field="email"
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                  sx={{ display: { xs: 'none', sm: 'table-cell' } }}
                />
                <TableCell
                  sx={{
                    ...tableHeaderCellSx,
                    display: { xs: 'none', sm: 'table-cell' },
                  }}
                >
                  Roles
                </TableCell>
                <SortableUserTableHeader
                  label="Permissions"
                  field="permissions"
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                  sx={{ display: { xs: 'none', md: 'table-cell' } }}
                />
                <SortableUserTableHeader
                  label="Status"
                  field="status"
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                />
                <TableCell align="right" sx={{ ...tableHeaderCellSx, width: 88 }}>
                  Actions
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
                  sx={tableBodyRowSx}
                >
                  <TableCell sx={tableBodyCellSx}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Avatar
                        sx={{
                          width: 36,
                          height: 36,
                          bgcolor: tenantColors.primary,
                          color: '#fff',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                        }}
                      >
                        {getInitials(user)}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 600, fontSize: '0.875rem' }}
                          noWrap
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
                          color="text.secondary"
                          noWrap
                        >
                          @{user.userName || user.username}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell
                    sx={{
                      ...tableBodyCellSx,
                      display: { xs: 'none', sm: 'table-cell' },
                    }}
                  >
                    <Typography variant="body2" color="text.primary">
                      {user.email || '-'}
                    </Typography>
                  </TableCell>
                  <TableCell
                    sx={{
                      ...tableBodyCellSx,
                      display: { xs: 'none', sm: 'table-cell' },
                    }}
                  >
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                      {formatRoles(user).length > 0 ? (
                        formatRoles(user).map((role, idx) => (
                          <Chip
                            key={idx}
                            label={prettifyRole(role)}
                            size="small"
                            variant="outlined"
                            sx={getRoleChipSx(role)}
                          />
                        ))
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          -
                        </Typography>
                      )}
                    </Stack>
                  </TableCell>

                  <TableCell
                    sx={{
                      ...tableBodyCellSx,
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
                        variant="outlined"
                        sx={{ ...neutralChipSx, cursor: 'help' }}
                      />
                    </Tooltip>
                  </TableCell>
                  <TableCell sx={tableBodyCellSx}>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <Box
                        sx={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          bgcolor: user.enabled
                            ? tenantColors.success || 'success.main'
                            : tenantColors.error || 'error.main',
                          flexShrink: 0,
                        }}
                      />
                      <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.8125rem' }}>
                        {user.enabled ? 'Enabled' : 'Disabled'}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell align="right" sx={{ ...tableBodyCellSx, width: 88 }}>
                    <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                      <Tooltip title="Edit User">
                        <IconButton
                          size="small"
                          onClick={() => handleEdit(user)}
                          sx={actionIconButtonSx}
                        >
                          <EditIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete User">
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(user)}
                          sx={deleteActionIconButtonSx}
                        >
                          <DeleteIcon sx={{ fontSize: 16 }} />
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

        <Box sx={usersPaginationSx}>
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
        </Box>
      </Box>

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
