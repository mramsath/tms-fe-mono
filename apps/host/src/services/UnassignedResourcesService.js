import { adminApiClient, getPaginatedContent } from '@tms/shared';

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
  fetchPaginatedPage('/vehicles/unassigned', {
    date: formatDateForAPI(date),
    page,
    size,
  });

/** Active vehicles on a transport job for the given date (defaults to today). */
export const getAssignedVehiclesForDate = async (
  date = new Date(),
  { page = 0, size = 20 } = {}
) =>
  fetchPaginatedPage('/vehicles/assigned', {
    date: formatDateForAPI(date),
    page,
    size,
  });

/** Active drivers not paired with any vehicle. */
export const getUnassignedDrivers = async ({ page = 0, size = 20 } = {}) =>
  fetchPaginatedPage('/drivers/unassigned', { page, size });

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
