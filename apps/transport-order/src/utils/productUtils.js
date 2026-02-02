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
  // UOM TRANSFORMATION (IMPORTANT)
  // =========================
  const hasUom =
    normalized.uomCode ||
    normalized.uomName ||
    normalized.type ||
    normalized.factor;

  normalized.uomData = hasUom
    ? [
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
      ]
    : [];

  // Remove flat UOM fields (backend should not receive these)
  delete normalized.uomCode;
  delete normalized.uomName;
  delete normalized.type;
  delete normalized.factor;

  return normalized;
};
