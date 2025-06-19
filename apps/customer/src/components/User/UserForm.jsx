import React, { useState } from 'react';
import { Box, Grid } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  InputField,
  AutocompleteMultiple,
  ActionButtons,
  GenericHeader,
  SnackbarComponentMUI,
  CustomTabs,
  OpenFormButton,
} from '@tms/shared';

const roleOptions = [
  { label: 'Admin', value: 'admin' },
  { label: 'User', value: 'user' },
  // Add more roles as needed
];

const tabs = [{ label: 'Tenant Info' }, { label: 'User Info' }];

const initialValues = {
  tenantName: '',
  tenantDescription: '',
  userName: '',
  password: '',
  email: '',
  firstName: '',
  lastName: '',
  roles: [],
  tenantId: '', // Set this if you want to pre-fill or hide
};

const validationSchema = [
  // Tenant Info validation
  Yup.object({
    tenantName: Yup.string().required('Tenant name is required'),
    tenantDescription: Yup.string().required('Tenant description is required'),
  }),
  // User Info validation
  Yup.object({
    userName: Yup.string().required('User name is required'),
    password: Yup.string().required('Password is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    firstName: Yup.string().required('First name is required'),
    lastName: Yup.string().required('Last name is required'),
    roles: Yup.array().min(1, 'At least one role is required'),
    // tenantId: Yup.number().required('Tenant ID is required'), // If needed
  }),
];

const UserForm = ({ onSaveComplete, onCancel }) => {
  const [tabIndex, setTabIndex] = useState(0);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const formik = useFormik({
    initialValues,
    validationSchema: validationSchema[tabIndex],
    validateOnChange: false,
    validateOnBlur: true,
    onSubmit: async (values) => {
      // Submit logic here
      setSnackbar({
        open: true,
        message: 'User added successfully!',
        severity: 'success',
      });
      if (onSaveComplete) onSaveComplete();
    },
  });

  const handleTabChange = (event, newValue) => {
    // Validate current tab before moving to next
    formik.validateForm().then((errors) => {
      const hasErrors = Object.keys(errors).length > 0;
      if (!hasErrors) setTabIndex(newValue);
      else formik.setTouched(errors);
    });
  };

  return (
    <Box
      bgcolor="#FFFFFF"
      m={{ xs: 0, md: 2 }}
      p={2}
      borderRadius={2}
      minHeight="60vh"
    >
      <form onSubmit={formik.handleSubmit}>
        <GenericHeader title="Add Tenant" onBackClick={onCancel} />
        <CustomTabs tabs={tabs} value={tabIndex} onChange={handleTabChange} />

        {tabIndex === 0 && (
          <Grid container spacing={2} p={2}>
            <Grid item xs={12} sm={6}>
              <InputField
                label="Tenant Name"
                name="tenantName"
                value={formik.values.tenantName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.tenantName && Boolean(formik.errors.tenantName)
                }
                helperText={
                  formik.touched.tenantName && formik.errors.tenantName
                }
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <InputField
                label="Tenant Description"
                name="tenantDescription"
                value={formik.values.tenantDescription}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.tenantDescription &&
                  Boolean(formik.errors.tenantDescription)
                }
                helperText={
                  formik.touched.tenantDescription &&
                  formik.errors.tenantDescription
                }
                required
              />
            </Grid>
          </Grid>
        )}

        {tabIndex === 1 && (
          <Grid container spacing={2} p={2}>
            <Grid item xs={12} sm={6}>
              <InputField
                label="User Name"
                name="userName"
                value={formik.values.userName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.userName && Boolean(formik.errors.userName)
                }
                helperText={formik.touched.userName && formik.errors.userName}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <InputField
                label="Password"
                name="password"
                type="password"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.password && Boolean(formik.errors.password)
                }
                helperText={formik.touched.password && formik.errors.password}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <InputField
                label="Email"
                name="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <InputField
                label="First Name"
                name="firstName"
                value={formik.values.firstName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.firstName && Boolean(formik.errors.firstName)
                }
                helperText={formik.touched.firstName && formik.errors.firstName}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <InputField
                label="Last Name"
                name="lastName"
                value={formik.values.lastName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.lastName && Boolean(formik.errors.lastName)
                }
                helperText={formik.touched.lastName && formik.errors.lastName}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <AutocompleteMultiple
                label="Roles"
                name="roles"
                options={roleOptions}
                value={formik.values.roles}
                onChange={(event, values) =>
                  formik.setFieldValue('roles', values)
                }
                onBlur={formik.handleBlur}
                error={formik.touched.roles && Boolean(formik.errors.roles)}
                helperText={formik.touched.roles && formik.errors.roles}
                required
                placeholder="Select roles"
              />
            </Grid>
          </Grid>
        )}

        <ActionButtons
          onCancel={onCancel}
          onClear={() => formik.resetForm()}
          onSave={formik.handleSubmit}
          onNext={() => setTabIndex(tabIndex + 1)}
          isLastTab={tabIndex === tabs.length - 1}
        />

        <SnackbarComponentMUI
          open={snackbar.open}
          handleClose={() => setSnackbar({ ...snackbar, open: false })}
          message={snackbar.message}
          severity={snackbar.severity}
        />
      </form>
    </Box>
  );
};

export default UserForm;
