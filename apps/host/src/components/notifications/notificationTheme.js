/**
 * Notification display labels and colors for bell + full notifications page.
 */

export const NOTIFICATION_DISPLAY = {
  FACTORY_ENTRY: 'FACTORY_ENTRY',
  FACTORY_EXIT: 'FACTORY_EXIT',
  BRANCH_ENTRY: 'BRANCH_ENTRY',
  BRANCH_REACHED: 'BRANCH_REACHED',
  PRE_ARRIVAL: 'PRE_ARRIVAL',
  GEOFENCE_EXIT: 'GEOFENCE_EXIT',
  OTHER: 'OTHER',
};

const DEFAULT_COLORS = {
  [NOTIFICATION_DISPLAY.FACTORY_ENTRY]: { main: '#1565c0', bg: '#1565c014' },
  [NOTIFICATION_DISPLAY.FACTORY_EXIT]: { main: '#e65100', bg: '#e6510014' },
  [NOTIFICATION_DISPLAY.BRANCH_ENTRY]: { main: '#2e7d32', bg: '#2e7d3214' },
  [NOTIFICATION_DISPLAY.BRANCH_REACHED]: { main: '#00838f', bg: '#00838f14' },
  [NOTIFICATION_DISPLAY.PRE_ARRIVAL]: { main: '#6a1b9a', bg: '#6a1b9a14' },
  [NOTIFICATION_DISPLAY.GEOFENCE_EXIT]: { main: '#616161', bg: '#61616114' },
  [NOTIFICATION_DISPLAY.OTHER]: { main: '#455a64', bg: '#455a6414' },
};

export const resolveNotificationDisplayType = (notification) => {
  const type = notification?.type;
  const title = (notification?.title || '').toLowerCase();

  if (type === 'FACTORY_ENTRY' || title.includes('factory entry')) {
    return NOTIFICATION_DISPLAY.FACTORY_ENTRY;
  }
  if (type === 'FACTORY_EXIT' || title.includes('factory exit')) {
    return NOTIFICATION_DISPLAY.FACTORY_EXIT;
  }
  if (
    type === 'BRANCH_ENTRY' ||
    type === 'GEOFENCE_ENTRY' ||
    title.includes('branch entry') ||
    (title.includes('entry') && !title.includes('factory'))
  ) {
    return NOTIFICATION_DISPLAY.BRANCH_ENTRY;
  }
  if (
    type === 'DESTINATION_REACHED' ||
    title.includes('branch reached') ||
    title.includes('destination')
  ) {
    return NOTIFICATION_DISPLAY.BRANCH_REACHED;
  }
  if (type === 'PRE_ARRIVAL') {
    return NOTIFICATION_DISPLAY.PRE_ARRIVAL;
  }
  if (type === 'GEOFENCE_EXIT') {
    return NOTIFICATION_DISPLAY.GEOFENCE_EXIT;
  }
  return NOTIFICATION_DISPLAY.OTHER;
};

export const getNotificationLabel = (notification) => {
  switch (resolveNotificationDisplayType(notification)) {
    case NOTIFICATION_DISPLAY.FACTORY_ENTRY:
      return 'Factory Entry';
    case NOTIFICATION_DISPLAY.FACTORY_EXIT:
      return 'Factory Exit';
    case NOTIFICATION_DISPLAY.BRANCH_ENTRY:
      return 'Branch Entry';
    case NOTIFICATION_DISPLAY.BRANCH_REACHED:
      return 'Branch Reached';
    case NOTIFICATION_DISPLAY.PRE_ARRIVAL:
      return 'Pre-Arrival';
    case NOTIFICATION_DISPLAY.GEOFENCE_EXIT:
      return 'Geofence Exit';
    default:
      return 'Notification';
  }
};

export const getNotificationColors = (notification, tenantColors = {}) => {
  const displayType = resolveNotificationDisplayType(notification);
  const defaults = DEFAULT_COLORS[displayType] || DEFAULT_COLORS[NOTIFICATION_DISPLAY.OTHER];

  if (displayType === NOTIFICATION_DISPLAY.FACTORY_ENTRY && tenantColors.primary) {
    return { main: '#1565c0', bg: '#1565c018' };
  }
  if (displayType === NOTIFICATION_DISPLAY.FACTORY_EXIT && tenantColors.warning) {
    return { main: tenantColors.warning, bg: `${tenantColors.warning}18` };
  }
  if (displayType === NOTIFICATION_DISPLAY.BRANCH_ENTRY && tenantColors.success) {
    return { main: tenantColors.success || tenantColors.primary || defaults.main, bg: `${tenantColors.success || tenantColors.primary || defaults.main}18` };
  }

  return defaults;
};

export const getNotificationTypeChipSx = (notification, tenantColors = {}) => {
  const { main, bg } = getNotificationColors(notification, tenantColors);
  return {
    height: 22,
    fontSize: '0.65rem',
    fontWeight: 700,
    color: main,
    backgroundColor: bg,
    border: `1px solid ${main}40`,
  };
};

/** One-line summary for bell dropdown, e.g. "Factory exit · LP-3620" */
export const formatNotificationSummaryLine = (notification) => {
  const title = (notification?.title || '').trim();
  if (title) {
    return title;
  }

  const typeLabel = getNotificationLabel(notification);
  const vehicle = notification?.vehicleNumber?.trim();
  if (vehicle) {
    return `${typeLabel} · ${vehicle}`;
  }

  const message = (notification?.message || '').trim();
  if (message) {
    return message.length > 80 ? `${message.slice(0, 77)}…` : message;
  }

  return typeLabel;
};
