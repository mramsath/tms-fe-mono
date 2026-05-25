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

const normalizeRole = (role) => role?.toLowerCase?.().replace(/_/g, '-') ?? '';

export const isAdminUser = (userInfo) =>
  userInfo?.roles?.some((role) => normalizeRole(role) === 'admin') ?? false;

export const isBranchManagerUser = (userInfo) =>
  userInfo?.roles?.some((role) => normalizeRole(role) === 'branch-manager') ??
  false;

/** Canonical branch STOMP topics: /topic/{slug}/{action} */
const addBranchActionTopics = (topics, branchNameRaw, { includePreArrival = false } = {}) => {
  if (!branchNameRaw?.trim()) {
    return;
  }
  const branchName = branchNameRaw.trim();
  const slug = slugifyBranchName(branchName);
  if (slug) {
    topics.add(`/topic/${slug}/factory-exit`);
    if (includePreArrival) {
      topics.add(`/topic/${slug}/pre-arrival`);
    }
    topics.add(`/topic/${slug}/branch-reached`);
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
    topics.add('/topic/admin/pre-arrival');
    topics.add('/topic/admin/branch-reached');
  }

  if (branchManager || (!admin && (branchId || branchNameRaw))) {
    if (branchId) {
      topics.add(`/topic/notifications/branch/${branchId}`);
    }
    addBranchActionTopics(topics, branchNameRaw, { includePreArrival: true });
  }

  return [...topics];
};

/**
 * Core WebSocket (tms-core): live job events (factory exit, pre-arrival, branch reached).
 */
export const buildCoreArrivalTopics = (userInfo) => {
  const topics = new Set();
  const branchId = userInfo?.branchId;
  const branchNameRaw = userInfo?.branchName;
  const admin = isAdminUser(userInfo);
  const branchManager = isBranchManagerUser(userInfo);

  if (admin) {
    topics.add('/topic/admin/factory-exit');
    topics.add('/topic/admin/pre-arrival');
    topics.add('/topic/admin/branch-reached');
  }
  if (branchManager || (!admin && (branchId || branchNameRaw?.trim()))) {
    if (branchNameRaw?.trim()) {
      addBranchActionTopics(topics, branchNameRaw.trim(), { includePreArrival: true });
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

/** Live PRE_ARRIVAL from TransportJobMonitor (disabled in core; kept for future use). */
export const isPreArrivalPayload = (payload) =>
  payload != null && payload.eventType === 'PRE_ARRIVAL';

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
      title: 'Factory Exit',
      message: payload.message || 'Vehicle has exited the factory.',
      jobId: payload.jobId,
      routeName: payload.routeName,
      showEtaDialog: false,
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
      showEtaDialog: false,
    };
  }

  // Pre-arrival live updates from core TransportJobMonitor / geofence trigger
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

/** Stable key so the same event is not shown twice (e.g. core live + admin saved). */
export const notificationEventKey = (payload) => {
  if (payload == null) {
    return null;
  }
  const notificationType = payload.type || payload.eventType;
  if (notificationType === NOTIFICATION_TYPES.FACTORY_EXIT || notificationType === 'FACTORY_EXIT') {
    const vehicle = payload.vehicleNumber;
    if (vehicle) {
      return `factory_exit:${vehicle}`;
    }
    if (payload.jobId != null) {
      return `factory_exit:job:${payload.jobId}`;
    }
  }
  if (payload.id != null) {
    return `persist:${payload.id}`;
  }
  if (payload.eventType != null && payload.jobId != null) {
    const eta = payload.etaMinutes ?? payload.etaInMinutes;
    if (payload.eventType === 'PRE_ARRIVAL' && eta != null) {
      return `live:PRE_ARRIVAL:${payload.jobId}:${eta}`;
    }
    return `live:${payload.eventType}:${payload.jobId}`;
  }
  if (payload.jobId != null && payload.orderId != null) {
    return `live:BRANCH_REACHED:${payload.jobId}:${payload.orderId}`;
  }
  return null;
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
  message: n.message,
  createdAt: n.createdAt ? new Date(n.createdAt) : new Date(),
  isRead: n.read ?? n.isRead ?? false,
});
