import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import VehiclePageV2 from './VehiclePageV2';
import { useTranslation } from 'react-i18next';
import { createVehicle, updateVehicle } from '../../../services/VehicleService';
import {
  ActionButtons,
  AutocompleteField,
  DateInputField,
  GenericHeader,
  InputField,
  SnackbarComponent,
} from '@tms/shared';

const validationSchema = Yup.object({
  plateNumber: Yup.string().required('Vehicle Number is required'),
  chassisNumber: Yup.string().required('Vehicle Chassis Number is required'),
  model: Yup.string().required('Vehicle Model Name is required'),
  modelYear: Yup.string().required('Vehicle Model Year is required'),
  category: Yup.string().required('Vehicle Category is required'),
  revenueLicenseNumber: Yup.string().required(
    'Revenue License Number is required'
  ),
  revenueLicenseValidity: Yup.string().required(
    'Revenue License Validity is required'
  ),
  insuranceCompanyName: Yup.string().required(
    'Insurance Company Name is required'
  ),
  insuranceValidity: Yup.string().required('Insurance Validity is required'),
});

const categoryOptions = [
  { label: 'Car', value: 'car' },
  { label: 'Van', value: 'van' },
  { label: 'Lorry', value: 'lorry' },
];

const modelYearOptions = [
  { label: '2000', value: '2000' },
  { label: '2010', value: '2010' },
  { label: '1990', value: '1990' },
];

const VehicleForm = ({ vehicle }) => {
  const [showVehiclePage, setShowVehiclePage] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const { t } = useTranslation('vehicle');

  const formik = useFormik({
    initialValues: {
      plateNumber: vehicle?.plateNumber || '',
      chassisNumber: vehicle?.chassisNumber || '',
      model: vehicle?.model || '',
      modelYear: vehicle?.modelYear || '',
      category: vehicle?.category || '',
      revenueLicenseNumber: vehicle?.revenueLicenseNumber || '',
      revenueLicenseValidity: vehicle?.revenueLicenseValidity
        ? new Date(vehicle.revenueLicenseValidity) // Convert to Date object
        : null,
      insuranceCompanyName: vehicle?.insuranceCompanyName || '',
      insuranceValidity: vehicle?.insuranceValidity
        ? new Date(vehicle.insuranceValidity) // Convert to Date object
        : null,
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      try {
        if (vehicle) {
          // Update existing vehicle
          await updateVehicle(vehicle.id, values);
          setSnackbar({
            open: true,
            message: 'Vehicle updated successfully!',
            severity: 'success',
          });
        } else {
          // Create new vehicle
          await createVehicle(values);
          setSnackbar({
            open: true,
            message: 'Vehicle created successfully!',
            severity: 'success',
          });
        }
        // setShowVehiclePage(true);
      } catch (error) {
        console.error('Error saving vehicle:', error);
        setSnackbar({
          open: true,
          message: 'Error saving vehicle. Please try again.',
          severity: 'error',
        });
      }
    },
  });

  if (showVehiclePage) {
    return <VehiclePageV2 />;
  }

  return (
    <Box
      bgcolor={'#FFFFFF'}
      m={{ xs: 0, md: 2 }}
      p={2}
      borderRadius={2}
      height={{ xs: '79vh', md: '83.5vh' }}
      overflow={'auto'}
    >
      <style>
        {`
          .my-calendar .p-datepicker-trigger {
            background-color: transparent !important;
            border: none !important;
          }

          .my-calendar > button:nth-child(2) > svg:nth-child(1){
            color: #276CB9 !important;
          }
        `}
      </style>
      <form onSubmit={formik.handleSubmit}>
        <GenericHeader
          title={vehicle ? t('editVehicle') : t('addVehicle')}
          onBackClick={() => setShowVehiclePage(true)}
          dateTime={{ date: '2025-01-20', time: '09:30 AM' }}
        />
        <Box display={'flex'} flexDirection={'column'} gap={2}>
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              {t('vehicleInformation')}
            </Typography>
            <Box
              display={'grid'}
              gridTemplateColumns={{
                xs: '1fr',
                sm: 'repeat(2,1fr)',
                md: 'repeat(3, 1fr)',
              }}
              gap={2}
              bgcolor={'#F7F7F7'}
              borderRadius={2}
              p={2}
            >
              {/* First Row: 3 Fields */}
              <InputField
                label={t('vehicleNumber')}
                name="plateNumber"
                value={formik.values.plateNumber}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.plateNumber &&
                  Boolean(formik.errors.plateNumber)
                }
                required={true}
              />
              <InputField
                label={t('vehicleChassisNumber')}
                name="chassisNumber"
                value={formik.values.chassisNumber}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.chassisNumber &&
                  Boolean(formik.errors.chassisNumber)
                }
                required={true}
              />
              <InputField
                label={t('vehicleModelName')}
                name="model"
                value={formik.values.model}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.model && Boolean(formik.errors.model)}
                required={true}
              />

              {/* Second Row: 2 Fields */}
              <AutocompleteField
                label={t('vehicleModelYear')}
                name="modelYear"
                options={modelYearOptions}
                value={formik.values.modelYear}
                onChange={(event, value) =>
                  formik.setFieldValue('modelYear', value)
                }
                onBlur={formik.handleBlur}
                error={
                  formik.touched.modelYear && Boolean(formik.errors.modelYear)
                }
                helperText={formik.touched.modelYear && formik.errors.modelYear}
                required={true}
                placeholder={t('selectModelYear')}
                labelKey="label"
                valueKey="value"
              />
              <AutocompleteField
                label={t('vehicleCategory')}
                name="category"
                options={categoryOptions}
                value={formik.values.category}
                onChange={(event, value) =>
                  formik.setFieldValue('category', value)
                }
                onBlur={formik.handleBlur}
                error={
                  formik.touched.category && Boolean(formik.errors.category)
                }
                helperText={formik.touched.category && formik.errors.category}
                required={true}
                placeholder={t('selectCategory')}
                labelKey="label"
                valueKey="value"
              />
            </Box>
          </Box>

          <Box>
            <Typography variant="subtitle1" gutterBottom>
              {t('licenseAndInsuranceInformation')}
            </Typography>
            <Box
              display={'grid'}
              gridTemplateColumns={{
                xs: '1fr',
                sm: 'repeat(2,1fr)',
                md: 'repeat(3, 1fr)',
              }}
              gap={2}
              bgcolor={'#F7F7F7'}
              borderRadius={2}
              p={2}
            >
              <InputField
                label={t('revenueLicenseNumber')}
                name="revenueLicenseNumber"
                value={formik.values.revenueLicenseNumber}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.revenueLicenseNumber &&
                  Boolean(formik.errors.revenueLicenseNumber)
                }
                required={true}
              />
              <DateInputField
                label={t('revenueLicenseValidity')}
                name="revenueLicenseValidity"
                value={formik.values.revenueLicenseValidity}
                onChange={(name, value) => formik.setFieldValue(name, value)}
                error={
                  formik.touched.revenueLicenseValidity &&
                  formik.errors.revenueLicenseValidity
                }
                required={true}
              />
              <InputField
                label={t('insuranceCompanyName')}
                name="insuranceCompanyName"
                value={formik.values.insuranceCompanyName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.insuranceCompanyName &&
                  Boolean(formik.errors.insuranceCompanyName)
                }
                required={true}
              />
              <DateInputField
                label={t('insuranceValidity')}
                name="insuranceValidity"
                value={formik.values.insuranceValidity}
                onChange={(name, value) => formik.setFieldValue(name, value)}
                error={
                  formik.touched.insuranceValidity &&
                  formik.errors.insuranceValidity
                }
                required={true}
              />
            </Box>
          </Box>
        </Box>
        <ActionButtons
          onCancel={() => setShowVehiclePage(true)}
          onClear={() => formik.resetForm()}
          onSave={formik.handleSubmit}
          isLastTab={true}
        />
        <SnackbarComponent
          open={snackbar.open}
          handleClose={() => setSnackbar({ ...snackbar, open: false })}
          message={snackbar.message}
          severity={snackbar.severity}
        />
      </form>
    </Box>
  );
};

export default VehicleForm;
