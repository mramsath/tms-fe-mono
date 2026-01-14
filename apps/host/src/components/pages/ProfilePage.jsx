import React, { useState } from 'react';
import {
  Avatar,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Paper,
  Button,
  Grid,
  Badge,
  IconButton,
  Snackbar,
  Alert,
  InputAdornment,
  useTheme,
} from '@mui/material';
import { blue, grey } from '@mui/material/colors';
import EmailIcon from '@mui/icons-material/Email';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import SecurityIcon from '@mui/icons-material/Security';
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import { useFormik } from 'formik';
import { InputField, CountryPhoneInput, getTenantColors } from '@tms/shared';
import { editUser, changePassword } from '@tms/shared';

const ProfilePage = ({ userInfo }) => {
  const theme = useTheme();
  const tenantColors = getTenantColors(userInfo?.tenantId);
  
  const [selectedImage, setSelectedImage] = useState(
    userInfo?.avatar ||
      'https://i.pinimg.com/564x/28/c5/54/28c55499f5401efd54ff75339bc63331.jpg'
  );
  const [snackbar, setSnackbar] = useState({
    open: false,
    success: true,
    message: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [passwordChangeStatus, setPasswordChangeStatus] = useState({
    open: false,
    success: false,
    message: '',
  });

  const formik = useFormik({
    initialValues: {
      firstName: userInfo?.firstName || '',
      lastName: userInfo?.lastName || '',
      // email: userInfo?.email || '',
      // mobile: userInfo?.mobile || '',
      // current_password: '',
      new_password: '',
      confirm_password: '',
    },
    validate: (values) => {
      const errors = {};
      if (!values.firstName) errors.firstName = 'Full name is required';
      if (!values.lastName) errors.lastName = 'Last name is required';
      if (values.new_password && values.new_password.length < 8)
        errors.new_password = 'Password must be at least 8 characters';
      if (
        values.new_password &&
        values.new_password !== values.confirm_password
      )
        errors.confirm_password = 'Passwords must match';
      // if (values.new_password && !values.current_password)
      //   errors.current_password = 'Current password is required';
      return errors;
    },
    onSubmit: async (values, { setSubmitting, setErrors, resetForm }) => {
      let profileSuccess = false;
      let passwordSuccess = false;
      let errorMsg = '';
      try {
        const payload = {
          firstName: values.firstName || '',
          lastName: values.lastName || '',
          userId: userInfo.userId,
        };
        await editUser(payload);
        profileSuccess = true;
        // Handle password change separately
        if (values.new_password) {
          try {
            await changePassword(userInfo?.userId, values.new_password);
            passwordSuccess = true;
          } catch (err) {
            errorMsg =
              err?.response?.data?.message || 'Failed to change password.';
          }
        }
        resetForm({
          values: {
            ...values,
            // current_password: '',
            new_password: '',
            confirm_password: '',
          },
        });
      } catch (error) {
        errorMsg =
          error?.response?.data?.message ||
          error?.message ||
          'Failed to update profile. Please check your current password.';
        setErrors({
          current_password: errorMsg,
        });
        console.error('Edit user error:', error);
      } finally {
        setSubmitting(false);
        // Show unified Snackbar
        if (profileSuccess && (passwordSuccess || !values.new_password)) {
          setSnackbar({
            open: true,
            success: true,
            message: passwordSuccess
              ? 'Profile and password updated successfully!'
              : 'Profile updated successfully!',
          });
        } else if (!profileSuccess && errorMsg) {
          setSnackbar({ open: true, success: false, message: errorMsg });
        } else if (profileSuccess && !passwordSuccess && values.new_password) {
          setSnackbar({
            open: true,
            success: false,
            message: errorMsg || 'Password change failed.',
          });
        }
      }
    },
  });

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const imageURL = URL.createObjectURL(file);
      setSelectedImage(imageURL);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: '900px', mx: 'auto' }}>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.success ? 'success' : 'error'}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
      <Snackbar
        open={passwordChangeStatus.open}
        autoHideDuration={3000}
        onClose={() =>
          setPasswordChangeStatus({ ...passwordChangeStatus, open: false })
        }
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity={passwordChangeStatus.success ? 'success' : 'error'}
          sx={{ width: '100%' }}
        >
          {passwordChangeStatus.message}
        </Alert>
      </Snackbar>

      {/* Profile Card */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          p: 4,
          background: tenantColors.headerBackground || theme.palette.grey[100],
          boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems="center"
          spacing={4}
        >
          <Badge
            overlap="circular"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            badgeContent={
              <IconButton
                component="label"
                sx={{
                  backgroundColor: tenantColors.primaryDark || theme.palette.primary.dark,
                  color: 'white',
                  border: '3px solid white',
                  '&:hover': { backgroundColor: tenantColors.primary || theme.palette.primary.main },
                }}
              >
                <PhotoCamera />
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </IconButton>
            }
          >
            <Avatar
              src={selectedImage}
              sx={{
                width: 120,
                height: 120,
                border: `4px solid ${tenantColors.borderLight || theme.palette.divider}`,
                boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              }}
            />
          </Badge>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5, color: tenantColors.textPrimary }}>
              {formik.values.firstName || 'User Name'}
            </Typography>
            <Chip
              icon={<VerifiedUserIcon />}
              label={
                userInfo?.roles[0]
                  ? userInfo.roles[0].charAt(0).toUpperCase() +
                    userInfo.roles[0].slice(1).toLowerCase()
                  : 'Administrator'
              }
              sx={{ 
                fontWeight: 600, 
                mb: 1,
                backgroundColor: tenantColors.primary + '20',
                color: tenantColors.primary,
                '& .MuiChip-icon': {
                  color: tenantColors.primary
                }
              }}
              size="medium"
            />
            <Divider sx={{ width: '100%', my: 2, borderColor: tenantColors.borderColor }} />
            <Stack direction="row" spacing={2} alignItems="center">
              <EmailIcon sx={{ color: tenantColors.textSecondary }} />
              <Typography variant="body1" sx={{ color: tenantColors.textSecondary }}>
                {userInfo.email || 'user@email.com'}
              </Typography>
            </Stack>
          </Box>
        </Stack>
      </Paper>
      {/* Editable Profile Info Section */}
      <Card
        elevation={0}
        sx={{ mt: 4, borderRadius: 3, border: `1px solid ${tenantColors.borderColor || grey[200]}` }}
      >
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: tenantColors.textPrimary }}>
            Personal Information
          </Typography>
          <form onSubmit={formik.handleSubmit} autoComplete="off">
            <Box
              display={'grid'}
              gridTemplateColumns={{
                xs: '1fr',
                sm: 'repeat(2,1fr)',
                md: 'repeat(2, 1fr)',
              }}
              gap={2}
              p={2}
            >
              {/* <InputField
                fullWidth
                label="Email"
                name="email"
                value={formik.values.email}
                disabled
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.firstName && Boolean(formik.errors.firstName)
                }
                helperText={
                  formik.touched.firstName && formik.errors.firstName
                }
              /> */}

              <InputField
                fullWidth
                label="First Name"
                name="firstName"
                value={formik.values.firstName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.firstName && Boolean(formik.errors.firstName)
                }
                helperText={formik.touched.firstName && formik.errors.firstName}
              />

              <InputField
                fullWidth
                label="Last Name"
                name="lastName"
                value={formik.values.lastName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.lastName && Boolean(formik.errors.lastName)
                }
                helperText={formik.touched.lastName && formik.errors.lastName}
              />

              {/* Use CountryPhoneInput if you want country code selection, otherwise InputField */}
              {/* <Grid item xs={12} md={6}>
               
                <CountryPhoneInput
                  fullWidth
                  label="Mobile Number"
                  name="mobile"
                  value={formik.values.mobile}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.mobile && Boolean(formik.errors.mobile)
                      ? true
                      : undefined
                  }
                  helperText={formik.touched.mobile && formik.errors.mobile}
                />
              </Grid> */}
            </Box>
            {/* Security Section */}
            <Divider sx={{ my: 4, borderColor: tenantColors.borderColor }} />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                color: tenantColors.textPrimary,
              }}
            >
              <SecurityIcon sx={{ color: tenantColors.primary }} /> Security
            </Typography>
            <Box
              display={'grid'}
              gridTemplateColumns={{
                xs: '1fr',
                sm: 'repeat(2,1fr)',
                md: 'repeat(2, 1fr)',
              }}
              gap={2}
              p={2}
            >
              {/* <Grid item xs={12} md={4}>
                <InputField
                  fullWidth
                  label="Current Password"
                  name="current_password"
                  type={showPasswords.current ? 'text' : 'password'}
                  value={formik.values.current_password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.current_password &&
                    Boolean(formik.errors.current_password)
                  }
                  helperText={
                    formik.touched.current_password &&
                    formik.errors.current_password
                  }
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => togglePasswordVisibility('current')}
                        >
                          {showPasswords.current ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid> */}

              <InputField
                fullWidth
                label="New Password"
                name="new_password"
                type={showPasswords.new ? 'text' : 'password'}
                value={formik.values.new_password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.new_password &&
                  Boolean(formik.errors.new_password)
                }
                helperText={
                  formik.touched.new_password && formik.errors.new_password
                }
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => togglePasswordVisibility('new')}
                      >
                        {showPasswords.new ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <InputField
                fullWidth
                label="Confirm Password"
                name="confirm_password"
                type={showPasswords.confirm ? 'text' : 'password'}
                value={formik.values.confirm_password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.confirm_password &&
                  Boolean(formik.errors.confirm_password)
                }
                helperText={
                  formik.touched.confirm_password &&
                  formik.errors.confirm_password
                }
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => togglePasswordVisibility('confirm')}
                      >
                        {showPasswords.confirm ? (
                          <VisibilityOff />
                        ) : (
                          <Visibility />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
            {/* Action Buttons */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              justifyContent="flex-end"
              sx={{ mt: 4 }}
            >
              <Button
                variant="outlined"
                startIcon={<CancelIcon />}
                onClick={() => formik.resetForm()}
                sx={{
                  borderRadius: 2,
                  px: 4,
                  py: 1.5,
                  borderColor: tenantColors.primary,
                  color: tenantColors.primary,
                  '&:hover': {
                    borderColor: tenantColors.primaryDark,
                    backgroundColor: tenantColors.hover,
                  },
                }}
              >
                Clear
              </Button>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                type="submit"
                disabled={!formik.dirty}
                sx={{
                  borderRadius: 2,
                  px: 4,
                  py: 1.5,
                  background: tenantColors.primary || theme.palette.primary.main,
                  '&:hover': {
                    background: tenantColors.primaryDark || theme.palette.primary.dark,
                  },
                  '&:disabled': { background: theme.palette.action.disabled },
                }}
              >
                Save Changes
              </Button>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ProfilePage;
