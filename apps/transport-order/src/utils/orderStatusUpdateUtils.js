import { ORDER_STATUSES } from '../constants/transportOrderConstants';

const normalizeStatus = (status) =>
  String(status || '')
    .trim()
    .toUpperCase();

export const MANUAL_STATUS_TRANSITIONS = {
  [ORDER_STATUSES.LOADED]: ORDER_STATUSES.DISPATCHED,
  [ORDER_STATUSES.DISPATCHED]: ORDER_STATUSES.DELIVERED,
};

export const getManualStatusUpdateOptions = (orderStatus) => {
  const current = normalizeStatus(orderStatus);

  if (current === ORDER_STATUSES.CONFIRMED) {
    return [];
  }

  const nextStatus = MANUAL_STATUS_TRANSITIONS[current];

  if (!nextStatus) return [];

  return [{ currentStatus: current, nextStatus }];
};

export const isConfirmedTransportOrder = (orderOrStatus) => {
  const status = normalizeStatus(
    typeof orderOrStatus === 'object'
      ? orderOrStatus?.orderStatus
      : orderOrStatus
  );
  return status === ORDER_STATUSES.CONFIRMED;
};

export const canModifyTransportOrder = (orderOrStatus) =>
  !isConfirmedTransportOrder(orderOrStatus);

export const canManuallyUpdateOrderStatus = (orderStatus) =>
  getManualStatusUpdateOptions(orderStatus).length > 0;
