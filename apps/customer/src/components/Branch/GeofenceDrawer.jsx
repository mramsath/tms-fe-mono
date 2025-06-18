import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography, TextField, Button, Alert } from '@mui/material';
import { dummyGeofences } from './dummyGeofences';

const GOOGLE_MAPS_API_URL =
  'https://maps.googleapis.com/maps/api/js?key=AIzaSyDTXCGzDQ5zCqQGV3adPFv-MXxbvNXvr2k&libraries=places,drawing';

function loadScript(src) {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = resolve;
    document.body.appendChild(script);
  });
}

const GeofenceDrawer = () => {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [drawingManager, setDrawingManager] = useState(null);
  const [currentPolygon, setCurrentPolygon] = useState(null);
  const [drawnPolygon, setDrawnPolygon] = useState([]);
  const [geofenceName, setGeofenceName] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const initializeMap = () => {
      if (!window.google) {
        console.error('Google Maps API not loaded');
        return;
      }

      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: { lat: 6.9271, lng: 79.8612 }, // Colombo, Sri Lanka
        zoom: 12,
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
          fillColor: '#2196F3',
          fillOpacity: 0.3,
          strokeColor: '#2196F3',
          strokeWeight: 2,
          clickable: false,
          editable: true,
          zIndex: 1,
        },
      });

      drawingManagerInstance.setMap(mapInstance);

      // Handle polygon completion
      drawingManagerInstance.addListener('polygoncomplete', (polygon) => {
        // Clear previous polygon
        if (currentPolygon) {
          currentPolygon.setMap(null);
        }

        setCurrentPolygon(polygon);

        // Get polygon coordinates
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

        setDrawnPolygon(coordinates);

        // Disable drawing mode after completing polygon
        drawingManagerInstance.setDrawingMode(null);

        // Add listeners for polygon editing
        polygon.getPath().addListener('set_at', () => {
          updatePolygonCoordinates(polygon);
        });

        polygon.getPath().addListener('insert_at', () => {
          updatePolygonCoordinates(polygon);
        });

        polygon.getPath().addListener('remove_at', () => {
          updatePolygonCoordinates(polygon);
        });
      });

      setMap(mapInstance);
      setDrawingManager(drawingManagerInstance);
    };

    // Load Google Maps API with drawing library if not already loaded
    if (!window.google || !window.google.maps.drawing) {
      loadScript(GOOGLE_MAPS_API_URL).then(initializeMap);
    } else {
      initializeMap();
    }

    return () => {
      if (currentPolygon) {
        currentPolygon.setMap(null);
      }
    };
  }, []);

  const updatePolygonCoordinates = (polygon) => {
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

    setDrawnPolygon(coordinates);
  };

  const handleClearPolygon = () => {
    if (currentPolygon) {
      currentPolygon.setMap(null);
      setCurrentPolygon(null);
    }
    setDrawnPolygon([]);
    if (drawingManager) {
      drawingManager.setDrawingMode(window.google.maps.drawing.OverlayType.POLYGON);
    }
    setSuccessMessage('');
    setErrorMessage('');
  };

  const handleAddGeofence = () => {
    if (!geofenceName.trim()) {
      setErrorMessage('Please enter a geofence name');
      return;
    }

    if (drawnPolygon.length === 0) {
      setErrorMessage('Please draw a polygon first');
      return;
    }

    // Check if name already exists
    const existingGeofence = dummyGeofences.find(
      geofence => geofence.name.toLowerCase() === geofenceName.toLowerCase()
    );

    if (existingGeofence) {
      setErrorMessage('A geofence with this name already exists');
      return;
    }

    // Generate new ID
    const newId = Math.max(...dummyGeofences.map(g => g.id)) + 1;

    // Create new geofence object
    const newGeofence = {
      id: newId,
      name: geofenceName.trim(),
      geofencePoints: {
        geofenceType: "polygon",
        polygon: drawnPolygon
      }
    };

    // Add to dummy geofences array
    dummyGeofences.push(newGeofence);

    setSuccessMessage(`Geofence "${geofenceName}" added successfully!`);
    setErrorMessage('');
    setGeofenceName('');
    handleClearPolygon();
  };

  return (
    <Box sx={{ border: '1px solid #e0e0e0', borderRadius: 1, p: 2, mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Draw New Geofence Polygon
      </Typography>
      
      <Box display="flex" gap={2} sx={{ height: '450px' }}>
        {/* Left Panel - Controls */}
        <Box sx={{ flex: '0 0 300px', display: 'flex', flexDirection: 'column' }}>
          {/* Geofence Name Input */}
          <Box mb={2}>
            <TextField
              fullWidth
              label="Geofence Name"
              value={geofenceName}
              onChange={(e) => setGeofenceName(e.target.value)}
              placeholder="Enter geofence name"
              size="small"
            />
          </Box>

          {/* Instructions */}
          <Typography variant="body2" color="textSecondary" mb={2}>
            Click on the polygon tool in the toolbar above the map, then click on the map to start drawing a polygon. 
            Complete the polygon by clicking on the first point or double-clicking.
          </Typography>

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
            <Button
              variant="contained"
              color="primary"
              onClick={handleAddGeofence}
              disabled={!geofenceName.trim() || drawnPolygon.length === 0}
              fullWidth
            >
              Add Geofence
            </Button>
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

export default GeofenceDrawer;