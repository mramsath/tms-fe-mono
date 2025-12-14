import React, { useEffect, useState } from 'react';
import { Box, IconButton, Tooltip } from '@mui/material';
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

  const handleUserCreated = () => {
    setShowCreateForm(false);
    setEditingUser(null);
    fetchUsers();
    handleShowSnackbar('User created successfully', 'success');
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
      userName: user.username || user.email || 'this user'
    });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.userId) return;

    try {
      await deleteUser(deleteConfirm.userId);
      setUsers(users.filter(user => (user.id || user.userId) !== deleteConfirm.userId));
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

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="flex-end"
        alignItems="center"
        gap={2}
        mb={2}
      >
        <OpenFormButton
          label="Create New User"
          onClick={() => setShowCreateForm(true)}
        />
      </Box>

      {users.length === 0 ? (
        <Box display="flex" justifyContent="center" alignItems="center" height="400px">
          <div>No users found for your tenant.</div>
        </Box>
      ) : (
        <Box>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e0e0e0', backgroundColor: '#f5f5f5' }}>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>Username</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>First Name</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>Last Name</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>Email</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>Tenant ID</th>
                <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold' }}>Roles</th>
                <th style={{ padding: '12px', textAlign: 'center', fontWeight: 'bold' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, index) => (
                <tr 
                  key={user.id || index} 
                  style={{ 
                    borderBottom: '1px solid #e0e0e0',
                  }}
                >
                  <td style={{ padding: '12px' }}>{user.username || '-'}</td>
                  <td style={{ padding: '12px' }}>{user.firstName || '-'}</td>
                  <td style={{ padding: '12px' }}>{user.lastName || '-'}</td>
                  <td style={{ padding: '12px' }}>{user.email || '-'}</td>
                  <td style={{ padding: '12px' }}>
                    {user.attributes?.tenet_id 
                      ? (Array.isArray(user.attributes.tenet_id) 
                          ? user.attributes.tenet_id.join(', ') 
                          : user.attributes.tenet_id)
                      : user.tenantId || '-'}
                  </td>
                  <td style={{ padding: '12px' }}>
                    {user.realmRoles 
                      ? (Array.isArray(user.realmRoles) 
                          ? user.realmRoles
                              .filter(role => role !== 'default-roles-tms_dev')
                              .join(', ') 
                          : user.realmRoles !== 'default-roles-tms_dev' ? user.realmRoles : '-')
                      : '-'}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <Box display="flex" gap={1} justifyContent="center" alignItems="center">
                      <Tooltip title="Edit User">
                        <IconButton
                          color="primary"
                          size="small"
                          onClick={() => handleEdit(user)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete User">
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() => handleDelete(user)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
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

