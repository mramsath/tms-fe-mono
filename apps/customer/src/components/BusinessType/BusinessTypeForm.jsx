import React from 'react';
import { Box } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { InputField, ActionButtons, GenericHeader } from '@tms/shared';
import { createBusinessType } from '../../services/BusinessTypeServices'; // Import the service

const BusinessTypeForm = ({ onSaveComplete, onCancel, showSnackbar }) => {
  const formik = useFormik({
    initialValues: {
      businessTypeName: '',
      businessTypeDescription: '',
    },
    validationSchema: Yup.object({
      businessTypeName: Yup.string().required('Business type name is required'),
      businessTypeDescription: Yup.string().required(
        'Business type description is required'
      ),
    }),
    onSubmit: async (values) => {
      try {
        await createBusinessType(values);
        if (showSnackbar)
          showSnackbar('Business type created successfully!', 'success');
        if (onSaveComplete) onSaveComplete();
      } catch (error) {
        if (showSnackbar)
          showSnackbar(
            error.message || 'Failed to create business type',
            'error'
          );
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
        <GenericHeader title="Add Business Type" onBackClick={onCancel} />
        <Box display="grid" gridTemplateColumns="1fr" gap={2} p={2}>
          <InputField
            label="Business Type Name"
            name="businessTypeName"
            value={formik.values.businessTypeName}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.businessTypeName &&
              Boolean(formik.errors.businessTypeName)
            }
            helperText={
              formik.touched.businessTypeName && formik.errors.businessTypeName
            }
            required
          />
          <InputField
            label="Business Type Description"
            name="businessTypeDescription"
            value={formik.values.businessTypeDescription}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.businessTypeDescription &&
              Boolean(formik.errors.businessTypeDescription)
            }
            helperText={
              formik.touched.businessTypeDescription &&
              formik.errors.businessTypeDescription
            }
            required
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

export default BusinessTypeForm;
