import { coreApiClient } from '@tms/shared';
import vehicleTrackingMock from './mockResponses/vehicleTrackingData.json';

const USE_MOCK = true;

/**
 * Vehicle Tracking Service
 *
 * Swap USE_MOCK to false and uncomment API calls when the backend GPS endpoint is ready.
 * Expected API contract:
 *   GET /dashboard/vehicle-tracking          → { success, lastUpdated, vehicles[] }
 *   GET /dashboard/vehicle-tracking/:id      → { success, vehicle }
 */

export const getVehicleTrackingData = async (params = {}) => {
  try {
    if (!USE_MOCK) {
      const response = await coreApiClient.get('/dashboard/vehicle-tracking', { params });
      return response.data;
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
      const response = await coreApiClient.get(`/dashboard/vehicle-tracking/${vehicleId}`);
      return response.data;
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
