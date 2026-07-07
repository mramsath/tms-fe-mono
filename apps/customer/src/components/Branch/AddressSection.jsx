import React from 'react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import GeofenceSelector from './GeofenceSelector';
import { InputField, GoogleMapComponent, isGoogleMapsConfigured, OpenStreetMapWithGeofence } from '@tms/shared';

const AddressSection = ({
  // Form values
  formValues,
  onFormChange,
  onBlur,
  errors = {},
  touched = {},

  // Map related
  isShowMap,
  onToggleMapView,
  selectedLocation,
  onLocationSelect,
  locations,
  setLocations,
  query,
  setQuery,

  // Geofence related
  geofenceValue,
  onGeofenceChange,
  selectedGeofence,
  setGeofences,
  initialGeofenceId, // Add this prop

  // Other props
  disabled = false,
  showGeofenceSelector = true,
  customerId = null,
  branchId = null, // Add branchId prop if needed
}) => {
  const { t } = useTranslation('entity');

  // Provide a minimal fallback for the map when no selectedLocation is set
  const latFromForm = formValues.branchLatitude !== '' ? Number(formValues.branchLatitude) : null;
  const lngFromForm = formValues.branchLongitude !== '' ? Number(formValues.branchLongitude) : null;
  const hasFormCoords = latFromForm !== null && lngFromForm !== null && !Number.isNaN(latFromForm) && !Number.isNaN(lngFromForm);
  const mapSelectedLocation = selectedLocation || (hasFormCoords ? {
    lat: latFromForm,
    lng: lngFromForm,
    latitude: latFromForm,
    longitude: lngFromForm,
    address: formValues.branchAddressLine1 || '',
    city: formValues.branchCity || '',
    province: formValues.branchProvince || '',
    postalCode: formValues.branchZipCode || '',
    country: formValues.branchCountry || '',
  } : null);

  // console.log('initialGeofenceId:', initialGeofenceId);

  return (
    <>
      <Typography fontWeight="bold" variant="h7">
        Address Details
      </Typography>

      <Box display="flex" gap={2}>
        <Box  flex={1}>
          {showGeofenceSelector && (
            <GeofenceSelector
              value={geofenceValue}
              onChange={onGeofenceChange}
              disabled={disabled}
              customerId={customerId}
              onFetchGeofences={setGeofences}
              initialGeofenceId={initialGeofenceId} // Pass the initial ID
              branchId={branchId} // Pass branchId if needed
            />
          )}
          <Typography
            variant="subtitle2"
            onClick={onToggleMapView}
            sx={{
              textDecoration: 'underline',
              cursor: 'pointer',
              color: 'primary.main',
              fontWeight: 600,
              fontSize: '14px',
            }}
          >
            {isShowMap ? '(Enter Manually)' : '(Select location from map)'}
          </Typography>
          {isShowMap ? (
            <Box
              // display="flex"
              // flexDirection={{ xs: 'column', md: 'row' }}
              gap={2}
              // minHeight={400}
              mb={2}
            >
              <Box flex={1} display="flex" flexDirection="column" gap={2}>
                <InputField
                  label={t('Address')}
                  value={formValues.branchAddressLine1 || selectedLocation?.address || ''}
                  disabled={true}
                />
                <InputField
                  label={t('province')}
                  value={formValues.branchProvince || selectedLocation?.province || ''}
                  disabled={true}
                />
                <InputField
                  label={t('city')}
                  value={formValues.branchCity || selectedLocation?.city || ''}
                  disabled={true}
                />
                <Box
                  display="grid"
                  gridTemplateColumns="1fr 1fr"
                  gap={1}
                  width="100%"
                >
                  <InputField
                    label={t('latitude', { defaultValue: 'Latitude' })}
                    value={
                      formValues.branchLatitude || selectedLocation?.lat || selectedLocation?.latitude || ''
                    }
                    disabled={true}
                    sx={{ flex: 1 }}
                  />
                  <InputField
                    label={t('longitude', { defaultValue: 'Longitude' })}
                    value={
                      formValues.branchLongitude || selectedLocation?.lng || selectedLocation?.longitude || ''
                    }
                    disabled={true}
                    sx={{ flex: 1 }}
                  />
                </Box>
              </Box>
            </Box>
          ) : (
            <Box
              display="grid"
              gridTemplateColumns={{ xs: '1fr', sm: 'repeat(3,1fr)' }}
              gap={2}
              mb={2}
            >
              <InputField
                label={t('addressLine1')}
                name="branchAddressLine1"
                value={formValues.branchAddressLine1 || ''}
                onChange={onFormChange}
                error={
                  touched.branchAddressLine1 &&
                  Boolean(errors.branchAddressLine1)
                }
                disabled={disabled}
                required
              />
              <InputField
                label={t('addressLine2')}
                name="branchAddressLine2"
                value={formValues.branchAddressLine2 || ''}
                onChange={onFormChange}
                disabled={disabled}
              />
              <InputField
                label={t('country', { defaultValue: 'Country' })}
                name="branchCountry"
                value={formValues.branchCountry || ''}
                onChange={onFormChange}
                disabled={disabled}
              />
              <InputField
                label={t('city')}
                name="branchCity"
                value={formValues.branchCity || ''}
                onChange={onFormChange}
                error={touched.branchCity && Boolean(errors.branchCity)}
                disabled={disabled}
                required
              />
              <Box display="flex" gap={1}>
                <InputField
                  label={t('latitude', { defaultValue: 'Latitude' })}
                  name="branchLatitude"
                  value={formValues.branchLatitude || ''}
                  onChange={onFormChange}
                  disabled={disabled}
                  sx={{ flex: 1 }}
                />
                <InputField
                  label={t('longitude', { defaultValue: 'Longitude' })}
                  name="branchLongitude"
                  value={formValues.branchLongitude || ''}
                  onChange={onFormChange}
                  disabled={disabled}
                  sx={{ flex: 1 }}
                />
              </Box>
              <InputField
                label={t('province')}
                name="branchProvince"
                value={formValues.branchProvince || ''}
                onChange={onFormChange}
                error={touched.branchProvince && Boolean(errors.branchProvince)}
                disabled={disabled}
                required
              />
              <InputField
                label={t('zipCode')}
                name="branchZipCode"
                value={formValues.branchZipCode || ''}
                onChange={onFormChange}
                disabled={disabled}
              />
            </Box>
          )}
        </Box>

        <Box flex={1}>
          {isGoogleMapsConfigured()
            ? (
              <GoogleMapComponent
                locations={locations}
                setLocations={setLocations}
                selectedLocation={mapSelectedLocation}
                setSelectedLocation={onLocationSelect}
                query={query}
                setQuery={setQuery}
                selectedGeofence={selectedGeofence}
              />
            ) : (
              <OpenStreetMapWithGeofence
                selectedLocation={mapSelectedLocation}
                setSelectedLocation={onLocationSelect}
                query={query}
                setQuery={setQuery}
                selectedGeofence={selectedGeofence}
                style={{ width: '100%', height: '370px' }}
              />
            )}
        </Box>
      </Box>
    </>
  );
};

export default AddressSection;
