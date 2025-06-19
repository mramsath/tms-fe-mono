import React from 'react';
import { Box, FormControlLabel, Switch } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { AutocompleteField } from '@tms/shared';
import { dummyGeofences } from './dummyGeofences';
import GeofenceDrawer from './GeofenceDrawer';

const GeofenceSelector = ({
  value,
  onChange,
  addNewGeofence,
  onToggleAddNew,
  disabled = false,
}) => {
  const { t } = useTranslation('entity');

  const handleGeofenceChange = (event, newValue) => {
    onChange(newValue);
  };

  return (
    <Box>
      <Box display={'flex'} alignItems="center" gap={2} my={2}>
        <Box flex={1} width="50%">
          <AutocompleteField
            label={t('geofence')}
            name="geofence"
            options={dummyGeofences}
            value={value}
            onChange={handleGeofenceChange}
            placeholder="Select or enter geofence"
            disabled={addNewGeofence || disabled}
            getOptionLabel={(option) => typeof option === 'string' ? option : option.name}
            labelKey="name"
            valueKey="id"
          />
        </Box>
        <Box width="50%" display="flex" >
          <FormControlLabel
            control={
              <Switch
                checked={addNewGeofence}
                onChange={onToggleAddNew}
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
        <GeofenceDrawer />
      )}
    </Box>
  );
};

export default GeofenceSelector;