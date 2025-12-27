import { useState, useEffect } from 'react';
import { getTempRoutes } from '../../../../../../utils/tempRouteStorage';

/**
 * Helper function to check if the current date is a past date
 */
const isPastDate = (date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const compareDate = new Date(date);
  compareDate.setHours(0, 0, 0, 0);

  return compareDate < today;
};

/**
 * Custom hook for managing temporary routes
 */
export function useTempRoutes(selectedDate, formatDate, isToday) {
  const [tempRoutes, setTempRoutes] = useState([]);

  // Load temporary routes when component mounts or date changes
  useEffect(() => {
    const loadedTempRoutes = getTempRoutes(selectedDate);
    setTempRoutes(loadedTempRoutes);
  }, [selectedDate, formatDate]);

  // Refresh temporary routes periodically to get latest transport order assignments
  // This ensures that when Update Plan is clicked, we have the most recent data
  // Allow refresh for today and future dates (not past dates)
  useEffect(() => {
    if (!isPastDate(selectedDate)) {
      const refreshTempRoutes = () => {
        const currentTempRoutes = getTempRoutes(selectedDate);
        setTempRoutes(currentTempRoutes);
      };

      // Set up interval to refresh temporary routes every few seconds
      const interval = setInterval(refreshTempRoutes, 3000);

      return () => clearInterval(interval);
    }
  }, [selectedDate]);

  // Clear temp routes if not on today
  const clearTempRoutesIfNeeded = () => {
    if (!isToday(selectedDate)) {
      setTempRoutes([]);
    }
  };

  return {
    tempRoutes,
    setTempRoutes,
    clearTempRoutesIfNeeded,
  };
}

