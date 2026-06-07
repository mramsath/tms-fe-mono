import React, { useEffect, useState, useRef } from 'react';
import { Box, Typography, Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useFormik } from 'formik';
import { useTranslation } from 'react-i18next';
import {
  InputField,
  ActionButtons,
  SnackbarComponentMUI,
  cleanPayload,
} from '@tms/shared';
import { createBranchLocation, updateBranchLocation } from '../../services/BranchService';
import AddressSection from './AddressSection';
import ContactSection from './ContactSection';
import { useBranchForm, extractCityFromName, extractProvinceFromName } from './useBranchForm';
import { formValidationSchema } from '../../validation/branchValidation';

const SingleBranchAddForm = ({
  customerId,
  customerName,
  onSaveComplete,
  branch = null,
}) => {
  const { t } = useTranslation('entity');

  // Add ref for timeout cleanup
  const timeoutRef = useRef(null);

  // console.log('customerId at form :', customerId);

  // Add snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  // Use the custom hook for branch form logic
  const {
    isShowMap,
    setIsShowMap,
    selectedLocation,
    locations,
    setLocations,
    query,
    setQuery,
    handleLocationSelect,
    addNewGeofence,
    selectedGeofence,
    handleGeofenceChange,
    handleToggleAddNewGeofence,
    clearFormState,
    setGeofences,
    geofences,
  } = useBranchForm();

  // Helper function to get initial values based on mode
  const getInitialValues = () => {
    if (branch) {

      // console.log('geofenceId in branch:', branch.geofenceId);

      return {
        branchName: branch.branchName || '',
        branchAddressLine1: branch.addressDTO?.street || '',
        branchAddressLine2: branch.addressDTO?.area || '',
        branchCountry: branch.addressDTO?.country || '',
        branchCity: branch.addressDTO?.city || '',
        branchProvince: branch.addressDTO?.state || '',
        branchZipCode: branch.addressDTO?.postalCode || '',
        branchLatitude: branch.addressDTO?.latitude || '',
        branchLongitude: branch.addressDTO?.longitude || '',
        branchGeofence: branch.geofenceId || '',
        branchFirstName: branch.primaryContactDTO?.firstName || '',
        branchLastName: branch.primaryContactDTO?.lastName || '',
        branchEmail: branch.primaryContactDTO?.email || '',
        branchPhone: branch.primaryContactDTO?.phoneNumber || '',
        branchAltPhone: branch.primaryContactDTO?.altPhoneNumber || '',
      };
    }

    return {
      branchName: '',
      branchAddressLine1: '',
      branchAddressLine2: '',
      branchCountry: '',
      branchCity: '',
      branchProvince: '',
      branchZipCode: '',
      branchLatitude: '',
      branchLongitude: '',
      branchGeofence: '',
      branchFirstName: '',
      branchLastName: '',
      branchEmail: '',
      branchPhone: '',
      branchAltPhone: '',
    };
  };

  const handleClear = () => {
    formik.handleReset();
    clearFormState();
  };

  const formik = useFormik({
    initialValues: getInitialValues(),
    validationSchema: formValidationSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload = {
          branchName: values.branchName,
          primaryContactDTO: {
            firstName: values.branchFirstName,
            lastName: values.branchLastName,
            phoneNumber: values.branchPhone,
            email: values.branchEmail,
            altPhoneNumber: values.branchAltPhone,
          },
          addressDTO: {
            street: values.branchAddressLine1,
            area: values.branchAddressLine2,
            city: values.branchCity,
            state: values.branchProvince,
            postalCode: values.branchZipCode,
            country: values.branchCountry,
            latitude: selectedLocation?.latitude || (branch?.addressDTO?.latitude || 0),
            longitude: selectedLocation?.longitude || (branch?.addressDTO?.longitude || 0),
          },
          geofenceId: values.branchGeofence,
        };

        // Clean the payload to remove empty values
        const cleanedPayload = cleanPayload(payload);

        let response;
        if (branch) {
          response = await updateBranchLocation(branch.branchId || branch.id, cleanedPayload);
          setSnackbar({
            open: true,
            message: 'Branch location updated successfully!',
            severity: 'success',
          });
        } else {
          response = await createBranchLocation(customerId, cleanedPayload);
          setSnackbar({
            open: true,
            message: 'Branch location created successfully!',
            severity: 'success',
          });
        }

        // Use ref for timeout cleanup
        timeoutRef.current = setTimeout(() => {
          if (onSaveComplete) onSaveComplete(response);
        }, 1500);

        if (!branch) {
          resetForm();
          handleClear();
        }
      } catch (error) {
        console.error(`Error ${branch ? 'updating' : 'creating'} branch location:`, error);
        setSnackbar({
          open: true,
          message: error.response?.data?.message || `Error ${branch ? 'updating' : 'creating'} branch location. Please try again.`,
          severity: 'error',
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  // const handleFormChange = (e) => {
  //   formik.handleChange(e);
  // };

  const handleGeofenceSelect = (geofenceValue) => {
    let geofenceObj = null;
    let geofenceId = '';

    if (typeof geofenceValue === 'object' && geofenceValue !== null) {
      geofenceObj = geofenceValue;
      geofenceId = geofenceValue.id || geofenceValue.geofenceId || '';
    } else {
      geofenceId = geofenceValue ? Number(geofenceValue) : '';
      geofenceObj = geofences.find(g => g.id === geofenceId || String(g.id) === String(geofenceId));
    }

    formik.setFieldValue('branchGeofence', geofenceId);

    if (geofenceObj) {
      handleGeofenceChange(geofenceId, [geofenceObj]);

      if (geofenceObj.geofencePoints && geofenceObj.geofencePoints.length > 0) {
        const points = geofenceObj.geofencePoints
          .map((p) => ({
            latitude: p.latitude ?? p.lat ?? p[1],
            longitude: p.longitude ?? p.lng ?? p[0],
          }))
          .filter((p) => p.latitude != null && p.longitude != null);

        if (points.length > 0) {
          const sum = points.reduce(
            (acc, p) => {
              acc.lat += Number(p.latitude);
              acc.lng += Number(p.longitude);
              return acc;
            },
            { lat: 0, lng: 0 }
          );
          const centroid = {
            latitude: sum.lat / points.length,
            longitude: sum.lng / points.length,
          };

          handleLocationSelect({
            address: geofenceObj.name || geofenceObj.description || '',
            area: geofenceObj.description || '',
            city: geofenceObj.city || extractCityFromName(geofenceObj.name) || '',
            province: geofenceObj.state || extractProvinceFromName(geofenceObj.name) || '',
            country: geofenceObj.country || '',
            postalCode: geofenceObj.postalCode || '',
            lat: centroid.latitude,
            lng: centroid.longitude,
            latitude: centroid.latitude,
            longitude: centroid.longitude,
            geofence: geofenceId,
            isGeofenceSelect: true,
          });
        }
      }
    } else {
      handleGeofenceChange(geofenceId);
    }
  };

  // Initialize form with existing branch data when in edit mode
  useEffect(() => {
    if (branch && branch.addressDTO) {
      // Set initial location for map if coordinates exist
      if (branch.addressDTO.latitude && branch.addressDTO.longitude) {
        const initialLocation = {
          latitude: branch.addressDTO.latitude,
          longitude: branch.addressDTO.longitude,
          address: branch.addressDTO.street,
          area: branch.addressDTO.area,
          city: branch.addressDTO.city,
          province: branch.addressDTO.state,
          country: branch.addressDTO.country,
          postalCode: branch.addressDTO.postalCode,
          geofence: branch.addressDTO.geofenceId
        };
        handleLocationSelect(initialLocation);
      }

      // Set initial geofence if exists
      if (branch.geofenceId) {
        handleGeofenceChange(branch.geofenceId);
      }
    }
  }, [branch]);

  useEffect(() => {
    // Remove the !branch condition to allow updates in edit mode
    if (selectedLocation) {
      formik.setFieldValue('branchAddressLine1', selectedLocation.address || '');
      formik.setFieldValue('branchAddressLine2', selectedLocation.area || '');
      formik.setFieldValue('branchCountry', selectedLocation.country || '');
      formik.setFieldValue('branchCity', selectedLocation.city || '');
      formik.setFieldValue('branchProvince', selectedLocation.province || '');
      formik.setFieldValue('branchZipCode', selectedLocation.postalCode || '');
      formik.setFieldValue('branchLatitude', selectedLocation.latitude || selectedLocation.lat || '');
      formik.setFieldValue('branchLongitude', selectedLocation.longitude || selectedLocation.lng || '');

      // Only set geofence from location if no geofence is currently selected
      if (!formik.values.branchGeofence && selectedLocation.geofence) {
        formik.setFieldValue('branchGeofence', selectedLocation.geofence);
      }
    }
  }, [selectedLocation]);

  // Add this useEffect to sync formik geofence with selectedGeofence object
  useEffect(() => {
    if (selectedGeofence && selectedGeofence.id !== formik.values.branchGeofence) {
      formik.setFieldValue('branchGeofence', selectedGeofence.id);
    }
  }, [selectedGeofence]);

  // Add debugging to see what's happening
  useEffect(() => {
    // console.log('Formik geofence value:', formik.values.branchGeofence);
    // console.log('Selected geofence object:', selectedGeofence);
  }, [formik.values.branchGeofence, selectedGeofence]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <Box bgcolor="#ffffff" borderRadius={2} flex={1} >
      <form onSubmit={formik.handleSubmit}>
        <Box p={3}>
          <Box display="flex" alignItems="center" justifyContent="center" position="relative" bgcolor={'#fff'} p={0} borderRadius={2}>
            <Button
              startIcon={<ArrowBackIcon />}
              variant="text"
              onClick={onSaveComplete}
              sx={{
                position: 'absolute',
                left: 0,
                color: '#666',
                fontSize: '14px',
                fontWeight: 500,
                textTransform: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                height: '48px',
                '&:hover': {
                  backgroundColor: '#f0f0f0',
                  color: '#333'
                }
              }}
            >
              Back to branches
            </Button>

            <Box display="flex" alignItems="center" gap={2}>
              <Typography fontWeight="bold" variant="subtitle1">
                {branch ? t('Update Branch for') : t('Add Branch for')} :
              </Typography>
              {customerName && (
                <Typography
                  variant="body2"
                  color="textSecondary"
                  sx={{
                    fontSize: '14px',
                    fontWeight: 500,
                    mt: 0.5
                  }}
                >
                  {customerName}
                </Typography>
              )}
            </Box>
          </Box>
        </Box>

        <Box height={'62vh'} overflow={'auto'} p={3}>
          <Box bgcolor={'#F7F7F7'} p={2} borderRadius={2} >
            <Box mb={2} width={{ xs: '100%', sm: '100%', md: '49.5%', lg: '49.5%' }} P={0}>
              <InputField
                label="Branch Name"
                name="branchName"
                value={formik.values.branchName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.branchName && Boolean(formik.errors.branchName)}
                helperText={formik.touched.branchName && formik.errors.branchName}
                required
              />
            </Box>
          </Box>

          <Box bgcolor={'#F7F7F7'} p={2} borderRadius={2} mt={3}>
            <AddressSection
              formValues={{
                branchAddressLine1: formik.values.branchAddressLine1,
                branchAddressLine2: formik.values.branchAddressLine2,
                branchCountry: formik.values.branchCountry,
                branchCity: formik.values.branchCity,
                branchProvince: formik.values.branchProvince,
                branchZipCode: formik.values.branchZipCode,
                branchLatitude: formik.values.branchLatitude,
                branchLongitude: formik.values.branchLongitude,
              }}
              onFormChange={formik.handleChange}
              onBlur={formik.handleBlur}
              errors={formik.errors}
              touched={formik.touched}
              isShowMap={isShowMap}
              onToggleMapView={() => setIsShowMap(!isShowMap)}
              selectedLocation={selectedLocation}
              onLocationSelect={handleLocationSelect}
              locations={locations}
              setLocations={setLocations}
              query={query}
              setQuery={setQuery}
              geofenceValue={formik.values.branchGeofence}
              onGeofenceChange={handleGeofenceSelect}
              addNewGeofence={addNewGeofence}
              onToggleAddNewGeofence={handleToggleAddNewGeofence}
              selectedGeofence={selectedGeofence}
              customerId={customerId}
              branchId={branch ? branch.branchId || branch.id : null}
              setGeofences={setGeofences}
              initialGeofenceId={branch?.geofenceId} // Pass the branch's geofence ID
            />
          </Box>

          <Box bgcolor={'#F7F7F7'} p={2} borderRadius={2} mt={3}>
            <ContactSection
              formValues={{
                branchFirstName: formik.values.branchFirstName,
                branchLastName: formik.values.branchLastName,
                branchEmail: formik.values.branchEmail,
                branchPhone: formik.values.branchPhone,
                branchAltPhone: formik.values.branchAltPhone,
              }}
              onFormChange={formik.handleChange}
              onBlur={formik.handleBlur}
              errors={formik.errors}
              touched={formik.touched}
            />
          </Box>
        </Box>

        <Box p={3}>
          <ActionButtons
            onCancel={onSaveComplete}
            onClear={handleClear}
            onSave={formik.handleSubmit}
            isLastTab={true}
            loading={formik.isSubmitting}
            saveButtonText={branch ? 'Update Branch' : 'Save Branch'}
          />
        </Box>
      </form>

      {/* Add SnackbarComponentMUI */}
      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default SingleBranchAddForm;