import { adminApiClient, getPaginatedContent } from '@tms/shared';

const PAGE_SIZE = 200;

export const getBranchGeofenceId = (branch = {}) => {
  const raw =
    branch.geofenceId ??
    branch.address?.geofenceId ??
    branch.addressDTO?.geofenceId ??
    null;

  if (raw == null || raw === '') return null;
  const numeric = Number(raw);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null;
};

export const getBranchGeofenceName = (branch = {}) => {
  const name =
    branch.geofenceName ??
    branch.address?.geofenceName ??
    branch.addressDTO?.geofenceName ??
    '';

  return name?.toString().trim() || '';
};

export const normalizeBranchRow = (branch = {}) => ({
  ...branch,
  id: branch.id ?? branch.branchId,
  branchName: branch.branchName || branch.name || branch.locationName || '—',
  branchCode: branch.branchCode || branch.code || '',
  city: branch.city || branch.locationCity || branch.address?.city || '',
  phoneNumber:
    branch.phoneNumber ||
    branch.primaryPhoneNumber ||
    branch.contactNumber ||
    '',
  geofenceId: getBranchGeofenceId(branch),
  geofenceName: getBranchGeofenceName(branch),
  hasGeofence: Boolean(getBranchGeofenceId(branch)),
});

const normalizeBranchPage = (data) => {
  if (data?.customerBranchLocationDTOs) {
    const wrapper = data.customerBranchLocationDTOs;
    return {
      content: (wrapper.content || []).map(normalizeBranchRow),
      last: wrapper.last ?? true,
    };
  }

  if (Array.isArray(data)) {
    return {
      content: data.map(normalizeBranchRow),
      last: true,
    };
  }

  const page = getPaginatedContent({ data: data || {} });
  return {
    content: (page.content || []).map(normalizeBranchRow),
    last: page.last ?? true,
  };
};

/** Fetch all branch locations (paginated API, aggregated client-side). */
export const fetchAllBranchLocations = async (params = {}) => {
  const branches = [];
  let page = 0;
  let last = false;

  while (!last && page < 50) {
    const response = await adminApiClient.get('/branch-location', {
      params: {
        page,
        size: PAGE_SIZE,
        sort: 'branchName,asc',
        ...params,
      },
    });

    const normalized = normalizeBranchPage(response.data);
    branches.push(...normalized.content);
    last = normalized.last || normalized.content.length < PAGE_SIZE;
    page += 1;
  }

  return branches.sort((a, b) =>
    (a.branchName || '').localeCompare(b.branchName || '', undefined, {
      sensitivity: 'base',
    })
  );
};

export const partitionBranchesByGeofence = (branches = []) => {
  const withoutGeofence = branches.filter((branch) => !branch.hasGeofence);
  const withGeofence = branches.filter((branch) => branch.hasGeofence);
  return { withoutGeofence, withGeofence, all: branches };
};

export const normalizeGeofenceRow = (geofence = {}) => ({
  id: geofence.id ?? geofence.geofenceId,
  name: geofence.name || geofence.geofenceName || '—',
  type: geofence.type || geofence.geofenceType || '—',
  description: geofence.description || '',
  customerId: geofence.customerId ?? null,
});

const normalizeGeofencePage = (data) => {
  if (Array.isArray(data)) {
    return {
      content: data.map(normalizeGeofenceRow),
      last: true,
    };
  }

  if (data?.content) {
    return {
      content: (data.content || []).map(normalizeGeofenceRow),
      last: data.last ?? true,
    };
  }

  const page = getPaginatedContent({ data: data || {} });
  return {
    content: (page.content || []).map(normalizeGeofenceRow),
    last: page.last ?? true,
  };
};

const sortGeofencesByName = (geofences = []) =>
  [...geofences].sort((a, b) =>
    (a.name || '').localeCompare(b.name || '', undefined, {
      sensitivity: 'base',
    })
  );

/** Fetch all geofences — prefers dedicated `/geo-fences/all`, falls back to paginated list. */
export const fetchAllGeofences = async (params = {}) => {
  try {
    const response = await adminApiClient.get('/geo-fences/all', {
      params: {
        sort: 'name,asc',
        ...params,
      },
    });

    const normalized = normalizeGeofencePage(response.data);
    if (normalized.content.length > 0 || normalized.last) {
      return sortGeofencesByName(normalized.content);
    }
  } catch (error) {
    if (error?.response?.status && error.response.status !== 404) {
      console.warn(
        'geo-fences/all unavailable, falling back to paginated geo-fences list',
        error
      );
    }
  }

  const geofences = [];
  let page = 0;
  let last = false;

  while (!last && page < 50) {
    const response = await adminApiClient.get('/geo-fences/', {
      params: {
        page,
        size: PAGE_SIZE,
        sort: 'name,asc',
        ...params,
      },
    });

    const normalized = normalizeGeofencePage(response.data);
    geofences.push(...normalized.content);
    last = normalized.last || normalized.content.length < PAGE_SIZE;
    page += 1;
  }

  return sortGeofencesByName(geofences);
};
