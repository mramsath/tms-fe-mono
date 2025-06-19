import React, { useState } from 'react';
import { Box } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  InputField,
  AutocompleteMultiple,
  ActionButtons,
  GenericHeader,
  SnackbarComponentMUI,
  CustomTabs,
} from '@tms/shared';
import { createUser, createTenant } from '../../services/UserService';

const roleOptions = [
  { label: 'Admin', value: 'admin' },
  { label: 'Super Admin', value: 'superadmin' },
  // Add more roles as needed
];

const tabs = [{ label: 'Tenant Info' }, { label: 'User Info' }];

const stepFields = [
  ['tenantName', 'tenantDescription'],
  ['userName', 'password', 'email', 'firstName', 'lastName', 'roles'],
];

const validationSchemas = [
  Yup.object({
    tenantName: Yup.string().required('Tenant name is required'),
    tenantDescription: Yup.string().required('Tenant description is required'),
  }),
  Yup.object({
    userName: Yup.string().required('User name is required'),
    password: Yup.string().required('Password is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    firstName: Yup.string().required('First name is required'),
    lastName: Yup.string().required('Last name is required'),
    roles: Yup.array().min(1, 'At least one role is required'),
  }),
];

const initialValues = {
  tenantName: '',
  tenantDescription: '',
  userName: '',
  password: '',
  email: '',
  firstName: '',
  lastName: '',
  roles: [],
};

const UserForm = ({ onSaveComplete, onCancel }) => {
  const [tabIndex, setTabIndex] = useState(0);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const formik = useFormik({
    initialValues,
    validationSchema: validationSchemas[tabIndex],
    // validateOnChange: false,
    // validateOnBlur: true,
    onSubmit: async (values) => {
      try {
        // 1. Create tenant
        const tenantPayload = {
          tenantName: values.tenantName,
          tenantDescription: values.tenantDescription,
        };
        const tenantRes = await createTenant(tenantPayload);
        const tenantId = tenantRes?.id || tenantRes?.tenantId; // adjust based on your API response

        if (!tenantId) throw new Error('Tenant ID not returned from API');

        // 2. Create user with new tenantId
        const userPayload = {
          userName: values.userName,
          password: values.password,
          email: values.email,
          firstName: values.firstName,
          lastName: values.lastName,
          roles: values.roles,
          tenantId: tenantId,
        };
        await createUser(userPayload);

        setSnackbar({
          open: true,
          message: 'Tenant and user created successfully!',
          severity: 'success',
        });
        if (onSaveComplete) onSaveComplete();
      } catch (error) {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to create tenant/user',
          severity: 'error',
        });
      }
    },
  });

  // Step-level validation for tab change
  const handleTabChange = async (event, newValue) => {
    if (newValue > tabIndex) {
      const fieldsToValidate = stepFields[tabIndex];
      await formik.setTouched(
        fieldsToValidate.reduce(
          (acc, field) => ({ ...acc, [field]: true }),
          {}
        ),
        true
      );
      const errors = await formik.validateForm();
      const hasStepErrors = fieldsToValidate.some((field) => errors[field]);
      if (!hasStepErrors) {
        setTabIndex(newValue);
      }
    } else {
      setTabIndex(newValue);
    }
  };

  // Step-level validation for "Next" button
  const handleNext = async () => {
    const fieldsToValidate = stepFields[tabIndex];
    await formik.setTouched(
      fieldsToValidate.reduce((acc, field) => ({ ...acc, [field]: true }), {}),
      true
    );
    const errors = await formik.validateForm();
    const hasStepErrors = fieldsToValidate.some((field) => errors[field]);
    if (!hasStepErrors && tabIndex < tabs.length - 1) {
      setTabIndex(tabIndex + 1);
    }
  };

  const isLastTab = tabIndex === tabs.length - 1;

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

        {/* Step 1: Tenant Info (full width fields) */}
        {tabIndex === 0 && (
          <Box
            display="grid"
            gridTemplateColumns={{
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
            }}
            gap={2}
            p={2}
          >
            <InputField
              label="Tenant Name"
              name="tenantName"
              value={formik.values.tenantName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.tenantName && Boolean(formik.errors.tenantName)
              }
              helperText={formik.touched.tenantName && formik.errors.tenantName}
              required
            />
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
          </Box>
        )}

        {/* Step 2: User Info (3 fields per row) */}
        {tabIndex === 1 && (
          <Box
            display="grid"
            gridTemplateColumns={{
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
            }}
            gap={2}
            p={2}
          >
            <InputField
              label="User Name"
              name="userName"
              value={formik.values.userName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.userName && Boolean(formik.errors.userName)}
              helperText={formik.touched.userName && formik.errors.userName}
              required
            />
            <InputField
              label="Password"
              name="password"
              type="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.password && Boolean(formik.errors.password)}
              helperText={formik.touched.password && formik.errors.password}
              required
            />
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
            <InputField
              label="Last Name"
              name="lastName"
              value={formik.values.lastName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.lastName && Boolean(formik.errors.lastName)}
              helperText={formik.touched.lastName && formik.errors.lastName}
              required
            />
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
          </Box>
        )}

        <ActionButtons
          onCancel={onCancel}
          onClear={() => formik.resetForm()}
          onSave={formik.handleSubmit}
          onNext={handleNext}
          isLastTab={isLastTab}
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
