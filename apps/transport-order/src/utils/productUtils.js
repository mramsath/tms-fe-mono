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
export const normalizeProductData = (productData) => {
  const normalized = { ...productData };
  
  // Convert categoryId to number if it's a string
  if (normalized.categoryId && typeof normalized.categoryId === 'string') {
    normalized.categoryId = parseInt(normalized.categoryId, 10);
  }
  
  // Convert unitPrice to number if it's a string
  if (normalized.unitPrice && typeof normalized.unitPrice === 'string') {
    normalized.unitPrice = parseFloat(normalized.unitPrice);
  }
  
  // Convert active to boolean if it's a string
  if (normalized.active !== undefined && normalized.active !== null && normalized.active !== '') {
    if (typeof normalized.active === 'string') {
      normalized.active = normalized.active.toLowerCase() === 'true';
    }
  }
  
  return normalized;
};
