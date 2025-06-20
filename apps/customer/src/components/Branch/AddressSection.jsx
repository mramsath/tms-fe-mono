import React from 'react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import GeofenceSelector from './GeofenceSelector';
import { InputField, GoogleMapComponent } from '@tms/shared';

const AddressSection = ({
  // Form values
  formValues,
  onFormChange,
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
  addNewGeofence,
  onToggleAddNewGeofence,
  selectedGeofence,
  
  // Other props
  disabled = false,
  showGeofenceSelector = true,
}) => {
  const { t } = useTranslation('entity');

  return (
    <>
      <Typography fontWeight="bold" variant="h7" >
        Address Details
      </Typography>
      
      {showGeofenceSelector && (
        <GeofenceSelector
          value={geofenceValue}
          onChange={onGeofenceChange}
          addNewGeofence={addNewGeofence}
          onToggleAddNew={onToggleAddNewGeofence}
          disabled={disabled}
        />
      )}

      <Box display="flex" justifyContent="flex-start" mb={2} mt={2}>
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
      </Box>

      {isShowMap ? (
        <Box
          display="flex"
          flexDirection={{ xs: 'column', md: 'row' }}
          gap={2}
          minHeight={400}
          mb={2}
        >
          <Box flex={1} display="flex" flexDirection="column" gap={2}>
            <InputField
              label={t('Address')}
              value={selectedLocation?.address || ''}
              disabled={true}
            />
            <InputField
              label={t('province')}
              value={selectedLocation?.province || ''}
              disabled={true}
            />
            <InputField
              label={t('city')}
              value={selectedLocation?.city || ''}
              disabled={true}
            />
            <InputField
              label={t('geofence')}
              value={selectedLocation?.geofence || ''}
              disabled={true}
            />
          </Box>
          <Box flex={1} minHeight={200}>
            <GoogleMapComponent
              locations={locations}
              setLocations={setLocations}
              selectedLocation={selectedLocation}
              setSelectedLocation={onLocationSelect}
              query={query}
              setQuery={setQuery}
              selectedGeofence={selectedGeofence}
            />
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
            name="addressLine1"
            value={formValues.addressLine1 || ''}
            onChange={onFormChange}
            error={touched.addressLine1 && Boolean(errors.addressLine1)}
            disabled={disabled}
            required
          />
          <InputField
            label={t('addressLine2')}
            name="addressLine2"
            value={formValues.addressLine2 || ''}
            onChange={onFormChange}
            disabled={disabled}
          />
          <InputField
            label={t('country', { defaultValue: 'Country' })}
            name="country"
            value={formValues.country || ''}
            onChange={onFormChange}
            disabled={disabled}
          />
          <InputField
            label={t('city')}
            name="city"
            value={formValues.city || ''}
            onChange={onFormChange}
            error={touched.city && Boolean(errors.city)}
            disabled={disabled}
            required
          />
          <InputField
            label={t('province')}
            name="province"
            value={formValues.province || ''}
            onChange={onFormChange}
            error={touched.province && Boolean(errors.province)}
            disabled={disabled}
            required
          />
          <InputField
            label={t('zipCode')}
            name="zipCode"
            value={formValues.zipCode || ''}
            onChange={onFormChange}
            disabled={disabled}
          />
        </Box>
      )}
    </>
  );
};

export default AddressSection;