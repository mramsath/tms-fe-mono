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
 * Core service topics for live arrival / factory-entered events.
 */
export const buildCoreArrivalTopics = (userInfo) => {
  const branchNameRaw = userInfo?.branchName;
  if (branchNameRaw) {
    const arrivalBranchName = toProperCaseBranchName(branchNameRaw);
    const slug = slugifyBranchName(branchNameRaw);
    return [
      `/topic/arrival/${arrivalBranchName}`,
      `/topic/${slug}/factory-entered`,
    ];
  }
  return ['/topic/admin/factory-entered'];
};

export const isPersistentNotificationPayload = (payload) =>
  payload != null &&
  payload.id != null &&
  (payload.title != null || payload.message != null) &&
  payload.jobId == null &&
  payload.eventType == null;
