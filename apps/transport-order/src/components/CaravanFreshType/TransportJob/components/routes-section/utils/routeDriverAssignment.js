/**
 * Helpers for route vehicle / driver assignment checks.
 */

export const getRouteVehicleLabel = (route = {}) =>
  route.transportJobDTO?.vehicleRegistration ||
  route.vehicleNumber ||
  route.vehicle?.registrationPlate ||
  route.vehicle?.registrationNo ||
  route.transportJobDTO?.vehicleName ||
  route.vehicle?.name ||
  route.vehicle?.vehicleName ||
  'N/A';

export const getRouteVehicleId = (route = {}) =>
  route.transportJobDTO?.vehicleId || route.vehicleId || route.vehicle?.id || null;

export const getRouteDriverId = (route = {}) =>
  route.transportJobDTO?.driverId ||
  route.transportJobDTO?.driverDTO?.id ||
  route.driverId ||
  route.driver?.id ||
  null;

export const getRouteDriverName = (route = {}) => {
  const driverDto = route.transportJobDTO?.driverDTO || route.driver;
  if (driverDto?.firstName || driverDto?.lastName) {
    const parts = [driverDto.firstName, driverDto.lastName]
      .filter((part) => part != null && String(part).trim() !== '')
      .map((part) => String(part).trim());
    if (parts.length) return parts.join(' ');
  }

  const driverName =
    route.transportJobDTO?.driverName ||
    route.driverName ||
    route.driver?.name ||
    null;

  if (
    !driverName ||
    driverName === 'null' ||
    String(driverName).toLowerCase().trim() === 'null' ||
    String(driverName).trim() === ''
  ) {
    return 'Unassigned';
  }

  const cleaned = String(driverName).replace(/null/gi, '').trim();
  return cleaned || 'Unassigned';
};

export const routeHasAssignedVehicle = (route = {}) => {
  const vehicleId = getRouteVehicleId(route);
  const vehicleLabel = getRouteVehicleLabel(route);
  return Boolean(vehicleId) || (vehicleLabel && vehicleLabel !== 'N/A');
};

export const isRouteDriverUnassigned = (route = {}) => {
  if (!routeHasAssignedVehicle(route)) {
    return false;
  }

  if (getRouteDriverId(route)) {
    return false;
  }

  const driverName = getRouteDriverName(route);
  return (
    !driverName ||
    driverName === 'Unassigned' ||
    driverName === 'N/A' ||
    driverName.toLowerCase() === 'null'
  );
};

export const getRouteUnassignedDriverWarning = (route = {}) => {
  if (!isRouteDriverUnassigned(route)) {
    return null;
  }

  return {
    routeName:
      route.routeDTO?.routeName ||
      route.name ||
      route.routeName ||
      `Route ${route.id || route.scheduleId || ''}`.trim(),
    vehicleLabel: getRouteVehicleLabel(route),
    scheduleId: route.id || route.scheduleId || route.tempId || null,
  };
};

export const getRoutesWithUnassignedDrivers = (routes = []) =>
  (Array.isArray(routes) ? routes : [])
    .map(getRouteUnassignedDriverWarning)
    .filter(Boolean);

export const hasSelectedRoutesWithUnassignedDrivers = (
  routes,
  selectedScheduleIds,
  getScheduleId
) => {
  if (!selectedScheduleIds?.size) {
    return false;
  }

  const selectedRoutes = (Array.isArray(routes) ? routes : []).filter((route) => {
    const scheduleId = getScheduleId(route);
    return scheduleId != null && selectedScheduleIds.has(scheduleId);
  });

  return selectedRoutes.some((route) => isRouteDriverUnassigned(route));
};

export const getSelectedRoutesWithUnassignedDrivers = (
  routes,
  selectedScheduleIds,
  getScheduleId
) => {
  if (!selectedScheduleIds?.size) {
    return [];
  }

  return (Array.isArray(routes) ? routes : [])
    .filter((route) => {
      const scheduleId = getScheduleId(route);
      return scheduleId != null && selectedScheduleIds.has(scheduleId);
    })
    .map(getRouteUnassignedDriverWarning)
    .filter(Boolean);
};
