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

/** Drivers paired with a vehicle. */
export const getAssignedDrivers = async ({ page = 0, size = 20 } = {}) =>
  fetchPaginatedPage('/drivers/assigned', { page, size });

/** @deprecated Use getUnassignedDrivers — drivers are vehicle-paired, not date-based. */
export const getUnassignedDriversForDate = getUnassignedDrivers;
