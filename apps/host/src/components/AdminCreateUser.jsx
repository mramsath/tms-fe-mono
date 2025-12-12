import React, { useState } from 'react';
import { Box, Button, Grid, Paper, Typography } from '@mui/material';
import {
  InputField,
  AutocompleteMultiple,
  SnackbarComponentMUI,
  LoadingButton,
  createUser,
} from '@tms/shared';

const roleOptions = [
  { label: 'Admin', value: 'admin' },
  { label: 'Standard', value: 'standard' },
];

const AdminCreateUser = ({ userInfo }) => {
  const [form, setForm] = useState({
    userName: '',
    email: '',
    firstName: '',
    lastName: '',
    password: '',
    confirmPassword: '',
    roles: ['admin'],
    tenantId: userInfo?.tenantId || '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const handleInputChange = (field) => (eventOrValue) => {
    const value = eventOrValue?.target?.value ?? eventOrValue;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!form.userName || !form.email || !form.firstName || !form.lastName || !form.password) {
      setSnackbar({ open: true, message: 'All fields are required', severity: 'error' });
      return;
    }
    if (form.password !== form.confirmPassword) {
      setSnackbar({ open: true, message: 'Passwords do not match', severity: 'error' });
      return;
    }
    if (!form.roles.length) {
      setSnackbar({ open: true, message: 'Select at least one role', severity: 'error' });
      return;
    }

    setSubmitting(true);
    try {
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
    } catch (error) {
      const message =
        error?.response?.data?.message || error?.message || 'Failed to create user';
      setSnackbar({ open: true, message, severity: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 3 }, maxWidth: 840, width: '100%', margin: '0 auto' }}>
      <Paper elevation={2} sx={{ p: { xs: 2, md: 3 } }}>
        <Typography variant="h6" gutterBottom>
          Create Keycloak User
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Admins can provision new users. A backend endpoint will create the user in Keycloak using
          your current session token.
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
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <InputField
              label="Confirm Password"
              type="password"
              value={form.confirmPassword}
              onChange={handleInputChange('confirmPassword')}
              required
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
              helperText="Optional, defaults to your tenant"
            />
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', gap: 1.5, mt: 3, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => window.history.back()}>
            Back
          </Button>
          <LoadingButton loading={submitting} variant="contained" onClick={handleSubmit}>
            Create User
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

