import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Autocomplete,
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
} from '@mui/material';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { searchNominatimLocations } from '../../../utils/nominatimSearch.js';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const DEFAULT_CENTER = { lat: 6.9271, lng: 79.8612 };

const toCoordinateDto = (lat, lng) => ({
  latitude: lat,
  longitude: lng,
});

const getGeofencePaths = (geofence = {}) => {
  const points = geofence.geofencePoints || geofence.points || [];
  if (!Array.isArray(points) || points.length === 0) return [];

  if (points.polygon) {
    return points.polygon;
  }

  return points;
};

const OpenStreetMapGeofenceDrawer = ({
  onGeofenceCreate,
  onGeofenceUpdate,
  onGeofenceClear,
  existingGeofences = [],
  initialGeofence = null,
  initialCenter = DEFAULT_CENTER,
  initialZoom = 12,
  mapHeight = '450px',
  title = 'Draw New Geofence Polygon',
  showNameField = true,
  showInstructions = true,
  validateName = true,
  customValidation,
  isActive = true,
  containerStyle = {},
  controlPanelWidth = '300px',
}) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const polygonLayerRef = useRef(null);
  const previewLayerRef = useRef(null);
  const vertexMarkersRef = useRef([]);
  const existingLayersRef = useRef([]);
  const searchMarkerRef = useRef(null);
  const searchDebounceRef = useRef(null);

  const [geofenceName, setGeofenceName] = useState('');
  const [geofenceDescription, setGeofenceDescription] = useState('');
  const [vertices, setVertices] = useState([]);
  const [drawnPolygon, setDrawnPolygon] = useState([]);
  const [isDrawing, setIsDrawing] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [nameError, setNameError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [mapReady, setMapReady] = useState(false);

  const isDrawingRef = useRef(true);

  useEffect(() => {
    isDrawingRef.current = isDrawing;
  }, [isDrawing]);

  const buildClosedPolygon = useCallback((points) => {
    if (!points.length) return [];

    const coordinates = points.map((point) =>
      toCoordinateDto(point.lat, point.lng)
    );
    const first = coordinates[0];
    const last = coordinates[coordinates.length - 1];

    if (
      first.latitude !== last.latitude ||
      first.longitude !== last.longitude
    ) {
      coordinates.push({ ...first });
    }

    return coordinates;
  }, []);

  const clearVertexMarkers = useCallback(() => {
    vertexMarkersRef.current.forEach((marker) => {
      mapInstanceRef.current?.removeLayer(marker);
    });
    vertexMarkersRef.current = [];
  }, []);

  const renderPolygonFromVertices = useCallback(
    (nextVertices, { editable = false, drawing = isDrawingRef.current } = {}) => {
      const map = mapInstanceRef.current;
      if (!map) return;

      if (polygonLayerRef.current) {
        map.removeLayer(polygonLayerRef.current);
        polygonLayerRef.current = null;
      }
      if (previewLayerRef.current) {
        map.removeLayer(previewLayerRef.current);
        previewLayerRef.current = null;
      }
      clearVertexMarkers();

      if (nextVertices.length < 2) {
        if (nextVertices.length === 1) {
          previewLayerRef.current = L.circleMarker(
            [nextVertices[0].lat, nextVertices[0].lng],
            { radius: 6, color: '#2196F3', fillColor: '#2196F3', fillOpacity: 1 }
          ).addTo(map);
        }
        return;
      }

      const latLngs = nextVertices.map((point) => [point.lat, point.lng]);

      if (nextVertices.length >= 3 && !drawing) {
        polygonLayerRef.current = L.polygon(latLngs, {
          color: '#2196F3',
          weight: 2,
          fillColor: '#2196F3',
          fillOpacity: 0.3,
        }).addTo(map);

        if (editable) {
          nextVertices.forEach((point, index) => {
            const marker = L.marker([point.lat, point.lng], {
              draggable: true,
              opacity: 0.85,
            }).addTo(map);

            marker.on('dragend', (event) => {
              const { lat, lng } = event.target.getLatLng();
              setVertices((prev) => {
                const updated = prev.map((vertex, vertexIndex) =>
                  vertexIndex === index ? { lat, lng } : vertex
                );
                const closed = buildClosedPolygon(updated);
                setDrawnPolygon(closed);
                onGeofenceUpdate?.(closed);
                return updated;
              });
            });

            vertexMarkersRef.current.push(marker);
          });
        }
      } else {
        previewLayerRef.current = L.polyline(latLngs, {
          color: '#2196F3',
          weight: 2,
          dashArray: '6 4',
        }).addTo(map);
      }
    },
    [buildClosedPolygon, clearVertexMarkers, onGeofenceUpdate]
  );

  const syncPolygonState = useCallback(
    (nextVertices, completed = false) => {
      setVertices(nextVertices);
      renderPolygonFromVertices(nextVertices, { editable: completed });

      if (completed && nextVertices.length >= 3) {
        const closed = buildClosedPolygon(nextVertices);
        setDrawnPolygon(closed);
        onGeofenceUpdate?.(closed);
      } else {
        setDrawnPolygon([]);
      }
    },
    [buildClosedPolygon, onGeofenceUpdate, renderPolygonFromVertices]
  );

  const handleClearPolygon = useCallback(() => {
    if (searchMarkerRef.current && mapInstanceRef.current) {
      mapInstanceRef.current.removeLayer(searchMarkerRef.current);
      searchMarkerRef.current = null;
    }
    syncPolygonState([], false);
    setIsDrawing(true);
    isDrawingRef.current = true;
    setGeofenceName('');
    setGeofenceDescription('');
    setSuccessMessage('');
    setErrorMessage('');
    setNameError('');
    onGeofenceClear?.();
  }, [onGeofenceClear, syncPolygonState]);

  const handleFinishPolygon = useCallback(() => {
    if (vertices.length < 3) {
      setErrorMessage('Polygon must have at least 3 points');
      return;
    }

    setErrorMessage('');
    setIsDrawing(false);
    isDrawingRef.current = false;
    const closed = buildClosedPolygon(vertices);
    setDrawnPolygon(closed);
    renderPolygonFromVertices(vertices, { editable: true, drawing: false });
    onGeofenceUpdate?.(closed);
  }, [
    buildClosedPolygon,
    onGeofenceUpdate,
    renderPolygonFromVertices,
    vertices,
  ]);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return undefined;

    const map = L.map(mapRef.current, {
      center: [initialCenter.lat, initialCenter.lng],
      zoom: initialZoom,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapInstanceRef.current = map;
    setMapReady(true);

    return () => {
      clearVertexMarkers();
      if (searchMarkerRef.current) {
        map.removeLayer(searchMarkerRef.current);
        searchMarkerRef.current = null;
      }
      existingLayersRef.current.forEach((layer) => map.removeLayer(layer));
      existingLayersRef.current = [];
      map.remove();
      mapInstanceRef.current = null;
      polygonLayerRef.current = null;
      previewLayerRef.current = null;
      setMapReady(false);
    };
  }, [clearVertexMarkers, initialCenter.lat, initialCenter.lng, initialZoom]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !mapReady) return undefined;

    const handleMapClick = (event) => {
      if (!isDrawingRef.current) return;

      setVertices((prev) => {
        const nextVertices = [
          ...prev,
          { lat: event.latlng.lat, lng: event.latlng.lng },
        ];
        renderPolygonFromVertices(nextVertices, {
          editable: false,
          drawing: true,
        });
        return nextVertices;
      });
    };

    map.on('click', handleMapClick);

    return () => {
      map.off('click', handleMapClick);
    };
  }, [mapReady, renderPolygonFromVertices]);

  useEffect(() => {
    renderPolygonFromVertices(vertices, {
      editable: !isDrawing && vertices.length >= 3,
      drawing: isDrawing,
    });
  }, [isDrawing, renderPolygonFromVertices, vertices]);

  useEffect(() => {
    if (!isActive || !mapInstanceRef.current) return;

    const timer = window.setTimeout(() => {
      const map = mapInstanceRef.current;
      map?.invalidateSize();
      if (map && searchMarkerRef.current) {
        map.panTo(searchMarkerRef.current.getLatLng());
      }
    }, 200);

    return () => window.clearTimeout(timer);
  }, [isActive]);

  useEffect(
    () => () => {
      if (searchDebounceRef.current) {
        window.clearTimeout(searchDebounceRef.current);
      }
    },
    []
  );

  const runLocationSearch = useCallback((query) => {
    if (searchDebounceRef.current) {
      window.clearTimeout(searchDebounceRef.current);
    }

    const trimmed = (query || '').trim();
    if (trimmed.length < 3) {
      setSearchResults([]);
      setSearchError('');
      setSearchLoading(false);
      return;
    }

    setSearchLoading(true);
    setSearchError('');

    searchDebounceRef.current = window.setTimeout(async () => {
      try {
        const results = await searchNominatimLocations(trimmed);
        setSearchResults(results);
        if (!results.length) {
          setSearchError('No locations found. Try a different search.');
        }
      } catch (error) {
        console.error('Error searching locations:', error);
        setSearchResults([]);
        setSearchError('Location search unavailable. Try again in a moment.');
      } finally {
        setSearchLoading(false);
      }
    }, 400);
  }, []);

  const focusMapOnLocation = useCallback((lat, lng, label = '') => {
    const map = mapInstanceRef.current;
    if (!map || !Number.isFinite(lat) || !Number.isFinite(lng)) return;

    if (searchMarkerRef.current) {
      map.removeLayer(searchMarkerRef.current);
    }

    searchMarkerRef.current = L.marker([lat, lng], {
      title: label || 'Search result',
    }).addTo(map);

    map.setView([lat, lng], 15, { animate: true });
    window.requestAnimationFrame(() => map.invalidateSize());
  }, []);

  const handleSearchSelect = useCallback(
    (result) => {
      if (!result) return;

      const lat = parseFloat(result.lat);
      const lng = parseFloat(result.lon);
      focusMapOnLocation(lat, lng, result.display_name);
      setSearchQuery(result.display_name || '');
      setSearchError('');
    },
    [focusMapOnLocation]
  );

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !mapReady) return;

    existingLayersRef.current.forEach((layer) => map.removeLayer(layer));
    existingLayersRef.current = [];

    existingGeofences.forEach((geofence) => {
      const paths = getGeofencePaths(geofence);
      const latLngs = paths
        .filter(
          (point) =>
            point &&
            Number.isFinite(Number(point.latitude ?? point.lat)) &&
            Number.isFinite(Number(point.longitude ?? point.lng))
        )
        .map((point) => [
          Number(point.latitude ?? point.lat),
          Number(point.longitude ?? point.lng),
        ]);

      if (latLngs.length < 3) return;

      const layer = L.polygon(latLngs, {
        color: '#9E9E9E',
        weight: 1,
        fillColor: '#BDBDBD',
        fillOpacity: 0.15,
      }).addTo(map);

      existingLayersRef.current.push(layer);
    });
  }, [existingGeofences, mapReady]);

  useEffect(() => {
    if (!initialGeofence || !mapInstanceRef.current) return;

    const paths = getGeofencePaths(initialGeofence);
    const nextVertices = paths
      .slice(0, -1)
      .map((point) => ({
        lat: Number(point.latitude ?? point.lat),
        lng: Number(point.longitude ?? point.lng),
      }))
      .filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lng));

    if (nextVertices.length >= 3) {
      setGeofenceName(initialGeofence.name || '');
      setGeofenceDescription(initialGeofence.description || '');
      setIsDrawing(false);
      syncPolygonState(nextVertices, true);
      mapInstanceRef.current.fitBounds(
        L.polygon(nextVertices.map((point) => [point.lat, point.lng])).getBounds()
      );
    }
  }, [initialGeofence, syncPolygonState]);

  useEffect(() => {
    if (!showNameField || !validateName || !geofenceName.trim()) {
      setNameError('');
      return;
    }

    const duplicate = existingGeofences.find(
      (geofence) =>
        geofence.name?.toLowerCase() === geofenceName.trim().toLowerCase() &&
        geofence.id !== initialGeofence?.id
    );

    setNameError(duplicate ? 'A geofence with this name already exists' : '');
  }, [existingGeofences, geofenceName, initialGeofence, showNameField, validateName]);

  const validateGeofence = useCallback(() => {
    setNameError('');
    setErrorMessage('');

    if (showNameField && validateName && !geofenceName.trim()) {
      setNameError('Please enter a geofence name');
      return false;
    }

    if (drawnPolygon.length === 0) {
      setErrorMessage('Please draw and finish a polygon first');
      return false;
    }

    if (customValidation) {
      const customError = customValidation(geofenceName, drawnPolygon);
      if (customError) {
        setErrorMessage(customError);
        return false;
      }
    }

    return true;
  }, [
    customValidation,
    drawnPolygon,
    geofenceName,
    showNameField,
    validateName,
  ]);

  const handleSaveGeofence = useCallback(() => {
    if (!validateGeofence()) return;

    const geofence = {
      ...(initialGeofence?.id && { id: initialGeofence.id }),
      name: geofenceName.trim(),
      geofenceType: 'polygon',
      description: geofenceDescription.trim() || '',
      radius: 0,
      geofencePoints: drawnPolygon,
    };

    if (!onGeofenceCreate) return;

    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    const result = onGeofenceCreate(geofence);

    if (result && typeof result.then === 'function') {
      result
        .then(() => {
          setIsSaving(false);
          setSuccessMessage(`Geofence "${geofenceName}" saved successfully!`);
          if (!initialGeofence) {
            window.setTimeout(() => handleClearPolygon(), 2000);
          }
        })
        .catch((error) => {
          setIsSaving(false);
          setErrorMessage(error.message || 'Failed to save geofence');
        });
      return;
    }

    setIsSaving(false);
    setSuccessMessage(`Geofence "${geofenceName}" saved successfully!`);
  }, [
    drawnPolygon,
    geofenceDescription,
    geofenceName,
    handleClearPolygon,
    initialGeofence,
    onGeofenceCreate,
    validateGeofence,
  ]);

  return (
    <Box
      sx={{
        border: '1px solid #e0e0e0',
        borderRadius: 1,
        p: 2,
        mt: 2,
        ...containerStyle,
      }}
    >
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>

      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
        Using OpenStreetMap (free). Click the map to place polygon points, then finish and save.
      </Typography>

      <Box display="flex" gap={2} sx={{ height: mapHeight }}>
        <Box
          sx={{
            flex: `0 0 ${controlPanelWidth}`,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box mb={2}>
            <Autocomplete
              freeSolo
              fullWidth
              options={searchResults}
              filterOptions={(options) => options}
              getOptionLabel={(option) =>
                typeof option === 'string' ? option : option.display_name || ''
              }
              isOptionEqualToValue={(option, value) =>
                option.place_id === value.place_id
              }
              inputValue={searchQuery}
              onInputChange={(_event, value, reason) => {
                if (reason === 'input' || reason === 'clear') {
                  setSearchQuery(value);
                  runLocationSearch(value);
                }
              }}
              onChange={(_event, value) => {
                if (value && typeof value === 'object') {
                  handleSearchSelect(value);
                }
              }}
              loading={searchLoading}
              noOptionsText={
                searchQuery.trim().length >= 3
                  ? searchError || 'No locations found'
                  : 'Type at least 3 characters'
              }
              slotProps={{
                popper: {
                  sx: { zIndex: (theme) => theme.zIndex.modal + 2 },
                },
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Search location"
                  placeholder="Search by place or address"
                  size="small"
                  error={Boolean(searchError)}
                  helperText={
                    searchError ||
                    'Search a place, then draw the geofence on the map.'
                  }
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {searchLoading ? (
                          <CircularProgress color="inherit" size={18} />
                        ) : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
              renderOption={(props, option) => (
                <Box component="li" {...props} key={option.place_id}>
                  <Typography variant="body2">{option.display_name}</Typography>
                </Box>
              )}
            />
          </Box>

          {showNameField && (
            <Box mb={2}>
              <TextField
                fullWidth
                label="Geofence Name"
                value={geofenceName}
                onChange={(event) => setGeofenceName(event.target.value)}
                placeholder="Enter geofence name"
                size="small"
                error={Boolean(nameError)}
                helperText={nameError}
              />
            </Box>
          )}

          <Box mb={2}>
            <TextField
              fullWidth
              label="Description"
              value={geofenceDescription}
              onChange={(event) => setGeofenceDescription(event.target.value)}
              placeholder="Enter geofence description"
              size="small"
            />
          </Box>

          {showInstructions && (
            <Typography variant="body2" color="textSecondary" mb={2}>
              Click on the map to add polygon points. Use &quot;Finish polygon&quot; when you
              have at least 3 points, then save.
            </Typography>
          )}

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

          {vertices.length > 0 && (
            <Typography variant="body2" color="success.main" mb={2}>
              {isDrawing
                ? `${vertices.length} point${vertices.length !== 1 ? 's' : ''} placed`
                : `Polygon ready with ${Math.max(vertices.length, 0)} points`}
            </Typography>
          )}

          <Box display="flex" flexDirection="column" gap={2} mt="auto">
            {isDrawing && (
              <Button
                variant="outlined"
                onClick={handleFinishPolygon}
                disabled={vertices.length < 3}
                fullWidth
              >
                Finish Polygon
              </Button>
            )}

            {onGeofenceCreate && (
              <Button
                variant="contained"
                color="primary"
                onClick={handleSaveGeofence}
                disabled={
                  isSaving ||
                  drawnPolygon.length === 0 ||
                  (showNameField && validateName && !geofenceName.trim())
                }
                fullWidth
                startIcon={
                  isSaving ? <CircularProgress size={20} color="inherit" /> : null
                }
              >
                {isSaving ? 'Saving...' : 'Save Geofence'}
              </Button>
            )}

            <Button
              variant="outlined"
              onClick={handleClearPolygon}
              disabled={vertices.length === 0}
              fullWidth
            >
              Clear Polygon
            </Button>
          </Box>
        </Box>

        <Box sx={{ flex: 1, minHeight: mapHeight }}>
          <Box
            ref={mapRef}
            sx={{
              width: '100%',
              height: '100%',
              minHeight: mapHeight,
              border: '1px solid #e0e0e0',
              borderRadius: 1,
            }}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default OpenStreetMapGeofenceDrawer;
