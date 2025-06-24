import React, { useState } from 'react';
import { Box } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  InputField,
  AutocompleteMultiple,
  ActionButtons,
  GenericHeader,
  AutocompleteField,
} from '@tms/shared';
import { createUser } from '../../services/UserService';

const roleOptions = [
  { label: 'Admin', value: 'admin' },
  // Add more roles as needed
];

const UserForm = ({ tenants, onSaveComplete, onCancel, showSnackbar }) => {
  const tenantOptions = tenants.map((t) => ({
    label: t.tenantName,
    value: t.id || t.tenantId,
  }));

  const formik = useFormik({
    initialValues: {
      userName: '',
      password: '',
      email: '',
      firstName: '',
      lastName: '',
      roles: [],
      tenantId: '',
    },
    validationSchema: Yup.object({
      userName: Yup.string().required('User name is required'),
      password: Yup.string().required('Password is required'),
      email: Yup.string().email('Invalid email').required('Email is required'),
      firstName: Yup.string().required('First name is required'),
      lastName: Yup.string().required('Last name is required'),
      roles: Yup.array().min(1, 'At least one role is required'),
      tenantId: Yup.string().required('Tenant is required'),
    }),
    onSubmit: async (values) => {
      try {
        await createUser(values);
        if (showSnackbar) showSnackbar('User created successfully!', 'success');
        if (onSaveComplete) onSaveComplete();
      } catch (error) {
        if (showSnackbar)
          showSnackbar(error.message || 'Failed to create user', 'error');
      }
    },
  });

  return (
    <Box
      bgcolor="#FFFFFF"
      m={{ xs: 0, md: 2 }}
      p={2}
      borderRadius={2}
      minHeight="30vh"
    >
      <form onSubmit={formik.handleSubmit}>
        <GenericHeader title="Add User" onBackClick={onCancel} />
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
          <AutocompleteField
            label="Tenant"
            name="tenantId"
            options={tenantOptions}
            value={formik.values.tenantId}
            onChange={(event, value) => formik.setFieldValue('tenantId', value)}
            onBlur={formik.handleBlur}
            error={formik.touched.tenantId && Boolean(formik.errors.tenantId)}
            helperText={formik.touched.tenantId && formik.errors.tenantId}
            required
            placeholder="Select tenant"
          />
        </Box>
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
            error={formik.touched.firstName && Boolean(formik.errors.firstName)}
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
            onChange={(event, values) => formik.setFieldValue('roles', values)}
            onBlur={formik.handleBlur}
            error={formik.touched.roles && Boolean(formik.errors.roles)}
            helperText={formik.touched.roles && formik.errors.roles}
            required
            placeholder="Select roles"
          />
          {/* <AutocompleteField
            label="Tenant"
            name="tenantId"
            options={tenantOptions}
            value={formik.values.tenantId}
            onChange={(event, value) => formik.setFieldValue('tenantId', value)}
            onBlur={formik.handleBlur}
            error={formik.touched.tenantId && Boolean(formik.errors.tenantId)}
            helperText={formik.touched.tenantId && formik.errors.tenantId}
            required
            placeholder="Select tenant"
          /> */}
        </Box>
        <ActionButtons
          onCancel={onCancel}
          onClear={() => formik.resetForm()}
          onSave={formik.handleSubmit}
          isLastTab={true}
        />
      </form>
    </Box>
  );
};

export default UserForm;
