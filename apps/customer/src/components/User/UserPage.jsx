import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { OpenFormButton, SnackbarComponentMUI } from '@tms/shared';
import TenantForm from './TenantForm';
import UserForm from './UserForm';
import UserTable from './UserTable';
import { getAllUsers, getAllTenants } from '../../services/UserService';

const UserPage = () => {
  const [showTenantForm, setShowTenantForm] = useState(false);
  const [showUserForm, setShowUserForm] = useState(false);
  const [users, setUsers] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await getAllUsers();
      setUsers(data?.data || []);
    } catch (error) {
      setUsers([]);
    }
    setLoading(false);
  };

  const fetchTenants = async () => {
    try {
      const data = await getAllTenants();
      setTenants(data?.data || []);
    } catch (error) {
      setTenants([]);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchTenants();
  }, []);

  const handleShowSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  return (
    <Box p={2} sx={{ position: 'relative', minHeight: '80vh' }}>
      <Box
        display="flex"
        justifyContent="flex-end"
        alignItems="center"
        gap={2}
        mb={2}
      >
        <OpenFormButton
          label="Add Tenant"
          onClick={() => setShowTenantForm(true)}
        />
        <OpenFormButton
          label="Add User"
          onClick={() => setShowUserForm(true)}
        />
      </Box>
      {showTenantForm && (
        <TenantForm
          onSaveComplete={() => {
            setShowTenantForm(false);
            fetchTenants();
            fetchUsers();
          }}
          onCancel={() => setShowTenantForm(false)}
          showSnackbar={handleShowSnackbar}
        />
      )}
      {showUserForm && (
        <UserForm
          tenants={tenants}
          onSaveComplete={() => {
            setShowUserForm(false);
            fetchUsers();
          }}
          onCancel={() => setShowUserForm(false)}
          showSnackbar={handleShowSnackbar}
        />
      )}
      {!showTenantForm && !showUserForm && (
        <UserTable users={users} loading={loading} />
      )}
      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default UserPage;
