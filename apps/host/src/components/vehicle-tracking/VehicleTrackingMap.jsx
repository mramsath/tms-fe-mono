import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Box, Typography, Chip, CircularProgress, Alert } from '@mui/material';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';
import GpsNotFixedIcon from '@mui/icons-material/GpsNotFixed';
import { getTenantColors } from '@tms/shared';
import { getStatusColorForTenant } from './vehicleTrackingTheme';

const STATUS_LABELS = {
  IN_TRANSIT: 'In Transit',
  IDLE: 'Idle',
  OFFLINE: 'Offline',
};

/** @deprecated use getStatusColorForTenant with tenant colors */
const STATUS_COLORS = {
  IN_TRANSIT: '#2e7d32',
  IDLE: '#ed6c02',
  OFFLINE: '#9e9e9e',
};

const createVehicleIcon = (status, isSelected, tenantColors = {}) => {
  const tenantPrimary = tenantColors.primary || '#2e7d32';
  const tenantDark = tenantColors.primaryDark || tenantPrimary;
  const color = getStatusColorForTenant(status, tenantColors);
  const size = isSelected ? 36 : 28;
  const border = isSelected ? `3px solid ${tenantDark}` : '2px solid #fff';

  return L.divIcon({
    className: 'vehicle-tracking-marker',
    html: `<div style="
      width:${size}px;height:${size}px;
      background:${isSelected ? tenantPrimary : color};
      border:${border};
      border-radius:50%;
      box-shadow:0 2px 6px rgba(0,0,0,0.35);
      display:flex;align-items:center;justify-content:center;
      font-size:${isSelected ? 16 : 13}px;
    ">🚛</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
};

const FitBounds = ({ vehicles, enabled, fitTriggerKey }) => {
  const map = useMap();

  useEffect(() => {
    if (!enabled) return;

    const positions = vehicles
      .filter((v) => v.gps?.latitude != null && v.gps?.longitude != null)
      .map((v) => [v.gps.latitude, v.gps.longitude]);

    if (positions.length === 0) return;
    if (positions.length === 1) {
      map.setView(positions[0], 14, { animate: true });
      return;
    }
    map.fitBounds(L.latLngBounds(positions), { padding: [48, 48], maxZoom: 14, animate: true });
  }, [map, vehicles, fitTriggerKey, enabled]);

  return null;
};

const PanToVehicle = ({ vehicle, zoomTriggerKey, zoomLevel = 17 }) => {
  const map = useMap();
  const lastZoomKeyRef = useRef(null);

  useEffect(() => {
    if (!vehicle?.id || zoomTriggerKey == null) {
      return;
    }
    if (vehicle.gps?.latitude == null || vehicle.gps?.longitude == null) {
      return;
    }

    const zoomKey = `${zoomTriggerKey}:${vehicle.gps.latitude}:${vehicle.gps.longitude}`;
    if (lastZoomKeyRef.current === zoomKey) {
      return;
    }

    lastZoomKeyRef.current = zoomKey;
    map.setView([vehicle.gps.latitude, vehicle.gps.longitude], zoomLevel, { animate: true });
  }, [vehicle?.id, vehicle?.gps?.latitude, vehicle?.gps?.longitude, zoomTriggerKey, zoomLevel, map]);

  return null;
};

const MapResizeHandler = ({ layoutKey }) => {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize({ animate: true });
    }, 320);
    return () => clearTimeout(timer);
  }, [layoutKey, map]);

  return null;
};

const VehicleTrackingMap = ({
  vehicles = [],
  selectedVehicleId,
  selectedVehicle = null,
  zoomTargetVehicleId = null,
  zoomTriggerKey = 0,
  zoomLevel = 17,
  onVehicleSelect,
  layoutKey,
  fleetRefreshKey = 0,
  statusFilter = null,
  userEmail,
  waitingForGps = false,
  gpsError = null,
}) => {
  const defaultCenter = [6.9271, 79.8612];
  const tenantColors = getTenantColors(userEmail);
  const primaryDark = tenantColors.primaryDark || tenantColors.primary;
  const vehicleLabel =
    selectedVehicle?.registrationPlate || selectedVehicle?.name || 'Selected vehicle';
  const fitTriggerKey = `${fleetRefreshKey}-${statusFilter ?? 'all'}-${vehicles.filter((v) => v.gps).length}`;
  const zoomVehicle = vehicles.find((v) => v.id === zoomTargetVehicleId) || null;
  const shouldFitBounds = !zoomTargetVehicleId;

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        borderRadius: '10px',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <MapContainer
        center={defaultCenter}
        zoom={11}
        style={{ width: '100%', height: '100%' }}
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds
          vehicles={vehicles}
          enabled={shouldFitBounds}
          fitTriggerKey={fitTriggerKey}
        />
        <MapResizeHandler layoutKey={layoutKey} />
        {zoomTargetVehicleId && (
          <PanToVehicle
            vehicle={zoomVehicle}
            zoomTriggerKey={zoomTriggerKey}
            zoomLevel={zoomLevel}
          />
        )}
        {vehicles
          .filter((vehicle) => vehicle.gps?.latitude != null && vehicle.gps?.longitude != null)
          .map((vehicle) => {
          const isSelected = vehicle.id === selectedVehicleId;
          return (
            <Marker
              key={vehicle.id}
              position={[vehicle.gps.latitude, vehicle.gps.longitude]}
              icon={createVehicleIcon(vehicle.status, isSelected, tenantColors)}
              eventHandlers={{
                click: () => onVehicleSelect?.(vehicle.id),
              }}
            >
              <Popup>
                <Box sx={{ minWidth: 180 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#111111' }}>
                    {vehicle.registrationPlate}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ display: 'block', mb: 0.5, color: primaryDark, fontWeight: 600 }}
                  >
                    {vehicle.name}
                  </Typography>
                  <Chip
                    label={STATUS_LABELS[vehicle.status] || vehicle.status}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.65rem',
                      fontWeight: 600,
                      backgroundColor: `${getStatusColorForTenant(vehicle.status, tenantColors)}18`,
                      color: getStatusColorForTenant(vehicle.status, tenantColors),
                    }}
                  />
                  {vehicle.gps?.speed > 0 && (
                    <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: '#111111', fontWeight: 600 }}>
                      Speed: {vehicle.gps.speed} km/h
                    </Typography>
                  )}
                </Box>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {(waitingForGps || gpsError) && selectedVehicleId && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            backgroundColor: waitingForGps ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.35)',
          }}
        >
          <Box
            sx={{
              pointerEvents: 'auto',
              maxWidth: 320,
              mx: 2,
              px: 2.5,
              py: 2,
              borderRadius: '12px',
              border: `1px solid ${tenantColors.borderLight || '#e0e0e0'}`,
              backgroundColor: tenantColors.cardBackground || '#fff',
              boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
              textAlign: 'center',
            }}
          >
            {waitingForGps ? (
              <>
                <CircularProgress size={36} sx={{ color: tenantColors.primary, mb: 1.5 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#111', mb: 0.5 }}>
                  Waiting for GPS…
                </Typography>
                <Typography variant="body2" sx={{ color: primaryDark, fontWeight: 600, mb: 0.5 }}>
                  {vehicleLabel}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                  Fetching live location from Wialon via TMS
                </Typography>
              </>
            ) : (
              <>
                <GpsNotFixedIcon sx={{ fontSize: 36, color: tenantColors.warning || '#ed6c02', mb: 1 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#111', mb: 0.5 }}>
                  GPS unavailable
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                  {gpsError}
                </Typography>
              </>
            )}
          </Box>
        </Box>
      )}

      {selectedVehicleId && !waitingForGps && selectedVehicle?.gps && (
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            px: 1.25,
            py: 0.75,
            borderRadius: '8px',
            backgroundColor: 'rgba(255,255,255,0.92)',
            border: `1px solid ${tenantColors.borderLight || '#e0e0e0'}`,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <GpsFixedIcon sx={{ fontSize: 16, color: tenantColors.primary }} />
          <Typography variant="caption" sx={{ fontWeight: 700, color: '#111' }}>
            Live · {vehicleLabel}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export { STATUS_COLORS, STATUS_LABELS };
export default VehicleTrackingMap;
