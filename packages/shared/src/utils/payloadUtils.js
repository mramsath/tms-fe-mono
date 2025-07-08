/**
 * Removes null, undefined, empty string values, and optionally zero values from an object
 * @param {Object} obj - The object to clean
 * @param {Object} options - Configuration options
 * @param {boolean} options.removeEmptyStrings - Whether to remove empty strings (default: true)
 * @param {boolean} options.removeEmptyObjects - Whether to remove empty objects (default: true)
 * @param {boolean} options.removeEmptyArrays - Whether to remove empty arrays (default: false)
 * @param {boolean} options.removeZeroValues - Whether to remove zero values (default: false)
 * @returns {Object} - Cleaned object
 */
export const removeEmptyValues = (obj, options = {}) => {
  const {
    removeEmptyStrings = true,
    removeEmptyObjects = true,
    removeEmptyArrays = false,
    removeZeroValues = false
  } = options;

  if (obj === null || obj === undefined) {
    return obj;
  }

  if (Array.isArray(obj)) {
    const cleanedArray = obj
      .map(item => removeEmptyValues(item, options))
      .filter(item => {
        if (item === null || item === undefined) return false;
        if (removeEmptyStrings && item === '') return false;
        if (removeZeroValues && item === 0) return false;
        if (removeEmptyArrays && Array.isArray(item) && item.length === 0) return false;
        if (removeEmptyObjects && typeof item === 'object' && !Array.isArray(item) && Object.keys(item).length === 0) return false;
        return true;
      });

    return removeEmptyArrays && cleanedArray.length === 0 ? undefined : cleanedArray;
  }

  if (typeof obj === 'object' && obj !== null) {
    const cleanedObj = {};

    for (const [key, value] of Object.entries(obj)) {
      // Skip null and undefined values
      if (value === null || value === undefined) {
        continue;
      }

      // Skip empty strings if configured
      if (removeEmptyStrings && value === '') {
        continue;
      }

      // Skip zero values if configured
      if (removeZeroValues && value === 0) {
        continue;
      }

      // Recursively clean nested objects and arrays
      const cleanedValue = removeEmptyValues(value, options);

      // Skip if the cleaned value is null/undefined
      if (cleanedValue === null || cleanedValue === undefined) {
        continue;
      }

      // Skip empty objects if configured
      if (removeEmptyObjects && typeof cleanedValue === 'object' && !Array.isArray(cleanedValue) && Object.keys(cleanedValue).length === 0) {
        continue;
      }

      // Skip empty arrays if configured
      if (removeEmptyArrays && Array.isArray(cleanedValue) && cleanedValue.length === 0) {
        continue;
      }

      cleanedObj[key] = cleanedValue;
    }

    return cleanedObj;
  }

  return obj;
};

/**
 * Removes only null and undefined values (keeps empty strings, zeros, and empty arrays)
 * @param {Object} obj - The object to clean
 * @returns {Object} - Cleaned object
 */
export const removeNullValues = (obj) => {
  return removeEmptyValues(obj, {
    removeEmptyStrings: false,
    removeEmptyObjects: true,
    removeEmptyArrays: false,
    removeZeroValues: false
  });
};

/**
 * Removes null, undefined, and empty strings but keeps empty objects/arrays and zeros
 * @param {Object} obj - The object to clean
 * @returns {Object} - Cleaned object
 */
export const removeNullAndEmptyStrings = (obj) => {
  return removeEmptyValues(obj, {
    removeEmptyStrings: true,
    removeEmptyObjects: false,
    removeEmptyArrays: false,
    removeZeroValues: false
  });
};

/**
 * Removes null, undefined, empty strings, zero values, and empty arrays
 * @param {Object} obj - The object to clean
 * @returns {Object} - Cleaned object
 */
export const cleanPayload = (obj) => {
  return removeEmptyValues(obj, {
    removeEmptyStrings: true,
    removeEmptyObjects: true,
    removeEmptyArrays: true,
    removeZeroValues: true
  });
};