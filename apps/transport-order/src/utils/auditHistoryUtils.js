import { ORDER_STATUS_DISPLAY_NAMES } from '../constants/transportOrderConstants';

const normalizeAuditStatus = (value) => {
  if (value == null) return '';
  const normalized = String(value).trim();
  if (
    !normalized ||
    normalized === '-' ||
    normalized.toLowerCase() === 'null'
  ) {
    return '';
  }
  return normalized.toUpperCase();
};

const resolveAuditPreviousStatus = (event = {}) =>
  normalizeAuditStatus(
    event.previousStatus ??
      event.oldStatus ??
      event.fromStatus ??
      event.previousValue
  );

const resolveAuditNewStatus = (event = {}) =>
  normalizeAuditStatus(
    event.newStatus ?? event.status ?? event.toStatus ?? event.newValue
  );

const inferPreviousStatus = (previousStatus, newStatus) => {
  if (previousStatus) return previousStatus;

  switch (newStatus) {
    case 'PLANNED':
      return 'PENDING';
    case 'LOADED':
      return 'PLANNED';
    case 'DISPATCHED':
      return 'LOADED';
    case 'DELIVERED':
      return 'DISPATCHED';
    default:
      return '';
  }
};

const formatStatusLabel = (status) => {
  const normalized = normalizeAuditStatus(status);
  if (!normalized) return '-';
  return ORDER_STATUS_DISPLAY_NAMES[normalized] || normalized;
};

export const formatAuditStatusChangeDetails = (event = {}) => {
  const newStatus = resolveAuditNewStatus(event);
  const previousStatus = inferPreviousStatus(
    resolveAuditPreviousStatus(event),
    newStatus
  );

  return `Order status: ${formatStatusLabel(previousStatus)} → ${formatStatusLabel(newStatus)}`;
};

export const formatAuditQuantityAdjustmentDetails = (event = {}) => {
  const original =
    event.originalQuantity ??
    event.previousQuantity ??
    event.oldQuantity ??
    '-';
  const adjusted =
    event.adjustedQuantity ??
    event.newQuantity ??
    event.quantity ??
    '-';

  const source = event.source ? ` (${event.source})` : '';
  return `Package #${event.packageId ?? '-'}: ${original} → ${adjusted}${source}`;
};

export const formatAuditEventDetails = (event = {}) => {
  if (event.eventType === 'QUANTITY_ADJUSTMENT') {
    return formatAuditQuantityAdjustmentDetails(event);
  }

  if (event.eventType === 'STATUS_CHANGE') {
    return formatAuditStatusChangeDetails(event);
  }

  return event.notes || '-';
};
