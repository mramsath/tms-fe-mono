const normalizeConfirmationValue = (value) => {
  if (value === true || value === 'true') {
    return { confirmed: true, label: 'Confirmed' };
  }

  if (value === false || value === 'false') {
    return { confirmed: false, label: 'Pending' };
  }

  if (value == null || value === '') {
    return { confirmed: false, label: 'Pending' };
  }

  const normalized = String(value).trim().toUpperCase();
  if (['CONFIRMED', 'YES', 'Y', 'DONE', 'COMPLETED'].includes(normalized)) {
    return { confirmed: true, label: 'Confirmed' };
  }
  if (['PENDING', 'NO', 'N', 'NOT_CONFIRMED', 'UNCONFIRMED'].includes(normalized)) {
    return { confirmed: false, label: 'Pending' };
  }

  return { confirmed: true, label: String(value) };
};

export const getDriverConfirmationStatus = (order) =>
  normalizeConfirmationValue(
    order?.driverConfirm ??
      order?.driverConfirmed ??
      order?.isDriverConfirmed ??
      order?.driverConfirmation
  );

export const getBranchManagerConfirmationStatus = (order) =>
  normalizeConfirmationValue(
    order?.branchConfirm ??
      order?.branchConfirmed ??
      order?.branchManagerConfirm ??
      order?.branchManagerConfirmed ??
      order?.managerConfirm ??
      order?.managerConfirmed ??
      order?.isBranchManagerConfirmed ??
      order?.branchManagerConfirmation
  );

export const getOrderDeliveryConfirmation = (order) => ({
  driver: getDriverConfirmationStatus(order),
  branchManager: getBranchManagerConfirmationStatus(order),
});
