import React, { useEffect, useState } from 'react';
import { Box, IconButton, Tooltip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { 
  getUsersByTenantId, 
  deleteUser,
  OpenFormButton, 
  SnackbarComponentMUI, 
  PageLoader,
  ConfirmationDialog 
} from '@tms/shared';
import AdminCreateUser from './AdminCreateUser';

const TenantUsersPage = ({ userInfo, onUserCreated }) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, userId: null, userName: '' });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const fetchUsers = async () => {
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
  };

  useEffect(() => {
    if (userInfo?.tenantId) {
      fetchUsers();
    }
  }, [userInfo?.tenantId]);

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
      userName: user.userName || user.username || user.email || 'this user'
    });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.userId) return;

    try {
      await deleteUser(deleteConfirm.userId);
      setUsers(users.filter(user => (user.userId || user.id) !== deleteConfirm.userId));
      handleShowSnackbar('User deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting user:', error);
      handleShowSnackbar(error?.response?.data?.message || 'Failed to delete user', 'error');
    } finally {
      setDeleteConfirm({ open: false, userId: null, userName: '' });
    }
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
    return <PageLoader message="Loading users..." />;
  }

  // Helper function to format roles
  const formatRoles = (user) => {
    const roles = user.roles || user.realmRoles || [];
    if (!Array.isArray(roles)) return '-';
    const filteredRoles = roles.filter(role => 
      role && role.toLowerCase() !== 'default-roles-tms_dev'
    );
    return filteredRoles.length > 0 ? filteredRoles.join(', ') : '-';
  };

  // Helper function to format permissions count
  const formatPermissions = (user) => {
    const permissions = user.permissions || [];
    if (!Array.isArray(permissions)) return '0';
    return permissions.length.toString();
  };

  return (
    <Box sx={{ width: '100%', padding: { xs: '12px', sm: '16px', md: '20px' } }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        gap={{ xs: 1, sm: 1.5, md: 2 }}
        marginBottom={{ xs: 2, sm: 2.5, md: 3 }}
        sx={{ flexWrap: 'wrap' }}
      >
        <Typography 
          variant="h6" 
          sx={{ 
            fontWeight: 600,
            fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' },
          }}
        >
          Tenant Users
        </Typography>
        <OpenFormButton
          label="Create New User"
          onClick={() => setShowCreateForm(true)}
        />
      </Box>

      {users.length === 0 ? (
        <Box 
          display="flex" 
          justifyContent="center" 
          alignItems="center" 
          height="400px"
          sx={{
            backgroundColor: '#F9FAFC',
            borderRadius: '8px',
            border: '1px solid #E0E0E0',
          }}
        >
          <Typography variant="body1" color="text.secondary">
            No users found for your tenant.
          </Typography>
        </Box>
      ) : (
        <TableContainer 
          component={Paper}
          sx={{
            borderRadius: '8px',
            border: '1px solid #E0E0E0',
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
          }}
          className="custom-scrollbar"
        >
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell 
                  sx={{ 
                    color: '#534D59', 
                    fontWeight: 'bold', 
                    bgcolor: '#DDEDFF',
                    padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                    fontSize: { xs: '0.75rem', sm: '0.8125rem', md: '0.875rem' },
                  }}
                >
                  Username
                </TableCell>
                <TableCell 
                  sx={{ 
                    color: '#534D59', 
                    fontWeight: 'bold', 
                    bgcolor: '#DDEDFF',
                    padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                    fontSize: { xs: '0.75rem', sm: '0.8125rem', md: '0.875rem' },
                  }}
                >
                  Name
                </TableCell>
                <TableCell 
                  sx={{ 
                    color: '#534D59', 
                    fontWeight: 'bold', 
                    bgcolor: '#DDEDFF',
                    padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                    fontSize: { xs: '0.75rem', sm: '0.8125rem', md: '0.875rem' },
                  }}
                >
                  Email
                </TableCell>
                <TableCell 
                  align="center"
                  sx={{ 
                    color: '#534D59', 
                    fontWeight: 'bold', 
                    bgcolor: '#DDEDFF',
                    padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                    fontSize: { xs: '0.75rem', sm: '0.8125rem', md: '0.875rem' },
                  }}
                >
                  Tenant ID
                </TableCell>
                <TableCell 
                  sx={{ 
                    color: '#534D59', 
                    fontWeight: 'bold', 
                    bgcolor: '#DDEDFF',
                    padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                    fontSize: { xs: '0.75rem', sm: '0.8125rem', md: '0.875rem' },
                  }}
                >
                  Roles
                </TableCell>
                <TableCell 
                  align="center"
                  sx={{ 
                    color: '#534D59', 
                    fontWeight: 'bold', 
                    bgcolor: '#DDEDFF',
                    padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                    fontSize: { xs: '0.75rem', sm: '0.8125rem', md: '0.875rem' },
                  }}
                >
                  Permissions
                </TableCell>
                <TableCell 
                  align="center"
                  sx={{ 
                    color: '#534D59', 
                    fontWeight: 'bold', 
                    bgcolor: '#DDEDFF',
                    padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                    fontSize: { xs: '0.75rem', sm: '0.8125rem', md: '0.875rem' },
                  }}
                >
                  Status
                </TableCell>
                <TableCell 
                  align="center"
                  sx={{ 
                    color: '#534D59', 
                    fontWeight: 'bold', 
                    bgcolor: '#DDEDFF',
                    padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                    fontSize: { xs: '0.75rem', sm: '0.8125rem', md: '0.875rem' },
                  }}
                >
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user, index) => (
                <TableRow
                  key={user.userId || user.id || index}
                  sx={{
                    backgroundColor: '#F9FAFC',
                    '&:hover': {
                      backgroundColor: '#F0F4F8',
                    },
                  }}
                >
                  <TableCell
                    sx={{
                      padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                      fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                    }}
                  >
                    {user.userName || user.username || '-'}
                  </TableCell>
                  <TableCell
                    sx={{
                      padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                      fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                    }}
                  >
                    {user.firstName && user.lastName 
                      ? `${user.firstName} ${user.lastName}`
                      : user.firstName || user.lastName || '-'
                    }
                  </TableCell>
                  <TableCell
                    sx={{
                      padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                      fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                    }}
                  >
                    {user.email || '-'}
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                      fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                    }}
                  >
                    {user.tenantId || user.attributes?.tenet_id || '-'}
                  </TableCell>
                  <TableCell
                    sx={{
                      padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                      fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                    }}
                  >
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {formatRoles(user) !== '-' ? (
                        formatRoles(user).split(', ').map((role, idx) => (
                          <Chip
                            key={idx}
                            label={role}
                            size="small"
                            sx={{
                              height: '24px',
                              fontSize: '0.75rem',
                              backgroundColor: role.toLowerCase() === 'admin' ? '#E3F2FD' : '#F1F8E9',
                              color: role.toLowerCase() === 'admin' ? '#1976d2' : '#558B2F',
                            }}
                          />
                        ))
                      ) : (
                        <Typography variant="body2" color="text.secondary">-</Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                      fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                    }}
                  >
                    <Chip
                      label={formatPermissions(user)}
                      size="small"
                      sx={{
                        height: '24px',
                        fontSize: '0.75rem',
                        backgroundColor: '#FFF3E0',
                        color: '#E65100',
                      }}
                    />
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                      fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                    }}
                  >
                    <Chip
                      label={user.enabled ? 'Enabled' : 'Disabled'}
                      size="small"
                      sx={{
                        height: '24px',
                        fontSize: '0.75rem',
                        backgroundColor: user.enabled ? '#E8F5E9' : '#FFEBEE',
                        color: user.enabled ? '#2E7D32' : '#C62828',
                      }}
                    />
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      padding: { xs: '10px 8px', sm: '12px 10px', md: '14px 12px' },
                    }}
                  >
                    <Box display="flex" gap={{ xs: 0.5, sm: 1 }} justifyContent="center" alignItems="center">
                      <Tooltip title="Edit User">
                        <IconButton
                          color="primary"
                          size="small"
                          onClick={() => handleEdit(user)}
                          sx={{
                            padding: { xs: '4px', sm: '6px' },
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete User">
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() => handleDelete(user)}
                          sx={{
                            padding: { xs: '4px', sm: '6px' },
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <ConfirmationDialog
        visible={deleteConfirm.open}
        onAccept={confirmDelete}
        onReject={() => setDeleteConfirm({ open: false, userId: null, userName: '' })}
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

