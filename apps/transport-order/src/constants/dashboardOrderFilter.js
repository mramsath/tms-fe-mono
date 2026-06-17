export const DASHBOARD_ORDER_FILTER_KEY = 'tms_dashboard_order_filter';

export const consumeDashboardOrderFilter = () => {
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(DASHBOARD_ORDER_FILTER_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(DASHBOARD_ORDER_FILTER_KEY);
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const getDashboardFilterLabel = (nav) => {
  if (!nav) return '';
  if (nav.label) return nav.label;
  const { filter } = nav;
  if (!filter) return '';
  if (filter.priority === 'HIGH') {
    return 'Pending high-priority orders (all dates)';
  }
  if (filter.orderStatus === 'PENDING') {
    return 'Pending orders (all dates)';
  }
  return 'Filtered orders from dashboard';
};
