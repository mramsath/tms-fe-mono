import React, { useState } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { InputField, MapComponent } from '@tms/shared';
import BranchInfoList from './BranchInfoList';

const BranchForm = ({ branches, onAddBranch, onDeleteBranch, onUpdateBranch }) => {
  const { t } = useTranslation('entity');

  // Add state for tracking if we're editing
  const [editingBranch, setEditingBranch] = useState(null);

  // Local state for branch form
  const [branchIsShowMap, setBranchIsShowMap] = useState(true);
  const [branchSelectedLocation, setBranchSelectedLocation] = useState(null);
  const [branchQuery, setBranchQuery] = useState('');
  const [branchLocations, setBranchLocations] = useState([]);
  const [branchNameError, setBranchNameError] = useState('');

  // Local form state for current branch being added
  const [branchForm, setBranchForm] = useState({
    branchName: '',
    branchAddressLine1: '',
    branchAddressLine2: '',
    branchCountry: '',
    branchCity: '',
    branchProvince: '',
    branchZipCode: '',
    branchGeofence: '',
    branchFirstName: '',
    branchLastName: '',
    branchEmail: '',
    branchPhone: '',
    branchAltPhone: '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBranchForm(prev => ({
      ...prev,
      [name]: value
    }));

    if (name === 'branchName') {
      setBranchNameError('');
    }
  };

  // Add function to populate form with branch data
  const handleEditBranch = (branch) => {
    setEditingBranch(branch);
    
    // Populate form with branch data
    setBranchForm({
      branchName: branch.branchName || '',
      branchAddressLine1: branch.address?.street || '',
      branchAddressLine2: branch.address?.area || '',
      branchCountry: branch.address?.country || '',
      branchCity: branch.address?.city || '',
      branchProvince: branch.address?.province || '',
      branchZipCode: branch.address?.zipCode || '',
      branchGeofence: branch.address?.geofence || '',
      branchFirstName: branch.primaryContact?.firstName || '',
      branchLastName: branch.primaryContact?.lastName || '',
      branchEmail: branch.primaryContact?.email || '',
      branchPhone: branch.primaryContact?.phoneNumber || '',
      branchAltPhone: branch.primaryContact?.altPhoneNumber || '',
    });

    // If branch has location data, populate map
    if (branch.address?.latitude && branch.address?.longitude) {
      const locationData = {
        address: branch.address.address || branch.address.street || '',
        street: branch.address.street || '',
        province: branch.address.province || '',
        city: branch.address.city || '',
        geofence: branch.address.geofence || '',
        latitude: branch.address.latitude,
        longitude: branch.address.longitude,
        lat: branch.address.latitude,
        lng: branch.address.longitude,
      };
      
      setBranchSelectedLocation(locationData);
      setBranchLocations([locationData]);
      setBranchIsShowMap(true); // Switch to map view if location exists
    }
  };

  // Update the add/update handler
  const handleAddOrUpdateBranch = () => {
    if (!branchForm.branchName.trim()) {
      setBranchNameError('Branch name is required');
      return;
    }

    const branchData = {
      branchName: branchForm.branchName,
      addressDTO: branchIsShowMap ? {
        address: branchSelectedLocation?.address || '',
        street: branchSelectedLocation?.address || '',
        province: branchSelectedLocation?.province || '',
        city: branchSelectedLocation?.city || '',
        geofence: branchSelectedLocation?.geofence || '',
        latitude: branchSelectedLocation?.latitude || 0,
        longitude: branchSelectedLocation?.longitude || 0,
      } : {
        street: branchForm.branchAddressLine1,
        area: branchForm.branchAddressLine2,
        country: branchForm.branchCountry,
        city: branchForm.branchCity,
        province: branchForm.branchProvince,
        zipCode: branchForm.branchZipCode,
        geofence: branchForm.branchGeofence,
      },
      primaryContactDTO: {
        firstName: branchForm.branchFirstName,
        lastName: branchForm.branchLastName,
        email: branchForm.branchEmail,
        phoneNumber: branchForm.branchPhone,
        altPhoneNumber: branchForm.branchAltPhone,
      },
    };

    if (editingBranch) {
      // Update existing branch
      const updatedBranch = {
        ...branchData,
        id: editingBranch.id,
        tempId: editingBranch.tempId,
      };
      
      // Call parent to update the branch
      onUpdateBranch(updatedBranch);
      setEditingBranch(null);
    } else {
      // Add new branch
      const newBranch = {
        ...branchData,
        tempId: Date.now(),
      };
      onAddBranch(newBranch);
    }

    clearBranchFields();
  };

  // Update clear function to reset editing state
  const clearBranchFields = () => {
    setBranchForm({
      branchName: '',
      branchAddressLine1: '',
      branchAddressLine2: '',
      branchCountry: '',
      branchCity: '',
      branchProvince: '',
      branchZipCode: '',
      branchGeofence: '',
      branchFirstName: '',
      branchLastName: '',
      branchEmail: '',
      branchPhone: '',
      branchAltPhone: '',
    });
    setBranchSelectedLocation(null);
    setBranchQuery('');
    setBranchLocations([]);
    setBranchNameError('');
    setEditingBranch(null); // Reset editing state
  };

  return (
    <Box
      bgcolor="#F7F7F7"
      p={2}
      borderRadius={2}
      height="100%"
      flex={1}
      mb={2}
    >
      {/* Add editing indicator */}
      {editingBranch && (
        <Box mb={2} p={1} bgcolor="#FFF3CD" borderRadius={1}>
          <Typography variant="body2" color="#856404">
            Editing: {editingBranch.branchName}
          </Typography>
        </Box>
      )}

      <Box mb={2} mt={2}>
        <InputField
          label="Branch Name"
          name="branchName"
          value={branchForm.branchName}
          onChange={handleInputChange}
        />
        {branchNameError && (
          <Typography
            color="error"
            variant="caption"
            sx={{ ml: 1, mt: 1, mb: 1, display: 'block' }}
          >
            {branchNameError}
          </Typography>
        )}
      </Box>

      {/* Branch address toggle and fields */}
      <Typography fontWeight="bold" variant="h7">
        Address Details
      </Typography>
      <Box display="flex" justifyContent="flex-start" mb={2} mt={2}>
        <Typography
          variant="subtitle2"
          onClick={() => setBranchIsShowMap(!branchIsShowMap)}
          sx={{
            textDecoration: 'underline',
            cursor: 'pointer',
            color: 'primary.main',
            fontWeight: 600,
            fontSize: '14px',
          }}
        >
          {branchIsShowMap
            ? '(Enter Manually)'
            : '(Select location from map)'}
        </Typography>
      </Box>

      {branchIsShowMap ? (
        <Box
          display="flex"
          flexDirection={{ xs: 'column', md: 'row' }}
          gap={2}
          minHeight={400}
          mb={2}
        >
          {/* Branch details on the left */}
          <Box flex={1} display="flex" flexDirection="column" gap={2}>
            <InputField
              label={t('Address')}
              value={branchSelectedLocation?.address || ''}
              disabled={true}
            />
            <InputField
              label={t('province')}
              value={branchSelectedLocation?.province || ''}
              disabled={true}
            />
            <InputField
              label={t('city')}
              value={branchSelectedLocation?.city || ''}
              disabled={true}
            />
            <InputField
              label={t('geofence')}
              value={branchSelectedLocation?.geofence || ''}
              disabled={true}
            />
          </Box>
          {/* Branch map on the right */}
          <Box flex={1} minHeight={200}>
            <MapComponent
              locations={branchLocations}
              setLocations={setBranchLocations}
              selectedLocation={branchSelectedLocation}
              setSelectedLocation={setBranchSelectedLocation}
              query={branchQuery}
              setQuery={setBranchQuery}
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
            name="branchAddressLine1"
            value={branchForm.branchAddressLine1}
            onChange={handleInputChange}
          />
          <InputField
            label={t('addressLine2')}
            name="branchAddressLine2"
            value={branchForm.branchAddressLine2}
            onChange={handleInputChange}
          />
          <InputField
            label={t('country', { defaultValue: 'Country' })}
            name="branchCountry"
            value={branchForm.branchCountry}
            onChange={handleInputChange}
          />
          <InputField
            label={t('city')}
            name="branchCity"
            value={branchForm.branchCity}
            onChange={handleInputChange}
          />
          <InputField
            label={t('province')}
            name="branchProvince"
            value={branchForm.branchProvince}
            onChange={handleInputChange}
          />
          <InputField
            label={t('zipCode')}
            name="branchZipCode"
            value={branchForm.branchZipCode}
            onChange={handleInputChange}
          />
          <InputField
            label={t('geofence')}
            name="branchGeofence"
            value={branchForm.branchGeofence}
            onChange={handleInputChange}
          />
        </Box>
      )}

      {/* Branch Contact Information */}
      <Typography fontWeight="bold" variant="h7">
        Primary Contact Information
      </Typography>
      <Box
        display="grid"
        gridTemplateColumns={{ xs: '1fr', sm: 'repeat(3,1fr)' }}
        gap={2}
        mt={2}
      >
        <InputField
          label={t('First Name')}
          name="branchFirstName"
          value={branchForm.branchFirstName}
          onChange={handleInputChange}
        />
        <InputField
          label={t('Last Name')}
          name="branchLastName"
          value={branchForm.branchLastName}
          onChange={handleInputChange}
        />
        <InputField
          label={t('email')}
          name="branchEmail"
          value={branchForm.branchEmail}
          onChange={handleInputChange}
        />
        <InputField
          label={t('phone')}
          name="branchPhone"
          value={branchForm.branchPhone}
          onChange={handleInputChange}
        />
        <InputField
          label={t('Alternate Phone Number')}
          name="branchAltPhone"
          value={branchForm.branchAltPhone}
          onChange={handleInputChange}
        />
      </Box>

      {/* Update buttons */}
      <Box
        display="flex"
        justifyContent="flex-end"
        gap={2}
        mt={2}
        mb={2}
      >
        <Button
          variant="outlined"
          color="secondary"
          onClick={clearBranchFields}
        >
          {editingBranch ? 'Cancel' : 'Clear'}
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleAddOrUpdateBranch}
        >
          {editingBranch ? 'Update' : 'Add'}
        </Button>
      </Box>

      {/* List of added branches */}
      <Typography fontWeight="bold" variant="h7">
        Branches List
      </Typography>
      <BranchInfoList
        branches={branches}
        onDelete={onDeleteBranch}
        onEdit={handleEditBranch} // Pass edit handler
      />
    </Box>
  );
};

export default BranchForm;