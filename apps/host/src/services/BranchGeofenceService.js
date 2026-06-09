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
