import React, { useState, useEffect } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { InputField } from '@tms/shared';
import BranchInfoList from '../BranchInfoList';
import ContactSection from '../ContactSection';
import AddressSection from '../AddressSection';
import { useBranchForm } from '../useBranchForm';
import { getTenantColors } from '../../../utils/tenantTheme';

const BranchV2Form = ({
  branches,
  onAddBranch,
  onDeleteBranch,
  onUpdateBranch,
  userEmail,
}) => {
  const { t } = useTranslation('entity');
  const [editingBranch, setEditingBranch] = useState(null);
  const [branchNameError, setBranchNameError] = useState('');
  const themeColors = getTenantColors(userEmail);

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
    setBranchForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === 'branchName') {
      setBranchNameError('');
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    const fieldMap = {
      addressLine1: 'branchAddressLine1',
      addressLine2: 'branchAddressLine2',
      country: 'branchCountry',
      city: 'branchCity',
      province: 'branchProvince',
      zipCode: 'branchZipCode',
      firstName: 'branchFirstName',
      lastName: 'branchLastName',
      email: 'branchEmail',
      phone: 'branchPhone',
      altPhone: 'branchAltPhone',
    };

    const mappedName = fieldMap[name] || name;
    setBranchForm((prev) => ({
      ...prev,
      [mappedName]: value,
    }));
  };

  const handleGeofenceSelect = (geofenceId) => {
    // Update form state immediately
    setBranchForm((prev) => ({
      ...prev,
      branchGeofence: geofenceId || '',
    }));

    // Call the shared hook's geofence change handler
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

    // Get the most current geofence ID - prioritize selectedGeofence over form state
    const currentGeofenceId =
      selectedGeofence?.id || branchForm.branchGeofence || '';

    const branchData = {
      branchName: branchForm.branchName,
      addressDTO: isShowMap
        ? {
            address: selectedLocation?.address || '',
            street: selectedLocation?.address || '',
            province: selectedLocation?.province || '',
            city: selectedLocation?.city || '',
            geofence: currentGeofenceId, // Use the current geofence ID
            latitude: selectedLocation?.latitude || 0,
            longitude: selectedLocation?.longitude || 0,
          }
        : {
            street: branchForm.branchAddressLine1,
            area: branchForm.branchAddressLine2,
            country: branchForm.branchCountry,
            city: branchForm.branchCity,
            province: branchForm.branchProvince,
            zipCode: branchForm.branchZipCode,
            geofence: currentGeofenceId, // Use the current geofence ID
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

    // Populate form with branch data
    setBranchForm({
      branchName: branch.branchName || '',
      branchAddressLine1: branch.address?.street || '',
      branchAddressLine2: branch.address?.area || '',
      branchCountry: branch.address?.country || '',
      branchCity: branch.address?.city || '',
      branchProvince: branch.address?.province || '',
      branchZipCode: branch.address?.zipCode || '',
      branchGeofence: branch.address?.geofenceId || '', // Use geofenceId
      branchFirstName: branch.primaryContact?.firstName || '',
      branchLastName: branch.primaryContact?.lastName || '',
      branchEmail: branch.primaryContact?.email || '',
      branchPhone: branch.primaryContact?.phoneNumber || '',
      branchAltPhone: branch.primaryContact?.altPhoneNumber || '',
    });

    // Find and set the selected geofence object if it exists
    if (branch.address?.geofenceId) {
      handleGeofenceChange(branch.address.geofenceId);
    }

    // If branch has location data, populate map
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
      setIsShowMap(true); // Switch to map view if location exists
    }
  };

  // Add this useEffect to sync branchForm geofence with selectedGeofence object
  useEffect(() => {
    if (selectedGeofence && selectedGeofence.id !== branchForm.branchGeofence) {
      setBranchForm((prev) => ({
        ...prev,
        branchGeofence: selectedGeofence.id,
      }));
    }
  }, [selectedGeofence, branchForm.branchGeofence]);

  // Add debugging to see what's happening (optional - can remove after testing)
  useEffect(() => {
    console.log('Branch form geofence value:', branchForm.branchGeofence);
    console.log('Selected geofence object:', selectedGeofence);
  }, [branchForm.branchGeofence, selectedGeofence]);

  return (
    <Box bgcolor={themeColors.backgroundTertiary} p={2} borderRadius={2} height="100%" flex={1} mb={2}>
      {editingBranch && (
        <Box mb={2} p={1} bgcolor={themeColors.hover} borderRadius={1}>
          <Typography variant="body2" color={themeColors.textPrimary}>
            Editing: {editingBranch.branchName}
          </Typography>
        </Box>
      )}

      <Box mb={2} mt={2}>
        <InputField
          label="Outlet Name"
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

      <Typography fontWeight="bold" variant="h7">
        Branches List
      </Typography>
      <BranchInfoList
        branches={branches}
        onDelete={onDeleteBranch}
        onEdit={handleEditBranch}
      />
    </Box>
  );
};

export default BranchV2Form;
