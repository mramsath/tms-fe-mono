import React, { useState } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { 
  InputField, 
} from '@tms/shared';
import BranchInfoList from './BranchInfoList';
import { useBranchForm } from './useBranchForm';
import AddressSection from './AddressSection';
import ContactSection from './ContactSection';

const BranchForm = ({ branches, onAddBranch, onDeleteBranch, onUpdateBranch }) => {
  const { t } = useTranslation('entity');
  const [editingBranch, setEditingBranch] = useState(null);
  const [branchNameError, setBranchNameError] = useState('');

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
  } = useBranchForm();

  // Local form state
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

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    const fieldMap = {
      'addressLine1': 'branchAddressLine1',
      'addressLine2': 'branchAddressLine2', 
      'country': 'branchCountry',
      'city': 'branchCity',
      'province': 'branchProvince',
      'zipCode': 'branchZipCode',
      'firstName': 'branchFirstName',
      'lastName': 'branchLastName',
      'email': 'branchEmail',
      'phone': 'branchPhone',
      'altPhone': 'branchAltPhone',
    };
    
    const mappedName = fieldMap[name] || name;
    setBranchForm(prev => ({
      ...prev,
      [mappedName]: value
    }));
  };

  const handleGeofenceSelect = (geofenceId) => {
    setBranchForm(prev => ({
      ...prev,
      branchGeofence: geofenceId || ''
    }));
    return handleGeofenceChange(geofenceId);
  };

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
    setBranchNameError('');
    setEditingBranch(null);
    clearFormState();
  };

  const handleAddOrUpdateBranch = () => {
    if (!branchForm.branchName.trim()) {
      setBranchNameError('Branch name is required');
      return;
    }

    const branchData = {
      branchName: branchForm.branchName,
      addressDTO: isShowMap ? {
        address: selectedLocation?.address || '',
        street: selectedLocation?.address || '',
        province: selectedLocation?.province || '',
        city: selectedLocation?.city || '',
        geofence: selectedLocation?.geofence || '',
        latitude: selectedLocation?.latitude || 0,
        longitude: selectedLocation?.longitude || 0,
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
      const updatedBranch = {
        ...branchData,
        id: editingBranch.id,
        tempId: editingBranch.tempId,
      };
      onUpdateBranch(updatedBranch);
      setEditingBranch(null);
    } else {
      const newBranch = {
        ...branchData,
        tempId: Date.now(),
      };
      onAddBranch(newBranch);
    }

    clearBranchFields();
  };

  const handleEditBranch = (branch) => {
    setEditingBranch(branch);
    // Populate form logic here...
  };

  return (
    <Box bgcolor="#F7F7F7" p={2} borderRadius={2} height="100%" flex={1} mb={2}>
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
          <Typography color="error" variant="caption" sx={{ ml: 1, mt: 1, mb: 1, display: 'block' }}>
            {branchNameError}
          </Typography>
        )}
      </Box>

      <AddressSection
        formValues={{
          addressLine1: branchForm.branchAddressLine1,
          addressLine2: branchForm.branchAddressLine2,
          country: branchForm.branchCountry,
          city: branchForm.branchCity,
          province: branchForm.branchProvince,
          zipCode: branchForm.branchZipCode,
        }}
        onFormChange={handleFormChange}
        isShowMap={isShowMap}
        onToggleMapView={() => setIsShowMap(!isShowMap)}
        selectedLocation={selectedLocation}
        onLocationSelect={handleLocationSelect}
        locations={locations}
        setLocations={setLocations}
        query={query}
        setQuery={setQuery}
        geofenceValue={branchForm.branchGeofence}
        onGeofenceChange={handleGeofenceSelect}
        addNewGeofence={addNewGeofence}
        onToggleAddNewGeofence={handleToggleAddNewGeofence}
        selectedGeofence={selectedGeofence}
      />

      <ContactSection
        formValues={{
          firstName: branchForm.branchFirstName,
          lastName: branchForm.branchLastName,
          email: branchForm.branchEmail,
          phone: branchForm.branchPhone,
          altPhone: branchForm.branchAltPhone,
        }}
        onFormChange={handleFormChange}
      />

      <Box display="flex" justifyContent="flex-end" gap={2} mt={2} mb={2}>
        <Button variant="outlined" color="secondary" onClick={clearBranchFields}>
          {editingBranch ? 'Cancel' : 'Clear'}
        </Button>
        <Button variant="contained" color="primary" onClick={handleAddOrUpdateBranch}>
          {editingBranch ? 'Update' : 'Add'}
        </Button>
      </Box>

      <Typography fontWeight="bold" variant="h7">
        Branches List
      </Typography>
      <BranchInfoList branches={branches} onDelete={onDeleteBranch} onEdit={handleEditBranch} />
    </Box>
  );
};

export default BranchForm;