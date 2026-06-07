import { coreApiClient } from '@tms/shared';
import wialonMonitoringMock from './mockResponses/wialonMonitoringData.json';

const USE_MOCK = true;

/**
 * Wialon Vehicle Monitoring Service
 *
 * Set USE_MOCK = false when backend is ready:
 *   GET /dashboard/wialon-monitoring
 *   GET /dashboard/wialon-monitoring/{unitId}
 *   GET /dashboard/wialon-monitoring/alerts
 */

export const getWialonMonitoringData = async (params = {}) => {
  try {
    if (!USE_MOCK) {
      const response = await coreApiClient.get('/dashboard/wialon-monitoring', { params });
      return response.data;
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          ...wialonMonitoringMock,
          lastUpdated: new Date().toISOString(),
        });
      }, 400);
    });
  } catch (error) {
    console.error('Error fetching Wialon monitoring data:', error);
    throw error;
  }
};

export const getWialonUnitById = async (unitId) => {
  try {
    if (!USE_MOCK) {
      const response = await coreApiClient.get(`/dashboard/wialon-monitoring/${unitId}`);
      return response.data;
    }

    const vehicle = wialonMonitoringMock.vehicles.find((v) => v.id === unitId);
    if (!vehicle) throw new Error(`Unit ${unitId} not found`);

    return new Promise((resolve) => {
      setTimeout(() => resolve({ success: true, vehicle }), 200);
    });
  } catch (error) {
    console.error(`Error fetching Wialon unit ${unitId}:`, error);
    throw error;
  }
};

export const getWialonAlerts = async (params = {}) => {
  try {
    if (!USE_MOCK) {
      const response = await coreApiClient.get('/dashboard/wialon-monitoring/alerts', { params });
      return response.data;
    }

    const alerts = wialonMonitoringMock.vehicles.flatMap((v) =>
      (v.alerts || []).map((a) => ({
        ...a,
        unitId: v.id,
        unitName: v.unitName,
        registrationPlate: v.registrationPlate,
      }))
    );

    return new Promise((resolve) => {
      setTimeout(() => resolve({ success: true, alerts, total: alerts.length }), 300);
    });
  } catch (error) {
    console.error('Error fetching Wialon alerts:', error);
    throw error;
  }
};
