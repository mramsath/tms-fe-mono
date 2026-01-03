import { useCallback, useEffect, useRef, useState } from 'react';
import {
  filterVehicles,
  getAllWialonVehicles,
  bulkDeleteVehicles,
} from '../services/VehicleService';
import { getStatusesWithCounts } from '../utils/vehicleUtils';
import { orderStatuses } from '../constants/vehicleOptions';

export default function useVehicles({ onSnack } = {}) {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [statuses, setStatuses] = useState([]);
  const [vehicleCountByDuty, setVehicleCountByDuty] = useState([]);
  const [selectedVehicles, setSelectedVehicles] = useState([]);

  // Keep the statuses in sync when count-by-duty changes
  useEffect(() => {
    setStatuses(getStatusesWithCounts(orderStatuses, vehicleCountByDuty));
  }, [vehicleCountByDuty]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastWialonSyncTime, setLastWialonSyncTime] = useState(null);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);

  const hasActivatedSearchClearRef = useRef(false);
  const hasActivatedPaginationRef = useRef(false);
  const searchTimeoutRef = useRef(null);

  const showSnack = useCallback(
    ({ message, severity = 'success' }) => {
      if (typeof onSnack === 'function') {
        onSnack({ message, severity });
      }
    },
    [onSnack]
  );

  // Simple fetchVehicles for explicit manual calls (delete, bulk ops)
  const fetchVehicles = useCallback(async () => {
    try {
      setLoading(true);
      const payload = {
        page: 0,
        size: pageSize,
        sort: 'id,desc',
      };

      if (searchQuery && searchQuery.trim()) {
        payload.allSearchValue = searchQuery.toLowerCase().trim();
      }

      if (selectedStatus && selectedStatus !== 'All') {
        payload.filterFields = [
          {
            key: 'duty',
            keyValue: selectedStatus,
          },
        ];
      }

      const response = await filterVehicles(payload);

      setVehicles(response.vehicles?.content || []);
      setTotalItems(response.vehicles?.totalElements || 0);
      setSelectedVehicles([]);
      setCurrentPage(1);

      const syncTime = response.lastWialonSync
        ? new Date(response.lastWialonSync)
        : null;
      setLastWialonSyncTime(syncTime);

      if (response.vehicleCountByDuty) {
        setVehicleCountByDuty(response.vehicleCountByDuty);
      }
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      showSnack({ message: 'Error fetching vehicles', severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, [pageSize, searchQuery, selectedStatus, showSnack]);

  const handleSyncToggle = useCallback(async () => {
    try {
      setLoading(true);
      setIsSyncing(true);
      const params = {
        page: 0,
        size: pageSize,
      };

      const response = await getAllWialonVehicles(params);
      if (response) {
        // After sync, reset and fetch fresh list
        setCurrentPage(1);
        setSearchQuery('');
        
        // Fetch the updated vehicle list using the filter endpoint
        await fetchVehicles();
        
        showSnack({
          message: 'Sync completed. Wialon data is now up to date',
          severity: 'success',
        });
      }
    } catch (error) {
      console.error('Error syncing wialon vehicles:', error);
      showSnack({
        message: 'Error syncing Wialon vehicles',
        severity: 'error',
      });
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  }, [pageSize, showSnack, fetchVehicles]);

  // Debounced search effect - wait for user to stop typing before fetching
  useEffect(() => {
    if (!initialLoadComplete) return;

    // clear existing timer
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    const trimmed = (searchQuery || '').trim();

    // schedule search after 500ms of silence
    searchTimeoutRef.current = setTimeout(async () => {
      if (trimmed) {
        // when user types, reset to first page if needed
        if (currentPage !== 1) {
          setCurrentPage(1);
          // setCurrentPage will trigger a separate useEffect that calls fetchVehicles
        } else {
          // manually call fetch here since we're not changing currentPage
          try {
            setSearchLoading(true);
            const payload = {
              page: currentPage - 1,
              size: pageSize,
              sort: 'id,desc',
            };

            if (trimmed) {
              payload.allSearchValue = trimmed;
            }

            if (selectedStatus && selectedStatus !== 'All') {
              payload.filterFields = [
                {
                  key: 'duty',
                  keyValue: selectedStatus,
                },
              ];
            }

            const response = await filterVehicles(payload);

            setVehicles(response.vehicles?.content || []);
            setTotalItems(response.vehicles?.totalElements || 0);
            setSelectedVehicles([]);

            const syncTime = response.lastWialonSync
              ? new Date(response.lastWialonSync)
              : null;
            setLastWialonSyncTime(syncTime);

            if (response.vehicleCountByDuty) {
              setVehicleCountByDuty(response.vehicleCountByDuty);
            }
          } catch (error) {
            console.error('Error fetching vehicles:', error);
            showSnack({
              message: 'Error fetching vehicles',
              severity: 'error',
            });
          } finally {
            setSearchLoading(false);
          }
        }
      } else {
        // if search cleared, reload the list
        setCurrentPage(1);
      }
    }, 500);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, initialLoadComplete]);

  // Handle pagination and status changes - fetch without debounce
  useEffect(() => {
    if (!initialLoadComplete) return;

    // Only fetch if we're not in a search debounce window
    if (searchTimeoutRef.current) return;

    const trimmed = (searchQuery || '').trim();

    // Build payload for fetch
    const payload = {
      page: currentPage - 1,
      size: pageSize,
      sort: 'id,desc',
    };

    if (trimmed) {
      payload.allSearchValue = trimmed;
    }

    if (selectedStatus && selectedStatus !== 'All') {
      payload.filterFields = [
        {
          key: 'duty',
          keyValue: selectedStatus,
        },
      ];
    }

    (async () => {
      try {
        setLoading(true);
        const response = await filterVehicles(payload);

        setVehicles(response.vehicles?.content || []);
        setTotalItems(response.vehicles?.totalElements || 0);
        setSelectedVehicles([]);

        const syncTime = response.lastWialonSync
          ? new Date(response.lastWialonSync)
          : null;
        setLastWialonSyncTime(syncTime);

        if (response.vehicleCountByDuty) {
          setVehicleCountByDuty(response.vehicleCountByDuty);
        }
      } catch (error) {
        console.error('Error fetching vehicles:', error);
        showSnack({
          message: 'Error fetching vehicles',
          severity: 'error',
        });
      } finally {
        setLoading(false);
      }
    })();
  }, [currentPage, pageSize, selectedStatus, initialLoadComplete, showSnack]);

  // Delete single or bulk
  const handleBulkDelete = useCallback(
    async (vehicleIds) => {
      try {
        await bulkDeleteVehicles(vehicleIds);
        showSnack({ message: 'Vehicles deleted', severity: 'success' });
        // refresh list
        fetchVehicles();
      } catch (error) {
        console.error('Error deleting vehicles:', error);
        showSnack({ message: 'Error deleting vehicles', severity: 'error' });
      }
    },
    [fetchVehicles, showSnack]
  );

  const handleDelete = useCallback(
    async (id) => {
      return handleBulkDelete([id]);
    },
    [handleBulkDelete]
  );

  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
  }, []);

  const clearAllFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedStatus('All');
  }, []);

  const handlePageChange = useCallback((newPage) => {
    setCurrentPage(newPage);
    hasActivatedPaginationRef.current = true;
  }, []);

  const handlePageSizeChange = useCallback((newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  }, []);

  const handleCheckboxToggle = useCallback(
    (id) => {
      setSelectedVehicles((prev) => {
        const exists = prev.some((v) => v.id === id);
        if (exists) return prev.filter((v) => v.id !== id);
        const vehicle = vehicles.find((v) => v.id === id);
        if (vehicle) return [...prev, vehicle];
        return prev;
      });
    },
    [vehicles]
  );

  const handleSelectAll = useCallback(
    (checked) => {
      if (!checked) return setSelectedVehicles([]);
      setSelectedVehicles(vehicles.slice());
    },
    [vehicles]
  );

  const removeSelectedVehicle = useCallback((id) => {
    setSelectedVehicles((prev) => prev.filter((v) => v.id !== id));
  }, []);

  const handleToggleSelectionMode = useCallback(() => {
    setIsSelectionMode((s) => !s);
    setSelectedVehicles([]);
  }, []);

  // Initial load
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const payload = {
          page: 0,
          size: pageSize,
          sort: 'id,desc',
        };

        const response = await filterVehicles(payload);

        if (mounted) {
          setVehicles(response.vehicles?.content || []);
          setTotalItems(response.vehicles?.totalElements || 0);
          const syncTime = response.lastWialonSync
            ? new Date(response.lastWialonSync)
            : null;
          setLastWialonSyncTime(syncTime);

          if (response.vehicleCountByDuty) {
            setVehicleCountByDuty(response.vehicleCountByDuty);
          }
        }
      } catch (error) {
        console.error('Error initial fetch vehicles:', error);
      } finally {
        if (mounted) {
          setLoading(false);
          setInitialLoadComplete(true);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return {
    vehicles,
    loading,
    totalItems,
    statuses,
    selectedStatus,
    setSelectedStatus,
    currentPage,
    pageSize,
    selectedVehicles,
    isSelectionMode,
    vehicleCountByDuty,
    setVehicleCountByDuty,
    fetchVehicles,
    handleSyncToggle,
    handleSearch,
    clearAllFilters,
    handlePageChange,
    handlePageSizeChange,
    handleCheckboxToggle,
    handleSelectAll,
    allSelected:
      vehicles.length > 0 && selectedVehicles.length === vehicles.length,
    someSelected:
      selectedVehicles.length > 0 && selectedVehicles.length < vehicles.length,
    handleBulkDelete,
    handleToggleSelectionMode,
    removeSelectedVehicle,
    handleDelete,
    searchQuery,
    searchLoading,
    isSyncing,
    lastWialonSyncTime,
    initialLoadComplete,
    setInitialLoadComplete,
  };
}
