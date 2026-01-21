// Transport Job Status specific constants (separate from order constants)

export const JOB_STATUSES = {
  PENDING: 'PENDING',
  PLANNED: 'PLANNED',
  LOADED: 'LOADED',
  DISPATCHED: 'DISPATCHED',
  COMPLETED: 'COMPLETED',
  DONE: 'DONE',
  CANCELLED: 'CANCELLED',
};

export const JOB_STATUS_LABELS = {
  [JOB_STATUSES.PENDING]: 'Pending',
  [JOB_STATUSES.PLANNED]: 'Planned',
  [JOB_STATUSES.LOADED]: 'Loaded',
  [JOB_STATUSES.DISPATCHED]: 'Dispatched',
  [JOB_STATUSES.COMPLETED]: 'Completed',
  [JOB_STATUSES.DONE]: 'Done',
  [JOB_STATUSES.CANCELLED]: 'Cancelled',
};

export const DEFAULT_JOB_STATUS = JOB_STATUSES.PLANNED;

export const JOB_STATUS_OPTIONS = [
  {
    value: JOB_STATUSES.PENDING,
    label: JOB_STATUS_LABELS[JOB_STATUSES.PENDING],
  },
  {
    value: JOB_STATUSES.PLANNED,
    label: JOB_STATUS_LABELS[JOB_STATUSES.PLANNED],
  },
  { value: JOB_STATUSES.LOADED, label: JOB_STATUS_LABELS[JOB_STATUSES.LOADED] },
  {
    value: JOB_STATUSES.DISPATCHED,
    label: JOB_STATUS_LABELS[JOB_STATUSES.DISPATCHED],
  },
  {
    value: JOB_STATUSES.COMPLETED,
    label: JOB_STATUS_LABELS[JOB_STATUSES.COMPLETED],
  },
  { value: JOB_STATUSES.DONE, label: JOB_STATUS_LABELS[JOB_STATUSES.DONE] },
  {
    value: JOB_STATUSES.CANCELLED,
    label: JOB_STATUS_LABELS[JOB_STATUSES.CANCELLED],
  },
];

export const JOB_STATUS_COLORS = {
  [JOB_STATUSES.PENDING]: { backgroundColor: '#666666', color: '#FFFFFF' },
  [JOB_STATUSES.PLANNED]: { backgroundColor: '#4A70A9', color: '#FFFFFF' },
  // Match the "Loaded" color used in shared StatusIndicators via order STATUS_COLORS
  [JOB_STATUSES.LOADED]: { backgroundColor: '#1A73E8', color: '#FFFFFF' },
  [JOB_STATUSES.DISPATCHED]: { backgroundColor: '#ebb30c', color: '#FFFFFF' },
  [JOB_STATUSES.COMPLETED]: { backgroundColor: '#2E7D32', color: '#FFFFFF' },
  [JOB_STATUSES.DONE]: { backgroundColor: '#00897B', color: '#FFFFFF' },
  [JOB_STATUSES.CANCELLED]: { backgroundColor: '#C62828', color: '#FFFFFF' },
  DEFAULT: { backgroundColor: '#666666', color: '#FFFFFF' },
};

export const STATUS_LEGEND = [
  {
    label: JOB_STATUS_LABELS[JOB_STATUSES.PENDING],
    color: JOB_STATUS_COLORS[JOB_STATUSES.PENDING].backgroundColor,
  },
  {
    label: JOB_STATUS_LABELS[JOB_STATUSES.PLANNED],
    color: JOB_STATUS_COLORS[JOB_STATUSES.PLANNED].backgroundColor,
  },
  {
    label: JOB_STATUS_LABELS[JOB_STATUSES.LOADED],
    color: JOB_STATUS_COLORS[JOB_STATUSES.LOADED].backgroundColor,
  },
  {
    label: JOB_STATUS_LABELS[JOB_STATUSES.DISPATCHED],
    color: JOB_STATUS_COLORS[JOB_STATUSES.DISPATCHED].backgroundColor,
  },
  {
    label: JOB_STATUS_LABELS[JOB_STATUSES.COMPLETED],
    color: JOB_STATUS_COLORS[JOB_STATUSES.COMPLETED].backgroundColor,
  },
  {
    label: JOB_STATUS_LABELS[JOB_STATUSES.DONE],
    color: JOB_STATUS_COLORS[JOB_STATUSES.DONE].backgroundColor,
  },
  {
    label: JOB_STATUS_LABELS[JOB_STATUSES.CANCELLED],
    color: JOB_STATUS_COLORS[JOB_STATUSES.CANCELLED].backgroundColor,
  },
];

export const ROUTE_TYPE_COLORS = {
  Express: { backgroundColor: '#E8F5E9', color: '#388E3C' },
  Standard: { backgroundColor: '#E3F2FD', color: '#1976D2' },
  DEFAULT: { backgroundColor: '#F5F5F5', color: '#666666' },
};
