import { DEFAULT_VALUES } from '../constants/transportOrderConstants';
import { formatDateForAPI } from './dateUtils';

// Data conversion utilities
export const getCategoryIdByName = (categoryName, masterData) => {
  if (!categoryName || !masterData) return null;
  const category = masterData.find(cat => 
    cat.categoryName.toLowerCase().trim() === categoryName.toLowerCase().trim()
  );
  return category ? category.categoryId : null;
};

export const getProductIdByName = (productName, masterData) => {
  if (!productName || !masterData) return null;
  for (const category of masterData) {
    const product = category.productLiteDTOS.find(prod => 
      prod.name.toLowerCase().trim() === productName.toLowerCase().trim()
    );
    if (product) return product.id;
  }
  return null;
};

export const getUomIdByName = (uomName, productName, masterData) => {
  if (!uomName || !masterData) return null;
  const targetName = String(uomName).trim().toLowerCase();

  // If product context is provided, resolve within that product only
  if (productName) {
    const targetProductName = String(productName).trim().toLowerCase();
    for (const category of masterData) {
      const product = category.productLiteDTOS.find(
        p => String(p.name).trim().toLowerCase() === targetProductName
      );
      if (product) {
        const uom = product.uomData.find(
          u => String(u.uomName).trim().toLowerCase() === targetName
        );
        return uom ? uom.id : null;
      }
    }
    return null;
  }

  // Fallback: search globally
  for (const category of masterData) {
    for (const product of category.productLiteDTOS) {
      const uom = product.uomData.find(
        u => String(u.uomName).trim().toLowerCase() === targetName
      );
      if (uom) return uom.id;
    }
  }
  return null;
};

export const getBranchIdByName = (branchName, branchData) => {
  if (!branchName || !branchData) return null;
  const branch = branchData.find(branch => 
    branch.branchName.toLowerCase().trim() === branchName.toLowerCase().trim()
  );
  return branch ? branch.id : null;
};

// Data extraction utilities
export const extractCategoriesFromMasterData = (masterData) => {
  if (!masterData || !Array.isArray(masterData)) return [];
  return masterData.map(cat => ({
    id: cat.categoryId,
    name: cat.categoryName
  }));
};

export const extractAllProductsFromMasterData = (masterData) => {
  if (!masterData || !Array.isArray(masterData)) return [];
  return masterData.flatMap(cat => 
    cat.productLiteDTOS.map(prod => ({
      id: prod.id,
      name: prod.name,
      categoryId: cat.categoryId,
      uomData: prod.uomData.map(uom => ({
        id: uom.id,
        uomCode: uom.uomCode,
        uomName: uom.uomName
      }))
    }))
  );
};

export const extractProductsByCategory = (categoryId, masterData) => {
  if (!categoryId || !masterData) return [];
  const category = masterData.find(cat => cat.categoryId === categoryId);
  if (!category) return [];
  
  return category.productLiteDTOS.map(prod => ({
    id: prod.id,
    name: prod.name,
    categoryId: category.categoryId,
    uomData: prod.uomData.map(uom => ({
      id: uom.id,
      uomCode: uom.uomCode,
      uomName: uom.uomName
    }))
  }));
};

export const extractPackageTypesFromPackageData = (packageData) => {
  if (!packageData || !Array.isArray(packageData)) return [];
  const uniqueTypes = [...new Set(
    packageData
      .map(pkg => pkg.type)
      .filter(type => type && typeof type === 'string' && type.trim() !== '')
  )];
  return uniqueTypes.map(type => {
    // Find the first package with this type to get the ID
    const packageWithType = packageData.find(pkg => pkg.type === type);
    return {
      label: type,
      value: type,
      id: packageWithType?.id || null
    };
  });
};

export const extractBranchesFromCustomers = (customers) => {
  if (!customers || !Array.isArray(customers)) return [];
  
  const allBranches = [];
  customers.forEach(customer => {
    if (customer.branchLocations && Array.isArray(customer.branchLocations)) {
      customer.branchLocations.forEach(branch => {
        if (branch && branch.id && branch.branchName && 
            typeof branch.id === 'number' && 
            typeof branch.branchName === 'string' && 
            branch.branchName.trim() !== '') {
          allBranches.push({
            id: branch.id,
            branchName: branch.branchName.trim()
          });
        }
      });
    }
  });
  
  // Remove duplicates based on branch ID
  return allBranches.filter((branch, index, self) => 
    index === self.findIndex(b => b.id === branch.id)
  );
};



// Data organization utilities
export const organizeBulkUploadData = (rawData, masterData, branchData, defaultCustomerId) => {
  const orderGroups = {};
  
  // Filter out rows with invalid branch IDs first
  const validRows = rawData.filter((row) => {
    const branchId = getBranchIdByName(row.branchName, branchData);
    if (!branchId) {
      console.error(`No valid branch ID found for branch name: ${row.branchName}`);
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
      const normalizedPriority = typeof row.priority === 'string' ? row.priority.trim().toUpperCase() : undefined;
      const normalizedStatus = typeof row.orderStatus === 'string' ? row.orderStatus.trim().toUpperCase() : undefined;

      const allowedPriorities = ['LOW','MEDIUM','HIGH'];
      const allowedStatuses = ['PENDING','IN_PROGRESS','COMPLETED','CANCELLED'];

      orderGroups[orderKey] = {
        customerId: defaultCustomerId || DEFAULT_VALUES.CUSTOMER_ID,
        branchId: branchId,
        orderName: `Order from ${row.branchName || 'Unknown Branch'}`,
        orderDate: new Date().toISOString().slice(0, 16),
        orderDateTime: row.orderDateTime || new Date().toISOString(),
        pickupLocationId: 0,
        deliveryLocationId: branchId,
        priority: allowedPriorities.includes(normalizedPriority) ? normalizedPriority : DEFAULT_VALUES.PRIORITY,
        orderStatus: 'PENDING', // Set orderStatus at code level
        deliveryDateFrom: row.deliveryDateFrom || new Date().toISOString(),
        packageCreateDTOS: []
      };
    }
    
    // Create a package for each transport item with quantities from Excel
    const packageData = {
      // Don't include productPackageId for bulk upload creation
      type: row.packageType || DEFAULT_VALUES.PACKAGE_TYPE,
      packageQty: Number(row.packageQty) || DEFAULT_VALUES.PACKAGE_QUANTITY,
      transportItemCreateDTOS: []
    };
    
    // Convert names to IDs and add transport item data
    const productId = getProductIdByName(row.productName, masterData);
    const uomId = getUomIdByName(row.uomName, row.productName, masterData);
    
    if (productId && uomId) {
      const transportItem = {
        productId: productId,
        totalItemQty: Number(row.totalItemQty) || DEFAULT_VALUES.TOTAL_ITEM_QUANTITY,
        uomId: uomId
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

// Date utilities
export const formatDateTime = (dateTime) => {
  if (!dateTime) return 'Invalid Date';
  
  const fixedDate = dateTime.endsWith('Z') ? dateTime : `${dateTime}Z`;
  const options = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  };
  const formatted = new Intl.DateTimeFormat('en-US', options).format(
    new Date(fixedDate)
  );
  return formatted.replace(',', ' |');
};

export const formatDate = (date) => {
  if (!date) return null;
  return formatDateForAPI(date);
};

// Status display name mapping
export const STATUS_DISPLAY_NAME_MAP = {
  'PENDING': 'Pending',
  'IN_PROGRESS': 'In Progress',
  'COMPLETED': 'Completed',
  'CANCELLED': 'Cancelled',
  'DISPATCHED': 'Dispatched',
  'DELIVERED': 'Delivered',
  'ON_ROUTE': 'On Route',
  'DELAYED': 'Delayed'
};

// Helper function to get display name for a status
export const getStatusDisplayName = (status) => {
  return STATUS_DISPLAY_NAME_MAP[status] || status;
};

// Status utilities
export const getStatusesWithCounts = (orderCountByStatus) => {
  // Recommended status order: All, Pending, In Progress, Dispatched, Delivered, Cancelled
  const statusOrder = ['All', 'PENDING', 'IN_PROGRESS', 'DISPATCHED', 'DELIVERED', 'CANCELLED'];
  
  // Create a map of status counts for quick lookup
  const countMap = {};
  orderCountByStatus.forEach(countItem => {
    countMap[countItem.status] = countItem.count;
  });
  
  // Calculate total count for "All" status
  const totalCount = orderCountByStatus.reduce((sum, item) => sum + item.count, 0);
  
  // Build status array in the recommended order
  const statusesWithCounts = statusOrder.map(status => {
    if (status === 'All') {
      return {
        status: 'All',
        displayName: 'All',
        count: totalCount
      };
    }
    
    // Only include statuses that have a count (exist in the data)
    const count = countMap[status];
    if (count !== undefined) {
      return {
        status: status,
        displayName: STATUS_DISPLAY_NAME_MAP[status] || status,
        count: count
      };
    }
    return null;
  }).filter(Boolean); // Remove null entries
  
  // Add any additional statuses from the backend that aren't in our predefined order
  orderCountByStatus.forEach(countItem => {
    if (!statusOrder.includes(countItem.status)) {
      statusesWithCounts.push({
        status: countItem.status,
        displayName: STATUS_DISPLAY_NAME_MAP[countItem.status] || countItem.status,
        count: countItem.count
      });
    }
  });
  
  return statusesWithCounts;
};

// Search utilities
export const buildSearchPayload = (searchTerm, enabledFields, dateRange, selectedStatus, searchFields) => {
  const payload = { allTrue: false };

  // Handle search term - set allTrue to false whenever searching
  if (searchTerm) {
    if (enabledFields.length === searchFields.length) {
      // Search across all fields but still set allTrue to false since it's a specific search
      payload.value = searchTerm;
      payload.allTrue = false;
    } else {
      // Search in specific fields
      searchFields.forEach((field) => {
        if (enabledFields.includes(field.value)) {
          payload[field.value] = searchTerm;
        }
      });
      payload.allTrue = false;
    }
  }

  // Handle date (single); support both a Date or an array with first element
  if (dateRange) {
    const dateValue = Array.isArray(dateRange) ? dateRange[0] : dateRange;
    if (dateValue) {
      payload.deliveryDateFrom = formatDate(dateValue);
    }
  }

  // Handle status (only if not "All")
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
      const hh = String(d.getUTCHours()).padStart(2, '0');
      const mm = String(d.getUTCMinutes()).padStart(2, '0');
      derivedOrderTime = `${hh}:${mm}`;
    }
  }

  // Derive Delivery Time (HH:mm) from deliveryDateFrom if present
  let derivedDeliveryTime = '';
  if (order?.deliveryDateFrom) {
    const d = new Date(order.deliveryDateFrom);
    if (!Number.isNaN(d.getTime())) {
      const hh = String(d.getUTCHours()).padStart(2, '0');
      const mm = String(d.getUTCMinutes()).padStart(2, '0');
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
    packageCreateDTOS: order?.packageDTOS?.map((pkg) => ({
      productPackageId: pkg.id || 0, // Use the package ID from packageDTOS
      type: pkg.type,
      packageQty: pkg.packageQty,
      transportItemCreateDTOS: pkg?.transportItemDTOS?.map((item) => ({
        transportItemId: item.id, // Use the transport item ID from transportItemDTOS
        productId: item.product?.id,
        name: item.product?.name,
        categoryId: item.product?.categoryId,
        uomId: item?.uomId,
        totalItemQty: item?.totalItemQty,
      })) || [],
    })) || [],
    deliveryDateFrom: order?.deliveryDateFrom ? new Date(order.deliveryDateFrom) : null,
    deliveryTime: derivedDeliveryTime,
    deliveryDateTo: order?.deliveryDateTo ? new Date(order.deliveryDateTo) : null,
  };
};

// Process payload before sending to API
export const processTransportOrderPayload = (values, isUpdate = false) => {
  const processedValues = { ...values };
  // Build orderDateTime from orderDate and orderTime (UI fields)
  if (processedValues.orderDate) {
    const dateObj = processedValues.orderDate instanceof Date
      ? processedValues.orderDate
      : new Date(processedValues.orderDate);
    if (!Number.isNaN(dateObj.getTime())) {
      let hh = '00';
      let mm = '00';
      if (processedValues.orderTime && typeof processedValues.orderTime === 'string') {
        const parts = processedValues.orderTime.split(':');
        if (parts.length > 0 && !Number.isNaN(parseInt(parts[0], 10))) hh = String(parseInt(parts[0], 10)).padStart(2, '0');
        if (parts.length > 1 && !Number.isNaN(parseInt(parts[1], 10))) mm = String(parseInt(parts[1], 10)).padStart(2, '0');
      }
      const y = dateObj.getUTCFullYear();
      const m = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
      const d = String(dateObj.getUTCDate()).padStart(2, '0');
      processedValues.orderDateTime = `${y}-${m}-${d}T${hh}:${mm}:00.000Z`;
    }
  }

  // Build deliveryDateFrom from deliveryDateFrom (date) and deliveryTime (HH:mm)
  if (processedValues.deliveryDateFrom) {
    const dateObj = processedValues.deliveryDateFrom instanceof Date
      ? processedValues.deliveryDateFrom
      : new Date(processedValues.deliveryDateFrom);
    if (!Number.isNaN(dateObj.getTime())) {
      let hh = '00';
      let mm = '00';
      if (processedValues.deliveryTime && typeof processedValues.deliveryTime === 'string') {
        const parts = processedValues.deliveryTime.split(':');
        if (parts.length > 0 && !Number.isNaN(parseInt(parts[0], 10))) hh = String(parseInt(parts[0], 10)).padStart(2, '0');
        if (parts.length > 1 && !Number.isNaN(parseInt(parts[1], 10))) mm = String(parseInt(parts[1], 10)).padStart(2, '0');
      }
      const y = dateObj.getUTCFullYear();
      const m = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
      const d = String(dateObj.getUTCDate()).padStart(2, '0');
      processedValues.deliveryDateFrom = `${y}-${m}-${d}T${hh}:${mm}:00.000Z`;
    }
  }
  // Remove UI-only deliveryTime
  delete processedValues.deliveryTime;
  // Remove UI-only fields
  delete processedValues.orderDate;
  delete processedValues.orderTime;
  
  // Process packageCreateDTOS
  if (processedValues.packageCreateDTOS && Array.isArray(processedValues.packageCreateDTOS)) {
    processedValues.packageCreateDTOS = processedValues.packageCreateDTOS.map(pkg => {
      const processedPkg = { ...pkg };
      
      // For creation, remove productPackageId (should not be sent)
      if (!isUpdate) {
        delete processedPkg.productPackageId;
      }
      
      // Ensure packageQty is properly set for updates
      if (isUpdate && processedPkg.packageQty !== undefined) {
        processedPkg.packageQty = Number(processedPkg.packageQty);
      }
      
      // Process transport items
      if (processedPkg.transportItemCreateDTOS && Array.isArray(processedPkg.transportItemCreateDTOS)) {
        processedPkg.transportItemCreateDTOS = processedPkg.transportItemCreateDTOS.map(item => {
          const processedItem = { ...item };
          
          // For creation, remove transportItemId (should not be sent)
          if (!isUpdate) {
            delete processedItem.transportItemId;
          }
          
          // Ensure numeric fields are properly converted
          if (processedItem.productId) {
            processedItem.productId = Number(processedItem.productId);
          }
          if (processedItem.uomId) {
            processedItem.uomId = Number(processedItem.uomId);
          }
          if (processedItem.totalItemQty) {
            processedItem.totalItemQty = Number(processedItem.totalItemQty);
          }
          
          return processedItem;
        });
      }
      
      return processedPkg;
    });
  }
  
  // Ensure other numeric fields are properly converted
  if (processedValues.customerId) {
    processedValues.customerId = Number(processedValues.customerId);
  }
  if (processedValues.branchId) {
    processedValues.branchId = Number(processedValues.branchId);
  }
  if (processedValues.pickupLocationId) {
    processedValues.pickupLocationId = Number(processedValues.pickupLocationId);
  }
  if (processedValues.deliveryLocationId) {
    processedValues.deliveryLocationId = Number(processedValues.deliveryLocationId);
  }
  // Priority should remain as string (LOW, MEDIUM, HIGH)
  // No conversion needed for priority field
  
  return processedValues;
};

// Package quantity utility functions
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

export const formatPackageQty = (packageQty) => {
  if (packageQty === null || packageQty === undefined) {
    return "N/A";
  }
  
  // Handle different data structures
  if (typeof packageQty === 'number') {
    return packageQty.toString();
  }
  
  if (packageQty && packageQty.parsedValue) {
    return packageQty.parsedValue.toString();
  }
  
  return "N/A";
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