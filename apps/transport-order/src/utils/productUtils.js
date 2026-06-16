// Convert Excel data to JSON format
export const convertExcelDataToJson = (tableData) => {
  if (!tableData || tableData.length < 2) return [];

  const headers = tableData[0];
  const jsonData = tableData.slice(1).map((row) => {
    const obj = {};
    headers.forEach((header, idx) => {
      obj[header] = row[idx];
    });
    return obj;
  });

  return jsonData;
};

export const normalizeProductData = (productData, categories = []) => {
  const normalized = { ...productData };

  // =========================
  // Category resolution
  // =========================
  if (!normalized.categoryId && normalized.categoryName && categories?.length) {
    const found = categories.find(
      (c) =>
        String(c.id) === String(normalized.categoryName) ||
        c.name?.toLowerCase().trim() ===
          String(normalized.categoryName).toLowerCase().trim()
    );

    if (found) normalized.categoryId = Number(found.id);
    delete normalized.categoryName;
  }

  if (typeof normalized.categoryId === 'string') {
    normalized.categoryId = Number(normalized.categoryId);
  }

  // =========================
  // Numeric conversions
  // =========================
  ['height', 'weight', 'volume'].forEach((field) => {
    if (normalized[field] !== '' && normalized[field] !== null) {
      normalized[field] = Number(normalized[field]);
    }
  });

  // =========================
  // Boolean conversion
  // =========================
  if (typeof normalized.isPerishable === 'string') {
    normalized.isPerishable = normalized.isPerishable.toLowerCase() === 'true';
  }

  // =========================
  // ID conversion
  // =========================
  if (normalized.id && typeof normalized.id === 'string') {
    normalized.id = Number(normalized.id);
  }

  // =========================
  // UOM TRANSFORMATION (IMPORTANT)
  // =========================
  let uomData = [];

  // Handle if uomData already exists (from Excel export)
  if (normalized.uomData) {
    if (typeof normalized.uomData === 'string') {
      try {
        // Try to parse if it's a JSON string
        uomData = JSON.parse(normalized.uomData);
      } catch (e) {
        // If parsing fails, treat as empty
        uomData = [];
      }
    } else if (Array.isArray(normalized.uomData)) {
      uomData = normalized.uomData;
    }
  }

  // If no uomData yet, try to build from flat fields
  const hasUom =
    normalized.uomCode ||
    normalized.uomName ||
    normalized.type ||
    normalized.factor;

  if (hasUom && uomData.length === 0) {
    uomData = [
      {
        uomCode: normalized.uomCode || '',
        uomName: normalized.uomName || '',
        type: normalized.type ? [normalized.type] : [],
        factor:
          normalized.factor !== '' && normalized.factor !== null
            ? Number(normalized.factor)
            : 1,
        preview: '',
        isEditing: false,
      },
    ];
  }

  // Ensure type is always an array and has valid values
  if (Array.isArray(uomData) && uomData.length > 0) {
    uomData = uomData.map((uom) => ({
      uomCode: uom.uomCode || '',
      uomName: uom.uomName || '',
      type: Array.isArray(uom.type) 
        ? uom.type.filter(t => t) // Keep only non-empty values
        : (uom.type ? [uom.type] : []),
      factor:
        uom.factor !== '' && uom.factor !== null
          ? Number(uom.factor)
          : 1,
      preview: uom.preview || '',
      isEditing: uom.isEditing || false,
    }));
  }

  normalized.uomData = uomData;

  // =========================
  // Ensure required fields have default values for updates
  // =========================
  // For update operations, preserve or set these fields
  if (!normalized.active && normalized.active !== false) {
    normalized.active = true;
  }

  // Remove flat UOM fields (backend should not receive these)
  delete normalized.uomCode;
  delete normalized.uomName;
  delete normalized.type;
  delete normalized.factor;

  return normalized;
};

/** Whether a single UOM row has a resolvable id, label, and conversion factor. */
export const uomEntryHasConversion = (uom) => {
  if (!uom) return false;

  const hasResolvableId = uom.id != null && uom.id !== '';
  const hasLabel =
    (uom.uomCode && String(uom.uomCode).trim()) ||
    (uom.uomName && String(uom.uomName).trim());
  const factor = Number(uom.factor ?? uom.qtyPerBase);
  const hasFactor = !Number.isNaN(factor) && factor > 0;

  return hasResolvableId && hasLabel && hasFactor;
};

/** Whether a product has at least one UOM with conversion data (required for ERP packing). */
export const productHasUomConversion = (product) => {
  const uomData = Array.isArray(product?.uomData) ? product.uomData : [];
  if (!uomData.length) return false;
  return uomData.some(uomEntryHasConversion);
};

/** Products missing UOM conversion configuration. */
export const getProductsMissingUomConversion = (products) => {
  if (!Array.isArray(products)) return [];
  return products.filter(
    (product) => product && !productHasUomConversion(product)
  );
};