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

// Normalize product data for backend submission
export const normalizeProductData = (productData, categories = []) => {
  const normalized = { ...productData };

  // If categoryName provided in the Excel row, resolve it to categoryId using provided categories list
  if (
    !normalized.categoryId &&
    normalized.categoryName &&
    categories &&
    categories.length
  ) {
    const found = categories.find(
      (c) =>
        (c.id && String(c.id) === String(normalized.categoryName)) ||
        (c.name &&
          c.name.toLowerCase().trim() ===
            String(normalized.categoryName).toLowerCase().trim()) ||
        (c.categoryId &&
          String(c.categoryId) === String(normalized.categoryName)) ||
        (c.categoryName &&
          c.categoryName.toLowerCase().trim() ===
            String(normalized.categoryName).toLowerCase().trim())
    );
    if (found) normalized.categoryId = found.id || found.categoryId;
    // Remove categoryName to avoid sending both
    delete normalized.categoryName;
  }

  // Convert categoryId to number if it's a string
  if (normalized.categoryId && typeof normalized.categoryId === 'string') {
    normalized.categoryId = parseInt(normalized.categoryId, 10);
  }

  // Parse uomData if it's a JSON string
  if (normalized.uomData && typeof normalized.uomData === 'string') {
    try {
      normalized.uomData = JSON.parse(normalized.uomData);
    } catch (error) {
      console.error('Error parsing uomData:', error);
      normalized.uomData = [];
    }
  }

  // Convert numeric fields to numbers if they're strings
  const numericFields = ['height', 'weight', 'volume'];
  numericFields.forEach((field) => {
    if (normalized[field] && typeof normalized[field] === 'string') {
      normalized[field] = parseFloat(normalized[field]);
    }
  });

  // Convert boolean fields to boolean if they're strings
  const booleanFields = ['isPerishable'];
  booleanFields.forEach((field) => {
    if (
      normalized[field] !== undefined &&
      normalized[field] !== null &&
      normalized[field] !== ''
    ) {
      if (typeof normalized[field] === 'string') {
        normalized[field] = normalized[field].toLowerCase() === 'true';
      }
    }
  });

  return normalized;
};
