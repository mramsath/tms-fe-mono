/**
 * WebSocket URL and STOMP topic helpers for admin persistent notifications.
 */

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

/**
 * STOMP topics published by tms-admin NotificationWebSocketPublisher.
 */
export const buildAdminNotificationTopics = (userInfo) => {
  const topics = new Set(['/topic/notify-updates']);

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
    if (properCase && properCase !== branchName) {
      topics.add(`/topic/factory-exit/${properCase}`);
    }
    if (slug) {
      topics.add(`/topic/${slug}/factory-exit`);
    }
  } else {
    topics.add('/topic/admin/factory-exit');
  }

  return [...topics];
};

/**
 * Core publishes PRE_ARRIVAL to /topic/arrival/{branchName} using the exact DB branch name.
 * Subscribe to every common casing variant of the JWT branch_name claim.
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
    }
  } else {
    topics.add('/topic/admin/factory-entered');
  }

  return [...topics];
};

/** Admin persistent notification (factory exit, pre-arrival, destination reached, …) */
export const isPersistentNotificationPayload = (payload) => {
  if (payload == null) {
    return false;
  }
  if (payload.eventType != null || payload.jobId != null) {
    return false;
  }
  return payload.id != null && (payload.title != null || payload.message != null);
};

/** Core {@link PreArrivalNotification} from TransportJobMonitor */
export const isPreArrivalPayload = (payload) =>
  payload != null && payload.eventType === 'PRE_ARRIVAL';

export const buildPreArrivalTitle = (etaMinutes) => {
  const mins = etaMinutes ?? '?';
  return `Vehicle Approaching (${mins} mins)`;
};
