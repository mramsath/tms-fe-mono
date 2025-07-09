import { useEffect, useState } from 'react';
import { Box, FormControlLabel, Switch, Button, Typography } from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { AutocompleteField } from '@tms/shared';
import { dummyGeofences } from './dummyGeofences';
import GeofenceDrawer from './GeofenceDrawer';
import KmlPreviewModal from './KmlPreviewModal';
import { getGeofencesByCustomerId, createMultipleGeofencesFromKML, getGeofencesByCustomerIdAndBranchId } from '../../services/GeofenceService';
import { kml } from '@tmcw/togeojson';

const GeofenceSelector = ({
  value,
  onChange,
  addNewGeofence,
  onToggleAddNew,
  disabled = false,
  customerId = null,
  onFetchGeofences,
  initialGeofenceId = null, 
  branchId = null,
}) => {

  console.log('initialGeofenceId:', initialGeofenceId);

  const { t } = useTranslation('entity');

  const [geofences, setGeofences] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showKmlModal, setShowKmlModal] = useState(false);
  const [parsedGeofenceData, setParsedGeofenceData] = useState(null);

  const fetchGeofences = async (customerId, branchId, assignedGeofenceId) => {
    // console.log('Fetching geofences for customerId:', customerId);
    try {
      const params = {
        page: 0,
        size: 1000,
        customerId: customerId,
        // branchId: branchId 
        geofenceId: assignedGeofenceId 

      };

      // console.log('API params:', params);
      // const response = await getGeofencesByCustomerId(params);
      const response = await getGeofencesByCustomerIdAndBranchId(params);
      console.log('API response:', response);

      // Combine both unassigned and assigned geofences into a single array
      const geofences = [
        ...response.unassignedGeofences,
        ...(response.assignedGeofence ? [response.assignedGeofence] : [])
      ];

      // Normalize the data to always have an 'id' property
      const normalizedGeofences = geofences.map(geofence => ({
        ...geofence,
        geofenceType: geofence.type,
        geofencePoints: geofence.points
      }));
      console.log('Normalized geofences:', normalizedGeofences);
      setGeofences(normalizedGeofences);
      if (onFetchGeofences) {
        onFetchGeofences(normalizedGeofences);
      }
      return normalizedGeofences;
    } catch (error) {
      console.error('Error fetching geofences:', error);
      return [];
    }
  };

  useEffect(() => {
    fetchGeofences(customerId, branchId, initialGeofenceId);
  }, [customerId, initialGeofenceId]);

  // Add this useEffect to handle initial geofence selection
  useEffect(() => {
    if (initialGeofenceId && geofences.length > 0) { // Add length check
      const matchingGeofence = geofences.find(geo => geo.id === initialGeofenceId);
      console.log('Matching geofence for initialGeofenceId:', matchingGeofence);
      if (matchingGeofence) {
        console.log('Setting initial geofence:', matchingGeofence);
        onChange(matchingGeofence);
      }
    }
  }, [initialGeofenceId, geofences]); // Add geofences to dependency array

  const handleGeofenceChange = (event, newValue) => {
    onChange(newValue);
  };

  const handleToggleChange = (e) => {
    onToggleAddNew(e);
    if (e.target.checked) {
      onChange('');
    }
  };

  const handleGeofenceCreated = async (response) => {
    console.log('Created geofence ID:', response.id);

    if (response.id) {
      setTimeout(async () => {
        onToggleAddNew({ target: { checked: false } });
        
        // const updatedGeofences = await fetchGeofences(customerId);
        const normalizedGeofence = { ...response, geofenceType: response.type, geofencePoints: response.points };
        const updatedGeofences = [...geofences, normalizedGeofence];
        setGeofences(updatedGeofences);

        const newGeofence = updatedGeofences.find(geo => geo.id === response.id);
        if (newGeofence) {
          onChange(newGeofence);
        }
      }, 1500);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.name.toLowerCase().endsWith('.kml')) {
      setSelectedFile(file);
      parseKMLFile(file);
    } else {
      alert('Please select a valid KML file');
    }
  };

  const parseKMLFile = async (file) => {
    try {
      const text = await file.text();
      const parser = new DOMParser();
      const kmlDoc = parser.parseFromString(text, 'text/xml');

      const geoJson = kml(kmlDoc);
      console.log('Parsed GeoJSON:', geoJson);

      if (geoJson.features && geoJson.features.length > 0) {
        const geofenceList = [];

        geoJson.features.forEach((feature, index) => {
          if (feature.geometry) {
            const { geometry, properties } = feature;

            let geofenceData = {
              name: properties?.name || `Imported KML ${index + 1} - ${new Date().toLocaleString()}`,
              description: properties?.description || `Imported from KML file - Feature ${index + 1}`,
              customerId: customerId,
              geofenceType: geometry.type.toLowerCase(),
              geofencePoints: []
            };

            if (geometry.type === 'Polygon') {
              const coordinates = geometry.coordinates[0];
              geofenceData.geofencePoints = coordinates.map(coord => ({
                latitude: coord[1],
                longitude: coord[0]
              }));
            } else if (geometry.type === 'Point') {
              geofenceData.geofencePoints = [{
                latitude: geometry.coordinates[1],
                longitude: geometry.coordinates[0]
              }];
            } else if (geometry.type === 'LineString') {
              geofenceData.geofencePoints = geometry.coordinates.map(coord => ({
                latitude: coord[1],
                longitude: coord[0]
              }));
            }

            if (geofenceData.geofencePoints.length > 0) {
              geofenceList.push(geofenceData);
            }
          }
        });

        if (geofenceList.length > 0) {
          console.log('Processed geofence data:', geofenceList);
          setParsedGeofenceData(geofenceList);
          setShowKmlModal(true);
        } else {
          alert('No valid geofences found in KML file');
          clearFileSelection();
        }
      } else {
        alert('No features found in KML file');
        clearFileSelection();
      }

    } catch (error) {
      console.error('Error parsing KML file:', error);
      alert('Error parsing KML file: ' + error.message);
      clearFileSelection();
    }
  };

  const clearFileSelection = () => {
    setSelectedFile(null);
    setParsedGeofenceData(null);
    const fileInput = document.getElementById('kml-file-upload');
    if (fileInput) fileInput.value = '';
  };

  const handleModalClose = () => {
    setShowKmlModal(false);
    clearFileSelection();
  };

  const handleGeofencesCreated = async (response) => {
    // Refresh the geofences list after successful creation
    console.log('Geofences created successfully:', response);
    await fetchGeofences(customerId);
  };

  return (
    <Box>
      <Box display={'flex'} flexDirection={{ lg: 'row', md: 'row', sm: 'column', xs: 'column' }} alignItems="center" gap={2} my={2}>
        <Box flex={1} width={{ lg: "50.5%", md: "50.5%", sm: "100%", xs: "100%" }} >
          <AutocompleteField
            label={t('geofence')}
            name="geofence"
            options={geofences}
            noOptionsText='No geofences. create one.'
            value={value}
            onChange={handleGeofenceChange}
            placeholder="Select or enter geofence"
            disabled={addNewGeofence || disabled}
            getOptionLabel={(option) => typeof option === 'string' ? option : option.name}
            labelKey={"name"}
            valueKey="id"
          />
        </Box>
        <Box width={{ lg: '49.5%', md: "49.5%", sm: "100%", xs: "100%" }} display="flex" flexDirection="row" gap={2} justifyContent={'space-around'}>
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
          <Box>
            <input
              accept=".kml"
              style={{ display: 'none' }}
              id="kml-file-upload"
              type="file"
              onChange={handleFileUpload}
              disabled={disabled}
            />
            <label htmlFor="kml-file-upload">
              <Button
                variant="outlined"
                component="span"
                startIcon={<CloudUpload />}
                disabled={disabled}
                size="small"
              >
                Import KML
              </Button>
            </label>
          </Box>
        </Box>
      </Box>

      {addNewGeofence && (
        <GeofenceDrawer
          onGeofenceCreated={handleGeofenceCreated}
          customerId={customerId}
          existingGeofences={geofences}
        />
      )}

      <KmlPreviewModal
        open={showKmlModal}
        onClose={handleModalClose}
        parsedGeofenceData={parsedGeofenceData}
        fileName={selectedFile?.name}
        customerId={customerId}
        onGeofencesCreated={handleGeofencesCreated}
        apiCreateFunction={createMultipleGeofencesFromKML}
      />
    </Box>
  );
};

export default GeofenceSelector;