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
  Stack,
  CircularProgress,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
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
  actionIconButtonSx,
  deleteActionIconButtonSx,
  statLabelSx,
  statValueSx,
} from './usersPageStyles';
import SortableUserTableHeader from './SortableUserTableHeader';
import { sortUsers, toggleSort } from './usersTableUtils';

const BranchManagersPage = ({ userInfo }) => {
  const tenantColors = getTenantColors(userInfo?.email);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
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
  const [sortField, setSortField] = useState('user');
  const [sortDirection, setSortDirection] = useState('asc');

  const fetchUsers = useCallback(async () => {
    if (!userInfo?.tenantId) {
      console.warn('No tenant ID found for user');
      return;
    }

    setLoading(true);
    try {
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

  const handleShowSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleUserSaved = () => {
    setShowCreateForm(false);
    setEditingUser(null);
    fetchUsers();
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setShowCreateForm(true);
  };

  const handleDelete = (user) => {
    setDeleteConfirm({
      open: true,
      userId: user.id || user.userId,
      userName:
        user.username ||
        user.userName ||
        user.email ||
        `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
        'this user',
    });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.userId) return;

    try {
      await deleteUser(deleteConfirm.userId);
      setAllUsers((prev) =>
        prev.filter(
          (user) => (user.id || user.userId) !== deleteConfirm.userId
        )
      );
      handleShowSnackbar('Branch manager deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting user:', error);
      handleShowSnackbar(
        error?.response?.data?.message || 'Failed to delete branch manager',
        'error'
      );
    } finally {
      setDeleteConfirm({ open: false, userId: null, userName: '' });
    }
  };

  const formatRoles = (user) => {
    const roles = user.roles || user.realmRoles || [];
    if (!Array.isArray(roles)) return [];
    return roles.filter(
      (role) => role && role.toLowerCase() !== 'default-roles-tms_dev'
    );
  };

  const isBranchManager = useCallback((user) => {
    const roles = formatRoles(user);
    return roles.some((role) => {
      const r = role.toLowerCase();
      return r === 'branch-manager' || r === 'branchmanager' || r === 'manager';
    });
  }, []);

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

  const branchManagers = useMemo(
    () => allUsers.filter(isBranchManager),
    [allUsers, isBranchManager]
  );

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
      const branches = getBranches(user).join(', ').toLowerCase();

      return (
        name.includes(q) ||
        username.includes(q) ||
        email.includes(q) ||
        branches.includes(q) ||
        roles.some((role) => role.includes(q))
      );
    });
  }, [branchManagers, searchQuery]);

  const sortedManagers = useMemo(
    () => sortUsers(filteredManagers, sortField, sortDirection),
    [filteredManagers, sortField, sortDirection]
  );

  const displayManagers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedManagers.slice(start, start + pageSize);
  }, [sortedManagers, currentPage, pageSize]);

  const totalItems = filteredManagers.length;

  const handleSort = (field) => {
    const next = toggleSort(sortField, sortDirection, field);
    setSortField(next.sortField);
    setSortDirection(next.sortDirection);
  };

  const getInitials = (user) => {
    if (user.firstName && user.lastName)
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    if (user.firstName) return user.firstName[0].toUpperCase();
    if (user.userName) return user.userName[0].toUpperCase();
    return <PersonIcon sx={{ fontSize: 18 }} />;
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
        onUserCreated={handleUserSaved}
      />
    );
  }

  if (loading && !allUsers.length) {
    return (
      <PageLoader
        message="Loading branch managers..."
        color={tenantColors.primary}
        backgroundColor="transparent"
      />
    );
  }

  return (
    <Box sx={usersPageLayoutSx}>
      <Paper elevation={0} sx={usersToolbarPaperSx}>
        <Box sx={{ flex: { xs: '1 1 100%', md: '0 0 360px' }, minWidth: 0 }}>
          <GenericSearch
            placeholder="Search by name, email or role..."
            value={searchQuery}
            onSearch={setSearchQuery}
            debounceMs={400}
          />
        </Box>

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
              Total Managers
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
              {filteredManagers.filter((m) => m.enabled).length}
            </Typography>
          </Box>
        </Stack>
      </Paper>

      <Box sx={usersTableSectionSx}>
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            ...usersTableContainerSx,
            maxHeight: { xs: 'calc(100vh - 300px)', md: 'calc(100vh - 280px)' },
          }}
        >
          <Table stickyHeader sx={{ minWidth: { xs: 750, sm: 950 } }}>
            <TableHead>
              <TableRow>
                <SortableUserTableHeader
                  label="Branch"
                  field="branch"
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                />
                <SortableUserTableHeader
                  label="Branch Manager"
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
                />
                <TableCell sx={tableHeaderCellSx}>Roles</TableCell>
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
                      sx={{ mt: 2, color: 'text.secondary', fontWeight: 500 }}
                    >
                      Loading data...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : displayManagers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 10 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        opacity: 0.5,
                      }}
                    >
                      <PersonIcon sx={{ fontSize: 48, mb: 1.5 }} />
                      <Typography variant="body1" color="text.secondary">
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
                    sx={tableBodyRowSx}
                  >
                    <TableCell sx={tableBodyCellSx}>
                      <Typography variant="body2" color="text.primary">
                        {getBranches(user).length > 0
                          ? getBranches(user).join(', ')
                          : '-'}
                      </Typography>
                    </TableCell>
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
                                user.username ||
                                '-'}
                          </Typography>
                          {(user.userName || user.username) && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              noWrap
                            >
                              @{user.userName || user.username}
                            </Typography>
                          )}
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell sx={tableBodyCellSx}>
                      <Typography variant="body2" color="text.primary">
                        {user.email || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={tableBodyCellSx}>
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
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, fontSize: '0.8125rem' }}
                        >
                          {user.enabled ? 'Enabled' : 'Disabled'}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell align="right" sx={{ ...tableBodyCellSx, width: 88 }}>
                      <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                        <Tooltip title="Edit Branch Manager">
                          <IconButton
                            size="small"
                            onClick={() => handleEdit(user)}
                            sx={actionIconButtonSx}
                          >
                            <EditIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Branch Manager">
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
      </Box>

      <ConfirmationDialog
        visible={deleteConfirm.open}
        onAccept={confirmDelete}
        onReject={() =>
          setDeleteConfirm({ open: false, userId: null, userName: '' })
        }
        message={`Are you sure you want to delete branch manager "${deleteConfirm.userName}"? This action cannot be undone.`}
        header="Delete Branch Manager"
      />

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
