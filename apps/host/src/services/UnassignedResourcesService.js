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

const fetchPaginatedList = async (path, params = {}) => {
  const response = await adminApiClient.get(path, {
    params: { page: 0, size: 2000, ...params },
  });
  return normalizeList(getPaginatedContent(response));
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
export const getUnassignedVehiclesForDate = async (date = new Date()) => {
  const list = await fetchPaginatedList('/vehicles/unassigned', {
    date: formatDateForAPI(date),
  });

  return list.sort((a, b) =>
    (a.registrationPlate || a.registrationNo || a.name || '')
      .toString()
      .localeCompare(
        (b.registrationPlate || b.registrationNo || b.name || '').toString(),
        undefined,
        { sensitivity: 'base' }
      )
  );
};

/** Active vehicles on a transport job for the given date (defaults to today). */
export const getAssignedVehiclesForDate = async (date = new Date()) => {
  const list = await fetchPaginatedList('/vehicles/assigned', {
    date: formatDateForAPI(date),
  });

  return list.sort((a, b) =>
    (a.registrationPlate || a.registrationNo || a.name || '')
      .toString()
      .localeCompare(
        (b.registrationPlate || b.registrationNo || b.name || '').toString(),
        undefined,
        { sensitivity: 'base' }
      )
  );
};

/** Active drivers not paired with any vehicle. */
export const getUnassignedDrivers = async () => {
  const list = await fetchPaginatedList('/drivers/unassigned');

  return list.sort((a, b) =>
    (a.name || a.driverName || '')
      .toString()
      .localeCompare(
        (b.name || b.driverName || '').toString(),
        undefined,
        { sensitivity: 'base' }
      )
  );
};

/** Drivers paired with a vehicle. */
export const getAssignedDrivers = async () => {
  const list = await fetchPaginatedList('/drivers/assigned');

  return list.sort((a, b) =>
    (a.name || a.driverName || '')
      .toString()
      .localeCompare(
        (b.name || b.driverName || '').toString(),
        undefined,
        { sensitivity: 'base' }
      )
  );
};

/** @deprecated Use getUnassignedDrivers — drivers are vehicle-paired, not date-based. */
export const getUnassignedDriversForDate = getUnassignedDrivers;
