export const VEHICLE_FILTER_EVENT = 'tms-vehicle-filter';
export const DRIVER_FILTER_EVENT = 'tms-driver-filter';

export const navigateToVehicleWithFilter = (registration) => {
  const query = String(registration || '').trim();
  if (!query || typeof window === 'undefined') {
    return false;
  }

  sessionStorage.setItem('vehicleFilter', query);
  window.dispatchEvent(
    new CustomEvent(VEHICLE_FILTER_EVENT, { detail: { query } })
  );

  if (typeof window.setActiveTab === 'function') {
    window.setActiveTab('Vehicles');
    return true;
  }

  return false;
};

export const navigateToDriverWithFilter = (driverName) => {
  const query = String(driverName || '').trim();
  if (!query || typeof window === 'undefined') {
    return false;
  }

  sessionStorage.setItem('driverFilter', query);
  window.dispatchEvent(
    new CustomEvent(DRIVER_FILTER_EVENT, { detail: { query } })
  );

  if (typeof window.setActiveTab === 'function') {
    window.setActiveTab('Drivers');
    return true;
  }

  return false;
};
