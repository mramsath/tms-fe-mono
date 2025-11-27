// Transport Job Status specific constants (separate from order constants)

export const JOB_STATUSES = {
  PENDING: 'PENDING',
  PLANNED: 'PLANNED',
  DISPATCHED: 'DISPATCHED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  DELIVERED: 'DELIVERED',
  ON_ROUTE: 'ON_ROUTE',
  DELAYED: 'DELAYED',
  CRITICAL: 'CRITICAL',
};

export const JOB_STATUS_LABELS = {
  [JOB_STATUSES.PENDING]: 'Pending',
  [JOB_STATUSES.PLANNED]: 'Planned',
  [JOB_STATUSES.DISPATCHED]: 'Dispatched',
  [JOB_STATUSES.COMPLETED]: 'Completed',
  [JOB_STATUSES.CANCELLED]: 'Cancelled',
  [JOB_STATUSES.DELIVERED]: 'Delivered',
  [JOB_STATUSES.ON_ROUTE]: 'On Route',
  [JOB_STATUSES.DELAYED]: 'Delayed',
  [JOB_STATUSES.CRITICAL]: 'Critical',
};

export const DEFAULT_JOB_STATUS = JOB_STATUSES.PLANNED;

export const JOB_STATUS_OPTIONS = [
  { value: JOB_STATUSES.PENDING, label: JOB_STATUS_LABELS[JOB_STATUSES.PENDING] },
  { value: JOB_STATUSES.PLANNED, label: JOB_STATUS_LABELS[JOB_STATUSES.PLANNED] },
  { value: JOB_STATUSES.DISPATCHED, label: JOB_STATUS_LABELS[JOB_STATUSES.DISPATCHED] },
  { value: JOB_STATUSES.COMPLETED, label: JOB_STATUS_LABELS[JOB_STATUSES.COMPLETED] },
  { value: JOB_STATUSES.CANCELLED, label: JOB_STATUS_LABELS[JOB_STATUSES.CANCELLED] },
];

export const STATUS_LEGEND = [
  { label: JOB_STATUS_LABELS[JOB_STATUSES.PENDING], color: '#666666' },
  { label: JOB_STATUS_LABELS[JOB_STATUSES.CANCELLED], color: '#C62828' },
];

export const JOB_STATUS_COLORS = {
  [JOB_STATUSES.PENDING]: { backgroundColor: '#666666', color: '#FFFFFF' },
  [JOB_STATUSES.PLANNED]: { backgroundColor: '#E0ECFF', color: '#0B3B89' },
  [JOB_STATUSES.DISPATCHED]: { backgroundColor: '#ebb30c', color: '#FFFFFF' },
  [JOB_STATUSES.DELIVERED]: { backgroundColor: '#4CAF50', color: '#FFFFFF' },
  [JOB_STATUSES.COMPLETED]: { backgroundColor: '#2E7D32', color: '#FFFFFF' },
  [JOB_STATUSES.CANCELLED]: { backgroundColor: '#C62828', color: '#FFFFFF' },
  [JOB_STATUSES.ON_ROUTE]: { backgroundColor: '#276CB9', color: '#FFFFFF' },
  [JOB_STATUSES.DELAYED]: { backgroundColor: '#E65100', color: '#FFFFFF' },
  [JOB_STATUSES.CRITICAL]: { backgroundColor: '#C62828', color: '#FFFFFF' },
  DEFAULT: { backgroundColor: '#666666', color: '#FFFFFF' },
};

export const ROUTE_TYPE_COLORS = {
  Express: { backgroundColor: '#E8F5E9', color: '#388E3C' },
  Standard: { backgroundColor: '#E3F2FD', color: '#1976D2' },
  DEFAULT: { backgroundColor: '#F5F5F5', color: '#666666' },
};

