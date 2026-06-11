import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { Box, Typography, TextField, Button, Alert, CircularProgress } from '@mui/material';
import { loadGoogleMapsAPI } from '../../../utils/googleMapsLoader';

const GoogleMapGeofenceDrawer = ({
  // Callback functions
  onGeofenceCreate,
  onGeofenceUpdate,
  onGeofenceDelete,
  onGeofenceClear,
  
  // Data props
  existingGeofences = [],
  initialGeofence = null,
  
  // Map configuration
  initialCenter = { lat: 6.9271, lng: 79.8612 },
  initialZoom = 12,
  mapHeight = '450px',
  
  // Polygon styling
  polygonOptions = {
    fillColor: '#2196F3',
    fillOpacity: 0.3,
    strokeColor: '#2196F3',
    strokeWeight: 2,
  },
  
  // UI configuration
  title = 'Draw New Geofence Polygon',
  showNameField = true,
  showInstructions = true,
  validateName = true,
  autoClose = true,
  
  // Custom validation
  customValidation,
  
  // When false → hidden (e.g. inside a dialog). Triggers map resize when shown.
  isActive = true,
  
  // Styling
  containerStyle = {},
  controlPanelWidth = '300px',
}) => {
  const mapRef = useRef(null);
  const searchInputRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const drawingManagerRef = useRef(null);
  const currentPolygonRef = useRef(null);
  const searchMarkerRef = useRef(null);
  const searchBoxRef = useRef(null);
  const mapInitializedRef = useRef(false);
  const [map, setMap] = useState(null);
  const [drawingManager, setDrawingManager] = useState(null);
  const [currentPolygon, setCurrentPolygon] = useState(null);
  const [drawnPolygon, setDrawnPolygon] = useState([]);
  const [geofenceName, setGeofenceName] = useState('');
  const [geofenceDescription, setGeofenceDescription] = useState(''); // New state for description
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [nameError, setNameError] = useState('');
  const [searchMarker, setSearchMarker] = useState(null); // State for search location marker
  const [isSaving, setIsSaving] = useState(false); // State for tracking save operation

  // Memoize polygon options to prevent recreating on every render
  const memoizedPolygonOptions = useMemo(() => ({
    fillColor: polygonOptions.fillColor,
    fillOpacity: polygonOptions.fillOpacity,
    strokeColor: polygonOptions.strokeColor,
    strokeWeight: polygonOptions.strokeWeight,
  }), [
    polygonOptions.fillColor,
    polygonOptions.fillOpacity,
    polygonOptions.strokeColor,
    polygonOptions.strokeWeight,
  ]);

  // Memoize initial center to prevent recreation
  const memoizedInitialCenter = useMemo(() => ({
    lat: initialCenter.lat,
    lng: initialCenter.lng,
  }), [initialCenter.lat, initialCenter.lng]);

  const getPolygonCoordinates = useCallback((polygon) => {
    const path = polygon.getPath();
    const coordinates = [];
    
    for (let i = 0; i < path.getLength(); i++) {
      const point = path.getAt(i);
      coordinates.push({
        latitude: point.lat(),
        longitude: point.lng(),
      });
    }

    // Close the polygon by adding the first point at the end
    if (coordinates.length > 0) {
      coordinates.push(coordinates[0]);
    }

    return coordinates;
  }, []);

  const updatePolygonCoordinates = useCallback((polygon) => {
    const coordinates = getPolygonCoordinates(polygon);
    setDrawnPolygon(coordinates);
  }, [getPolygonCoordinates]);

  const loadGeofenceOnMap = useCallback((geofence) => {
    // Handle both old and new formats
    let coordinates;
    
    if (Array.isArray(geofence.geofencePoints)) {
      // New format - direct array
      coordinates = geofence.geofencePoints;
    } else if (geofence.geofencePoints?.polygon) {
      // Old format - nested object
      coordinates = geofence.geofencePoints.polygon;
    } else {
      return;
    }

    if (!coordinates || !Array.isArray(coordinates) || !map) {
      return;
    }
    
    // Convert to Google Maps LatLng format
    const paths = coordinates.slice(0, -1).map(coord => ({
      lat: coord.latitude,
      lng: coord.longitude,
    }));

    const polygon = new window.google.maps.Polygon({
      paths: paths,
      fillColor: memoizedPolygonOptions.fillColor,
      fillOpacity: memoizedPolygonOptions.fillOpacity,
      strokeColor: memoizedPolygonOptions.strokeColor,
      strokeWeight: memoizedPolygonOptions.strokeWeight,
      clickable: false,
      editable: true,
      zIndex: 1,
    });

    polygon.setMap(map);
    currentPolygonRef.current = polygon;
    setCurrentPolygon(polygon);
    setDrawnPolygon(coordinates);
    setGeofenceName(geofence.name || '');
    setGeofenceDescription(geofence.description || '');

    // Add listeners for polygon editing
    const path = polygon.getPath();
    path.addListener('set_at', () => {
      updatePolygonCoordinates(polygon);
    });

    path.addListener('insert_at', () => {
      updatePolygonCoordinates(polygon);
    });

    path.addListener('remove_at', () => {
      updatePolygonCoordinates(polygon);
    });

    // Fit map to polygon bounds
    const bounds = new window.google.maps.LatLngBounds();
    paths.forEach(path => bounds.extend(path));
    map.fitBounds(bounds);
  }, [map, memoizedPolygonOptions, updatePolygonCoordinates]);

  const triggerMapResize = useCallback((mapInstance) => {
    if (!mapInstance || !window.google?.maps) return;

    requestAnimationFrame(() => {
      window.google.maps.event.trigger(mapInstance, 'resize');
      mapInstance.setCenter(memoizedInitialCenter);
    });
  }, [memoizedInitialCenter]);

  // Initialize map once per mount
  useEffect(() => {
    if (mapInitializedRef.current) {
      return undefined;
    }

    const initializeMap = () => {
      if (!window.google || !window.google.maps.drawing || !mapRef.current) {
        console.error('Google Maps API with drawing library not loaded');
        return;
      }

      if (mapInitializedRef.current) {
        return;
      }

      mapInitializedRef.current = true;

      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: memoizedInitialCenter,
        zoom: initialZoom,
        mapTypeId: 'roadmap',
      });

      const drawingManagerInstance = new window.google.maps.drawing.DrawingManager({
        drawingMode: window.google.maps.drawing.OverlayType.POLYGON,
        drawingControl: true,
        drawingControlOptions: {
          position: window.google.maps.ControlPosition.TOP_CENTER,
          drawingModes: [window.google.maps.drawing.OverlayType.POLYGON],
        },
        polygonOptions: {
          fillColor: memoizedPolygonOptions.fillColor,
          fillOpacity: memoizedPolygonOptions.fillOpacity,
          strokeColor: memoizedPolygonOptions.strokeColor,
          strokeWeight: memoizedPolygonOptions.strokeWeight,
          clickable: false,
          editable: true,
          zIndex: 1,
        },
      });

      drawingManagerInstance.setMap(mapInstance);
      mapInstanceRef.current = mapInstance;
      drawingManagerRef.current = drawingManagerInstance;
      setMap(mapInstance);
      setDrawingManager(drawingManagerInstance);
      triggerMapResize(mapInstance);

      drawingManagerInstance.addListener('polygoncomplete', (polygon) => {
        if (currentPolygonRef.current) {
          currentPolygonRef.current.setMap(null);
        }

        currentPolygonRef.current = polygon;
        setCurrentPolygon(polygon);

        const coordinates = getPolygonCoordinates(polygon);
        setDrawnPolygon(coordinates);

        if (autoClose) {
          drawingManagerInstance.setDrawingMode(null);
        }

        const path = polygon.getPath();
        path.addListener('set_at', () => {
          updatePolygonCoordinates(polygon);
        });

        path.addListener('insert_at', () => {
          updatePolygonCoordinates(polygon);
        });

        path.addListener('remove_at', () => {
          updatePolygonCoordinates(polygon);
        });

        if (onGeofenceUpdate) {
          onGeofenceUpdate(coordinates);
        }
      });
    };

    loadGoogleMapsAPI().then(initializeMap).catch((error) => {
      console.error('Failed to load Google Maps API:', error);
      mapInitializedRef.current = false;
    });

    return () => {
      if (currentPolygonRef.current) {
        currentPolygonRef.current.setMap(null);
        currentPolygonRef.current = null;
      }
      if (searchMarkerRef.current) {
        searchMarkerRef.current.setMap(null);
        searchMarkerRef.current = null;
      }
      mapInstanceRef.current = null;
      drawingManagerRef.current = null;
      mapInitializedRef.current = false;
      setMap(null);
      setDrawingManager(null);
      setCurrentPolygon(null);
      setSearchMarker(null);
    };
  }, [
    autoClose,
    getPolygonCoordinates,
    initialZoom,
    memoizedInitialCenter,
    memoizedPolygonOptions,
    onGeofenceUpdate,
    triggerMapResize,
    updatePolygonCoordinates,
  ]);

  useEffect(() => {
    currentPolygonRef.current = currentPolygon;
  }, [currentPolygon]);

  useEffect(() => {
    searchMarkerRef.current = searchMarker;
  }, [searchMarker]);

  useEffect(() => {
    if (isActive && mapInstanceRef.current) {
      triggerMapResize(mapInstanceRef.current);
    }
  }, [isActive, triggerMapResize]);

  useEffect(() => {
    if (!map || !isActive) {
      return undefined;
    }

    const bindSearchBox = () => {
      const mapInstance = mapInstanceRef.current;
      const inputEl = searchInputRef.current;

      if (!mapInstance || !inputEl || !window.google?.maps?.places || searchBoxRef.current) {
        return false;
      }

      const searchBox = new window.google.maps.places.SearchBox(inputEl);
      searchBoxRef.current = searchBox;

      const boundsListener = mapInstance.addListener('bounds_changed', () => {
        const bounds = mapInstance.getBounds();
        if (bounds) {
          searchBox.setBounds(bounds);
        }
      });

      const placesListener = searchBox.addListener('places_changed', () => {
        const places = searchBox.getPlaces();
        if (!places || places.length === 0) return;

        if (searchMarkerRef.current) {
          searchMarkerRef.current.setMap(null);
        }

        const bounds = new window.google.maps.LatLngBounds();
        let firstLocation = null;

        places.forEach((place) => {
          if (!place.geometry || (!place.geometry.location && !place.geometry.viewport)) {
            return;
          }

          if (!firstLocation && place.geometry.location) {
            firstLocation = place.geometry.location;
          }

          if (place.geometry.viewport) {
            bounds.union(place.geometry.viewport);
          } else if (place.geometry.location) {
            bounds.extend(place.geometry.location);
          }
        });

        if (firstLocation) {
          const marker = new window.google.maps.Marker({
            position: firstLocation,
            map: mapInstance,
            title: places[0].name || 'Search Result',
            animation: window.google.maps.Animation.DROP,
          });
          searchMarkerRef.current = marker;
          setSearchMarker(marker);
        }

        if (!bounds.isEmpty()) {
          mapInstance.fitBounds(bounds);
        }
      });

      return () => {
        window.google.maps.event.removeListener(boundsListener);
        window.google.maps.event.removeListener(placesListener);
        searchBoxRef.current = null;
      };
    };

    let cleanup = bindSearchBox();
    const retryTimer = cleanup
      ? null
      : window.setTimeout(() => {
          cleanup = bindSearchBox();
        }, 250);

    return () => {
      if (retryTimer) {
        window.clearTimeout(retryTimer);
      }
      if (typeof cleanup === 'function') {
        cleanup();
      }
    };
  }, [map, isActive]);

  // Load initial geofence effect - separate from map initialization
  useEffect(() => {
    if (initialGeofence && map && !currentPolygon) {
      loadGeofenceOnMap(initialGeofence);
    }
  }, [initialGeofence, map, currentPolygon, loadGeofenceOnMap]);

  // Validate geofence name when existingGeofences changes
  useEffect(() => {
    if (showNameField && validateName && geofenceName.trim()) {
      if (existingGeofences.length > 0) {
        const existingGeofence = existingGeofences.find(
          geofence => geofence.name?.toLowerCase() === geofenceName.toLowerCase()
        );
        if (existingGeofence && existingGeofence.id !== initialGeofence?.id) {
          setNameError('A geofence with this name already exists');
        } else {
          setNameError('');
        }
      } else {
        setNameError('');
      }
    }
  }, [existingGeofences, geofenceName, showNameField, validateName, initialGeofence]);

  const handleClearPolygon = useCallback(() => {
    if (currentPolygonRef.current) {
      currentPolygonRef.current.setMap(null);
      currentPolygonRef.current = null;
    }
    setCurrentPolygon(null);

    if (searchMarkerRef.current) {
      searchMarkerRef.current.setMap(null);
      searchMarkerRef.current = null;
    }
    setSearchMarker(null);

    setDrawnPolygon([]);
    setGeofenceName('');
    setGeofenceDescription('');
    if (drawingManagerRef.current && window.google?.maps?.drawing) {
      drawingManagerRef.current.setDrawingMode(
        window.google.maps.drawing.OverlayType.POLYGON
      );
    }
    setSuccessMessage('');
    setErrorMessage('');
    setNameError('');

    // Call clear callback if provided
    if (onGeofenceClear) {
      onGeofenceClear();
    }
  }, [onGeofenceClear]);

  const validateGeofence = useCallback(() => {
    // Clear previous name error
    setNameError('');
    
    // Basic validation
    if (showNameField && validateName && !geofenceName.trim()) {
      setNameError('Please enter a geofence name');
      return false;
    }

    if (drawnPolygon.length === 0) {
      setErrorMessage('Please draw a polygon first');
      return false;
    }

    // Check if name already exists
    if (validateName && existingGeofences.length > 0) {
      const existingGeofence = existingGeofences.find(
        geofence => geofence.name?.toLowerCase() === geofenceName.toLowerCase()
      );

      if (existingGeofence && existingGeofence.id !== initialGeofence?.id) {
        setNameError('A geofence with this name already exists');
        return false;
      }
    }

    // Custom validation
    if (customValidation) {
      const customError = customValidation(geofenceName, drawnPolygon);
      if (customError) {
        setErrorMessage(customError);
        return false;
      }
    }

    return true;
  }, [
    showNameField,
    validateName,
    geofenceName,
    drawnPolygon,
    existingGeofences,
    initialGeofence,
    customValidation
  ]);

  const handleSaveGeofence = useCallback(() => {
    if (!validateGeofence()) {
      return;
    }

    // Create geofence object matching backend format
    const geofence = {
      ...(initialGeofence?.id && { id: initialGeofence.id }), // Only add ID if editing
      name: geofenceName.trim(),
      geofenceType: "polygon",           // Move to root level
      description: geofenceDescription.trim() || "",  // Add description
      radius: 0,                         // Set to 0 for polygons
      geofencePoints: drawnPolygon       // Direct array, not nested object
    };

    // Call create callback
    if (onGeofenceCreate) {
      setIsSaving(true);
      setErrorMessage(''); // Clear previous errors
      setSuccessMessage(''); // Clear previous success messages
      
      const result = onGeofenceCreate(geofence);
      
      // Handle async callbacks
      if (result && typeof result.then === 'function') {
        result
          .then(() => {
            setIsSaving(false);
            setErrorMessage(''); // Clear error first
            setSuccessMessage(`Geofence "${geofenceName}" saved successfully!`);
            
            // Only clear fields if not editing an existing geofence
            if (!initialGeofence) {
              // Delay clearing fields to show success message
              setTimeout(() => {
                setGeofenceName('');
                setGeofenceDescription('');
                handleClearPolygon();
              }, 3000); // Wait 2 seconds before clearing
            }
          })
          .catch((error) => {
            setIsSaving(false);
            setSuccessMessage(''); // Clear success message on error
            setErrorMessage(error.message || 'Failed to save geofence');
          });
      } else {
        setIsSaving(false);
        setErrorMessage(''); // Clear error first
        setSuccessMessage(`Geofence "${geofenceName}" saved successfully!`);
        
        // Only clear fields if not editing an existing geofence
        if (!initialGeofence) {
          // Delay clearing fields to show success message
          setTimeout(() => {
            setGeofenceName('');
            setGeofenceDescription('');
            handleClearPolygon();
          }, 3000); // Wait 2 seconds before clearing
        }
      }
    }
  }, [
    validateGeofence,
    initialGeofence,
    geofenceName,
    geofenceDescription,
    drawnPolygon,
    onGeofenceCreate,
    handleClearPolygon
  ]);

  const handleDeleteGeofence = useCallback(() => {
    if (onGeofenceDelete && initialGeofence) {
      const result = onGeofenceDelete(initialGeofence.id);
      
      if (result && typeof result.then === 'function') {
        result
          .then(() => {
            setSuccessMessage('Geofence deleted successfully!');
            handleClearPolygon();
          })
          .catch((error) => {
            setErrorMessage(error.message || 'Failed to delete geofence');
          });
      } else {
        setSuccessMessage('Geofence deleted successfully!');
        handleClearPolygon();
      }
    }
  }, [onGeofenceDelete, initialGeofence, handleClearPolygon]);

  return (
    <Box sx={{ 
      border: '1px solid #e0e0e0', 
      borderRadius: 1, 
      p: 2, 
      mt: 2,
      ...containerStyle 
    }}>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      
      <Box display="flex" gap={2} sx={{ height: mapHeight }}>
        {/* Left Panel - Controls */}
        <Box sx={{ 
          flex: `0 0 ${controlPanelWidth}`, 
          display: 'flex', 
          flexDirection: 'column' 
        }}>
          {/* Location Search */}
          <Box mb={2}>
            <TextField
              fullWidth
              inputRef={searchInputRef}
              label="Search location"
              placeholder="Search by place or address"
              size="small"
            />
          </Box>
          {/* Geofence Name Input */}
          {showNameField && (
            <Box mb={2}>
              <TextField
                fullWidth
                label="Geofence Name"
                value={geofenceName}
                onChange={(e) => {
                  const value = e.target.value;
                  setGeofenceName(value);
                  
                  // Real-time validation
                  if (showNameField && validateName) {
                    console.log('Validating geofence name:', value, 'showNameField:', showNameField, 'validateName:', validateName);
                    if (!value.trim()) {
                      setNameError('Please enter a geofence name');
                    } else {
                      // Check for duplicate names
                      if (existingGeofences.length > 0) {
                        const existingGeofence = existingGeofences.find(
                          geofence => geofence.name?.toLowerCase() === value.toLowerCase()
                        );
                        if (existingGeofence && existingGeofence.id !== initialGeofence?.id) {
                          setNameError('A geofence with this name already exists');
                        } else {
                          setNameError('');
                        }
                      } else {
                        setNameError('');
                      }
                    }
                  } else {
                    setNameError('');
                  }
                }}
                onBlur={() => {
                  // Trigger validation on blur as well
                  if (showNameField && validateName && geofenceName.trim()) {
                    if (existingGeofences.length > 0) {
                      const existingGeofence = existingGeofences.find(
                        geofence => geofence.name?.toLowerCase() === geofenceName.toLowerCase()
                      );
                      if (existingGeofence && existingGeofence.id !== initialGeofence?.id) {
                        setNameError('A geofence with this name already exists');
                      }
                    }
                  }
                }}
                placeholder="Enter geofence name"
                size="small"
                error={Boolean(nameError)}
                helperText={nameError}
              />
            </Box>
          )}

          {/* Description Input - always show */}
          <Box mb={2}>
            <TextField
              fullWidth
              label="Description"
              value={geofenceDescription}
              onChange={(e) => setGeofenceDescription(e.target.value)}
              placeholder="Enter geofence description"
              size="small"
            />
          </Box>

          {/* Instructions */}
          {showInstructions && (
            <Typography variant="body2" color="textSecondary" mb={2}>
              Click on the polygon tool in the toolbar above the map, then click on the map to start drawing a polygon. 
              Complete the polygon by clicking on the first point or double-clicking.
            </Typography>
          )}

          {/* Status Messages */}
          {successMessage && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {successMessage}
            </Alert>
          )}

          {errorMessage && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage}
            </Alert>
          )}

          {/* Polygon Status */}
          {drawnPolygon.length > 0 && (
            <Typography variant="body2" color="success.main" mb={2}>
              Polygon drawn with {drawnPolygon.length - 1} points
            </Typography>
          )}

          {/* Action Buttons */}
          <Box display="flex" flexDirection="column" gap={2} mt="auto">
            {onGeofenceCreate && (
              <Button
                variant="contained"
                color="primary"
                onClick={handleSaveGeofence}
                disabled={isSaving || drawnPolygon.length === 0 || (showNameField && validateName && !geofenceName.trim())}
                fullWidth
                startIcon={isSaving ? <CircularProgress size={20} color="inherit" /> : null}
              >
                {isSaving ? 'Saving...' : (initialGeofence ? 'Update Geofence' : 'Save Geofence')}
              </Button>
            )}
            
            {onGeofenceDelete && initialGeofence && (
              <Button
                variant="contained"
                color="error"
                onClick={handleDeleteGeofence}
                fullWidth
              >
                Delete Geofence
              </Button>
            )}
            
            <Button
              variant="outlined"
              onClick={handleClearPolygon}
              disabled={drawnPolygon.length === 0}
              fullWidth
            >
              Clear Polygon
            </Button>
          </Box>
        </Box>

        {/* Right Panel - Map */}
        <Box sx={{ flex: 1 }}>
          <Box
            ref={mapRef}
            sx={{
              width: '100%',
              height: '100%',
              border: '1px solid #e0e0e0',
              borderRadius: 1,
            }}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default GoogleMapGeofenceDrawer;