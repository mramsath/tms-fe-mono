import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import { formValidationSchema as routeFormValidation } from '../../../validation/routeValidation';
import { Box, Typography, useMediaQuery, useTheme, FormControlLabel, Checkbox } from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  ActionButtons,
  GenericHeader,
  InputField,
  SnackbarComponentMUI,
  ConfirmationDialog,
} from '@tms/shared';
import { createRoute, updateRoute } from '../../../services/CaravanFreshType/RouteService';

const RouteForm = ({ route, onSaved, onCancel }) => {
  const { t } = useTranslation('transportOrder');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingActiveValue, setPendingActiveValue] = useState(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const formik = useFormik({
    initialValues: {
      routeName: route?.routeName || route?.name || '',
      active: typeof route?.active === 'boolean' ? route.active : true,
    },
    validationSchema: routeFormValidation,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        if (route?.id) {
          await updateRoute(route.id, { routeName: values.routeName, active: values.active });
          setSnackbar({ open: true, message: 'Route updated successfully!', severity: 'success' });
        } else {
          await createRoute({ routeName: values.routeName, active: values.active });
          setSnackbar({ open: true, message: 'Route created successfully!', severity: 'success' });
          formik.resetForm();
        }
        if (onSaved) setTimeout(() => onSaved(), 800);
      } catch (error) {
        console.error('Error saving route:', error);
        setSnackbar({ open: true, message: 'Error saving route. Please try again.', severity: 'error' });
      }
    },
  });

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (formik.dirty) { event.preventDefault(); event.returnValue = ''; }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [formik.dirty]);

  const confirmAndNavigate = (navigateFn) => {
    const canLeave = !formik.dirty || window.confirm('You have unsaved changes. Discard them?');
    if (canLeave && typeof navigateFn === 'function') navigateFn();
  };

  const handleActiveChange = (event) => {
    const newValue = event.target.checked;
    
    // If trying to uncheck (set to false), show confirmation
    if (!newValue) {
      setPendingActiveValue(newValue);
      setShowConfirm(true);
    } else {
      // If checking (set to true), update directly
      formik.setFieldValue('active', newValue);
    }
  };

  const handleConfirmActiveChange = () => {
    if (pendingActiveValue !== null) {
      formik.setFieldValue('active', pendingActiveValue);
      setPendingActiveValue(null);
    }
    setShowConfirm(false);
  };

  const handleCancelActiveChange = () => {
    setPendingActiveValue(null);
    setShowConfirm(false);
  };

  return (
    <Box bgcolor={'#FFFFFF'} display={'flex'} flexDirection="column" gap={2} flex={1} padding={2}>
      <GenericHeader
        title={route?.id ? (t('routes.editRoute') || 'Edit Route') : (t('routes.newRoute') || 'New Route')}
        onBackClick={() => confirmAndNavigate(() => onCancel && onCancel())}
        isMobile={isMobile}
      />

      <Box display={'flex'} flexDirection="column" gap={2} flex={1}>
        <Typography variant="subtitle1" gutterBottom>
          {t('routes.details') || 'Route Details'}
        </Typography>

        <Box display={'grid'} gridTemplateColumns={{ xs: '1fr', sm: 'repeat(2,1fr)', md: 'repeat(2, 1fr)' }} p={2} gap={2} style={{ backgroundColor: '#F7F7F7', borderRadius: '8px' }}>
          <InputField
            label={t('routes.name') || 'Route Name'}
            name="routeName"
            value={formik.values.routeName}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            required={true}
            error={formik.touched.routeName && Boolean(formik.errors.routeName)}
            helperText={formik.touched.routeName && formik.errors.routeName}
            placeholder="Enter Route Name"
            inputProps={{ maxLength: 100 }}
          />

          <Box>
            <Typography  variant="subtitle2" >
              Status
            </Typography>
            <FormControlLabel
              control={<Checkbox name="active" checked={formik.values.active} onChange={handleActiveChange} />}
              label={t('routes.active') || 'Active'}
            />
          </Box>
        </Box>
      </Box>

      <ActionButtons
        onCancel={() => confirmAndNavigate(() => onCancel && onCancel())}
        onClear={() => formik.resetForm()}
        onSave={formik.handleSubmit}
        isLastTab={true}
      />
      <SnackbarComponentMUI open={snackbar.open} handleClose={() => setSnackbar({ ...snackbar, open: false })} message={snackbar.message} severity={snackbar.severity} />
      
      <ConfirmationDialog
        visible={showConfirm}
        onAccept={handleConfirmActiveChange}
        onReject={handleCancelActiveChange}
        message="Are you sure you want to make this route inactive?"
        header="Confirm Status Change"
      />
    </Box>
  );
};

export default RouteForm;


