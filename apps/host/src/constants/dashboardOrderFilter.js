export const DASHBOARD_ORDER_FILTER_KEY = 'tms_dashboard_order_filter';

export const DASHBOARD_ORDER_FILTER_SOURCES = {
  OVERDUE: 'dashboard-overdue',
  NEED_ATTENTION: 'dashboard-need-attention',
  HIGH_PRIORITY: 'dashboard-high-priority',
};

export const setDashboardOrderFilter = (filter, source, label) => {
  if (typeof sessionStorage === 'undefined') return;
  sessionStorage.setItem(
    DASHBOARD_ORDER_FILTER_KEY,
    JSON.stringify({ filter, source, label })
  );
};

export const navigateToTransportOrdersWithFilter = (filter, source, label) => {
  setDashboardOrderFilter(filter, source, label);
  if (typeof window !== 'undefined' && window.setActiveTab) {
    window.setActiveTab('Transport Orders');
  }
};
