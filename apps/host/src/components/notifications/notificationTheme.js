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
  [NOTIFICATION_DISPLAY.FACTORY_ENTRY]: { main: '#1565c0', bg: '#e3f2fd', accent: '#0d47a1' },
  [NOTIFICATION_DISPLAY.FACTORY_EXIT]: { main: '#e65100', bg: '#fff3e0', accent: '#bf360c' },
  [NOTIFICATION_DISPLAY.BRANCH_ENTRY]: { main: '#2e7d32', bg: '#e8f5e9', accent: '#1b5e20' },
  [NOTIFICATION_DISPLAY.BRANCH_REACHED]: { main: '#00838f', bg: '#e0f7fa', accent: '#006064' },
  [NOTIFICATION_DISPLAY.PRE_ARRIVAL]: { main: '#6a1b9a', bg: '#f3e5f5', accent: '#4a148c' },
  [NOTIFICATION_DISPLAY.GEOFENCE_EXIT]: { main: '#616161', bg: '#f5f5f5', accent: '#424242' },
  [NOTIFICATION_DISPLAY.OTHER]: { main: '#455a64', bg: '#eceff1', accent: '#263238' },
};

/** Types that should stand out more in the bell list. */
const HIGH_PRIORITY_TYPES = new Set([
  NOTIFICATION_DISPLAY.FACTORY_EXIT,
  NOTIFICATION_DISPLAY.BRANCH_REACHED,
  NOTIFICATION_DISPLAY.PRE_ARRIVAL,
]);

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
  if (type === 'PRE_ARRIVAL' || title.includes('pre-arrival')) {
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
    return { ...defaults, main: '#1565c0', bg: '#e3f2fd' };
  }
  if (displayType === NOTIFICATION_DISPLAY.FACTORY_EXIT && tenantColors.warning) {
    return { ...defaults, main: tenantColors.warning, bg: '#fff3e0' };
  }
  if (displayType === NOTIFICATION_DISPLAY.BRANCH_ENTRY && tenantColors.success) {
    const main = tenantColors.success || tenantColors.primary || defaults.main;
    return { ...defaults, main, bg: `${main}14` };
  }

  return defaults;
};

export const isHighPriorityNotification = (notification) =>
  HIGH_PRIORITY_TYPES.has(resolveNotificationDisplayType(notification));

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

/** Row styling for bell dropdown items. */
export const getNotificationBellItemSx = (notification, tenantColors = {}, isRead = false) => {
  const { main, bg, accent } = getNotificationColors(notification, tenantColors);
  const highPriority = isHighPriorityNotification(notification) && !isRead;

  return {
    backgroundColor: isRead ? '#fafafa' : bg,
    borderLeft: `${highPriority ? 5 : 4}px solid ${main}`,
    borderBottom: '1px solid rgba(0,0,0,0.06)',
    py: 1,
    px: 1.5,
    transition: 'background-color 0.15s ease',
    '&:hover': {
      backgroundColor: isRead ? '#f5f5f5' : `${main}12`,
    },
    ...(highPriority && {
      boxShadow: `inset 0 0 0 1px ${main}22`,
    }),
    accentColor: accent || main,
  };
};

export const getNotificationBellTypeLabelSx = (notification, tenantColors = {}) => {
  const { main, bg } = getNotificationColors(notification, tenantColors);
  return {
    display: 'inline-block',
    fontSize: '0.62rem',
    fontWeight: 800,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    color: main,
    backgroundColor: `${main}18`,
    border: `1px solid ${main}33`,
    borderRadius: '4px',
    px: 0.75,
    py: 0.15,
    mb: 0.35,
    lineHeight: 1.4,
  };
};

/** One-line summary for bell dropdown, e.g. "LP-3620 — Pre-arrival · 2.9 km · MATTAKULIYA" */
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

const getFirstDotSegment = (text) => {
  const trimmed = (text || '').trim();
  if (!trimmed) {
    return null;
  }

  const firstPart = trimmed.split('·')[0]?.trim();
  return firstPart || trimmed;
};

/** First segment of the notification title (before the middle dot separator). */
export const getNotificationTitlePreview = (notification) => {
  const titlePart = getFirstDotSegment(notification?.title);
  if (titlePart) {
    return titlePart;
  }

  return getNotificationLabel(notification);
};

/** First segment of the notification message (before the middle dot separator). */
export const getNotificationMessagePreview = (notification) =>
  getFirstDotSegment(notification?.message);

export const getNotificationMessageHighlightColors = (isRead = false) => ({
  vehicle: isRead ? '#5c7cba' : '#1565c0',
  location: isRead ? '#90caf9' : '#42a5f5',
});

const MESSAGE_ACTION_PATTERN =
  /^(exited|entered|arrived at|reached|approaching|left|departed)\s+(.+)$/i;

/** Split message preview into vehicle, action, and branch/location for bell highlighting. */
export const parseNotificationMessagePreviewParts = (notification) => {
  const text = getNotificationMessagePreview(notification);
  if (!text) {
    return null;
  }

  const vehicle = notification?.vehicleNumber?.trim();
  if (vehicle) {
    const escapedVehicle = vehicle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const vehicleMatch = text.match(new RegExp(`^(${escapedVehicle})\\s+(.*)$`, 'i'));
    if (vehicleMatch) {
      const actionMatch = vehicleMatch[2].match(MESSAGE_ACTION_PATTERN);
      if (actionMatch) {
        return {
          text,
          vehiclePart: vehicleMatch[1],
          actionPart: actionMatch[1],
          locationPart: actionMatch[2],
        };
      }

      return {
        text,
        vehiclePart: vehicleMatch[1],
        actionPart: vehicleMatch[2],
        locationPart: null,
      };
    }
  }

  const genericMatch = text.match(
    /^([A-Z0-9-]+)\s+(exited|entered|arrived at|reached|approaching|left|departed)\s+(.+)$/i
  );
  if (genericMatch) {
    return {
      text,
      vehiclePart: genericMatch[1],
      actionPart: genericMatch[2],
      locationPart: genericMatch[3],
    };
  }

  return { text, vehiclePart: null, actionPart: null, locationPart: null };
};

/** Split summary into highlight parts for bell UI. */
export const parseNotificationSummaryParts = (notification) => {
  const title = (notification?.title || '').trim();
  if (title) {
    const emDashIdx = title.indexOf('—');
    if (emDashIdx >= 0) {
      const vehiclePart = title.slice(0, emDashIdx).trim();
      const remainder = title.slice(emDashIdx + 1).trim();
      const dotParts = remainder.split('·').map((p) => p.trim()).filter(Boolean);
      return {
        line: title,
        vehiclePart: vehiclePart || notification?.vehicleNumber || null,
        eventPart: dotParts[0] || remainder,
        detailPart: dotParts.length > 1 ? dotParts.slice(1).join(' · ') : null,
      };
    }
  }

  const line = formatNotificationSummaryLine(notification);
  const parts = line.split('·').map((p) => p.trim()).filter(Boolean);

  if (parts.length >= 2) {
    return {
      line,
      eventPart: parts[0],
      vehiclePart: parts.length >= 3 ? parts[1] : notification?.vehicleNumber || null,
      detailPart: parts.length >= 3 ? parts.slice(2).join(' · ') : parts[1],
    };
  }

  return { line, eventPart: line, vehiclePart: notification?.vehicleNumber || null, detailPart: null };
};
