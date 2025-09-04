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

// Normalize category data for backend submission
export const normalizeCategoryData = (categoryData) => {
  const normalized = { ...categoryData };
  
  // Convert active to boolean if it's a string
  if (normalized.active !== undefined && normalized.active !== null && normalized.active !== '') {
    if (typeof normalized.active === 'string') {
      normalized.active = normalized.active.toLowerCase() === 'true';
    }
  }
  
  return normalized;
};
