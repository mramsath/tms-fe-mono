import { useEffect, useState } from 'react';
import { Box, FormControlLabel, Switch } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { AutocompleteField } from '@tms/shared';
import { dummyGeofences } from './dummyGeofences';
import GeofenceDrawer from './GeofenceDrawer';
import { getGeofencesByCustomerId } from '../../services/GeofenceService';

const GeofenceSelector = ({
  value,
  onChange,
  addNewGeofence,
  onToggleAddNew,
  disabled = false,
  customerId = null,
  onFetchGeofences
}) => {
  const { t } = useTranslation('entity');

  const [geofences, setGeofences] = useState();


  const fetchGeofences = async (customerId) => {
    console.log('Fetching geofences for customerId:', customerId);
    try {
      const params = {
        page: 0,
        size: 1000,
        customerId: customerId
      };

      console.log('API params:', params);
      const response = await getGeofencesByCustomerId(params);
      console.log('API response:', response);

      // Normalize the data to always have an 'id' property
      const normalizedGeofences = response.content.map(geofence => ({
        ...geofence,
        // id: geofence.id || geofence.zoneId,
        geofenceType: geofence.type,
        geofencePoints: geofence.points
      }));
      console.log('Normalized geofences:', normalizedGeofences);
      setGeofences(normalizedGeofences);
      if (onFetchGeofences) {
        onFetchGeofences(normalizedGeofences);
      }
      return normalizedGeofences; // Return the data
    } catch (error) {
      console.error('Error fetching geofences:', error);
      return [];
    }
  };

  useEffect(() => {

    fetchGeofences(customerId);

  }, [customerId]);

  const handleGeofenceChange = (event, newValue) => {
    onChange(newValue);
  };

  const handleToggleChange = (e) => {
    onToggleAddNew(e);
    // Clear geofence selection when toggling to "add new"
    if (e.target.checked) {
      onChange(''); // Clear selected geofence
    }
  };

  const handleGeofenceCreated = async (response) => {
    console.log('Created geofence ID:', response.id);

    if (response.id) {
      setTimeout(async () => {
        onToggleAddNew({ target: { checked: false } });

        // Use the returned data directly
        const updatedGeofences = await fetchGeofences(customerId);
        const newGeofence = updatedGeofences.find(geo => geo.id === response.id);
        if (newGeofence) {
          onChange(newGeofence);
        }
      }, 1500);
    }
  };

  return (
    <Box>
      <Box display={'flex'} flexDirection={{ lg: 'row', md: 'row', sm: 'column', xs: 'column' }} alignItems="center" gap={2} my={2}>
        <Box flex={1} width={{ lg: "50.5%", md: "50.5%", sm: "100%", xs: "100%" }} >
          <AutocompleteField
            label={t('geofence')}
            name="geofence"
            options={geofences}
            value={value}
            onChange={handleGeofenceChange}
            placeholder="Select or enter geofence"
            disabled={addNewGeofence || disabled}
            getOptionLabel={(option) => typeof option === 'string' ? option : option.name}
            labelKey={"name"}
            valueKey="id"
          // valueKey='zoneId'
          />
        </Box>
        <Box width={{ lg: '49.5%', md: "49.5%", sm: "100%", xs: "100%" }} display="flex" >
          <FormControlLabel
            control={
              <Switch
                checked={addNewGeofence}
                onChange={handleToggleChange}
                color="primary"
                disabled={disabled}
              />
            }
            label="Add new geofence"
            labelPlacement="start"
          />
        </Box>
      </Box>
      {addNewGeofence && (
        <GeofenceDrawer
          onGeofenceCreated={handleGeofenceCreated}
          customerId={customerId}
          existingGeofences={geofences}
        />
      )}
    </Box>
  );
};

export default GeofenceSelector;