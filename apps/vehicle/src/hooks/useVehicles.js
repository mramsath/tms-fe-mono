import { useCallback, useEffect, useRef, useState } from 'react';
import {
  filterVehicles,
  getAllWialonVehicles,
  bulkDeleteVehicles,
  deleteVehicle,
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
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);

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
    async ({ page = currentPage, searchOverride, statusOverride } = {}) => {
      try {
        setLoading(true);

        const payload = {
          page: page - 1,
          size: pageSize,
          sort: 'id,desc',
        };

        const trimmed = String(searchOverride ?? searchQuery).trim();
        if (trimmed) payload.allSearchValue = trimmed;

        const activeStatus = statusOverride ?? selectedStatus;
        if (activeStatus !== 'All') {
          payload.filterFields = [{ key: 'duty', keyValue: activeStatus }];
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

  const applyNavigationFilter = useCallback(
    async (query) => {
      const trimmed = String(query || '').trim();
      if (!trimmed) return;

      setSearchQuery(trimmed);
      setSelectedStatus('All');
      setCurrentPage(1);
      await fetchVehicles({
        page: 1,
        searchOverride: trimmed,
        statusOverride: 'All',
      });
    },
    [fetchVehicles]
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
    setInitialLoadComplete(true);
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
      setSelectedVehicles([]);
      setIsSelectionMode(false);
      fetchVehicles();
    },
    [fetchVehicles, showSnack]
  );

  const handleDelete = useCallback(
    async (id) => {
      await deleteVehicle(id);
      setSelectedVehicles((prev) => prev.filter((vehicle) => vehicle.id !== id));
      showSnack({ message: 'Vehicle deleted successfully' });
      fetchVehicles();
    },
    [fetchVehicles, showSnack]
  );

  const handleCheckboxToggle = useCallback(
    (id) => {
      setSelectedVehicles((prevSelectedVehicles) => {
        const selectedVehicle = vehicles.find((vehicle) => vehicle.id === id);
        const isAlreadySelected = prevSelectedVehicles.some(
          (vehicle) => vehicle.id === id
        );

        const nextSelectedVehicles = isAlreadySelected
          ? prevSelectedVehicles.filter((vehicle) => vehicle.id !== id)
          : selectedVehicle
            ? [...prevSelectedVehicles, selectedVehicle]
            : prevSelectedVehicles;

        if (nextSelectedVehicles.length === 0) {
          setIsSelectionMode(false);
        }

        return nextSelectedVehicles;
      });
    },
    [vehicles]
  );

  const handleSelectAll = useCallback(
    (checked) => {
      if (checked) {
        setSelectedVehicles(vehicles);
        setIsSelectionMode(true);
        return;
      }

      setSelectedVehicles([]);
      setIsSelectionMode(false);
    },
    [vehicles]
  );

  const removeSelectedVehicle = useCallback((id) => {
    setSelectedVehicles((prev) => prev.filter((vehicle) => vehicle.id !== id));
  }, []);

  const allSelected =
    vehicles.length > 0 && selectedVehicles.length === vehicles.length;
  const someSelected =
    selectedVehicles.length > 0 && selectedVehicles.length < vehicles.length;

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
      setIsSelectionMode((s) => {
        const next = !s;
        if (!next) setSelectedVehicles([]);
        return next;
      });
    },
    handleCheckboxToggle,
    handleSelectAll,
    allSelected,
    someSelected,

    handleBulkDelete,
    handleDelete,
    handleSyncToggle,
    clearAllFilters,
    removeSelectedVehicle,

    isSyncing,
    lastWialonSyncTime,
    fetchVehicles,
    applyNavigationFilter,
    initialLoadComplete,
    setInitialLoadComplete,
  };
}
