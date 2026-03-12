import {
  getBranchIdByName,
  getProductIdByName,
  getUomIdByName,
} from './transportOrderUtils';
import { DEFAULT_VALUES } from '../constants/transportOrderConstants';

/**
 * Get first UOM id for a product (used when row has no uomName e.g. ERP import).
 */
export const getFirstUomIdForProduct = (productName, masterData) => {
  if (!productName || !masterData) return null;
  const targetName = String(productName).trim().toLowerCase();
  for (const category of masterData) {
    const product = category.productLiteDTOS.find(
      (p) => String(p.name).trim().toLowerCase() === targetName
    );
    if (product && product.uomData?.length) {
      return product.uomData[0].id;
    }
  }
  return null;
};

/**
 * Resolve product's default package and max quantity per package.
 * Planning uses defaultPackageTypeId (or defaultPackageId) only; name/type are for display.
 * quantityPerPackage is the maximum limit of product quantity one package can hold.
 */
export const getProductPackageDef = (productName, productPackageDefinitions) => {
  if (!productName || !productPackageDefinitions?.length) return null;
  const name = String(productName).trim().toLowerCase();
  const def = productPackageDefinitions.find(
    (d) => String(d.productName || '').trim().toLowerCase() === name
  );
  const packageId = def?.defaultPackageTypeId ?? def?.defaultPackageId;
  if (def && (packageId != null && packageId !== '')) {
    return {
      defaultPackageTypeId: Number(packageId),
      defaultPackageType: def.defaultPackageType || null,
      quantityPerPackage: Math.max(1, Number(def.quantityPerPackage) || 1),
    };
  }
  return null;
};

/**
 * Get package definition by id (packageTypeId or id). Used for planning; not by name or type.
 */
export const getPackageDefById = (packageId, packageDefinitions) => {
  if (packageId == null || packageId === '' || !packageDefinitions?.length) return null;
  const id = Number(packageId);
  if (Number.isNaN(id)) return null;
  return (
    packageDefinitions.find(
      (d) => Number(d.packageTypeId ?? d.id) === id
    ) || null
  );
};

/**
 * Plan optimal packing: for each imported row, split quantity into full packages + remainder
 * using product's default package and max quantity per package (quantityPerPackage = max capacity).
 * When item quantity exceeds 100% of one package, additional same-type packages are planned;
 * package count increases per product line and is aggregated per branch.
 *
 * @param {Array} rawData - rows with branchName, productName, totalItemQty, deliveryDateFrom, orderDateTime, ...
 * @param {Array} packageDefinitions - from API (id, type, colorCode, displayName)
 * @param {Array} productPackageDefinitions - from API (productName, defaultPackageType, quantityPerPackage as max)
 * @param {Array} masterData - category/product master
 * @param {Array} branchData - branches
 * @param {number} defaultCustomerId
 * @returns {{ ordersPayload: Array, displayPlan: { byBranch: Array } }}
 */
export const planPackingFromImportedRows = (
  rawData,
  packageDefinitions,
  productPackageDefinitions,
  masterData,
  branchData,
  defaultCustomerId
) => {
  const orderGroups = {};
  // Per-order display: orderKey -> { branchName, deliveryDateFrom, byTypeKey: { typeKey -> { packageDef, containers } } }
  const displayByOrder = {};

  const validRows = rawData.filter((row) => {
    const branchId = getBranchIdByName(row.branchName, branchData);
    return !!branchId;
  });

  validRows.forEach((row) => {
    const orderKey = `${row.branchName || ''}_${row.deliveryDateFrom || ''}`;

    const productId = getProductIdByName(row.productName, masterData);
    const uomId =
      getUomIdByName(row.uomName, row.productName, masterData) ||
      getFirstUomIdForProduct(row.productName, masterData);
    if (!productId || !uomId) return;

    const totalQty = Math.max(0, Number(row.totalItemQty) || 0);
    if (totalQty === 0) return;

    const productDef = getProductPackageDef(
      row.productName,
      productPackageDefinitions
    );
    const packageId = productDef?.defaultPackageTypeId;
    const pkgDef =
      packageId != null
        ? getPackageDefById(packageId, packageDefinitions)
        : null;
    const packageType = pkgDef?.type ?? DEFAULT_VALUES.PACKAGE_TYPE;
    const qtyPerPackage = productDef?.quantityPerPackage ?? 1;

    const fullContainers = Math.floor(totalQty / qtyPerPackage);
    const remainder = totalQty % qtyPerPackage;

    if (!orderGroups[orderKey]) {
      const branchId = getBranchIdByName(row.branchName, branchData);
      const normalizedPriority =
        typeof row.priority === 'string'
          ? row.priority.trim().toUpperCase()
          : undefined;
      const allowedPriorities = ['LOW', 'MEDIUM', 'HIGH'];

      orderGroups[orderKey] = {
        customerId: defaultCustomerId || DEFAULT_VALUES.CUSTOMER_ID,
        branchId,
        orderName: `Order from ${row.branchName || 'Unknown Branch'}`,
        orderDate: new Date().toISOString(),
        orderDateTime: row.orderDateTime || new Date().toISOString(),
        pickupLocationId: 0,
        deliveryLocationId: branchId,
        priority: allowedPriorities.includes(normalizedPriority)
          ? normalizedPriority
          : DEFAULT_VALUES.PRIORITY,
        orderStatus: 'PENDING',
        earliestDeliveryDate:
          row.deliveryDateFrom ||
          row.earliestDeliveryDate ||
          new Date().toISOString(),
        ...(row.deliveryDateTo || row.latestDeliveryDate
          ? { latestDeliveryDate: row.deliveryDateTo || row.latestDeliveryDate }
          : {}),
        packageCreateDTOS: [],
      };
      displayByOrder[orderKey] = {
        orderKey,
        branchName: row.branchName || 'Unknown Branch',
        deliveryDateFrom: row.deliveryDateFrom,
        branchId: orderGroups[orderKey].branchId,
        byTypeKey: {},
      };
    }

    const typeKey = String(pkgDef?.packageTypeId ?? pkgDef?.id ?? packageType);
    const orderDisplay = displayByOrder[orderKey];
    if (!orderDisplay.byTypeKey[typeKey]) {
      orderDisplay.byTypeKey[typeKey] = {
        packageTypeId: pkgDef?.packageTypeId ?? pkgDef?.id,
        type: packageType,
        colorCode: pkgDef?.colorCode ?? '#757575',
        displayName: pkgDef?.displayName ?? pkgDef?.name ?? packageType,
        containers: [],
      };
    }

    for (let i = 0; i < fullContainers; i++) {
      const transportItem = {
        productId,
        totalItemQty: qtyPerPackage,
        uomId,
      };
      orderGroups[orderKey].packageCreateDTOS.push({
        type: packageType,
        transportItemCreateDTOS: [transportItem],
      });
      orderDisplay.byTypeKey[typeKey].containers.push([
        { productName: row.productName, quantity: qtyPerPackage },
      ]);
    }
    if (remainder > 0) {
      const transportItem = {
        productId,
        totalItemQty: remainder,
        uomId,
      };
      orderGroups[orderKey].packageCreateDTOS.push({
        type: packageType,
        transportItemCreateDTOS: [transportItem],
      });
      orderDisplay.byTypeKey[typeKey].containers.push([
        { productName: row.productName, quantity: remainder },
      ]);
    }
  });

  const ordersPayload = Object.values(orderGroups);
  const byBranch = Object.values(displayByOrder).map((o) => ({
    ...o,
    byPackageType: Object.values(o.byTypeKey),
  }));

  return {
    ordersPayload,
    displayPlan: { byBranch },
  };
};

/**
 * Build orders payload from editable plan (e.g. after user moves items).
 * Preserves order metadata from initialPayload; replaces packageCreateDTOS from editable byBranch.
 */
export const buildOrdersPayloadFromEditablePlan = (
  initialOrdersPayload,
  editableByBranch,
  masterData
) => {
  if (!initialOrdersPayload?.length || !editableByBranch?.length) return initialOrdersPayload ?? [];
  return initialOrdersPayload.map((order) => {
    const orderKey = `${order.orderName?.replace(/Order from /, '') || ''}_${order.earliestDeliveryDate || ''}`;
    const branchPlan = editableByBranch.find(
      (b) => `${b.branchName || ''}_${b.deliveryDateFrom || ''}` === orderKey
    );
    if (!branchPlan?.byPackageType?.length) return order;

    const packageCreateDTOS = [];
    branchPlan.byPackageType.forEach((group) => {
      (group.containers || []).forEach((containerItems) => {
        const transportItemCreateDTOS = [];
        (containerItems || []).forEach((item) => {
          const productId = getProductIdByName(item.productName, masterData);
          const uomId = getFirstUomIdForProduct(item.productName, masterData);
          if (productId && uomId && (item.quantity > 0)) {
            transportItemCreateDTOS.push({
              productId,
              totalItemQty: Number(item.quantity) || 0,
              uomId,
            });
          }
        });
        if (transportItemCreateDTOS.length) {
          packageCreateDTOS.push({
            type: group.type || 'Crate',
            transportItemCreateDTOS,
          });
        }
      });
    });

    return { ...order, packageCreateDTOS };
  });
};
