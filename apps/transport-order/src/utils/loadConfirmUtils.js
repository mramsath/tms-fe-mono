import {
  confirmTransportJob,
  confirmTransportJobLoad,
} from '../services/TransportJobServicesV2';

export const getPackageAdjustmentKey = (orderId, packageId) =>
  `${orderId}-${packageId}`;

export const getPackageId = (pkg) => pkg?.packageId ?? pkg?.id ?? null;

export const getOriginalPackageQty = (pkg) =>
  pkg?.packageQty != null ? Number(pkg.packageQty) : 0;

export const getDefaultAdjustedPackageQty = (pkg) => {
  if (pkg?.adjustedPackageQty != null) {
    return Number(pkg.adjustedPackageQty);
  }
  return getOriginalPackageQty(pkg);
};

export const getEffectivePackageQty = (pkg, orderId, adjustments = {}) => {
  const packageId = getPackageId(pkg);
  if (packageId == null) return getDefaultAdjustedPackageQty(pkg);
  const key = getPackageAdjustmentKey(orderId, packageId);
  if (adjustments[key] !== undefined) return adjustments[key];
  return getDefaultAdjustedPackageQty(pkg);
};

export const isPackageQtyChanged = (pkg, orderId, adjustments = {}) => {
  const effective = getEffectivePackageQty(pkg, orderId, adjustments);
  return effective !== getOriginalPackageQty(pkg);
};

export const hasAnyPackageQtyChanges = (orders = [], adjustments = {}) => {
  for (const order of orders) {
    const orderId = order?.id;
    if (!orderId) continue;
    const packages = Array.isArray(order?.packageDTOS) ? order.packageDTOS : [];
    for (const pkg of packages) {
      if (isPackageQtyChanged(pkg, orderId, adjustments)) return true;
    }
  }
  return false;
};

export const buildLoadConfirmPayload = (orders = [], adjustments = {}) => {
  const payloadOrders = [];

  for (const order of orders) {
    const orderId = order?.id;
    if (!orderId) continue;

    const packages = Array.isArray(order?.packageDTOS) ? order.packageDTOS : [];
    const packageAdjustments = [];

    for (const pkg of packages) {
      const packageId = getPackageId(pkg);
      if (packageId == null) continue;

      const adjustedPackageQty = getEffectivePackageQty(
        pkg,
        orderId,
        adjustments
      );
      const original = getOriginalPackageQty(pkg);

      if (adjustedPackageQty !== original) {
        packageAdjustments.push({ packageId, adjustedPackageQty });
      }
    }

    const entry = { orderId };
    if (packageAdjustments.length > 0) {
      entry.packageAdjustments = packageAdjustments;
    }
    payloadOrders.push(entry);
  }

  return { orders: payloadOrders };
};

export const confirmOrdersWithOptionalAdjustments = async (
  orderIds = [],
  orders = [],
  adjustments = {}
) => {
  const orderIdSet = new Set(orderIds);
  const relevantOrders = orders.filter((o) => orderIdSet.has(o?.id));

  if (hasAnyPackageQtyChanges(relevantOrders, adjustments)) {
    const payload = buildLoadConfirmPayload(relevantOrders, adjustments);
    return confirmTransportJobLoad(payload);
  }

  return confirmTransportJob(orderIds);
};

export const clearAdjustmentsForOrders = (adjustments, orderIds = []) => {
  const next = { ...adjustments };
  orderIds.forEach((orderId) => {
    Object.keys(next).forEach((key) => {
      if (key.startsWith(`${orderId}-`)) {
        delete next[key];
      }
    });
  });
  return next;
};
