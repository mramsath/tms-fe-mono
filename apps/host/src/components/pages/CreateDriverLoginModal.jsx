import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import {
  InputField,
  SnackbarComponentMUI,
  createDriverSystemUser,
  resolveDriverNameParts,
} from '@tms/shared';
import { formatDriverDisplayName } from '../../services/UnassignedResourcesService';

const CreateDriverLoginModal = ({
  open,
  driver,
  tenantId,
  onClose,
  onSuccess,
}) => {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    if (!open || !driver) return;
    const driverEmail = String(driver.email || '').trim();
    const nameParts = resolveDriverNameParts({
      firstName: driver.firstName,
      lastName: driver.lastName,
    });
    setEmail(driverEmail);
    setFirstName(nameParts.firstName);
    setLastName(nameParts.lastName);
    setUserName(
      driverEmail.includes('@') ? driverEmail.split('@')[0] : ''
    );
    setPassword('');
    setConfirmPassword('');
    setErrors({});
  }, [open, driver]);

  const validate = () => {
    const next = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      next.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = 'Invalid email format';
    }

    const resolvedUserName =
      userName.trim() ||
      (trimmedEmail.includes('@') ? trimmedEmail.split('@')[0] : '');
    if (!resolvedUserName) {
      next.userName = 'Username is required';
    }

    if (!firstName.trim()) {
      next.firstName = 'First name is required';
    }

    if (!lastName.trim()) {
      next.lastName = 'Last name is required';
    }

    if (!password) {
      next.password = 'Password is required';
    } else if (password.length < 8) {
      next.password = 'Password must be at least 8 characters';
    }

    if (password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match';
    }

    if (!tenantId) {
      next.tenant = 'Tenant context is missing';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate() || !driver) return;

    setSubmitting(true);
    try {
      await createDriverSystemUser({
        email: email.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        userName: userName.trim(),
        password,
        tenantId,
      });

      setSnackbar({
        open: true,
        message: 'Driver login created successfully',
        severity: 'success',
      });

      onSuccess?.(driver);
      onClose?.();
    } catch (error) {
      console.error('Failed to create driver login:', error);
      setSnackbar({
        open: true,
        message:
          error?.response?.data?.message ||
          error?.message ||
          'Failed to create driver login',
        severity: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!driver) return null;

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Create driver login</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Creates a system user for{' '}
            <strong>{formatDriverDisplayName(driver)}</strong> with the Driver
            role and read-only access to orders and products.
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <InputField
              label="First name"
              name="firstName"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              error={Boolean(errors.firstName)}
              helperText={errors.firstName}
            />
            <InputField
              label="Last name"
              name="lastName"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              error={Boolean(errors.lastName)}
              helperText={errors.lastName}
            />
            <InputField
              label="Email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={Boolean(errors.email)}
              helperText={errors.email}
            />
            <InputField
              label="Username"
              name="userName"
              value={userName}
              onChange={(event) => setUserName(event.target.value)}
              placeholder={
                email.includes('@') ? email.split('@')[0] : 'Login username'
              }
              error={Boolean(errors.userName)}
              helperText={
                errors.userName || 'Leave blank to use the email prefix'
              }
            />
            <InputField
              label="Password"
              name="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={Boolean(errors.password)}
              helperText={errors.password}
            />
            <InputField
              label="Confirm password"
              name="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              error={Boolean(errors.confirmPassword)}
              helperText={errors.confirmPassword}
            />
            {errors.tenant && (
              <Typography variant="caption" color="error">
                {errors.tenant}
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? 'Creating…' : 'Create login'}
          </Button>
        </DialogActions>
      </Dialog>

      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </>
  );
};

export default CreateDriverLoginModal;
