import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, Stack, Container } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { 
  InputField, 
} from '@tms/shared';
import BranchInfoList from './BranchInfoList';
import ContactSection from './ContactSection';
import AddressSection from './AddressSection';
import { useBranchForm } from './useBranchForm';

const BranchForm = ({ branches, onAddBranch, onDeleteBranch, onUpdateBranch }) => {
  const { t } = useTranslation('entity');
  const [editingBranch, setEditingBranch] = useState(null);
  const [branchNameError, setBranchNameError] = useState('');

  // Use the shared custom hook for branch form logic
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

    const currentGeofenceId = selectedGeofence?.id || branchForm.branchGeofence || '';

    const branchData = {
      branchName: branchForm.branchName,
      addressDTO: isShowMap ? {
        address: selectedLocation?.address || '',
        street: selectedLocation?.address || '',
        province: selectedLocation?.province || '',
        city: selectedLocation?.city || '',
        geofence: currentGeofenceId,
        latitude: selectedLocation?.latitude || 0,
        longitude: selectedLocation?.longitude || 0,
      } : {
        street: branchForm.branchAddressLine1,
        area: branchForm.branchAddressLine2,
        country: branchForm.branchCountry,
        city: branchForm.branchCity,
        province: branchForm.branchProvince,
        zipCode: branchForm.branchZipCode,
        geofence: currentGeofenceId,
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

    setBranchForm({
      branchName: branch.branchName || '',
      branchAddressLine1: branch.address?.street || '',
      branchAddressLine2: branch.address?.area || '',
      branchCountry: branch.address?.country || '',
      branchCity: branch.address?.city || '',
      branchProvince: branch.address?.province || '',
      branchZipCode: branch.address?.zipCode || '',
      branchGeofence: branch.address?.geofenceId || '',
      branchFirstName: branch.primaryContact?.firstName || '',
      branchLastName: branch.primaryContact?.lastName || '',
      branchEmail: branch.primaryContact?.email || '',
      branchPhone: branch.primaryContact?.phoneNumber || '',
      branchAltPhone: branch.primaryContact?.altPhoneNumber || '',
    });

    if (branch.address?.geofenceId) {
      handleGeofenceChange(branch.address.geofenceId);
    }

    if (branch.address?.latitude && branch.address?.longitude) {
      const locationData = {
        address: branch.address.address || branch.address.street || '',
        street: branch.address.street || '',
        province: branch.address.province || '',
        city: branch.address.city || '',
        geofence: branch.address.geofenceId || '',
        latitude: branch.address.latitude,
        longitude: branch.address.longitude,
        lat: branch.address.latitude,
        lng: branch.address.longitude,
      };

      handleLocationSelect(locationData);
      setLocations([locationData]);
      setIsShowMap(true);
    }
  };

  useEffect(() => {
    if (selectedGeofence && selectedGeofence.id !== branchForm.branchGeofence) {
      setBranchForm(prev => ({
        ...prev,
        branchGeofence: selectedGeofence.id
      }));
    }
  }, [selectedGeofence, branchForm.branchGeofence]);

  useEffect(() => {
    console.log('Branch form geofence value:', branchForm.branchGeofence);
    console.log('Selected geofence object:', selectedGeofence);
  }, [branchForm.branchGeofence, selectedGeofence]);

  return (
    <Box 
      sx={{ 
        bgcolor: 'grey.50', 
        height: '100%', 
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {/* Form Section - Scrollable */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          p: 3
        }}
      >
        <Container maxWidth="lg" disableGutters>
          <Stack spacing={3}>
            {/* Edit Status Banner */}
            {editingBranch && (
              <Box 
                p={2} 
                sx={{
                  bgcolor: '#FFF3CD', 
                  borderRadius: 1,
                  border: '1px solid #FFEAA7'
                }}
              >
                <Typography variant="body2" color="#856404" fontWeight="500">
                  📝 Editing: {editingBranch.branchName}
                </Typography>
              </Box>
            )}

            {/* Branch Name Section */}
            <Paper 
              elevation={0} 
              sx={{ 
                p: 2.5,
                border: '1px solid', 
                borderColor: 'divider',
                borderRadius: 2 
              }}
            >
              <Box maxWidth={400}>
                <InputField
                  label="Branch Name"
                  name="branchName"
                  value={branchForm.branchName}
                  onChange={handleInputChange}
                  error={Boolean(branchNameError)}
                  helperText={branchNameError}
                  required
                  size="small"
                  placeholder="e.g., Downtown Branch"
                />
              </Box>
            </Paper>

            {/* Address Section */}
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
              showTitle={false}
            />

            {/* Contact Section */}
            <ContactSection
              formValues={{
                firstName: branchForm.branchFirstName,
                lastName: branchForm.branchLastName,
                email: branchForm.branchEmail,
                phone: branchForm.branchPhone,
                altPhone: branchForm.branchAltPhone,
              }}
              onFormChange={handleFormChange}
              showTitle={false}
            />

            {/* Action Buttons */}
            <Paper 
              elevation={0} 
              sx={{ 
                p: 2.5,
                border: '1px solid', 
                borderColor: 'divider',
                borderRadius: 2,
                bgcolor: 'background.paper'
              }}
            >
              <Box display="flex" justifyContent="flex-end" gap={2}>
                <Button 
                  variant="outlined" 
                  color="secondary" 
                  onClick={clearBranchFields}
                  size="medium"
                >
                  {editingBranch ? 'Cancel' : 'Clear'}
                </Button>
                <Button 
                  variant="contained" 
                  color="primary" 
                  onClick={handleAddOrUpdateBranch}
                  size="medium"
                >
                  {editingBranch ? 'Update Branch' : 'Add Branch'}
                </Button>
              </Box>
            </Paper>

            {/* Branches List Section */}
            <Paper 
              elevation={0} 
              sx={{ 
                border: '1px solid', 
                borderColor: 'divider',
                borderRadius: 2,
                overflow: 'hidden'
              }}
            >
              <Box 
                p={2.5} 
                sx={{ 
                  borderBottom: '1px solid', 
                  borderColor: 'divider',
                  bgcolor: 'grey.50'
                }}
              >
                <Typography 
                  variant="h6" 
                  fontWeight="600" 
                  color="text.primary"
                >
                  Branches ({branches.length})
                </Typography>
              </Box>
              <Box p={2.5}>
                <BranchInfoList 
                  branches={branches} 
                  onDelete={onDeleteBranch} 
                  onEdit={handleEditBranch} 
                />
              </Box>
            </Paper>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
};

export default BranchForm;