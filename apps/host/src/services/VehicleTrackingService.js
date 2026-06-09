import { adminApiClient, coreApiClient } from '@tms/shared';
import vehicleTrackingMock from './mockResponses/vehicleTrackingData.json';

const USE_MOCK = import.meta.env.VITE_VEHICLE_TRACKING_USE_MOCK === 'true';
export const LIVE_LOCATION_POLL_MS = Number(import.meta.env.VITE_VEHICLE_LIVE_POLL_MS) || 20000;
export const FLEET_STATUS_POLL_MS = Number(import.meta.env.VITE_VEHICLE_FLEET_STATUS_POLL_MS) || 30000;

const formatJobDate = (date = new Date()) => {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const getOrderPackages = (order) => {
  const raw =
    order.packageDTOS ||
    order.packageDefinitionDTO ||
    order.packageDefinitionDTOS ||
    order.packageDefinitions ||
    [];
  if (Array.isArray(raw)) {
    return raw;
  }
  return raw ? [raw] : [];
};

const mapTransportItemToTracking = (item, orderId, index) => ({
  itemId: item.id || item.productId || `${orderId}-item-${index}`,
  name:
    item.productName ||
    item.product?.name ||
    item.itemName ||
    item.name ||
    'Item',
  quantity: item.totalItemQty ?? item.quantity ?? item.qty ?? 0,
  unit: item.uomName || item.uomCode || item.uom || item.unit || '',
  weightKg: item.totalWeight ?? item.weightKg ?? item.weight ?? null,
});

export const mapTransportOrderToTrackingOrder = (order) => {
  const transportItems = [];

  getOrderPackages(order).forEach((pkg) => {
    const items = pkg.transportItemDTOS || pkg.transportItemCreateDTOS || [];
    items.forEach((item, index) => {
      transportItems.push(mapTransportItemToTracking(item, order.id, index));
    });
  });

  const deliveryDate =
    order.earliestDeliveryDate || order.deliveryDateFrom || order.deliveryDate;

  return {
    orderId: order.id,
    orderNumber: order.orderNumber || order.orderNo || String(order.id),
    status: order.orderStatus || order.status || 'UNKNOWN',
    priority: order.priority || order.orderPriority || 'MEDIUM',
    customerName: order.customerName || '-',
    branchName: order.branchName || order.deliveryLocationName || '-',
    pickupAddress:
      order.pickupAddress ||
      order.startLocation ||
      order.warehouseName ||
      order.pickupLocationName ||
      '-',
    deliveryAddress:
      order.deliveryAddress ||
      order.branchAddress ||
      order.deliveryLocationName ||
      order.branchName ||
      '-',
    scheduledDelivery: deliveryDate || null,
    eta: deliveryDate
      ? new Date(deliveryDate).toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })
      : '-',
    transportItems,
    routeName: order.routeName,
  };
};

export const mapTransportJobsToVehicleOrders = (jobs = []) => {
  const seen = new Set();
  const orders = [];

  jobs.forEach((job) => {
    (job.transportOrders || []).forEach((order) => {
      const key = order.id ?? order.orderNumber;
      if (key != null && seen.has(key)) {
        return;
      }
      if (key != null) {
        seen.add(key);
      }
      orders.push(mapTransportOrderToTrackingOrder(order));
    });
  });

  return orders;
};

export const summarizeOrdersByStatus = (orders = []) => {
  const byStatus = orders.reduce((acc, order) => {
    const key = String(order.status || 'UNKNOWN').toUpperCase();
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return {
    total: orders.length,
    byStatus,
  };
};

const resolveVehicleFilterId = (vehicle) => {
  const id = vehicle?.id;
  if (id == null || id === '') {
    return null;
  }
  return String(id);
};

/**
 * Fetch transport job(s) and nested orders for one vehicle (selected vehicle only).
 * Uses POST /transport-jobs/filter — same API as Job Tracking.
 */
export const getVehicleTransportJobDetails = async (vehicle, jobDate = new Date()) => {
  const vehicleId = resolveVehicleFilterId(vehicle);
  if (!vehicleId) {
    return { jobs: [], orders: [], routeName: null, jobStatus: null, driverName: null };
  }

  if (USE_MOCK) {
    const mockVehicle = vehicleTrackingMock.vehicles.find(
      (entry) => String(entry.id) === vehicleId
    );
    return {
      jobs: [],
      orders: mockVehicle?.orders || [],
      routeName: mockVehicle?.orders?.[0]?.routeName || null,
      jobStatus: null,
      driverName: mockVehicle?.driver?.name || null,
    };
  }

  const body = {
    filterFields: [
      { key: 'jobDate', keyValue: formatJobDate(jobDate) },
      { key: 'vehicleId', keyValue: vehicleId },
    ],
    page: 0,
    size: 20,
    sort: 'id,desc',
  };

  const response = await coreApiClient.post('/transport-jobs/filter', body);
  const jobs = Array.isArray(response.data) ? response.data : response.data?.content || [];
  const primaryJob = jobs[0] || null;

  return {
    jobs,
    orders: mapTransportJobsToVehicleOrders(jobs),
    routeName: primaryJob?.routeName || null,
    jobStatus: primaryJob?.transportJobStatus || null,
    driverName: primaryJob?.driverName || null,
  };
};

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
