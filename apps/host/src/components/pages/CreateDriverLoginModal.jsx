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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 50;
const NAME_MAX_LENGTH = 100;
const PASSWORD_MIN_LENGTH = 8;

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

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validate = () => {
    const next = {};
    const trimmedEmail = email.trim();
    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    const trimmedUserName = userName.trim();

    if (!trimmedFirstName) {
      next.firstName = 'First name is required';
    } else if (trimmedFirstName.length > NAME_MAX_LENGTH) {
      next.firstName = `First name must not exceed ${NAME_MAX_LENGTH} characters`;
    }

    if (!trimmedLastName) {
      next.lastName = 'Last name is required';
    } else if (trimmedLastName.length > NAME_MAX_LENGTH) {
      next.lastName = `Last name must not exceed ${NAME_MAX_LENGTH} characters`;
    }

    if (!trimmedEmail) {
      next.email = 'Email is required';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      next.email = 'Invalid email format';
    }

    if (!trimmedUserName) {
      next.userName = 'Username is required';
    } else if (trimmedUserName.length < USERNAME_MIN_LENGTH) {
      next.userName = `Username must be at least ${USERNAME_MIN_LENGTH} characters`;
    } else if (trimmedUserName.length > USERNAME_MAX_LENGTH) {
      next.userName = `Username must not exceed ${USERNAME_MAX_LENGTH} characters`;
    }

    if (!password) {
      next.password = 'Password is required';
    } else if (password.length < PASSWORD_MIN_LENGTH) {
      next.password = `Password must be at least ${PASSWORD_MIN_LENGTH} characters`;
    }

    if (!confirmPassword) {
      next.confirmPassword = 'Confirm password is required';
    } else if (password !== confirmPassword) {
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
              required
              onChange={(event) => {
                setFirstName(event.target.value);
                clearFieldError('firstName');
              }}
              error={Boolean(errors.firstName)}
              helperText={errors.firstName}
            />
            <InputField
              label="Last name"
              name="lastName"
              value={lastName}
              required
              onChange={(event) => {
                setLastName(event.target.value);
                clearFieldError('lastName');
              }}
              error={Boolean(errors.lastName)}
              helperText={errors.lastName}
            />
            <InputField
              label="Email"
              name="email"
              value={email}
              required
              onChange={(event) => {
                setEmail(event.target.value);
                clearFieldError('email');
              }}
              error={Boolean(errors.email)}
              helperText={errors.email}
            />
            <InputField
              label="Username"
              name="userName"
              value={userName}
              required
              onChange={(event) => {
                setUserName(event.target.value);
                clearFieldError('userName');
              }}
              placeholder="Login username"
              error={Boolean(errors.userName)}
              helperText={
                errors.userName ||
                `${USERNAME_MIN_LENGTH}-${USERNAME_MAX_LENGTH} characters`
              }
            />
            <InputField
              label="Password"
              name="password"
              type="password"
              value={password}
              required
              onChange={(event) => {
                setPassword(event.target.value);
                clearFieldError('password');
                clearFieldError('confirmPassword');
              }}
              error={Boolean(errors.password)}
              helperText={
                errors.password ||
                `At least ${PASSWORD_MIN_LENGTH} characters`
              }
            />
            <InputField
              label="Confirm password"
              name="confirmPassword"
              type="password"
              value={confirmPassword}
              required
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                clearFieldError('confirmPassword');
              }}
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
