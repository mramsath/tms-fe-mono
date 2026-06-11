export const GEOFENCE_FILTER = {
  WITHOUT: 'No Geofence',
  WITH: 'Assigned',
};

export const branchHasGeofence = (branch = {}) => {
  const raw =
    branch.geofenceId ??
    branch.addressDTO?.geofenceId ??
    branch.address?.geofenceId ??
    null;

  if (raw == null || raw === '') return false;
  const numeric = Number(raw);
  return Number.isFinite(numeric) ? numeric > 0 : Boolean(raw);
};

export const filterBranchesByGeofenceFilter = (branches = [], filter = GEOFENCE_FILTER.ALL) => {
  if (filter === GEOFENCE_FILTER.WITHOUT) {
    return branches.filter((branch) => !branchHasGeofence(branch));
  }
  if (filter === GEOFENCE_FILTER.WITH) {
    return branches.filter((branch) => branchHasGeofence(branch));
  }
  return branches;
};

export const buildGeofenceStatusCounts = (branches = []) => {
  const without = branches.filter((branch) => !branchHasGeofence(branch)).length;
  const withGeofenceCount = branches.length - without;

  return [
    { status: GEOFENCE_FILTER.ALL, count: branches.length, statusKey: 'All' },
    {
      status: GEOFENCE_FILTER.WITHOUT,
      count: without,
      statusKey: 'NoGeofence',
    },
    {
      status: GEOFENCE_FILTER.WITH,
      count: withGeofenceCount,
      statusKey: 'Assigned',
    },
  ];
};

export const getGeofenceSearchParam = (filter = GEOFENCE_FILTER.ALL) => {
  if (filter === GEOFENCE_FILTER.WITHOUT) return 'geofence,false';
  if (filter === GEOFENCE_FILTER.WITH) return 'geofence,true';
  return null;
};
