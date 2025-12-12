import React, { useState } from 'react';
import { Box, Button, Grid, Paper, Typography } from '@mui/material';
import {
  InputField,
  AutocompleteMultiple,
  SnackbarComponentMUI,
  LoadingButton,
  createUser,
  editUser,
} from '@tms/shared';

const roleOptions = [
  { label: 'Admin', value: 'admin' },
  { label: 'Standard', value: 'standard' },
];

const AdminCreateUser = ({ userInfo, initialTenantId, initialUser, onBack, onUserCreated }) => {
  const isEditMode = !!initialUser;
  
  const [form, setForm] = useState({
    userName: initialUser?.username || initialUser?.userName || '',
    email: initialUser?.email || '',
    firstName: initialUser?.firstName || initialUser?.given_name || '',
    lastName: initialUser?.lastName || initialUser?.family_name || '',
    password: '',
    confirmPassword: '',
    roles: initialUser?.realmRoles || initialUser?.roles || ['admin'],
    tenantId: initialTenantId || initialUser?.tenantId || userInfo?.tenantId || '',
    userId: initialUser?.id || initialUser?.userId || null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const handleInputChange = (field) => (eventOrValue) => {
    const value = eventOrValue?.target?.value ?? eventOrValue;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!form.userName || !form.email || !form.firstName || !form.lastName) {
      setSnackbar({ open: true, message: 'All fields are required', severity: 'error' });
      return;
    }
    
    // Password required only for new users
    if (!isEditMode && !form.password) {
      setSnackbar({ open: true, message: 'Password is required for new users', severity: 'error' });
      return;
    }
    
    if (form.password && form.password !== form.confirmPassword) {
      setSnackbar({ open: true, message: 'Passwords do not match', severity: 'error' });
      return;
    }
    if (!form.roles.length) {
      setSnackbar({ open: true, message: 'Select at least one role', severity: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      if (isEditMode) {
        // Use editUser API for updates
        await editUser({
          userId: form.userId,
          userName: form.userName,
          email: form.email,
          firstName: form.firstName,
          lastName: form.lastName,
          ...(form.password && { password: form.password }),
          roles: form.roles,
          tenantId: form.tenantId,
        });
        setSnackbar({ open: true, message: 'User updated successfully', severity: 'success' });
      } else {
        await createUser({
          userName: form.userName,
          email: form.email,
          firstName: form.firstName,
          lastName: form.lastName,
          password: form.password,
          roles: form.roles,
          tenantId: form.tenantId,
        });
        setSnackbar({ open: true, message: 'User created successfully', severity: 'success' });
      }
      
      if (onUserCreated) {
        onUserCreated();
      }
      
      if (!isEditMode) {
        setForm((prev) => ({
          ...prev,
          userName: '',
          email: '',
          firstName: '',
          lastName: '',
          password: '',
          confirmPassword: '',
          roles: ['admin'],
        }));
      }
    } catch (error) {
      const message =
        error?.response?.data?.message || error?.message || `Failed to ${isEditMode ? 'update' : 'create'} user`;
      setSnackbar({ open: true, message, severity: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 3 }, maxWidth: 840, width: '100%', margin: '0 auto' }}>
      <Paper elevation={2} sx={{ p: { xs: 2, md: 3 } }}>
        <Typography variant="h6" gutterBottom>
          {isEditMode ? 'Edit User' : 'Create Keycloak User'}
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          {isEditMode 
            ? 'Update user information. Leave password fields empty to keep the current password.'
            : 'Admins can provision new users. A backend endpoint will create the user in Keycloak using your current session token.'}
        </Typography>

        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} md={6}>
            <InputField
              label="Username"
              value={form.userName}
              onChange={handleInputChange('userName')}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <InputField
              label="Email"
              value={form.email}
              onChange={handleInputChange('email')}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <InputField
              label="First Name"
              value={form.firstName}
              onChange={handleInputChange('firstName')}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <InputField
              label="Last Name"
              value={form.lastName}
              onChange={handleInputChange('lastName')}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <InputField
              label="Password"
              type="password"
              value={form.password}
              onChange={handleInputChange('password')}
              required={!isEditMode}
              helperText={isEditMode ? "Leave empty to keep current password" : undefined}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <InputField
              label="Confirm Password"
              type="password"
              value={form.confirmPassword}
              onChange={handleInputChange('confirmPassword')}
              required={!isEditMode}
              helperText={isEditMode ? "Leave empty to keep current password" : undefined}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <AutocompleteMultiple
              label="Roles"
              options={roleOptions}
              value={form.roles}
              onChange={(_, values) =>
                handleInputChange('roles')(Array.isArray(values) ? values : [])
              }
              placeholder="Select roles"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <InputField
              label="Tenant ID"
              value={form.tenantId}
              onChange={handleInputChange('tenantId')}
              helperText={initialTenantId ? "Tenant is pre-selected" : "Optional, defaults to your tenant"}
              disabled={!!initialTenantId}
            />
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', gap: 1.5, mt: 3, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={onBack || (() => window.history.back())}>
            Back
          </Button>
          <LoadingButton loading={submitting} variant="contained" onClick={handleSubmit}>
            {isEditMode ? 'Update User' : 'Create User'}
          </LoadingButton>
        </Box>
      </Paper>

      <SnackbarComponentMUI
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      />
    </Box>
  );
};

export default AdminCreateUser;

