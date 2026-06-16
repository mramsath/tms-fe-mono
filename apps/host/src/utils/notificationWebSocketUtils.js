/**
 * WebSocket URL and STOMP topic helpers for admin persistent notifications.
 * Subscribes to factory-exit and branch-reached only (entry/exit geofence flow).
 */

export const NOTIFICATION_TYPES = {
  FACTORY_EXIT: 'FACTORY_EXIT',
  FACTORY_ENTRY: 'FACTORY_ENTRY',
  DESTINATION_REACHED: 'DESTINATION_REACHED',
  BRANCH_ENTRY: 'BRANCH_ENTRY',
  GEOFENCE_ENTRY: 'GEOFENCE_ENTRY',
  GEOFENCE_EXIT: 'GEOFENCE_EXIT',
  PRE_ARRIVAL: 'PRE_ARRIVAL',
};

/** All inbound Wialon geofence webhooks (Wialon Trigger Creator bell). */
export const WIALON_GEOFENCE_CALLBACK_TOPIC = '/topic/admin/wialon-geofence-callback';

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

export const titleForNotificationType = (type) => {
  switch (type) {
    case NOTIFICATION_TYPES.FACTORY_EXIT:
      return 'Factory Exit';
    case NOTIFICATION_TYPES.FACTORY_ENTRY:
      return 'Factory Entry';
    case NOTIFICATION_TYPES.DESTINATION_REACHED:
      return 'Branch Reached';
    case NOTIFICATION_TYPES.BRANCH_ENTRY:
    case NOTIFICATION_TYPES.GEOFENCE_ENTRY:
      return 'Branch Entry';
    case NOTIFICATION_TYPES.GEOFENCE_EXIT:
      return 'Geofence Exit';
    case NOTIFICATION_TYPES.PRE_ARRIVAL:
      return 'Pre-Arrival';
    default:
      return 'Notification';
  }
};

const normalizeRole = (role) => role?.toLowerCase?.().replace(/_/g, '-') ?? '';

export const isAdminUser = (userInfo) =>
  userInfo?.roles?.some((role) => {
    const normalized = normalizeRole(role);
    return normalized === 'admin' || normalized === 'superadmin';
  }) ?? false;

export const isBranchManagerUser = (userInfo) =>
  userInfo?.roles?.some((role) => normalizeRole(role) === 'branch-manager') ??
  false;

/** Canonical branch STOMP topics: /topic/{slug}/{action} */
const addBranchActionTopics = (topics, branchNameRaw) => {
  if (!branchNameRaw?.trim()) {
    return;
  }
  const slug = slugifyBranchName(branchNameRaw.trim());
  if (slug) {
    topics.add(`/topic/${slug}/factory-exit`);
    topics.add(`/topic/${slug}/factory-entry`);
    topics.add(`/topic/${slug}/branch-reached`);
    topics.add(`/topic/${slug}/branch-entry`);
    topics.add(`/topic/${slug}/geofence-entry`);
    topics.add(`/topic/${slug}/geofence-exit`);
    topics.add(`/topic/${slug}/pre-arrival`);
  }
};

/**
 * Admin WebSocket (tms-admin): persistent notifications from NotificationWebSocketPublisher.
 */
export const buildAdminNotificationTopics = (userInfo) => {
  const topics = new Set();
  const branchId = userInfo?.branchId;
  const branchNameRaw = userInfo?.branchName;
  const admin = isAdminUser(userInfo);
  const branchManager = isBranchManagerUser(userInfo);

  if (admin) {
    topics.add('/topic/admin/factory-exit');
    topics.add('/topic/admin/factory-entry');
    topics.add('/topic/admin/branch-reached');
    topics.add('/topic/admin/branch-entry');
    topics.add('/topic/admin/geofence-entry');
    topics.add('/topic/admin/geofence-exit');
    topics.add('/topic/admin/pre-arrival');
  }

  if (branchManager || (!admin && (branchId || branchNameRaw))) {
    if (branchId) {
      topics.add(`/topic/notifications/branch/${branchId}`);
    }
    addBranchActionTopics(topics, branchNameRaw);
  }

  return [...topics];
};

/**
 * Core WebSocket (tms-core): live job events (factory exit, branch reached).
 */
export const buildCoreArrivalTopics = (userInfo) => {
  const topics = new Set();
  const branchId = userInfo?.branchId;
  const branchNameRaw = userInfo?.branchName;
  const admin = isAdminUser(userInfo);
  const branchManager = isBranchManagerUser(userInfo);

  if (admin) {
    topics.add('/topic/admin/factory-exit');
    topics.add('/topic/admin/factory-entry');
    topics.add('/topic/admin/branch-reached');
    topics.add('/topic/admin/branch-entry');
    topics.add('/topic/admin/geofence-entry');
    topics.add('/topic/admin/geofence-exit');
    topics.add('/topic/admin/pre-arrival');
  }
  if (branchManager || (!admin && (branchId || branchNameRaw?.trim()))) {
    if (branchNameRaw?.trim()) {
      addBranchActionTopics(topics, branchNameRaw.trim());
    }
  }

  return [...topics];
};

/** Whether a saved notification belongs to the signed-in branch manager. */
export const notificationBelongsToUser = (payload, userInfo) => {
  if (!payload || isAdminUser(userInfo) || !isBranchManagerUser(userInfo)) {
    return true;
  }
  const userBranchId = userInfo?.branchId?.toString?.();
  if (!userBranchId) {
    return true;
  }
  const payloadBranchId = payload?.branchId?.toString?.();
  return !payloadBranchId || payloadBranchId === userBranchId;
};

/** Saved notification from tms-admin (factory exit, destination reached, pre-arrival, etc.). */
export const isPersistentNotificationPayload = (payload) => {
  if (payload == null) {
    return false;
  }
  // Core live job events use eventType; persisted rows use type + id.
  if (payload.eventType != null && payload.id == null) {
    return false;
  }
  return payload.id != null && (payload.title != null || payload.message != null || payload.type != null);
};

export const isFactoryExitPayload = (payload) =>
  payload != null && payload.eventType === 'FACTORY_EXIT';

export const isBranchReachedPayload = (payload) =>
  payload != null && payload.eventType === 'BRANCH_REACHED';

/**
 * Normalize core WebSocket payloads into a common shape for the bell UI.
 */
export const normalizeCoreNotification = (payload) => {
  if (payload == null) {
    return null;
  }

  if (isFactoryExitPayload(payload)) {
    return {
      kind: NOTIFICATION_TYPES.FACTORY_EXIT,
      ephemeralId: `factory_exit_${payload.jobId}`,
      title: payload.title || 'Factory Exit',
      message: payload.message || 'Vehicle has exited the factory.',
      jobId: payload.jobId,
      routeName: payload.routeName,
    };
  }

  if (isBranchReachedPayload(payload)) {
    return {
      kind: NOTIFICATION_TYPES.DESTINATION_REACHED,
      ephemeralId: `branch_reached_${payload.jobId}`,
      title: 'Branch Reached',
      message: payload.message || 'Vehicle has reached the branch.',
      jobId: payload.jobId,
      routeName: payload.routeName,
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
    };
  }

  return null;
};

/** Stable key so the same event is not shown twice (e.g. core live + admin saved). */
export const notificationEventKey = (payload) => {
  if (payload == null) {
    return null;
  }
  const notificationType = payload.type || payload.eventType;
  if (notificationType === NOTIFICATION_TYPES.FACTORY_EXIT || notificationType === 'FACTORY_EXIT') {
    if (payload.jobId != null) {
      return `factory_exit:job:${payload.jobId}`;
    }
    const vehicle = payload.vehicleNumber || payload.unit;
    if (vehicle) {
      return `factory_exit:${vehicle}`;
    }
  }
  if (
    notificationType === NOTIFICATION_TYPES.DESTINATION_REACHED ||
    notificationType === 'BRANCH_REACHED' ||
    notificationType === 'DESTINATION_REACHED'
  ) {
    if (payload.jobId != null && payload.orderId != null) {
      return `branch_reached:${payload.jobId}:${payload.orderId}`;
    }
    if (payload.id != null) {
      return `persist:${payload.id}`;
    }
  }
  if (payload.id != null) {
    return `persist:${payload.id}`;
  }
  if (payload.eventType != null && payload.jobId != null) {
    return `live:${payload.eventType}:${payload.jobId}`;
  }
  if (payload.jobId != null && payload.orderId != null) {
    return `live:BRANCH_REACHED:${payload.jobId}:${payload.orderId}`;
  }
  return null;
};

/** Merge notification lists by id and collapse duplicate factory-exit rows. */
export const mergeNotificationLists = (existing, incoming) => {
  const byId = new Map();
  [...existing, ...incoming].forEach((n) => {
    if (n?.id != null) {
      byId.set(n.id, n);
    }
  });
  return dedupeFactoryExitNotifications([...byId.values()]);
};

/** Collapse duplicate factory-exit rows (e.g. legacy per-branch copies for the same vehicle). */
export const dedupeFactoryExitNotifications = (notifications) => {
  const seenFactoryExit = new Set();
  return notifications.filter((n) => {
    if (n.type !== NOTIFICATION_TYPES.FACTORY_EXIT) {
      return true;
    }
    const key = n.message || n.title || String(n.id);
    if (seenFactoryExit.has(key)) {
      return false;
    }
    seenFactoryExit.add(key);
    return true;
  });
};

export const formatPersistentNotification = (n) => ({
  id: n.id,
  type: n.type,
  title: n.title || titleForNotificationType(n.type),
  message: n.message || n.title || titleForNotificationType(n.type),
  vehicleNumber: n.vehicleNumber,
  branchId: n.branchId,
  createdAt: n.createdAt ? new Date(n.createdAt) : new Date(),
  isRead: Boolean(n.isRead ?? n.read),
});
