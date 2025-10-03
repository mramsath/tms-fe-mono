/**
 * Date utility functions for handling date formatting without timezone issues
 */

/**
 * Formats a date as YYYY-MM-DD without timezone conversion
 * This prevents the date shifting issue that occurs with toISOString()
 * when the local timezone is ahead of UTC
 * 
 * @param {Date|string} date - The date to format
 * @returns {string} - The formatted date string (YYYY-MM-DD)
 */
export const formatDateForAPI = (date) => {
  if (!date) return null;
  
  let dateObj;
  if (typeof date === 'string') {
    dateObj = new Date(date);
  } else if (date instanceof Date) {
    dateObj = date;
  } else {
    return null;
  }
  
  // Use local timezone methods to avoid UTC conversion
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
};

/**
 * Creates a new Date object from YYYY-MM-DD string in local timezone
 * 
 * @param {string} dateString - The date string in YYYY-MM-DD format
 * @returns {Date} - The Date object in local timezone
 */
export const parseAPIDate = (dateString) => {
  if (!dateString) return null;
  
  // Parse as local date to avoid timezone issues
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/**
 * Checks if two dates are the same day (ignoring time)
 * 
 * @param {Date} date1 - First date
 * @param {Date} date2 - Second date
 * @returns {boolean} - True if dates are the same day
 */
export const isSameDay = (date1, date2) => {
  if (!date1 || !date2) return false;
  
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
};

/**
 * Gets today's date formatted as YYYY-MM-DD
 * 
 * @returns {string} - Today's date in YYYY-MM-DD format
 */
export const getTodayFormatted = () => {
  return formatDateForAPI(new Date());
};