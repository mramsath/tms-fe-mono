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

  // Map categoryName to categoryId if categoryName is provided
  if (normalized.categoryName && !normalized.categoryId) {
    const category = categories.find(cat => cat.name === normalized.categoryName);
    if (category) {
      normalized.categoryId = category.id;
    }
  }

  // Convert categoryId to number if it's a string
  if (normalized.categoryId && typeof normalized.categoryId === 'string') {
    normalized.categoryId = parseInt(normalized.categoryId, 10);
  }

  // Convert numeric fields to numbers if they're strings
  const numericFields = ['height', 'weight', 'volume'];
  numericFields.forEach(field => {
    if (normalized[field] && typeof normalized[field] === 'string') {
      normalized[field] = parseFloat(normalized[field]);
    }
  });

  // Convert isPerishable to boolean if it's a string
  if (normalized.isPerishable !== undefined && normalized.isPerishable !== null && normalized.isPerishable !== '') {
    if (typeof normalized.isPerishable === 'string') {
      normalized.isPerishable = normalized.isPerishable.toLowerCase() === 'true';
    }
  }

  // Remove categoryName from the final data as it's not needed for backend
  delete normalized.categoryName;

  return normalized;
};
