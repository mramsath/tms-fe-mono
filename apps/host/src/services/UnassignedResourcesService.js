import { adminApiClient, coreApiClient, getPaginatedContent } from '@tms/shared';

const formatDateForAPI = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const normalizeList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  return [];
};

const fetchPaginatedPage = async (path, params = {}) => {
  const response = await adminApiClient.get(path, { params });
  return getPaginatedContent(response);
};

const extractJobShiftTimes = (job = {}) => {
  const times = new Set();
  const add = (value) => {
    if (value == null || value === '') return;
    const normalized = String(value).trim().toUpperCase();
    if (normalized && normalized !== 'N/A') times.add(normalized);
  };

  add(job.routeScheduleTime);
  (job.transportOrders || []).forEach((order) => add(order.routeScheduleTime));

  return [...times];
};

const fetchShiftTimesByVehicleId = async (date) => {
  const body = {
    filterFields: [{ key: 'jobDate', keyValue: formatDateForAPI(date) }],
    page: 0,
    size: 500,
    sort: 'id,asc',
  };

  try {
    const response = await coreApiClient.post('/transport-jobs/filter', body);
    const jobs = Array.isArray(response.data)
      ? response.data
      : response.data?.content || [];
    const shiftMap = new Map();

    jobs.forEach((job) => {
      const vehicleId = job.vehicleId;
      if (vehicleId == null) return;

      if (!shiftMap.has(vehicleId)) {
        shiftMap.set(vehicleId, new Set());
      }

      extractJobShiftTimes(job).forEach((shift) =>
        shiftMap.get(vehicleId).add(shift)
      );
    });

    return shiftMap;
  } catch {
    return new Map();
  }
};

const enrichVehiclesWithShiftTimes = (vehicles, shiftMap) =>
  vehicles.map((vehicle) => {
    const shifts = shiftMap.get(vehicle.id);
    if (!shifts?.size) return vehicle;

    return {
      ...vehicle,
      routeScheduleTimes: [...shifts],
    };
  });

export const formatDriverDisplayName = (driver = {}) => {
  if (driver.name || driver.driverName) {
    return (driver.name || driver.driverName).toString().trim();
  }
  const parts = [driver.firstName, driver.lastName]
    .filter((part) => part != null && String(part).trim() !== '')
    .map((part) => String(part).trim());
  return parts.join(' ') || '—';
};

export const getUnassignedBranches = async () => {
  const response = await adminApiClient.get(
    '/branch-location/unassigned-to-route'
  );
  const list = normalizeList(response.data);
  return [...list].sort((a, b) =>
    (a.branchName || a.name || '').localeCompare(
      b.branchName || b.name || '',
      undefined,
      { sensitivity: 'base' }
    )
  );
};

/** Active vehicles with no transport job on the given date (defaults to today). */
export const getUnassignedVehiclesForDate = async (
  date = new Date(),
  { page = 0, size = 20 } = {}
) =>
  fetchPaginatedPage('/vehicles/unassigned-from-jobs', {
    date: formatDateForAPI(date),
    routeScheduleTime: 'ALL',
    page,
    size,
  });

/** Active vehicles on a transport job for the given date (defaults to today). */
export const getAssignedVehiclesForDate = async (
  date = new Date(),
  { page = 0, size = 20 } = {}
) => {
  const [pageResult, shiftMap] = await Promise.all([
    fetchPaginatedPage('/vehicles/assigned-to-jobs', {
      date: formatDateForAPI(date),
      routeScheduleTime: 'ALL',
      page,
      size,
    }),
    fetchShiftTimesByVehicleId(date),
  ]);

  return {
    ...pageResult,
    content: enrichVehiclesWithShiftTimes(pageResult.content, shiftMap),
  };
};

/** Active drivers not paired with any vehicle. */
export const getUnassignedDrivers = async ({ page = 0, size = 20 } = {}) =>
  fetchPaginatedPage('/drivers/unassigned', { page, size });

export const formatVehicleDisplayName = (vehicle = {}) => {
  const registration =
    vehicle.registrationPlate ||
    vehicle.registrationNo ||
    vehicle.plateNumber ||
    '';
  const name = vehicle.name || vehicle.vehicleName || '';

  if (registration && name) {
    return `${registration} · ${name}`;
  }

  return registration || name || '—';
};

export const vehicleHasAssignedDriver = (vehicle = {}) =>
  Boolean(vehicle.driverDTO?.id || vehicle.driverId);

/** Active vehicles not paired with any driver. */
export const getUnassignedVehicles = async ({ page = 0, size = 5000 } = {}) => {
  try {
    return await fetchPaginatedPage('/vehicles/unassigned', { page, size });
  } catch (error) {
    console.warn('Falling back to filtering vehicles without drivers:', error);
    const result = await fetchPaginatedPage('/vehicles', {
      page,
      size,
      sort: 'registrationPlate,asc',
    });
    const content = (result.content || []).filter(
      (vehicle) => !vehicleHasAssignedDriver(vehicle)
    );

    return {
      ...result,
      content,
      totalElements: content.length,
      numberOfElements: content.length,
    };
  }
};

/** Same API as the Vehicles page driver assignment modal. */
export const assignDriverToVehicle = async (vehicleId, driverId) => {
  const response = await adminApiClient.put(
    `/vehicles/${vehicleId}/assign-driver/${driverId}/assign/true`
  );
  return response.data;
};

/** Drivers that do not have a linked Keycloak / system user account. */
export const getDriversWithoutUserAccounts = async (
  tenantId,
  { page = 0, size = 5000 } = {}
) => {
  if (tenantId == null) {
    return { content: [], totalElements: 0, first: true, last: true, empty: true };
  }

  const response = await adminApiClient.get('/drivers/without-user-accounts', {
    params: { tenantId, page, size },
  });
  return getPaginatedContent(response);
};

/** All active drivers (includes vehicle assignment when paired). */
export const getAllDriversPaginated = async ({ page = 0, size = 20 } = {}) =>
  fetchPaginatedPage('/drivers', { page, size, sort: 'firstName,asc' });

/** Drivers paired with a vehicle. */
export const getAssignedDrivers = async ({ page = 0, size = 20 } = {}) =>
  fetchPaginatedPage('/drivers/assigned', { page, size });

export const getDriverAssignedVehicle = (driver = {}) => {
  const vehicle = driver.vehicleDTO || driver.vehicle || driver.assignedVehicle;
  if (!vehicle) return null;

  const registration =
    vehicle.registrationPlate ||
    vehicle.registrationNo ||
    vehicle.plateNumber ||
    driver.vehicleRegistrationPlate ||
    '';

  const label =
    registration ||
    vehicle.name ||
    vehicle.vehicleName ||
    'Vehicle';

  return { registration: registration.trim(), label };
};

export const getVehicleShiftTimes = (vehicle = {}) => {
  const times = new Set();
  const add = (value) => {
    if (value == null || value === '') return;
    const normalized = String(value).trim().toUpperCase();
    if (normalized && normalized !== 'N/A') times.add(normalized);
  };

  add(vehicle.routeScheduleTime);
  if (Array.isArray(vehicle.routeScheduleTimes)) {
    vehicle.routeScheduleTimes.forEach(add);
  }
  if (Array.isArray(vehicle.assignedShifts)) {
    vehicle.assignedShifts.forEach(add);
  }
  if (Array.isArray(vehicle.shifts)) {
    vehicle.shifts.forEach((shift) =>
      add(typeof shift === 'string' ? shift : shift?.routeScheduleTime || shift?.name)
    );
  }
  if (vehicle.transportJobDTO?.routeScheduleTime) {
    add(vehicle.transportJobDTO.routeScheduleTime);
  }
  if (Array.isArray(vehicle.transportJobDTOs)) {
    vehicle.transportJobDTOs.forEach((job) => add(job.routeScheduleTime));
  }
  if (Array.isArray(vehicle.transportJobs)) {
    vehicle.transportJobs.forEach((job) => add(job.routeScheduleTime));
  }

  return [...times];
};

/** @deprecated Use getUnassignedDrivers — drivers are vehicle-paired, not date-based. */
export const getUnassignedDriversForDate = getUnassignedDrivers;
