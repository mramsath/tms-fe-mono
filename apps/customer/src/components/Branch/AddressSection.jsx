import React from 'react';
import { Box, Typography, Divider, Paper } from '@mui/material';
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
  
  customerId = 0,
}) => {
  const { t } = useTranslation('entity');

  console.log('customerId in AddressSection:', customerId);

  return (
    <Paper 
      elevation={0} 
      sx={{ 
        p: 2.5,
        border: '1px solid', 
        borderColor: 'divider',
        borderRadius: 2 
      }}
    >
      {/* Geofence Selector */}
      {showGeofenceSelector && (
        <Box mb={3}>
          <GeofenceSelector
            value={geofenceValue}
            onChange={onGeofenceChange}
            addNewGeofence={addNewGeofence}
            onToggleAddNew={onToggleAddNewGeofence}
            disabled={disabled}
            customerId={customerId}
          />
        </Box>
      )}

      {/* Toggle Map/Manual Entry */}
      <Box 
        display="flex" 
        justifyContent="space-between" 
        alignItems="center" 
        mb={3}
        p={2}
        sx={{ 
          backgroundColor: 'grey.50',
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'grey.200'
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Choose input method:
        </Typography>
        <Typography
          variant="body2"
          onClick={onToggleMapView}
          sx={{
            textDecoration: 'underline',
            cursor: 'pointer',
            color: 'primary.main',
            fontWeight: 600,
            '&:hover': {
              color: 'primary.dark',
            },
          }}
        >
          {isShowMap ? 'Switch to Manual Entry' : 'Select from Map'}
        </Typography>
      </Box>

      {/* Map View */}
      {isShowMap ? (
        <Box mb={2}>
          <Box
            display="flex"
            flexDirection={{ xs: 'column', lg: 'row' }}
            gap={3}
            minHeight={450}
          >
            {/* Location Details Panel */}
            <Box 
              flex={{ xs: 1, lg: 0.4 }}
              display="flex" 
              flexDirection="column" 
              gap={2.5}
              p={2}
              sx={{
                backgroundColor: 'grey.50',
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'grey.200'
              }}
            >
              <InputField
                label={t('Address')}
                value={selectedLocation?.address || ''}
                disabled={true}
                size="small"
              />
              <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2}>
                <InputField
                  label={t('province')}
                  value={selectedLocation?.province || ''}
                  disabled={true}
                  size="small"
                />
                <InputField
                  label={t('city')}
                  value={selectedLocation?.city || ''}
                  disabled={true}
                  size="small"
                />
              </Box>
              <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2}>
                <InputField
                  label="Latitude"
                  value={selectedLocation?.lat || ''}
                  disabled={true}
                  size="small"
                />
                <InputField
                  label="Longitude"
                  value={selectedLocation?.lng || ''}
                  disabled={true}
                  size="small"
                />
              </Box>
            </Box>
            
            {/* Map Panel */}
            <Box 
              flex={{ xs: 1, lg: 0.6 }}
              sx={{
                borderRadius: 2,
                overflow: 'hidden',
                border: '1px solid',
                borderColor: 'grey.200'
              }}
            >
              <GoogleMapComponent
                key={`drawMap-${disabled}`}
                locations={locations}
                setLocations={setLocations}
                selectedLocation={selectedLocation}
                setSelectedLocation={onLocationSelect}
                query={query}
                setQuery={setQuery}
                selectedGeofence={selectedGeofence}
                mapHeight="400px"
                style={{ width: '100%', height: '400px' }}
              />
            </Box>
          </Box>
        </Box>
      ) : (
        /* Manual Entry Form */
        <Box>
          {/* Address Fields */}
          <Box mb={3}>
            <Box
              display="grid"
              gridTemplateColumns={{ xs: '1fr', md: '2fr 1fr' }}
              gap={2}
            >
              <InputField
                label={t('addressLine1')}
                name="addressLine1"
                value={formValues.addressLine1 || ''}
                onChange={onFormChange}
                error={touched.addressLine1 && Boolean(errors.addressLine1)}
                helperText={touched.addressLine1 && errors.addressLine1}
                disabled={disabled}
                required
                size="small"
              />
              <InputField
                label={t('addressLine2')}
                name="addressLine2"
                value={formValues.addressLine2 || ''}
                onChange={onFormChange}
                disabled={disabled}
                size="small"
                placeholder="Apartment, suite, etc. (optional)"
              />
            </Box>
          </Box>

          {/* Location Details */}
          <Box mb={3}>
            <Box
              display="grid"
              gridTemplateColumns={{ 
                xs: '1fr', 
                sm: '1fr 1fr', 
                md: '1fr 1fr 1fr' 
              }}
              gap={2}
            >
              <InputField
                label={t('city')}
                name="city"
                value={formValues.city || ''}
                onChange={onFormChange}
                error={touched.city && Boolean(errors.city)}
                helperText={touched.city && errors.city}
                disabled={disabled}
                required
                size="small"
              />
              <InputField
                label={t('province')}
                name="province"
                value={formValues.province || ''}
                onChange={onFormChange}
                error={touched.province && Boolean(errors.province)}
                helperText={touched.province && errors.province}
                disabled={disabled}
                required
                size="small"
              />
              <InputField
                label={t('zipCode')}
                name="zipCode"
                value={formValues.zipCode || ''}
                onChange={onFormChange}
                disabled={disabled}
                size="small"
                placeholder="Postal code"
              />
            </Box>
          </Box>

          {/* Country */}
          <Box>
            <Box maxWidth={300}>
              <InputField
                label={t('country', { defaultValue: 'Country' })}
                name="country"
                value={formValues.country || ''}
                onChange={onFormChange}
                disabled={disabled}
                size="small"
              />
            </Box>
          </Box>
        </Box>
      )}
    </Paper>
  );
};

export default AddressSection;