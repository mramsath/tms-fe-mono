import { DEFAULT_VALUES } from '../constants/transportOrderConstants';

const asArray = (value) => (Array.isArray(value) ? value : []);

const normalizeMasterCategories = (masterData) => {
  if (!masterData) return [];
  if (Array.isArray(masterData)) return masterData;
  if (Array.isArray(masterData.content)) return masterData.content;
  return [];
};

const getProductsFromCategory = (category) => {
  const lite = category?.productLiteDTOS ?? category?.productLiteDtos;
  if (Array.isArray(lite)) return lite.filter(Boolean);
  if (lite && typeof lite === 'object') return [lite];
  return [];
};

const getUomArray = (product) => {
  const uomData = product?.uomData;
  if (Array.isArray(uomData)) return uomData.filter(Boolean);
  if (uomData && typeof uomData === 'object') return [uomData];
  return [];
};

const safeGetBranchIdByName = (branchName, branchData) => {
  if (!branchName || !Array.isArray(branchData)) return null;
  const normalizedName = String(branchName).trim().toLowerCase();
  const branch = branchData.find(
    (entry) =>
      entry?.branchName &&
      String(entry.branchName).trim().toLowerCase() === normalizedName
  );
  return branch?.id ?? branch?.branchId ?? null;
};

const safeGetProductIdByName = (productName, masterData) => {
  if (!productName) return null;
  const targetName = String(productName).trim().toLowerCase();
  for (const category of normalizeMasterCategories(masterData)) {
    for (const product of getProductsFromCategory(category)) {
      if (
        product?.name &&
        String(product.name).trim().toLowerCase() === targetName &&
        product.id != null &&
        product.id !== ''
      ) {
        return product.id;
      }
    }
  }
  return null;
};

const safeGetFirstUomId = (product) => {
  const firstUom = getUomArray(product).find(
    (u) => u?.id != null && u.id !== ''
  );
  return firstUom?.id ?? null;
};

const safeGetUomIdByName = (uomName, productName, masterData) => {
  const targetName =
    uomName != null && String(uomName).trim() !== ''
      ? String(uomName).trim().toLowerCase()
      : '';

  if (productName) {
    const targetProductName = String(productName).trim().toLowerCase();
    for (const category of normalizeMasterCategories(masterData)) {
      for (const product of getProductsFromCategory(category)) {
        if (
          !product?.name ||
          String(product.name).trim().toLowerCase() !== targetProductName
        ) {
          continue;
        }

        if (!targetName) {
          return safeGetFirstUomId(product);
        }

        const uom = getUomArray(product).find(
          (u) =>
            u?.uomName &&
            String(u.uomName).trim().toLowerCase() === targetName &&
            u.id != null &&
            u.id !== ''
        );
        if (uom) return uom.id;
        return safeGetFirstUomId(product);
      }
    }
    return null;
  }

  if (!targetName) return null;

  for (const category of normalizeMasterCategories(masterData)) {
    for (const product of getProductsFromCategory(category)) {
      const uom = getUomArray(product).find(
        (u) =>
          u?.uomName &&
          String(u.uomName).trim().toLowerCase() === targetName &&
          u.id != null &&
          u.id !== ''
      );
      if (uom) return uom.id;
    }
  }
  return null;
};

/**
 * Get first UOM id for a product (used when row has no uomName e.g. ERP import).
 */
export const getFirstUomIdForProduct = (productName, masterData) => {
  if (!productName || !masterData) return null;
  const targetName = String(productName).trim().toLowerCase();
  for (const category of normalizeMasterCategories(masterData)) {
    for (const product of getProductsFromCategory(category)) {
      if (
        product?.name &&
        String(product.name).trim().toLowerCase() === targetName
      ) {
        return safeGetFirstUomId(product);
      }
    }
  }
  return null;
};

/**
 * Resolve product's default package and max quantity per package.
 * Planning uses defaultPackageTypeId (or defaultPackageId) only; name/type are for display.
 * quantityPerPackage is the maximum limit of product quantity one package can hold.
 */
export const getProductPackageDef = (
  productName,
  productPackageDefinitions
) => {
  if (!productName || !productPackageDefinitions?.length) return null;
  const name = String(productName).trim().toLowerCase();
  const def = productPackageDefinitions.find(
    (d) =>
      String(d.name || '')
        .trim()
        .toLowerCase() === name
  );
  const packageId = def?.defaultPackageTypeId ?? def?.defaultPackageId;
  if (def && packageId != null && packageId !== '') {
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
  if (packageId == null || packageId === '' || !packageDefinitions?.length)
    return null;
  const id = Number(packageId);
  if (Number.isNaN(id)) return null;
  return (
    packageDefinitions.find(
      (d) => d && Number(d.packageTypeId ?? d.id) === id
    ) || null
  );
};

const getPackageColor = (pkgDef, product) => {
  const colorAttr = pkgDef?.attributes?.find(
    (attr) => attr?.name?.toLowerCase() === 'color'
  );
  if (colorAttr?.value) return colorAttr.value;

  const fallbackColor = product?.packageTypeDTO?.attributes?.find(
    (attr) => attr?.name?.toLowerCase() === 'color'
  );
  if (fallbackColor?.value) return fallbackColor.value;

  // 3️⃣ Last fallback: try name
  if (product?.packageTypeDTO?.name) {
    const name = product.packageTypeDTO.name.toLowerCase();
    if (name.includes('red')) return 'Red';
    if (name.includes('green')) return 'Green';
  }

  return 'Black';
};

const getColorFromAttributes = (attrs) => {
  if (!Array.isArray(attrs)) return null;
  const c = attrs.find((a) => String(a.name || '').toLowerCase() === 'color');
  return c?.value || null;
};

export const colorNameToHex = (name) => {
  if (!name) return '#757575';

  const map = {
    red: '#F44336',
    green: '#4CAF50',
    blue: '#2196F3',
    yellow: '#FFC107',
    orange: '#FF9800',
    purple: '#9C27B0',
    pink: '#E91E63',
    brown: '#795548',
    gray: '#9E9E9E',
    grey: '#9E9E9E',
    black: '#000000',
    white: '#FFFFFF',
  };

  return map[name.toLowerCase()] || name; // allow hex values too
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
  if (!Array.isArray(rawData)) {
    return { ordersPayload: [], displayPlan: { byBranch: [] } };
  }

  const safePackageDefinitions = asArray(packageDefinitions);
  const safeProductPackageDefinitions = asArray(productPackageDefinitions);
  const safeBranchData = asArray(branchData);

  const orderGroups = {};
  const displayByOrder = {};

  const validRows = rawData.filter((row) => {
    if (!row) return false;
    try {
      return !!safeGetBranchIdByName(row.branchName, safeBranchData);
    } catch {
      return false;
    }
  });

  validRows.forEach((row) => {
    try {
      const resolvedDeliveryDate =
        row.deliveryDateFrom || row.deliveryDate || row.earliestDeliveryDate || '';
      const orderKey = `${row.branchName || ''}_${resolvedDeliveryDate}`;

      const productId = safeGetProductIdByName(row.productName, masterData);
      const uomId =
        safeGetUomIdByName(row.uomName, row.productName, masterData) ||
        getFirstUomIdForProduct(row.productName, masterData);
      if (!productId || !uomId) return;

      const totalQty = Math.max(0, Number(row.totalItemQty) || 0);
      if (totalQty === 0) return;

      const product = safeProductPackageDefinitions.find(
        (p) =>
          p &&
          String(p.name || '')
            .trim()
            .toLowerCase() ===
            String(row.productName || '')
              .trim()
              .toLowerCase()
      );
      const packageId = product?.packageTypeId;
      const pkgDef =
        packageId != null
          ? getPackageDefById(packageId, safePackageDefinitions)
          : null;

      const attrColor = getColorFromAttributes(
        product?.packageTypeDTO?.attributes
      );

      const color = attrColor || getPackageColor(pkgDef, product);
      const packageType = pkgDef?.type ?? DEFAULT_VALUES.PACKAGE_TYPE;
      const primaryUom = getUomArray(product).find(
        (u) => String(u?.uomCode || '').toUpperCase() === 'CRATE'
      );

      const qtyPerPackage = Math.max(1, Number(primaryUom?.factor) || 1);

      if (!orderGroups[orderKey]) {
        const branchId = safeGetBranchIdByName(row.branchName, safeBranchData);
        const normalizedShift = (
          row.routeScheduleTime ||
          row.shiftName ||
          ''
        )
          .toString()
          .trim()
          .toUpperCase();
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
          routeScheduleTime: normalizedShift || null,
          priority: allowedPriorities.includes(normalizedPriority)
            ? normalizedPriority
            : DEFAULT_VALUES.PRIORITY,
          orderStatus: 'PENDING',
          earliestDeliveryDate:
            row.deliveryDateFrom ||
            row.deliveryDate ||
            row.earliestDeliveryDate ||
            new Date().toISOString(),
          ...(row.deliveryDateTo || row.latestDeliveryDate
            ? { latestDeliveryDate: row.deliveryDateTo || row.latestDeliveryDate }
            : {}),
        };
        displayByOrder[orderKey] = {
          orderKey,
          branchName: row.branchName || 'Unknown Branch',
          deliveryDateFrom: resolvedDeliveryDate,
          branchId: orderGroups[orderKey].branchId,
          byTypeKey: {},
        };
      }

      const typeKey = `${
        pkgDef?.packageTypeId ?? pkgDef?.id ?? packageType
      }_${color}`;
      const orderDisplay = displayByOrder[orderKey];
      if (!orderDisplay.byTypeKey[typeKey]) {
        orderDisplay.byTypeKey[typeKey] = {
          packageTypeId: pkgDef?.packageTypeId ?? pkgDef?.id,
          type: packageType,
          colorCode: colorNameToHex(color),
          color,
          displayName: `${pkgDef?.name ?? packageType} (${color})`,
          containers: [[]],
          totalContainers: 0,
        };
      }

      const group = orderDisplay.byTypeKey[typeKey];
      const containerItems = group.containers[0];

      let itemEntry = containerItems.find(
        (i) => i.productName === row.productName
      );
      if (!itemEntry) {
        itemEntry = {
          productName: row.productName,
          quantity: 0,
          qtyPerPackage: qtyPerPackage,
        };
        containerItems.push(itemEntry);
      }
      itemEntry.quantity += totalQty;
    } catch (error) {
      console.warn(
        'Skipping row during packing plan:',
        row?.productName || row?.branchName,
        error
      );
    }
  });

  // Second pass: Calculate totalContainers for each group after aggregation
  Object.values(displayByOrder).forEach((orderDisplay) => {
    Object.values(orderDisplay.byTypeKey).forEach((group) => {
      let total = 0;
      const containerItems = group?.containers?.[0];
      if (!Array.isArray(containerItems)) return;
      containerItems.forEach((item) => {
        if (!item) return;
        total += Math.ceil(item.quantity / (item.qtyPerPackage || 1));
      });
      group.totalContainers = total;
    });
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
  if (!initialOrdersPayload?.length || !editableByBranch?.length)
    return initialOrdersPayload ?? [];
  const branchNameFromOrder = (order) =>
    order.orderName?.replace(/^Order from /, '') || '';

  const deliveryDatesMatch = (a, b) => {
    if (!a && !b) return true;
    if (a === b) return true;
    return String(a).slice(0, 10) === String(b).slice(0, 10);
  };

  return initialOrdersPayload.map((order) => {
    const branchPlan = editableByBranch.find(
      (b) =>
        b.branchName === branchNameFromOrder(order) &&
        deliveryDatesMatch(b.deliveryDateFrom, order.earliestDeliveryDate)
    );
    if (!branchPlan?.byPackageType?.length) return order;

    const packageDefinitionDTO = [];
    branchPlan.byPackageType.forEach((group) => {
      const groupedItems = {};
      (group.containers || []).forEach((containerItems) => {
        (containerItems || []).forEach((item) => {
          if (!item?.productName) return;
          const productId = safeGetProductIdByName(item.productName, masterData);
          if (productId && item.quantity > 0) {
            if (!groupedItems[productId]) {
              groupedItems[productId] = {
                productId,
                qty: 0,
                qtyPerPackage: item.qtyPerPackage || 1, // Store for recalculation
              };
            }
            groupedItems[productId].qty += Number(item.quantity) || 0;
          }
        });
      });

      const transportItemCreateDTOS = Object.values(groupedItems).map(it => ({
        productId: it.productId,
        qty: it.qty
      }));
      
      if (transportItemCreateDTOS.length) {
        // Recalculate packageQty based on grouped items
        let packageQty = 0;
        Object.values(groupedItems).forEach(item => {
          packageQty += Math.ceil(item.qty / (item.qtyPerPackage || 1));
        });

        packageDefinitionDTO.push({
          packageTypeId: group.packageTypeId,
          type: group.type || 'Crate',
          packageQty: group.totalContainers || packageQty || 1,
          transportItemCreateDTOS,
        });
      }
    });

    return {
      ...order,
      routeScheduleTime: order.routeScheduleTime,
      packageDefinitionDTO,
      // routeScheduleTime: 'MORNING',
    };
  });
};
