import { adminApiClient } from '@tms/shared';
import vehicleTrackingMock from './mockResponses/vehicleTrackingData.json';

const USE_MOCK = import.meta.env.VITE_VEHICLE_TRACKING_USE_MOCK === 'true';
export const LIVE_LOCATION_POLL_MS = Number(import.meta.env.VITE_VEHICLE_LIVE_POLL_MS) || 20000;
export const FLEET_STATUS_POLL_MS = Number(import.meta.env.VITE_VEHICLE_FLEET_STATUS_POLL_MS) || 30000;

const mapVehicleDtoToTracking = (vehicle) => ({
  id: vehicle.id,
  registrationPlate: vehicle.plateNumber || vehicle.registrationPlate || `Vehicle ${vehicle.id}`,
  name: vehicle.name || vehicle.plateNumber || vehicle.registrationPlate || `Vehicle ${vehicle.id}`,
  vehicleType: vehicle.vehicleType || vehicle.category || 'VEHICLE',
  status: vehicle.syncedWithWialon ? 'OFFLINE' : 'OFFLINE',
  gps: null,
  driver: vehicle.driverDTO
    ? {
        id: vehicle.driverDTO.id,
        name: [vehicle.driverDTO.firstName, vehicle.driverDTO.lastName].filter(Boolean).join(' '),
        phone: vehicle.driverDTO.primaryPhoneNumber,
      }
    : null,
  orders: [],
  wialonUnitId: vehicle.wialonUnitId,
  syncedWithWialon: Boolean(vehicle.syncedWithWialon),
});

export const mapLiveLocationToGps = (location) => ({
  latitude: location.latitude,
  longitude: location.longitude,
  speed: location.speedKmh ?? 0,
  heading: location.heading ?? 0,
  lastUpdated: location.lastUpdated || new Date().toISOString(),
});

export const deriveTrackingStatus = (gps, syncedWithWialon = true) => {
  if (!gps) {
    return syncedWithWialon ? 'OFFLINE' : 'OFFLINE';
  }
  return (gps.speed ?? 0) > 0 ? 'IN_TRANSIT' : 'IDLE';
};

/**
 * Poll this only while a vehicle is selected on Vehicle Tracking.
 * Backend calls Wialon (not the browser).
 */
export const getVehicleLiveLocation = async (vehicleId) => {
  const response = await adminApiClient.get(`/vehicles/${vehicleId}/live-location`);
  return response.data;
};

/**
 * Poll fleet-wide engine status (idle / in transit / offline) without GPS coordinates.
 * Runs in the background even when no vehicle is selected.
 */
export const getFleetTrackingStatus = async () => {
  if (USE_MOCK) {
    const data = await getVehicleTrackingData();
    return {
      lastUpdated: new Date().toISOString(),
      vehicles: (data.vehicles || []).map((vehicle) => ({
        vehicleId: vehicle.id,
        status: vehicle.status,
        speedKmh: vehicle.gps?.speed ?? 0,
        lastUpdated: vehicle.gps?.lastUpdated || data.lastUpdated,
      })),
    };
  }

  const response = await adminApiClient.get('/vehicles/fleet-tracking-status');
  return response.data;
};

export const mergeFleetStatusIntoVehicles = (vehicles, fleetStatuses = [], selectedVehicleId = null) => {
  if (!fleetStatuses.length) {
    return vehicles;
  }

  const statusByVehicleId = new Map(
    fleetStatuses.map((entry) => [entry.vehicleId, entry])
  );

  return vehicles.map((vehicle) => {
    if (selectedVehicleId != null && vehicle.id === selectedVehicleId) {
      return vehicle;
    }

    const fleetEntry = statusByVehicleId.get(vehicle.id);
    if (!fleetEntry?.status) {
      return vehicle;
    }

    return {
      ...vehicle,
      status: fleetEntry.status,
    };
  });
};

/**
 * Fetch live GPS for all Wialon-synced vehicles (parallel, failures ignored per vehicle).
 */
export const hydrateFleetGpsLocations = async (vehicles = []) => {
  if (USE_MOCK) {
    return vehicles;
  }

  const trackable = vehicles.filter((vehicle) => vehicle.syncedWithWialon);
  if (!trackable.length) {
    return vehicles;
  }

  const results = await Promise.allSettled(
    trackable.map(async (vehicle) => {
      const location = await getVehicleLiveLocation(vehicle.id);
      return {
        vehicleId: vehicle.id,
        gps: mapLiveLocationToGps(location),
      };
    })
  );

  const gpsByVehicleId = new Map();
  results.forEach((result) => {
    if (result.status === 'fulfilled' && result.value?.gps) {
      gpsByVehicleId.set(result.value.vehicleId, result.value.gps);
    }
  });

  if (!gpsByVehicleId.size) {
    return vehicles;
  }

  return vehicles.map((vehicle) => {
    const gps = gpsByVehicleId.get(vehicle.id);
    if (!gps) {
      return vehicle;
    }

    return {
      ...vehicle,
      gps,
    };
  });
};

export const getVehicleTrackingData = async (params = {}) => {
  try {
    if (!USE_MOCK) {
      const response = await adminApiClient.get('/vehicles', {
        params: { sort: 'id,asc', ...params },
      });
      const list = Array.isArray(response.data?.content)
        ? response.data.content
        : response.data;
      return {
        success: true,
        lastUpdated: new Date().toISOString(),
        vehicles: (list || []).map(mapVehicleDtoToTracking),
      };
    }

    console.log('[VehicleTracking] Using mock GPS data. Params:', params);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          ...vehicleTrackingMock,
          lastUpdated: new Date().toISOString(),
        });
      }, 400);
    });
  } catch (error) {
    console.error('Error fetching vehicle tracking data:', error);
    throw error;
  }
};

export const getVehicleTrackingById = async (vehicleId) => {
  try {
    if (!USE_MOCK) {
      const response = await adminApiClient.get(`/vehicles/${vehicleId}`);
      return { success: true, vehicle: mapVehicleDtoToTracking(response.data) };
    }

    const vehicle = vehicleTrackingMock.vehicles.find((v) => v.id === vehicleId);
    if (!vehicle) {
      throw new Error(`Vehicle ${vehicleId} not found`);
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true, vehicle });
      }, 200);
    });
  } catch (error) {
    console.error(`Error fetching vehicle ${vehicleId}:`, error);
    throw error;
  }
};
