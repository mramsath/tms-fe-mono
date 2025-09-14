import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  InputField,
  ActionButtons,
  GenericHeader,
  AutocompleteField,
  CustomTabs,
} from '@tms/shared';
import { createTenant, updateTenant, getAllBusinessTypes } from '@tms/shared';

const TenantForm = ({ tenant, mode = 'add', onSaveComplete, onCancel, showSnackbar }) => {
  const [businessTypes, setBusinessTypes] = useState([]);
  const [loadingBusinessTypes, setLoadingBusinessTypes] = useState(false);
  const [tabIndex, setTabIndex] = useState(0);

  useEffect(() => {
    const fetchBusinessTypes = async () => {
      setLoadingBusinessTypes(true);
      try {
        const data = await getAllBusinessTypes();
        setBusinessTypes(Array.isArray(data) ? data : []);
      } catch {
        setBusinessTypes([]);
      } finally {
        setLoadingBusinessTypes(false);
      }
    };
    fetchBusinessTypes();
  }, []);

  // Reset form when tenant changes (for edit mode)
  useEffect(() => {
    if (tenant && mode === 'edit') {
      formik.setValues({
        tenantName: tenant.tenantName || '',
        tenantDescription: tenant.tenantDescription || '',
        resourceId: tenant.resourceId || '',
        wialonAccessTokenId: tenant.wialonAccessTokenId || '',
        businessTypeId: tenant.businessTypeId || '',
      });
    }
  }, [tenant, mode]);

  const tabs = [{ label: 'Tenant Info' }, { label: 'UI Info' }];

  // Fields for each tab
  const stepFields = [
    ['tenantName', 'tenantDescription', 'resourceId', 'wialonAccessTokenId'],
    ['resourceId', 'wialonAccessTokenId'],
  ];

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

  const formik = useFormik({
    initialValues: {
      tenantName: tenant?.tenantName || '',
      tenantDescription: tenant?.tenantDescription || '',
      resourceId: tenant?.resourceId || '',
      wialonAccessTokenId: tenant?.wialonAccessTokenId || '',
      businessTypeId: tenant?.businessTypeId || '',
    },
    validationSchema: Yup.object({
      tenantName: Yup.string().required('Tenant name is required'),
      tenantDescription: Yup.string().required(
        'Tenant description is required'
      ),
      resourceId: Yup.string(),
      wialonAccessTokenId: Yup.string(),
      businessTypeId: Yup.string().required('Business type is required'),
    }),
    onSubmit: async (values) => {
      try {
        if (mode === 'edit' && tenant?.tenantId) {
          await updateTenant(tenant.tenantId, values);
          if (showSnackbar)
            showSnackbar('Tenant updated successfully!', 'success');
        } else {
          await createTenant(values);
          if (showSnackbar)
            showSnackbar('Tenant created successfully!', 'success');
        }
        if (onSaveComplete) onSaveComplete();
      } catch (error) {
        if (showSnackbar)
          showSnackbar(error.message || `Failed to ${mode === 'edit' ? 'update' : 'create'} tenant`, 'error');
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
        <GenericHeader title={mode === 'edit' ? 'Edit Tenant' : 'Add Tenant'} onBackClick={onCancel} />
        <CustomTabs tabs={tabs} value={tabIndex} onChange={handleTabChange} />

        {tabIndex === 0 && (
          <Box display="grid" gridTemplateColumns="1fr" gap={2} p={2}>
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
            <InputField
              label="Resource ID"
              name="resourceId"
              value={formik.values.resourceId}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.resourceId && Boolean(formik.errors.resourceId)
              }
              helperText={formik.touched.resourceId && formik.errors.resourceId}
              required={false}
              placeholder="Enter Resource ID (optional)"
            />
            <InputField
              label="Wialon Access Token ID"
              name="wialonAccessTokenId"
              value={formik.values.wialonAccessTokenId}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.wialonAccessTokenId &&
                Boolean(formik.errors.wialonAccessTokenId)
              }
              helperText={
                formik.touched.wialonAccessTokenId &&
                formik.errors.wialonAccessTokenId
              }
              required={false}
              placeholder="Enter Wialon Access Token ID (optional)"
            />
          </Box>
        )}

        {tabIndex === 1 && (
          <Box display="grid" gridTemplateColumns="1fr" gap={2} p={2}>
            <AutocompleteField
              label="UI Component"
              name="businessTypeId"
              options={businessTypes}
              value={formik.values.businessTypeId}
              onChange={(event, value) =>
                formik.setFieldValue('businessTypeId', value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.businessTypeId &&
                Boolean(formik.errors.businessTypeId)
              }
              helperText={
                formik.touched.businessTypeId && formik.errors.businessTypeId
              }
              required
              placeholder={
                loadingBusinessTypes ? 'Loading...' : 'Select ui component'
              }
              getOptionLabel={(option) => option?.name || ''}
              valueKey="id"
              labelKey="name"
              noOptionsText={
                loadingBusinessTypes ? 'Loading...' : 'No ui components'
              }
              disabled={loadingBusinessTypes}
            />
            <AutocompleteField
              label="UI Type"
              name="businessTypeId"
              options={businessTypes}
              value={formik.values.businessTypeId}
              onChange={(event, value) =>
                formik.setFieldValue('businessTypeId', value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.businessTypeId &&
                Boolean(formik.errors.businessTypeId)
              }
              helperText={
                formik.touched.businessTypeId && formik.errors.businessTypeId
              }
              required
              placeholder={
                loadingBusinessTypes ? 'Loading...' : 'Select ui type'
              }
              getOptionLabel={(option) => option?.name || ''}
              valueKey="id"
              labelKey="name"
              noOptionsText={
                loadingBusinessTypes ? 'Loading...' : 'No ui types'
              }
              disabled={loadingBusinessTypes}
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
      </form>
    </Box>
  );
};

export default TenantForm;
