import { useCallback, useEffect, useState, useRef } from 'react';
import {
  filterDrivers,
  getAllWialonDrivers,
  deleteDriver,
  bulkDeleteDrivers,
} from '../services/DriverService';

const DEFAULTS = {
  PAGE_SIZE: 10,
  PAGE: 1,
  AUTO_REFRESH_INTERVAL:
    Number(import.meta.env.VITE_AUTO_REFRESH_INTERVAL) || 21600000,
};

// Hook to manage drivers list, paging, filtering, selection and sync
export const useDrivers = ({ onSnack } = {}) => {
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDrivers, setSelectedDrivers] = useState([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(DEFAULTS.PAGE);
  const [pageSize, setPageSize] = useState(DEFAULTS.PAGE_SIZE);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastWialonSyncTime, setLastWialonSyncTime] = useState(null);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [statuses, setStatuses] = useState([
    { status: 'All', count: 0 },
    { status: 'Active', count: 0 },
    { status: 'Inactive', count: 0 },
  ]);

  const hasActivatedSearchClearRef = useRef(false);
  const hasActivatedPaginationRef = useRef(false);
  const handleSyncToggleRef = useRef(null);

  const fetchDrivers = useCallback(
    async (isSearch = false) => {
      if (isSearch) setSearchLoading(true);
      else setLoading(true);
      try {
        const params = {
          page: currentPage - 1,
          size: pageSize,
          sort: 'id,desc',
        };

        const trimmed = (searchQuery || '').trim();
        const normalizedSearch = trimmed.toLowerCase();

        let payload = {};
        if (selectedStatus === 'Active') {
          payload = {
            value: normalizedSearch,
            allTrue: false,
            active: true,
            deleted: false,
          };
        } else if (selectedStatus === 'Inactive') {
          payload = {
            value: normalizedSearch,
            allTrue: false,
            active: false,
            deleted: false,
          };
        } else {
          payload = { value: normalizedSearch, allTrue: true, deleted: false };
        }

        const response = await filterDrivers(params, payload);
        setDrivers(response.content || []);
        setTotalItems(response.totalElements || 0);
        setSelectedDrivers([]);

        const syncTimestamp = response.lastWialonSync || null;
        if (syncTimestamp) {
          try {
            setLastWialonSyncTime(new Date(syncTimestamp));
          } catch {
            setLastWialonSyncTime(null);
          }
        } else {
          setLastWialonSyncTime(null);
        }

        if (response.statusCounts && response.statusCounts.length > 0) {
          const activeCount =
            response.statusCounts.find((s) => s.active === true)?.count || 0;
          const inactiveCount =
            response.statusCounts.find((s) => s.active === false)?.count || 0;
          const totalCount = activeCount + inactiveCount;
          setStatuses([
            { status: 'All', count: totalCount },
            { status: 'Active', count: activeCount },
            { status: 'Inactive', count: inactiveCount },
          ]);
        }
      } catch (error) {
        console.error('Error fetching drivers:', error);
        onSnack?.({ message: 'Error fetching drivers', severity: 'error' });
      } finally {
        if (isSearch) setSearchLoading(false);
        else setLoading(false);
      }
    },
    [currentPage, pageSize, selectedStatus, searchQuery, onSnack]
  );

  const fetchWialonDrivers = useCallback(async () => {
    setLoading(true);
    try {
      setIsSyncing(true);
      const params = { page: currentPage - 1, size: pageSize };
      const trimmedSearch = (searchQuery || '').trim();
      if (trimmedSearch) params.search = trimmedSearch.toLowerCase();
      const response = await getAllWialonDrivers(params);
      if (response) {
        onSnack?.({
          message: 'Sync completed. Wialon data is now up to date',
          severity: 'success',
        });
      }
    } catch (error) {
      console.error('Error fetching wialon drivers:', error);
      onSnack?.({
        message: 'Error fetching Wialon drivers',
        severity: 'error',
      });
    } finally {
      setLoading(false);
      setIsSyncing(false);
      // Always fetch drivers regardless of sync success/failure
      await fetchDrivers(Boolean(trimmedSearch));
    }
  }, [currentPage, pageSize, searchQuery, fetchDrivers, onSnack]);

  const handleSyncToggle = useCallback(async () => {
    await fetchWialonDrivers();
  }, [fetchWialonDrivers]);

  useEffect(() => {
    handleSyncToggleRef.current = handleSyncToggle;
  }, [handleSyncToggle]);

  useEffect(() => {
    let isMounted = true;
    const runInitialSync = async () => {
      try {
        if (handleSyncToggleRef.current) await handleSyncToggleRef.current();
      } finally {
        if (isMounted) {
          hasActivatedSearchClearRef.current = false;
          hasActivatedPaginationRef.current = false;
          setInitialLoadComplete(true);
        }
      }
    };
    runInitialSync();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!initialLoadComplete) return;
    const trimmed = (searchQuery || '').trim();
    if (!trimmed) {
      setSearchLoading(false);
      return;
    }
    setSearchLoading(true);
    const delayedSearch = setTimeout(() => {
      if (currentPage !== 1) {
        setCurrentPage(1);
        setSearchLoading(false);
      } else {
        const fetchPromise = fetchDrivers(true);
        if (fetchPromise?.finally)
          fetchPromise.finally(() => setSearchLoading(false));
        else setSearchLoading(false);
      }
    }, 600);
    return () => clearTimeout(delayedSearch);
  }, [searchQuery, fetchDrivers, currentPage, initialLoadComplete]);

  
  useEffect(() => {
    if (!initialLoadComplete) return;
    setCurrentPage(1);
  }, [selectedStatus, initialLoadComplete]);

  useEffect(() => {
    if (!initialLoadComplete) return;
  
    // ⛔ Skip first run after initial sync
    if (!hasActivatedPaginationRef.current) {
      hasActivatedPaginationRef.current = true;
      return;
    }
  
    fetchDrivers(Boolean(searchQuery.trim()));
  }, [
    currentPage,
    pageSize,
    fetchDrivers,
    initialLoadComplete,
    searchQuery,
  ]);
  
  

  useEffect(() => {
    if (!initialLoadComplete) return;
    if (!hasActivatedSearchClearRef.current) {
      hasActivatedSearchClearRef.current = true;
      return;
    }
    if (!searchQuery.trim()) fetchDrivers();
  }, [searchQuery, fetchDrivers, initialLoadComplete]);

  useEffect(() => {
    if (!initialLoadComplete) return;
    if (isSyncing) return;
    if (
      !DEFAULTS.AUTO_REFRESH_INTERVAL ||
      DEFAULTS.AUTO_REFRESH_INTERVAL < 1000
    )
      return;
    const autoRefreshInterval = setInterval(() => {
      if (!isSyncing && handleSyncToggleRef.current)
        handleSyncToggleRef.current();
    }, DEFAULTS.AUTO_REFRESH_INTERVAL);
    return () => clearInterval(autoRefreshInterval);
  }, [initialLoadComplete, isSyncing]);

  const openConfirmation = () => {};

  const handleDelete = async (id) => {
    try {
      await deleteDriver(id);
      onSnack?.({
        message: 'Driver deleted successfully',
        severity: 'success',
      });
      setSelectedDrivers((prev) => prev.filter((d) => d.id !== id));
      fetchDrivers();
    } catch (error) {
      console.error('Error deleting driver:', error);
      onSnack?.({
        message: error?.response?.data?.message || 'Error deleting driver',
        severity: 'error',
      });
    }
  };

  const handleToggleSelectionMode = () => {
    setIsSelectionMode((prev) => {
      const next = !prev;
      if (!next) setSelectedDrivers([]);
      return next;
    });
  };

  const handleCheckboxToggle = (id) => {
    setSelectedDrivers((prevSelectedDrivers) => {
      let updatedSelectedDrivers = [...prevSelectedDrivers];
      const selectedDriver = drivers.find((driver) => driver.id === id);
      if (updatedSelectedDrivers.some((driver) => driver.id === id)) {
        updatedSelectedDrivers = updatedSelectedDrivers.filter(
          (driver) => driver.id !== id
        );
      } else if (selectedDriver) {
        updatedSelectedDrivers.push(selectedDriver);
      }
      if (updatedSelectedDrivers.length === 0) setIsSelectionMode(false);
      return updatedSelectedDrivers;
    });
  };

  const allSelected =
    drivers.length > 0 && selectedDrivers.length === drivers.length;
  const someSelected =
    selectedDrivers.length > 0 && selectedDrivers.length < drivers.length;

  const handleSelectAll = (checked) => {
    if (checked) setSelectedDrivers(drivers);
    else {
      setSelectedDrivers([]);
      setIsSelectionMode(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedDrivers.length === 0) return;
    const driverIds = selectedDrivers.map((d) => d.id);
    try {
      await bulkDeleteDrivers(driverIds);
      onSnack?.({
        message: `${selectedDrivers.length} driver(s) deleted successfully`,
        severity: 'success',
      });
      setSelectedDrivers([]);
      fetchDrivers();
    } catch (error) {
      console.error('Error deleting drivers in bulk:', error);
      onSnack?.({
        message: error?.response?.data?.message || 'Error deleting drivers',
        severity: 'error',
      });
    }
  };

  const handleSearch = (query) => setSearchQuery(query);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedStatus('All');
    setCurrentPage(1);
  };

  const handlePageChange = (newPage) => setCurrentPage(newPage);
  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  return {
    // data
    drivers,
    loading,
    totalItems,
    statuses,
    selectedStatus,
    setSelectedStatus,
    currentPage,
    pageSize,
    // actions
    fetchDrivers,
    handleSyncToggle,
    handleSearch,
    clearAllFilters,
    handlePageChange,
    handlePageSizeChange,
    // selection
    isSelectionMode,
    handleToggleSelectionMode,
    selectedDrivers,
    handleCheckboxToggle,
    handleSelectAll,
    allSelected,
    someSelected,
    handleBulkDelete,
    handleDelete,
    // misc
    searchQuery,
    searchLoading,
    isSyncing,
    lastWialonSyncTime,
    initialLoadComplete,
    setInitialLoadComplete,
    setDrivers,
    setLoading,
  };
};

export default useDrivers;
