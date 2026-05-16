/**
 * WebSocket URL and STOMP topic helpers for admin persistent notifications.
 */

export const NOTIFICATION_TYPES = {
  FACTORY_EXIT: 'FACTORY_EXIT',
  PRE_ARRIVAL: 'PRE_ARRIVAL',
  DESTINATION_REACHED: 'DESTINATION_REACHED',
};

export const getAdminWsUrl = () => {
  const adminApi = import.meta.env.VITE_ADMIN_API || '';
  if (!adminApi) {
    return 'https://api.admin.dev.tms.kainglobe.com/ws';
  }
  if (adminApi.includes('/admin/api')) {
    return adminApi.replace(/\/admin\/api\/?$/, '/ws');
  }
  return `${adminApi.replace(/\/$/, '')}/ws`;
};

export const getCoreWsUrl = () => {
  const coreApi = import.meta.env.VITE_CORE_API || '';
  if (!coreApi) {
    return 'https://api.core.dev.tms.kainglobe.com/ws';
  }
  if (coreApi.endsWith('/api')) {
    return coreApi.replace(/\/api\/?$/, '/ws');
  }
  return `${coreApi.replace(/\/$/, '')}/ws`;
};

export const slugifyBranchName = (text) =>
  text?.toLowerCase().trim().replace(/\s+/g, '-');

export const toProperCaseBranchName = (text) =>
  text
    ?.toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export const buildPreArrivalTitle = (etaMinutes) => {
  const mins = etaMinutes ?? 15;
  const minuteLabel = mins === 1 ? '1 Minute' : `${mins} Minutes`;
  return `Vehicle ${minuteLabel} Near to Branch`;
};

export const titleForNotificationType = (type, etaMinutes) => {
  switch (type) {
    case NOTIFICATION_TYPES.FACTORY_EXIT:
      return 'Factory Exit';
    case NOTIFICATION_TYPES.PRE_ARRIVAL:
      return buildPreArrivalTitle(etaMinutes);
    case NOTIFICATION_TYPES.DESTINATION_REACHED:
      return 'Branch Reached';
    default:
      return 'Notification';
  }
};

/**
 * STOMP topics published by tms-admin NotificationWebSocketPublisher.
 */
export const buildAdminNotificationTopics = (userInfo) => {
  const topics = new Set([
    '/topic/notify-updates',
    '/topic/admin/factory-exit',
    '/topic/admin/pre-arrival',
    '/topic/admin/branch-reached',
  ]);

  const branchId = userInfo?.branchId;
  const branchNameRaw = userInfo?.branchName;
  const tenantId = userInfo?.tenantId;

  if (branchId) {
    topics.add(`/topic/notifications/branch/${branchId}`);
  }

  if (tenantId) {
    topics.add(`/topic/notifications/tenant/${tenantId}`);
  }

  if (branchNameRaw) {
    const branchName = branchNameRaw.trim();
    const properCase = toProperCaseBranchName(branchName);
    const slug = slugifyBranchName(branchName);

    topics.add(`/topic/notifications/${branchName}`);
    if (properCase && properCase !== branchName) {
      topics.add(`/topic/notifications/${properCase}`);
    }

    topics.add(`/topic/factory-exit/${branchName}`);
    topics.add(`/topic/pre-arrival/${branchName}`);
    topics.add(`/topic/branch-reached/${branchName}`);

    if (properCase && properCase !== branchName) {
      topics.add(`/topic/factory-exit/${properCase}`);
      topics.add(`/topic/pre-arrival/${properCase}`);
      topics.add(`/topic/branch-reached/${properCase}`);
    }

    if (slug) {
      topics.add(`/topic/${slug}/factory-exit`);
      topics.add(`/topic/${slug}/pre-arrival`);
      topics.add(`/topic/${slug}/branch-reached`);
    }
  }

  return [...topics];
};

/**
 * Core publishes PRE_ARRIVAL to /topic/arrival/{branchName} and /topic/arrival.
 */
export const buildCoreArrivalTopics = (userInfo) => {
  const topics = new Set(['/topic/arrival']);

  const branchNameRaw = userInfo?.branchName;
  if (branchNameRaw) {
    const trimmed = branchNameRaw.trim();
    const properCase = toProperCaseBranchName(trimmed);
    const upper = trimmed.toUpperCase();
    const lower = trimmed.toLowerCase();
    const slug = slugifyBranchName(trimmed);

    topics.add(`/topic/arrival/${trimmed}`);
    if (properCase && properCase !== trimmed) {
      topics.add(`/topic/arrival/${properCase}`);
    }
    if (upper !== trimmed) {
      topics.add(`/topic/arrival/${upper}`);
    }
    if (lower !== trimmed && lower !== upper) {
      topics.add(`/topic/arrival/${lower}`);
    }
    if (slug) {
      topics.add(`/topic/${slug}/factory-entered`);
      topics.add(`/topic/${slug}/pre-arrival`);
      topics.add(`/topic/${slug}/branch-reached`);
    }
  } else {
    topics.add('/topic/admin/factory-entered');
  }

  return [...topics];
};

/** Saved notification from tms-admin (all three types). */
export const isPersistentNotificationPayload = (payload) => {
  if (payload == null) {
    return false;
  }
  if (payload.eventType != null) {
    return false;
  }
  return payload.id != null && (payload.title != null || payload.message != null);
};

/** Live PRE_ARRIVAL from TransportJobMonitor (PreArrivalNotification). */
export const isPreArrivalPayload = (payload) =>
  payload != null && payload.eventType === 'PRE_ARRIVAL';

/**
 * Normalize core WebSocket payloads into a common shape for the bell UI.
 */
export const normalizeCoreNotification = (payload) => {
  if (payload == null) {
    return null;
  }

  if (isPreArrivalPayload(payload)) {
    const etaMinutes = payload.etaMinutes ?? payload.etaInMinutes;
    return {
      kind: NOTIFICATION_TYPES.PRE_ARRIVAL,
      ephemeralId: `pre_arrival_${payload.jobId}_${etaMinutes}`,
      title: buildPreArrivalTitle(etaMinutes),
      message:
        payload.message ||
        `Vehicle is approximately ${etaMinutes} minute(s) away from branch`,
      etaMinutes,
      jobId: payload.jobId,
      routeName: payload.routeName,
      showEtaDialog:
        payload.status === 'IN_PROGRESS' && typeof etaMinutes === 'number',
    };
  }

  const etaMinutes = payload.etaMinutes ?? payload.etaInMinutes;
  if (payload.jobId != null && etaMinutes != null && !payload.eventType) {
    return {
      kind: NOTIFICATION_TYPES.PRE_ARRIVAL,
      ephemeralId: `pre_arrival_${payload.jobId}_${etaMinutes}`,
      title: buildPreArrivalTitle(etaMinutes),
      message: payload.message || buildPreArrivalTitle(etaMinutes),
      etaMinutes,
      jobId: payload.jobId,
      routeName: null,
      showEtaDialog: true,
    };
  }

  if (payload.jobId != null && payload.orderId != null) {
    return {
      kind: NOTIFICATION_TYPES.DESTINATION_REACHED,
      ephemeralId: `branch_reached_${payload.jobId}_${payload.orderId}`,
      title: 'Branch Reached',
      message:
        payload.message ||
        `Order ${payload.orderId} has arrived at branch`,
      showEtaDialog: false,
    };
  }

  return null;
};

export const formatPersistentNotification = (n) => ({
  id: n.id,
  type: n.type,
  title: n.title || titleForNotificationType(n.type),
  message: n.message,
  createdAt: n.createdAt ? new Date(n.createdAt) : new Date(),
  isRead: n.read ?? n.isRead ?? false,
});
