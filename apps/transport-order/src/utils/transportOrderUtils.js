import { VALIDATION_MESSAGES, DEFAULT_VALUES } from '../constants/transportOrderConstants';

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
  return uniqueTypes.map(type => ({
    label: type,
    value: type
  }));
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

// Validation utilities
export const validateExcelRow = async (rowObj, masterData, branchData, excelValidationSchema) => {
  const errors = {};
  const warnings = {};
  
  try {
    await excelValidationSchema.validate(rowObj, { abortEarly: false });
  } catch (err) {
    if (err.inner) {
      err.inner.forEach((e) => {
        errors[e.path] = e.message;
      });
    }
  }

  // Enhanced name-to-ID validation
  if (rowObj.branchName && !errors.branchName) {
    const branchId = getBranchIdByName(rowObj.branchName, branchData);
    if (!branchId) {
      const validBranches = branchData.map(b => b.branchName).join(', ');
      errors.branchName = `${VALIDATION_MESSAGES.INVALID_BRANCH} "${rowObj.branchName}". Valid branches: ${validBranches || 'None available'}`;
    }
  }

  if (rowObj.categoryName && !errors.categoryName) {
    const categoryId = getCategoryIdByName(rowObj.categoryName, masterData);
    if (!categoryId) {
      const validCategories = masterData.map(c => c.categoryName).join(', ');
      errors.categoryName = `${VALIDATION_MESSAGES.INVALID_CATEGORY} "${rowObj.categoryName}". Valid categories: ${validCategories}`;
    }
  }

  if (rowObj.productName && !errors.productName) {
    const productId = getProductIdByName(rowObj.productName, masterData);
    if (!productId) {
      const validProducts = masterData
        .flatMap(cat => cat.productLiteDTOS)
        .map(prod => prod.name);
      errors.productName = `${VALIDATION_MESSAGES.INVALID_PRODUCT} "${rowObj.productName}". Valid products: ${validProducts.join(', ')}`;
    } else if (rowObj.categoryName) {
      // Check if product belongs to the specified category
      const category = masterData.find(cat => 
        cat.categoryName.toLowerCase().trim() === rowObj.categoryName.toLowerCase().trim()
      );
      if (category && !category.productLiteDTOS.find(prod => prod.id === productId)) {
        warnings.productName = `Product "${rowObj.productName}" does not belong to category "${rowObj.categoryName}"`;
      }
    }
  }

  if (rowObj.uomName && !errors.uomName) {
    const uomId = getUomIdByName(rowObj.uomName, rowObj.productName, masterData);
    if (!uomId) {
      const validUoms = masterData
        .flatMap(cat => cat.productLiteDTOS)
        .flatMap(prod => prod.uomData)
        .map(uom => uom.uomName);
      errors.uomName = `${VALIDATION_MESSAGES.INVALID_UOM} "${rowObj.uomName}". Valid UOMs: ${validUoms.join(', ')}`;
    } else if (rowObj.productName) {
      // Check if UOM belongs to the specified product
      for (const category of masterData) {
        const product = category.productLiteDTOS.find(prod => 
          prod.name.toLowerCase().trim() === rowObj.productName.toLowerCase().trim()
        );
        if (product && !product.uomData.find(uom => uom.id === uomId)) {
          warnings.uomName = `UOM "${rowObj.uomName}" does not belong to product "${rowObj.productName}"`;
          break;
        }
      }
    }
  }

  return { errors, warnings };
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
    // Create a unique key for each order based on branch and delivery dates
    const orderKey = `${row.branchName || ''}_${row.deliveryDateFrom || ''}_${row.deliveryDateTo || ''}`;
    
    if (!orderGroups[orderKey]) {
      const branchId = getBranchIdByName(row.branchName, branchData);
      orderGroups[orderKey] = {
        customerId: defaultCustomerId || DEFAULT_VALUES.CUSTOMER_ID,
        branchId: branchId,
        orderName: `Order from ${row.branchName || 'Unknown Branch'}`,
        orderDate: new Date().toISOString().slice(0, 16),
        pickupLocationId: 0,
        deliveryLocationId: branchId,
        priority: DEFAULT_VALUES.PRIORITY,
        deliveryDateFrom: row.deliveryDateFrom || new Date().toISOString(),
        deliveryDateTo: row.deliveryDateTo || new Date().toISOString(),
        packageCreateDTOS: []
      };
    }
    
    // Create a package for each transport item with quantities from Excel
    const packageData = {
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
  return date.toISOString().split('T')[0];
};

// Status utilities
export const getStatusesWithCounts = (orderCountByStatus) => {
  const statusesWithCounts = [
    { status: 'All', displayName: 'All' }
  ];
  
  // Update counts for each status type
  orderCountByStatus.forEach(countItem => {
    const statusIndex = statusesWithCounts.findIndex(s => s.status === countItem.status);
    if (statusIndex !== -1) {
      statusesWithCounts[statusIndex] = {
        ...statusesWithCounts[statusIndex],
        count: countItem.count
      };
    } else {
      // Add new status if not exists
      statusesWithCounts.push({
        status: countItem.status,
        displayName: countItem.status === 'PENDING' ? 'Pending' : 
                    countItem.status === 'IN_PROGRESS' ? 'In Progress' :
                    countItem.status === 'COMPLETED' ? 'Completed' :
                    countItem.status === 'CANCELLED' ? 'Cancelled' : countItem.status,
        count: countItem.count
      });
    }
  });
  
  // Calculate total count for "All" status
  const totalCount = orderCountByStatus.reduce((sum, item) => sum + item.count, 0);
  const allStatusIndex = statusesWithCounts.findIndex(s => s.status === 'All');
  if (allStatusIndex !== -1) {
    statusesWithCounts[allStatusIndex] = {
      ...statusesWithCounts[allStatusIndex],
      count: totalCount
    };
  }
  
  return statusesWithCounts;
};

// Search utilities
export const buildSearchPayload = (searchTerm, enabledFields, dateRange, selectedStatus, searchFields) => {
  const payload = { allTrue: false };

  // Handle search term
  if (searchTerm) {
    if (enabledFields.length === searchFields.length) {
      payload.value = searchTerm;
      payload.allTrue = true;
    } else {
      searchFields.forEach((field) => {
        if (enabledFields.includes(field.value)) {
          payload[field.value] = searchTerm;
        }
      });
    }
  }

  // Handle date range
  if (dateRange && dateRange[0] && dateRange[1]) {
    payload.deliveryDateFrom = formatDate(dateRange[0]);
    payload.deliveryDateTo = formatDate(dateRange[1]);
  }

  // Handle status (only if not "All")
  if (selectedStatus && selectedStatus !== 'All') {
    payload.orderStatus = selectedStatus;
  }
  
  return payload;
};

// Form utilities
export const getFormInitialValues = (order) => {
  return {
    customerId: order?.customerId || '',
    branchId: order?.branchId || 0,
    orderName: order?.orderName || '',
    orderDate: order?.orderDate || new Date().toISOString().slice(0, 16),
    pickupLocationId: order?.pickupLocationId || 0,
    deliveryLocationId: order?.branchId || 0,
    priority: order?.priority || DEFAULT_VALUES.PRIORITY,
    packageCreateDTOS: order?.packageDTOS?.map((pkg) => ({
      type: pkg.type,
      packageQty: pkg.packageQty,
      transportItemCreateDTOS: pkg?.transportItemDTOS?.map((item) => ({
        productId: item.product?.id,
        name: item.product?.name,
        categoryId: item.product?.categoryId,
        uomId: item?.uomId,
        totalItemQty: item?.totalItemQty,
      })) || [],
    })) || [],
    deliveryDateFrom: order?.deliveryDateFrom ? new Date(order.deliveryDateFrom) : null,
    deliveryDateTo: order?.deliveryDateTo ? new Date(order.deliveryDateTo) : null,
  };
};
