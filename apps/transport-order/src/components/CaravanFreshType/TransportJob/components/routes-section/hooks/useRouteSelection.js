import { useState, useCallback } from 'react';

/**
 * Custom hook for managing route selection state
 * Handles both permanent and temporary route selections
 */
export function useRouteSelection() {
  const [selectedScheduleIds, setSelectedScheduleIds] = useState(new Set());
  const [selectedTempRouteIds, setSelectedTempRouteIds] = useState(new Set());

  const handleToggleRouteSelection = useCallback((scheduleId, selectedTempRouteIds, onShowSnackbar) => {
    // Check if temporary routes are selected - prevent mixing selections
    if (selectedTempRouteIds.size > 0) {
      onShowSnackbar?.({
        open: true,
        message:
          'Cannot select permanent routes while temporary routes are selected. Please clear temporary route selection first.',
        severity: 'error',
      });
      return;
    }

    setSelectedScheduleIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(scheduleId)) {
        newSet.delete(scheduleId);
      } else {
        newSet.add(scheduleId);
      }
      return newSet;
    });
  }, []);

  const handleToggleTempRouteSelection = useCallback((tempId, selectedScheduleIds, onShowSnackbar) => {
    // Check if permanent routes are selected - prevent mixing selections
    if (selectedScheduleIds.size > 0) {
      onShowSnackbar?.({
        open: true,
        message:
          'Cannot select temporary routes while permanent routes are selected. Please clear permanent route selection first.',
        severity: 'error',
      });
      return;
    }

    setSelectedTempRouteIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(tempId)) {
        newSet.delete(tempId);
      } else {
        newSet.add(tempId);
      }
      return newSet;
    });
  }, []);

  const clearSelections = useCallback(() => {
    setSelectedScheduleIds(new Set());
    setSelectedTempRouteIds(new Set());
  }, []);

  return {
    selectedScheduleIds,
    selectedTempRouteIds,
    setSelectedScheduleIds,
    setSelectedTempRouteIds,
    handleToggleRouteSelection,
    handleToggleTempRouteSelection,
    clearSelections,
  };
}

