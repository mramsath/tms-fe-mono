export const VEHICLE_FILTER_EVENT = 'tms-vehicle-filter';
export const DRIVER_FILTER_EVENT = 'tms-driver-filter';
export const ORDER_FILTER_EVENT = 'tms-order-filter';
export const ORDER_FILTER_STORAGE_KEY = 'transportOrderFilter';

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

export const navigateToTransportOrderWithFilter = (orderId) => {
  const query = String(orderId || '').trim();
  if (!query || typeof window === 'undefined') {
    return false;
  }

  sessionStorage.setItem(ORDER_FILTER_STORAGE_KEY, query);

  if (typeof window.setActiveTab === 'function') {
    window.setActiveTab('Transport Orders');
  }

  // Dispatch after tab switch so Transport Orders can mount and handle the filter.
  window.setTimeout(() => {
    window.dispatchEvent(
      new CustomEvent(ORDER_FILTER_EVENT, { detail: { query } })
    );
  }, 150);

  return true;
};
