import {
  DEFAULT_VALUES,
  HIDDEN_FRONTEND_STATUSES,
  ORDER_STATUS_DISPLAY_NAMES,
  STATUS_DISPLAY_ORDER,
} from '../constants/transportOrderConstants';
import { formatDateForAPI } from './dateUtils';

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

const normalizeMasterCategories = (masterData) => {
  if (!masterData) return [];
  if (Array.isArray(masterData)) return masterData;
  if (Array.isArray(masterData.content)) return masterData.content;
  return [];
};

// Data conversion utilities
export const getCategoryIdByName = (categoryName, masterData) => {
  if (!categoryName || !masterData) return null;
  const category = masterData.find(
    (cat) =>
      cat?.categoryName &&
      cat.categoryName.toLowerCase().trim() ===
        categoryName.toLowerCase().trim()
  );
  return category ? category.categoryId : null;
};

export const getProductIdByName = (productName, masterData) => {
  if (!productName || !masterData) return null;
  const targetName = productName.toLowerCase().trim();
  for (const category of normalizeMasterCategories(masterData)) {
    for (const product of getProductsFromCategory(category)) {
      if (
        product?.name &&
        product.name.toLowerCase().trim() === targetName &&
        product.id != null &&
        product.id !== ''
      ) {
        return product.id;
      }
    }
  }
  return null;
};

export const getUomIdByName = (uomName, productName, masterData) => {
  if (!masterData) return null;

  const getFirstUomId = (product) => {
    const firstUom = getUomArray(product).find(
      (u) => u?.id != null && u.id !== ''
    );
    return firstUom?.id ?? null;
  };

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
          return getFirstUomId(product);
        }

        const uom = getUomArray(product).find(
          (u) =>
            u?.uomName &&
            String(u.uomName).trim().toLowerCase() === targetName &&
            u.id != null &&
            u.id !== ''
        );
        if (uom) return uom.id;
        return getFirstUomId(product);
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

export const getBranchIdByName = (branchName, branchData) => {
  if (!branchName || !branchData || !Array.isArray(branchData)) return null;
  const normalizedName = String(branchName).trim().toLowerCase();
  const branch = branchData.find(
    (entry) =>
      entry?.branchName &&
      String(entry.branchName).trim().toLowerCase() === normalizedName
  );
  return branch?.id ?? branch?.branchId ?? null;
};

export const formatBranchNameForDisplay = (branchName) => {
  if (branchName == null) return 'Unknown';

  const normalized = String(branchName).trim();
  if (!normalized) return 'Unknown';

  return normalized
    .toLowerCase()
    .split(/(\s+|-)/)
    .map((part) => {
      if (/^(\s+|-)$/.test(part)) return part;
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join('');
};

// Data extraction utilities
export const extractCategoriesFromMasterData = (masterData) => {
  if (!masterData || !Array.isArray(masterData)) return [];
  return masterData.map((cat) => ({
    id: cat.categoryId,
    name: cat.categoryName,
  }));
};

export const extractAllProductsFromMasterData = (masterData) => {
  if (!masterData || !Array.isArray(masterData)) return [];
  return masterData.flatMap((cat) => {
    const products = cat?.productLiteDTOS || [];
    return products
      .filter((prod) => prod?.id != null)
      .map((prod) => ({
        id: prod.id,
        name: prod.name,
        categoryId: cat?.categoryId,
        uomData: (Array.isArray(prod.uomData) ? prod.uomData : [])
          .filter((uom) => uom?.id != null)
          .map((uom) => ({
            id: uom.id,
            uomCode: uom.uomCode,
            uomName: uom.uomName,
          })),
      }));
  });
};

export const extractProductsByCategory = (categoryId, masterData) => {
  if (!categoryId || !masterData) return [];
  const category = masterData.find((cat) => cat?.categoryId === categoryId);
  if (!category) return [];

  const products = category.productLiteDTOS || [];
  return products
    .filter((prod) => prod?.id != null)
    .map((prod) => ({
      id: prod.id,
      name: prod.name,
      categoryId: category.categoryId,
      uomData: (Array.isArray(prod.uomData) ? prod.uomData : [])
        .filter((uom) => uom?.id != null)
        .map((uom) => ({
          id: uom.id,
          uomCode: uom.uomCode,
          uomName: uom.uomName,
        })),
    }));
};

export const extractPackageTypesFromPackageData = (packageData) => {
  if (!packageData || !Array.isArray(packageData)) return [];
  const uniqueTypes = [
    ...new Set(
      packageData
        .map((pkg) => pkg.type)
        .filter(
          (type) => type && typeof type === 'string' && type.trim() !== ''
        )
    ),
  ];
  return uniqueTypes.map((type) => {
    // Find the first package with this type to get the ID
    const packageWithType = packageData.find((pkg) => pkg.type === type);
    return {
      label: type,
      value: type,
      id: packageWithType?.id || null,
    };
  });
};

export const extractBranchesFromCustomers = (customers) => {
  if (!customers || !Array.isArray(customers)) return [];

  const allBranches = [];
  customers.forEach((customer) => {
    if (customer.branchLocations && Array.isArray(customer.branchLocations)) {
      customer.branchLocations.forEach((branch) => {
        if (
          branch &&
          branch.id &&
          branch.branchName &&
          typeof branch.id === 'number' &&
          typeof branch.branchName === 'string' &&
          branch.branchName.trim() !== ''
        ) {
          allBranches.push({
            id: branch.id,
            branchName: branch.branchName.trim(),
          });
        }
      });
    }
  });

  // Remove duplicates based on branch ID
  return allBranches.filter(
    (branch, index, self) => index === self.findIndex((b) => b.id === branch.id)
  );
};

export const getTransportOrderItemCount = (order) => {
  if (!order) return 0;

  const productSet = new Set();

  if (Array.isArray(order.packageDTOS)) {
    order.packageDTOS.forEach((pkg) => {
      (pkg.transportItemDTOS || []).forEach((item) => {
        const productName = item.product?.name;
        if (productName) {
          productSet.add(productName);
        }
      });
    });

    return productSet.size;
  }

  if (Array.isArray(order.transportItemDTOS)) {
    order.transportItemDTOS.forEach((item) => {
      const productName = item.product?.name;
      if (productName) {
        productSet.add(productName);
      }
    });

    return productSet.size;
  }

  return Number(order.productCount) || 0;
};

export const getTransportOrderCrateCount = (order) => {
  if (!order || !Array.isArray(order.packageDTOS)) return 0;

  const grouped = {};

  order.packageDTOS.forEach((pkg) => {
    (pkg.transportItemDTOS || []).forEach((item) => {
      const name = item.product?.name || 'Unknown Product';

      const factor =
        item.product?.uomData?.find((u) => u.uomCode === 'CRATE')?.factor || 1;

      if (!grouped[name]) {
        grouped[name] = {
          totalQty: 0,
          factor,
        };
      }

      grouped[name].totalQty += Number(item.totalItemQty || 0);
    });
  });

  // ✅ calculate total crate count
  return Object.values(grouped).reduce((total, data) => {
    const packageCount = Math.ceil(data.totalQty / data.factor);
    return total + packageCount;
  }, 0);
};

export const getTransportOrderPackageQty = (order) => {
  if (!order || !Array.isArray(order.packageDTOS)) return 0;

  return order.packageDTOS.reduce((total, pkg) => {
    return total + Number(pkg.packageQty || 0);
  }, 0);
};
// Data organization utilities
export const organizeBulkUploadData = (
  rawData,
  masterData,
  branchData,
  defaultCustomerId
) => {
  const orderGroups = {};

  // Filter out rows with invalid branch IDs first
  const validRows = rawData.filter((row) => {
    const branchId = getBranchIdByName(row.branchName, branchData);
    if (!branchId) {
      console.error(
        `No valid branch ID found for branch name: ${row.branchName}`
      );
      return false;
    }
    return true;
  });

  validRows.forEach((row) => {
    // Create a unique key for each order based on branch and delivery date (single)
    const orderKey = `${row.branchName || ''}_${row.deliveryDateFrom || ''}`;

    if (!orderGroups[orderKey]) {
      const branchId = getBranchIdByName(row.branchName, branchData);

      // Normalize and validate optional fields from Excel
      const normalizedPriority =
        typeof row.priority === 'string'
          ? row.priority.trim().toUpperCase()
          : undefined;
      const allowedPriorities = ['LOW', 'MEDIUM', 'HIGH'];

      orderGroups[orderKey] = {
        customerId: defaultCustomerId || DEFAULT_VALUES.CUSTOMER_ID,
        branchId: branchId,
        orderName: `Order from ${row.branchName || 'Unknown Branch'}`,
        orderDate: new Date().toISOString(),
        orderDateTime: row.orderDateTime || new Date().toISOString(),
        pickupLocationId: 0,
        deliveryLocationId: branchId,
        priority: allowedPriorities.includes(normalizedPriority)
          ? normalizedPriority
          : DEFAULT_VALUES.PRIORITY,
        orderStatus: 'PENDING', // Set orderStatus at code level
        earliestDeliveryDate:
          row.deliveryDateFrom ||
          row.earliestDeliveryDate ||
          new Date().toISOString(),
        ...(row.deliveryDateTo || row.latestDeliveryDate
          ? { latestDeliveryDate: row.deliveryDateTo || row.latestDeliveryDate }
          : {}),
        packageCreateDTOS: [],
      };
    }

    // Create a package for each transport item with quantities from Excel
    const packageData = {
      // Don't include productPackageId for bulk upload creation
      type: row.packageType || DEFAULT_VALUES.PACKAGE_TYPE,
      packageQty: Number(row.packageQty) || DEFAULT_VALUES.PACKAGE_QUANTITY,
      transportItemCreateDTOS: [],
    };
    console.log({ row, masterData });

    // Convert names to IDs and add transport item data
    const productId = getProductIdByName(row.productName, masterData);
    console.log('productId', productId);
    const uomId = getUomIdByName(row.uomName, row.productName, masterData);
    console.log('uomId', uomId);
    if (productId && uomId) {
      const transportItem = {
        productId: productId,
        totalItemQty:
          Number(row.totalItemQty) || DEFAULT_VALUES.TOTAL_ITEM_QUANTITY,
        uomId: uomId,
      };
      packageData.transportItemCreateDTOS.push(transportItem);
    }

    // Add new package for each row
    orderGroups[orderKey].packageCreateDTOS.push(packageData);

    // If an id is provided in the sheet, set it as orderId for update payloads
    if (row.id && !orderGroups[orderKey].orderId) {
      const parsedId = Number(row.id);
      if (!Number.isNaN(parsedId) && parsedId > 0) {
        orderGroups[orderKey].orderId = parsedId;
      }
    }
  });

  return Object.values(orderGroups);
};

export const organizeBulkUploadDataERP = (
  rawData,
  masterData,
  branchData,
  defaultCustomerId
) => {
  const orderGroups = {};

  // Filter out rows with invalid branch IDs first
  const validRows = rawData.filter((row) => {
    const branchId = getBranchIdByName(row.branchName, branchData);
    if (!branchId) {
      console.error(
        `No valid branch ID found for branch name: ${row.branchName}`
      );
      return false;
    }
    return true;
  });

  validRows.forEach((row) => {
    // Create a unique key for each order based on branch, delivery date, and shift
    const resolvedDeliveryDate =
      row.deliveryDateFrom || row.deliveryDate || row.earliestDeliveryDate || '';
    const orderKey = `${row.branchName || ''}_${resolvedDeliveryDate}_${
      row.routeScheduleTime || ''
    }`;

    if (!orderGroups[orderKey]) {
      const branchId = getBranchIdByName(row.branchName, branchData);

      // Normalize and validate optional fields from Excel
      const normalizedPriority =
        typeof row.priority === 'string'
          ? row.priority.trim().toUpperCase()
          : undefined;
      const allowedPriorities = ['LOW', 'MEDIUM', 'HIGH'];

      orderGroups[orderKey] = {
        customerId: defaultCustomerId || DEFAULT_VALUES.CUSTOMER_ID,
        branchId: branchId,
        orderName: `Order from ${row.branchName || 'Unknown Branch'}`,
        orderDate: row.orderDateTime || new Date().toISOString(),
        orderDateTime: row.orderDateTime || new Date().toISOString(),
        pickupLocationId: 0,
        deliveryLocationId: branchId,
        priority: allowedPriorities.includes(normalizedPriority)
          ? normalizedPriority
          : DEFAULT_VALUES.PRIORITY,
        orderStatus: 'PENDING', // Set orderStatus at code level
        earliestDeliveryDate:
          row.deliveryDateFrom ||
          row.deliveryDate ||
          row.earliestDeliveryDate ||
          new Date().toISOString(),
        ...(row.deliveryDateTo || row.latestDeliveryDate
          ? { latestDeliveryDate: row.deliveryDateTo || row.latestDeliveryDate }
          : {}),
        routeScheduleTime: row.routeScheduleTime,
        packageCreateDTOS: [],
      };
    }

    // Create a package for each transport item with quantities from Excel
    const packageData = {
      // Don't include productPackageId for bulk upload creation
      type: row.packageType || DEFAULT_VALUES.PACKAGE_TYPE,
      // packageQty: Number(row.packageQty) || DEFAULT_VALUES.PACKAGE_QUANTITY,
      transportItemCreateDTOS: [],
    };
    console.log({ row, masterData });

    // Convert names to IDs and add transport item data
    const productId = getProductIdByName(row.productName, masterData);
    console.log('productId', productId);
    const uomId = getUomIdByName(row.uomName, row.productName, masterData);
    console.log('uomId', uomId);
    if (productId && uomId) {
      const transportItem = {
        productId: productId,
        totalItemQty:
          Number(row.totalItemQty) || DEFAULT_VALUES.TOTAL_ITEM_QUANTITY,
        uomId: uomId,
      };
      packageData.transportItemCreateDTOS.push(transportItem);
    }

    // Add new package for each row
    orderGroups[orderKey].packageCreateDTOS.push(packageData);

    // If an id is provided in the sheet, set it as orderId for update payloads
    if (row.id && !orderGroups[orderKey].orderId) {
      const parsedId = Number(row.id);
      if (!Number.isNaN(parsedId) && parsedId > 0) {
        orderGroups[orderKey].orderId = parsedId;
      }
    }
  });

  return Object.values(orderGroups);
};

export const formatDate = (date) => {
  if (!date) return null;
  return formatDateForAPI(date);
};

// Status display name mapping
export const STATUS_DISPLAY_NAME_MAP = {
  ...ORDER_STATUS_DISPLAY_NAMES,
  ON_ROUTE: 'On Route',
  DELAYED: 'Delayed',
};

// Helper function to get display name for a status
export const getStatusDisplayName = (status) => {
  return STATUS_DISPLAY_NAME_MAP[status] || status;
};

// Status utilities
export const getStatusesWithCounts = (orderCountByStatus = []) => {
  const safeCounts = Array.isArray(orderCountByStatus)
    ? orderCountByStatus
    : [];

  // Create a map of status counts for quick lookup
  const countMap = safeCounts.reduce((acc, countItem) => {
    const statusKey = countItem?.status || countItem?.orderStatus;
    if (statusKey) {
      acc[statusKey] = countItem.count ?? 0;
    }
    return acc;
  }, {});

  // Calculate total count for "All" status
  const totalCount = safeCounts.reduce(
    (sum, item) => sum + (item?.count ?? 0),
    0
  );

  // Build status array in the recommended order, defaulting missing counts to 0
  const statusesWithCounts = STATUS_DISPLAY_ORDER.map((statusKey) => {
    if (statusKey === 'All') {
      return {
        status: 'All',
        displayName:
          ORDER_STATUS_DISPLAY_NAMES['All'] ||
          STATUS_DISPLAY_NAME_MAP['All'] ||
          'All',
        count: totalCount,
      };
    }

    return {
      status: statusKey,
      displayName:
        ORDER_STATUS_DISPLAY_NAMES[statusKey] ||
        STATUS_DISPLAY_NAME_MAP[statusKey] ||
        statusKey,
      count: countMap[statusKey] ?? 0,
    };
  });

  // Add any additional statuses from the backend that aren't in our predefined order
  // Exclude statuses hidden on the frontend (e.g. IN_PROGRESS, COMPLETED)
  safeCounts.forEach((countItem) => {
    if (
      countItem?.status &&
      !STATUS_DISPLAY_ORDER.includes(countItem.status) &&
      !HIDDEN_FRONTEND_STATUSES.includes(countItem.status)
    ) {
      statusesWithCounts.push({
        status: countItem.status,
        displayName:
          STATUS_DISPLAY_NAME_MAP[countItem.status] || countItem.status,
        count: countItem.count ?? 0,
      });
    }
  });

  return statusesWithCounts;
};

export const buildSearchPayload = (
  searchTerm,
  enabledFields,
  dateRange,
  selectedStatus,
  searchFields
) => {
  const payload = { allTrue: false };

  // Handle search term
  if (searchTerm) {
    if (enabledFields.length === searchFields.length) {
      payload.value = searchTerm;
    } else {
      searchFields.forEach((field) => {
        if (enabledFields.includes(field.value)) {
          payload[field.value] = searchTerm;
        }
      });
    }
  }

  // Handle date (single or array) OR default to today's date
  const selectedDate = Array.isArray(dateRange) ? dateRange?.[0] : dateRange;

  const baseDate =
    selectedDate instanceof Date
      ? selectedDate
      : selectedDate
      ? new Date(selectedDate)
      : new Date(); // default → today

  const startOfDay = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    0,
    0,
    0,
    0
  );

  const endOfDay = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    23,
    59,
    59,
    999
  );

  // API expects fromDate / toDate
  payload.fromDate = startOfDay.toISOString();
  payload.toDate = endOfDay.toISOString();

  // Handle status
  if (selectedStatus && selectedStatus !== 'All') {
    payload.orderStatus = selectedStatus;
  }

  return payload;
};

// Form utilities
export const getFormInitialValues = (order) => {
  // Derive Order Date (Date object) and Order Time (HH:mm) from orderDateTime if present
  let derivedOrderDate = null;
  let derivedOrderTime = '';
  if (order?.orderDateTime) {
    const d = new Date(order.orderDateTime);
    if (!Number.isNaN(d.getTime())) {
      derivedOrderDate = d;
      // Use local time instead of UTC
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      derivedOrderTime = `${hh}:${mm}`;
    }
  }

  // Support both legacy and new delivery date fields from the API
  const deliveryFrom =
    order?.deliveryDateFrom || order?.earliestDeliveryDate || null;
  const deliveryTo = order?.deliveryDateTo || order?.latestDeliveryDate || null;

  // Derive Delivery Time (HH:mm) from deliveryDateFrom if present
  let derivedDeliveryTime = '';
  if (deliveryFrom) {
    const d = new Date(deliveryFrom);
    if (!Number.isNaN(d.getTime())) {
      // Use local time instead of UTC
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      derivedDeliveryTime = `${hh}:${mm}`;
    }
  }

  return {
    customerId: order?.customerId || '',
    branchId: order?.branchId || 0,
    orderName: order?.orderName || '',
    orderDate: derivedOrderDate,
    orderTime: derivedOrderTime,
    pickupLocationId: order?.pickupLocationId || 0,
    deliveryLocationId: order?.branchId || 0,
    priority: order?.priority || DEFAULT_VALUES.PRIORITY,
    packageCreateDTOS:
      order?.packageDTOS?.map((pkg) => ({
        productPackageId: pkg.id || 0, // Use the package ID from packageDTOS
        type: pkg.type,
        packageQty: pkg.packageQty,
        transportItemCreateDTOS:
          pkg?.transportItemDTOS?.map((item) => ({
            transportItemId: item.id, // Use the transport item ID from transportItemDTOS
            productId: item.product?.id,
            name: item.product?.name,
            categoryId: item.product?.categoryId,
            uomId: item?.uomId,
            totalItemQty: item?.totalItemQty,
          })) || [],
      })) || [],
    deliveryDateFrom: deliveryFrom ? new Date(deliveryFrom) : null,
    deliveryTime: derivedDeliveryTime,
    deliveryDateTo: deliveryTo ? new Date(deliveryTo) : null,
  };
};

// Process payload before sending to API
export const processTransportOrderPayload = (values, isUpdate = false) => {
  const processedValues = { ...values };

  const convertToUTC = (dateStr, timeStr = '00:00') => {
    const date = new Date(dateStr);
    const [hh, mm] = (timeStr || '00:00').split(':').map(Number);

    const localDateTime = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      hh,
      mm,
      0,
      0
    );

    return localDateTime.toISOString(); // REAL UTC
  };

  // Order date + time
  if (processedValues.orderDate) {
    processedValues.orderDateTime = convertToUTC(
      processedValues.orderDate,
      processedValues.orderTime
    );
  }

  // Delivery date + time
  if (processedValues.deliveryDateFrom) {
    processedValues.earliestDeliveryDate = convertToUTC(
      processedValues.deliveryDateFrom,
      processedValues.deliveryTime
    );
  }

  if (processedValues.deliveryDateTo) {
    processedValues.latestDeliveryDate = convertToUTC(
      processedValues.deliveryDateTo,
      processedValues.deliveryTime
    );
  }

  delete processedValues.orderDate;
  delete processedValues.orderTime;
  delete processedValues.deliveryDateFrom;
  delete processedValues.deliveryDateTo;
  delete processedValues.deliveryTime;

  return processedValues;
};

export const calculateTotalPackageQty = (transportOrders) => {
  if (!transportOrders || !Array.isArray(transportOrders)) {
    return 0;
  }

  return transportOrders.reduce((total, order) => {
    // Handle different package quantity data structures
    if (order.packageQty) {
      // Direct packageQty property (simple number)
      if (typeof order.packageQty === 'number') {
        return total + order.packageQty;
      }
      // packageQty with parsedValue structure
      if (order.packageQty.parsedValue) {
        return total + order.packageQty.parsedValue;
      }
    }

    // Calculate from packageDTOS array if available
    if (order.packageDTOS && Array.isArray(order.packageDTOS)) {
      const packageTotal = order.packageDTOS.reduce((pkgTotal, pkg) => {
        if (pkg.packageQty) {
          if (typeof pkg.packageQty === 'number') {
            return pkgTotal + pkg.packageQty;
          }
          if (pkg.packageQty.parsedValue) {
            return pkgTotal + pkg.packageQty.parsedValue;
          }
        }
        return pkgTotal;
      }, 0);
      return total + packageTotal;
    }

    return total;
  }, 0);
};

const parseNumericPackageQty = (value) => {
  if (value == null) return 0;
  if (typeof value === 'number') return value;
  if (value?.parsedValue != null) return Number(value.parsedValue) || 0;
  return Number(value) || 0;
};

/** Crate count for a package/order: adjusted qty when set, otherwise packageQty. */
const getEffectivePackageQtyForTotal = (entity) => {
  if (entity?.adjustedPackageQty != null) {
    return parseNumericPackageQty(entity.adjustedPackageQty);
  }
  return parseNumericPackageQty(entity?.packageQty);
};

/** Parse API numeric fields that may be a number or `{ parsedValue }`. */
export const parseNumericFieldValue = (value) => {
  if (value == null || value === '') return null;
  if (typeof value === 'number') return Number.isNaN(value) ? null : value;
  if (typeof value === 'object' && value.parsedValue != null) {
    const parsed = Number(value.parsedValue);
    return Number.isNaN(parsed) ? null : parsed;
  }
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

/** Item quantity (pieces) from a transport item DTO. */
export const getTransportItemQty = (item) => {
  if (!item) return 0;

  return (
    parseNumericFieldValue(item.totalItemQty) ??
    parseNumericFieldValue(item.originalQuantity) ??
    parseNumericFieldValue(item.qty) ??
    parseNumericFieldValue(item.itemQty) ??
    parseNumericFieldValue(item.qtyPerPack) ??
    parseNumericFieldValue(item.quantity) ??
    0
  );
};

export const normalizeUnitLabel = (unit) => {
  if (!unit) return 'pieces';
  return String(unit).toLowerCase() === 'piece' ? 'pieces' : unit;
};

/** Flatten PackageDTO[] into display rows with package + item quantities. */
export const flattenPackageItemsForDisplay = (packages = []) => {
  if (!Array.isArray(packages)) return [];

  const rows = [];

  packages.forEach((pkg, pkgIdx) => {
    const packageQty = parseNumericFieldValue(pkg?.packageQty) ?? 0;
    const packageType = pkg?.type || pkg?.description || 'Crate';
    const transportItems = Array.isArray(pkg?.transportItemDTOS)
      ? pkg.transportItemDTOS
      : [];

    if (transportItems.length === 0) {
      rows.push({
        key: `pkg-${pkg?.id ?? pkgIdx}`,
        name: pkg?.description || packageType,
        packageQty,
        packageType,
        itemQty: packageQty,
        unit: 'pieces',
        transportItemId: null,
        originalItem: null,
      });
      return;
    }

    transportItems.forEach((item, itemIdx) => {
      const unitRaw = item?.product?.baseUom || item?.product?.uom || '';
      const itemCrateCount = parseNumericFieldValue(item?.crateCount);

      rows.push({
        key: `${pkg?.id ?? pkgIdx}-${item?.id ?? itemIdx}`,
        name:
          item?.product?.name ||
          item?.product?.itemCode ||
          pkg?.description ||
          'Product',
        packageQty: itemCrateCount ?? packageQty,
        packageType,
        itemQty: getTransportItemQty(item),
        unit: normalizeUnitLabel(unitRaw),
        transportItemId: item?.id,
        originalItem: item,
      });
    });
  });

  return rows;
};

/** Group flattened package rows by product name + unit (Job Tracking drawer). */
export const groupPackageDisplayRows = (packages = []) => {
  const rows = flattenPackageItemsForDisplay(packages);
  const groupedMap = new Map();

  rows.forEach((row) => {
    const key = `${row.name}-${row.unit}`;
    if (!groupedMap.has(key)) {
      groupedMap.set(key, {
        name: row.name,
        unit: row.unit,
        packageQty: row.packageQty,
        itemQty: row.itemQty,
        transportItemId: row.transportItemId,
        items: [
          {
            name: row.name,
            itemQty: row.itemQty,
            crateCount: row.packageQty,
            unit: row.unit,
            transportItemId: row.transportItemId,
            originalItem: row.originalItem,
          },
        ],
      });
    } else {
      const group = groupedMap.get(key);
      group.packageQty += row.packageQty;
      group.itemQty += row.itemQty;
      group.items.push({
        name: row.name,
        itemQty: row.itemQty,
        crateCount: row.packageQty,
        unit: row.unit,
        transportItemId: row.transportItemId,
        originalItem: row.originalItem,
      });
    }
  });

  const flattenedItems = Array.from(groupedMap.values());
  const itemsCount = flattenedItems.length;
  const itemsTotal = flattenedItems.reduce(
    (sum, it) => sum + (it.itemQty || 0),
    0
  );

  return { flattenedItems, itemsCount, itemsTotal };
};

/** Total crates across all orders in a transport job (route/vehicle load). */
export const getTotalCratesForTransportOrders = (transportOrders = []) => {
  if (!Array.isArray(transportOrders)) return 0;

  return transportOrders.reduce((jobTotal, order) => {
    const packages = order?.packageDTOS;
    if (!Array.isArray(packages) || packages.length === 0) {
      return jobTotal + getEffectivePackageQtyForTotal(order);
    }

    return (
      jobTotal +
      packages.reduce(
        (pkgTotal, pkg) => pkgTotal + getEffectivePackageQtyForTotal(pkg),
        0
      )
    );
  }, 0);
};

export const formatPackageQty = (packageQty) => {
  if (packageQty === null || packageQty === undefined) {
    return 'N/A';
  }

  // Handle different data structures
  if (typeof packageQty === 'number') {
    return packageQty.toString();
  }

  if (packageQty && packageQty.parsedValue) {
    return packageQty.parsedValue.toString();
  }

  return 'N/A';
};

export const getPackageQty = (order) => {
  if (!order) return 0;

  // Handle direct packageQty property
  if (order.packageQty) {
    if (typeof order.packageQty === 'number') {
      return order.packageQty;
    }
    if (order.packageQty.parsedValue) {
      return order.packageQty.parsedValue;
    }
  }

  // Calculate from packageDTOS array
  if (order.packageDTOS && Array.isArray(order.packageDTOS)) {
    return order.packageDTOS.reduce((total, pkg) => {
      if (pkg.packageQty) {
        if (typeof pkg.packageQty === 'number') {
          return total + pkg.packageQty;
        }
        if (pkg.packageQty.parsedValue) {
          return total + pkg.packageQty.parsedValue;
        }
      }
      return total;
    }, 0);
  }

  return 0;
};

const normalizePackageQty = (packageQty) => {
  if (typeof packageQty === 'number') return packageQty;
  if (packageQty?.parsedValue != null) return Number(packageQty.parsedValue) || 0;
  return 0;
};

export const getTransportOrderCrateCounts = (transportOrder) => {
  if (!transportOrder) return [];

  const typeCountMap = {};
  (transportOrder.packageDTOS || []).forEach((pkg) => {
    const packageTypeName = pkg.type || pkg.description || 'Unknown';
    const qty = normalizePackageQty(pkg.packageQty);
    typeCountMap[packageTypeName] = (typeCountMap[packageTypeName] || 0) + qty;
  });

  return Object.entries(typeCountMap).map(([name, count]) => ({ name, count }));
};

export const buildPackageSummaryByBranchFromOrders = (transportOrders = []) => {
  const summary = {};

  transportOrders.forEach((order) => {
    const branchId = order.branchId || order.deliveryLocationId;
    if (branchId == null || branchId === '') return;

    const key = String(branchId);
    if (!summary[key]) {
      summary[key] = { packageTypeCounts: [] };
    }

    const typeCountMap = {};
    summary[key].packageTypeCounts.forEach((entry) => {
      typeCountMap[entry.packageType.name] = entry;
    });

    (order.packageDTOS || []).forEach((pkg) => {
      const packageTypeName = pkg.type || pkg.description || 'Unknown';
      const qty = normalizePackageQty(pkg.packageQty);

      if (typeCountMap[packageTypeName]) {
        typeCountMap[packageTypeName].count += qty;
      } else {
        const entry = {
          packageType: { name: packageTypeName },
          count: qty,
        };
        typeCountMap[packageTypeName] = entry;
        summary[key].packageTypeCounts.push(entry);
      }
    });
  });

  return summary;
};

export const getBranchCrateCounts = (packageSummaryByBranch, branchId) => {
  if (branchId == null || !packageSummaryByBranch) return [];

  const branchData =
    packageSummaryByBranch[branchId] ??
    packageSummaryByBranch[String(branchId)] ??
    packageSummaryByBranch[Number(branchId)];

  if (!branchData?.packageTypeCounts) return [];

  return branchData.packageTypeCounts.map((item) => ({
    name: item.packageType.name,
    count: item.count,
  }));
};

export const getCrateColorStyle = (crateName) => {
  if (!crateName) return {};

  const name = crateName.toLowerCase();

  if (name.includes('green'))
    return { backgroundColor: '#22c55e', color: 'white' };

  if (name.includes('red'))
    return { backgroundColor: '#ef4444', color: 'white' };

  if (name.includes('blue'))
    return { backgroundColor: '#3b82f6', color: 'white' };

  if (name.includes('yellow'))
    return { backgroundColor: '#eab308', color: 'black' };

  if (name.includes('light yellow'))
    return { backgroundColor: '#f8cd4e', color: 'black' };

  return { backgroundColor: '#e5e7eb', color: 'black' };
};

export const formatDateTime = (dateTime) => {
  if (!dateTime) return 'N/A';

  try {
    // Use the datetime string directly — no timezone conversion
    const date = new Date(dateTime);

    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }

    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();

    const hours24 = date.getHours();
    const hours12 = hours24 % 12 || 12;
    const period = hours24 >= 12 ? 'PM' : 'AM';
    const hours = String(hours12).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes} ${period}`;
  } catch (error) {
    console.error('Error formatting date:', error, 'Input:', dateTime);
    return 'Invalid Date';
  }
};

export const formatDateOnly = (dateTime) => {
  if (!dateTime) return 'N/A';

  try {
    const date = new Date(dateTime);

    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }

    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();

    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('Error formatting date:', error, 'Input:', dateTime);
    return 'Invalid Date';
  }
};
/**
 * Calculates total items in a single order by summing totalItemQty across all packages and items.
 * @param {Object} order - The order object
 * @returns {number} - Total items count
 */
export const getOrderItemQty = (order) => {
  if (!order) return 0;

  if (order.packageDTOS && Array.isArray(order.packageDTOS)) {
    return order.packageDTOS.reduce((total, pkg) => {
      if (pkg.transportItemDTOS && Array.isArray(pkg.transportItemDTOS)) {
        return (
          total +
          pkg.transportItemDTOS.reduce((pkgTotal, item) => {
            return pkgTotal + getTransportItemQty(item);
          }, 0)
        );
      }
      return total;
    }, 0);
  }

  // Fallback if packages are not expanded but productCount exists
  return Number(order.productCount) || 0;
};

/**
 * Calculates total item quantity across multiple transport orders.
 * @param {Array} transportOrders - Array of transport order objects
 * @returns {number} - Grand total item quantity
 */
export const calculateTotalItemQty = (transportOrders) => {
  if (!transportOrders || !Array.isArray(transportOrders)) {
    return 0;
  }

  return transportOrders.reduce((total, order) => {
    return total + getOrderItemQty(order);
  }, 0);
};

/** Whether an ERP preview row has validation errors (errors object is second-to-last cell). */
export const erpPreviewRowHasErrors = (row) => {
  const errors = row?.[row.length - 2];
  return Boolean(
    errors && typeof errors === 'object' && Object.keys(errors).length > 0
  );
};

/** Count total / error / valid rows in ERP preview data (excludes header row). */
export const countErpPreviewRows = (previewData) => {
  if (!previewData || previewData.length < 2) {
    return { total: 0, errors: 0, valid: 0 };
  }
  const rows = previewData.slice(1);
  const errors = rows.filter(erpPreviewRowHasErrors).length;
  return { total: rows.length, errors, valid: rows.length - errors };
};

/** Sort ERP preview rows so invalid rows appear first (header row unchanged). */
export const sortErpPreviewErrorsFirst = (previewData) => {
  if (!previewData || previewData.length < 2) return previewData;
  const [headers, ...rows] = previewData;
  const sortedRows = [...rows].sort((a, b) => {
    const aHas = erpPreviewRowHasErrors(a);
    const bHas = erpPreviewRowHasErrors(b);
    if (aHas === bHas) return 0;
    return aHas ? -1 : 1;
  });
  return [headers, ...sortedRows];
};
