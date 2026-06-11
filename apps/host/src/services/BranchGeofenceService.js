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
  zoneId: geofence.zoneId ?? null,
  resourceId: geofence.resourceId ?? null,
  name: geofence.name || geofence.geofenceName || '—',
  type: geofence.type || geofence.geofenceType || '—',
  description: geofence.description || '',
  radius: geofence.radius ?? null,
  points: geofence.points || geofence.geofencePoints || [],
  lastWialonSync: geofence.lastWialonSync ?? null,
  customerId: geofence.customerId ?? null,
  isUnassigned: geofence.isUnassigned ?? false,
});

const parseGeofenceListResponse = (data) => {
  if (!data) return [];

  if (Array.isArray(data)) {
    return data.map(normalizeGeofenceRow);
  }

  if (Array.isArray(data.unassignedGeofences)) {
    return data.unassignedGeofences.map(normalizeGeofenceRow);
  }

  if (Array.isArray(data.content)) {
    return data.content.map(normalizeGeofenceRow);
  }

  return [];
};

export const getGeofenceCenterPoint = (geofence = {}) => {
  const points = geofence.points || geofence.geofencePoints || [];
  const first = points[0];
  if (!first) return { latitude: 0, longitude: 0 };

  return {
    latitude: first.latitude ?? first.lat ?? 0,
    longitude: first.longitude ?? first.lng ?? 0,
  };
};

export const buildBranchPayloadFromGeofence = (geofence = {}) => {
  const center = getGeofenceCenterPoint(geofence);

  return {
    branchName: geofence.name || `Branch ${geofence.id}`,
    geofenceId: geofence.id,
    addressDTO: {
      latitude: center.latitude,
      longitude: center.longitude,
    },
    primaryContactDTO: {},
  };
};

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

/** GET /geo-fences/unassigned?customerId={id} */
export const fetchUnassignedGeofences = async (customerId, params = {}) => {
  if (!customerId) return [];

  const response = await adminApiClient.get('/geo-fences/unassigned', {
    params: {
      customerId,
      sort: 'name,asc',
      ...params,
    },
  });

  return sortGeofencesByName(parseGeofenceListResponse(response.data));
};

/** GET /geo-fences/sync-from-wialon?customerId={id} */
export const syncGeofencesFromWialon = async (customerId) => {
  const response = await adminApiClient.get('/geo-fences/sync-from-wialon', {
    params: { customerId },
  });

  return parseGeofenceListResponse(response.data);
};

export const createBranchFromGeofence = async (customerId, geofence) => {
  const payload = buildBranchPayloadFromGeofence(geofence);
  const response = await adminApiClient.post(
    `/branch-location/create/${customerId}`,
    payload
  );
  return response.data;
};

export const createGeofenceByCustomerId = async (customerId, geofenceData) => {
  const response = await adminApiClient.post(
    `/geo-fences/create/${customerId}`,
    geofenceData
  );
  return response.data;
};

export const fetchCustomers = async (params = {}) => {
  const response = await adminApiClient.get('/customers', {
    params: {
      page: 0,
      size: 1000,
      sort: 'customerName,asc',
      ...params,
    },
  });

  const data = response.data;
  if (Array.isArray(data)) return data;
  return data?.content || [];
};

/** Fetch all geofences for a customer (paginated API, aggregated client-side). */
export const fetchAllGeofencesForCustomer = async (customerId, params = {}) => {
  if (!customerId) return [];

  try {
    const response = await adminApiClient.get('/geo-fences/all', {
      params: {
        customerId,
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
        customerId,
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

/** All geofences for a customer with isUnassigned flag from the unassigned API. */
export const fetchGeofencesWithAssignmentStatus = async (customerId, params = {}) => {
  if (!customerId) return [];

  const [allGeofences, unassignedGeofences] = await Promise.all([
    fetchAllGeofencesForCustomer(customerId, params),
    fetchUnassignedGeofences(customerId, params),
  ]);

  const unassignedIds = new Set(
    unassignedGeofences.map((geofence) => geofence.id).filter((id) => id != null)
  );

  const allIds = new Set(allGeofences.map((geofence) => geofence.id));
  const merged = [...allGeofences];

  unassignedGeofences.forEach((geofence) => {
    if (!allIds.has(geofence.id)) {
      merged.push(geofence);
    }
  });

  return merged.map((geofence) => ({
    ...geofence,
    isUnassigned: unassignedIds.has(geofence.id),
  }));
};
/** Fetch all geofences (optionally filtered by customerId). */
export const fetchAllGeofences = async (params = {}) => {
  if (params.customerId) {
    return fetchAllGeofencesForCustomer(params.customerId, params);
  }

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
