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
  const [vehicleCountByDuty, setVehicleCountByDuty] = useState([]);
  const [statuses, setStatuses] = useState([]);

  const [selectedVehicles, setSelectedVehicles] = useState([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastWialonSyncTime, setLastWialonSyncTime] = useState(null);

  const searchTimeoutRef = useRef(null);

  const showSnack = useCallback(
    ({ message, severity = 'success' }) => {
      onSnack?.({ message, severity });
    },
    [onSnack]
  );

  /* --------------------------------------------
     Keep statuses in sync with count-by-duty
  --------------------------------------------- */
  useEffect(() => {
    setStatuses(getStatusesWithCounts(orderStatuses, vehicleCountByDuty));
  }, [vehicleCountByDuty]);

  /* --------------------------------------------
     CORE FETCH — SINGLE SOURCE OF TRUTH
  --------------------------------------------- */
  const fetchVehicles = useCallback(
    async ({ page = currentPage } = {}) => {
      try {
        setLoading(true);

        const payload = {
          page: page - 1,
          size: pageSize,
          sort: 'id,desc',
        };

        const trimmed = searchQuery.trim();
        if (trimmed) payload.allSearchValue = trimmed;

        if (selectedStatus !== 'All') {
          payload.filterFields = [
            { key: 'duty', keyValue: selectedStatus },
          ];
        }

        const response = await filterVehicles(payload);

        setVehicles(response.vehicles?.content || []);
        setTotalItems(response.vehicles?.totalElements || 0);
        setSelectedVehicles([]);

        if (response.vehicleCountByDuty) {
          setVehicleCountByDuty(response.vehicleCountByDuty);
        }

        setLastWialonSyncTime(
          response.lastWialonSync
            ? new Date(response.lastWialonSync)
            : null
        );
      } catch (err) {
        console.error(err);
        showSnack({ message: 'Error fetching vehicles', severity: 'error' });
      } finally {
        setLoading(false);
      }
    },
    [currentPage, pageSize, searchQuery, selectedStatus, showSnack]
  );

  /* --------------------------------------------
     Pagination / Status change effect
  --------------------------------------------- */
  useEffect(() => {
    fetchVehicles();
  }, [currentPage, pageSize, selectedStatus, fetchVehicles]);

  /* --------------------------------------------
     Debounced Search
  --------------------------------------------- */
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setSearchLoading(true);
      setCurrentPage(1); // triggers fetch
      setSearchLoading(false);
    }, 500);

    return () => clearTimeout(searchTimeoutRef.current);
  }, [searchQuery]);

  /* --------------------------------------------
     Initial load
  --------------------------------------------- */
  useEffect(() => {
    fetchVehicles({ page: 1 });
  }, []);

  /* --------------------------------------------
     Sync
  --------------------------------------------- */
  const handleSyncToggle = useCallback(async () => {
    try {
      setIsSyncing(true);
      await getAllWialonVehicles({ page: 0, size: pageSize });
      setSearchQuery('');
      setSelectedStatus('All');
      setCurrentPage(1);
      showSnack({ message: 'Sync completed successfully' });
    } catch {
      showSnack({ message: 'Sync failed', severity: 'error' });
    } finally {
      setIsSyncing(false);
    }
  }, [pageSize, showSnack]);

  /* --------------------------------------------
     Delete
  --------------------------------------------- */
  const handleBulkDelete = useCallback(
    async (ids) => {
      await bulkDeleteVehicles(ids);
      showSnack({ message: 'Vehicles deleted' });
      fetchVehicles();
    },
    [fetchVehicles, showSnack]
  );

  /* --------------------------------------------
     Public handlers
  --------------------------------------------- */
  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedStatus('All');
    setCurrentPage(1);
  };

  return {
    vehicles,
    loading,
    searchLoading,
    totalItems,

    statuses,
    selectedStatus,
    setSelectedStatus,

    currentPage,
    pageSize,
    handlePageChange: setCurrentPage,
    handlePageSizeChange: (s) => {
      setPageSize(s);
      setCurrentPage(1);
    },

    searchQuery,
    handleSearch: setSearchQuery,

    selectedVehicles,
    isSelectionMode,
    handleToggleSelectionMode: () => {
      setIsSelectionMode((s) => !s);
      setSelectedVehicles([]);
    },

    handleBulkDelete,
    handleSyncToggle,
    clearAllFilters,

    isSyncing,
    lastWialonSyncTime,
    fetchVehicles,
  };
}
