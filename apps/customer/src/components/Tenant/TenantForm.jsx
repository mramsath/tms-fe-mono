import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  InputField,
  ActionButtons,
  GenericHeader,
  AutocompleteField,
} from '@tms/shared';
import { createTenant } from '../../services/TenentService';
import { getAllBusinessTypes } from '../../services/BusinessTypeServices';

const TenantForm = ({ onSaveComplete, onCancel, showSnackbar }) => {
  const [businessTypes, setBusinessTypes] = useState([]);
  const [loadingBusinessTypes, setLoadingBusinessTypes] = useState(false);

  useEffect(() => {
    const fetchBusinessTypes = async () => {
      setLoadingBusinessTypes(true);
      try {
        const data = await getAllBusinessTypes();
        // API returns array directly
        setBusinessTypes(Array.isArray(data) ? data : []);
      } catch {
        setBusinessTypes([]);
      } finally {
        setLoadingBusinessTypes(false);
      }
    };
    fetchBusinessTypes();
  }, []);

  const formik = useFormik({
    initialValues: {
      tenantName: '',
      tenantDescription: '',
      resourceId: '',
      wialonAccessTokenId: '',
      businessTypeId: '',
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
        await createTenant(values);
        if (showSnackbar)
          showSnackbar('Tenant created successfully!', 'success');
        if (onSaveComplete) onSaveComplete();
      } catch (error) {
        if (showSnackbar)
          showSnackbar(error.message || 'Failed to create tenant', 'error');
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
        <GenericHeader title="Add Tenant" onBackClick={onCancel} />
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
          {/* Business Type Dropdown */}
          <AutocompleteField
            label="Business Type"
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
              loadingBusinessTypes ? 'Loading...' : 'Select business type'
            }
            getOptionLabel={(option) => option?.name || ''}
            valueKey="id"
            labelKey="name"
            noOptionsText={
              loadingBusinessTypes ? 'Loading...' : 'No business types'
            }
            disabled={loadingBusinessTypes}
          />
          {/* Resource ID as optional text input */}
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
          {/* Wialon Access Token ID as optional text input */}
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

export default TenantForm;
