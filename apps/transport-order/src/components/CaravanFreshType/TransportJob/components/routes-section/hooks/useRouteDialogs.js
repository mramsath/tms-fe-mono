import { useState } from 'react';

/**
 * Custom hook to manage all dialog states for RoutesSection
 */
export const useRouteDialogs = () => {
  // Duplication confirmation dialog state
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    duplicateRoutes: [],
    executedDuplicates: [],
    hasExecutedDuplicates: false,
    selectedRoutes: [],
    onConfirm: null,
  });

  // Clear temporary routes confirmation dialog state
  const [clearTempRoutesDialog, setClearTempRoutesDialog] = useState({
    open: false,
    routeCount: 0,
  });

  // Bulk delete permanent routes confirmation dialog state
  const [bulkDeleteDialog, setBulkDeleteDialog] = useState({
    open: false,
    routeCount: 0,
  });

  // Execute confirmation dialog state
  const [executeConfirmDialog, setExecuteConfirmDialog] = useState({
    open: false,
  });

  // Previous week schedule confirmation dialog state
  const [previousWeekDialog, setPreviousWeekDialog] = useState({
    open: false,
  });

  // Run scheduler confirmation dialog state
  const [runSchedulerConfirmDialog, setRunSchedulerConfirmDialog] = useState({
    open: false,
  });

  return {
    confirmDialog,
    setConfirmDialog,
    clearTempRoutesDialog,
    setClearTempRoutesDialog,
    bulkDeleteDialog,
    setBulkDeleteDialog,
    executeConfirmDialog,
    setExecuteConfirmDialog,
    previousWeekDialog,
    setPreviousWeekDialog,
    runSchedulerConfirmDialog,
    setRunSchedulerConfirmDialog,
  };
};

