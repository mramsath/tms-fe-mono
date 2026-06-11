import React, { useState, useEffect, useCallback, useRef } from 'react';
import EntityPage from '../../Entity/CaravanFreshType/EntityPage';
import { Alert, Box, Button, Typography } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import RefreshIcon from '@mui/icons-material/Refresh';
import BranchCard from '../BranchCard';
import { getTenantColors, LoadingSpinner, PageLoader } from '@tms/shared';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
// Remove BranchSearch import
// import BranchSearch from './BranchSearch';
import { useTranslation } from 'react-i18next';
import {
  AutocompleteField,
  ConfirmationDialog,
  PaginationComponent,
  StatusDropdown,
  StatusIndicators,
  GenericSearch,
  SnackbarComponentMUI,
  SplitButton,
  ModalView,
  InputTextField,
  BulkSelectionBar,
} from '@tms/shared';
import { getAllCustomers } from '../../../services/CustomerService';
import SingleBranchAddForm from './SingleBranchAddFormV2';
import BranchTable from '../BranchTable';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import GridViewIcon from '@mui/icons-material/GridView';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import {
  deleteBranchLocation,
  getBranchesByCustomerId,
  syncBranchesWithWialon,
  createBranchLocation,
  createBulkBranches,
  updateBulkBranches,
  bulkDeleteBranches,
} from '../../../services/BranchService';
import {
  getUnassignedGeofences,
} from '../../../services/GeofenceService';
import { buildBranchPayloadFromGeofence } from '../../../utils/geofenceUtils';
import UnassignedGeofencesPanel from '../UnassignedGeofencesPanel';
import { useTheme, useMediaQuery } from '@mui/material';

import { bulkUploadValidationSchema } from '../../../validation/branchValidation';
import {
  generateBranchExcelTemplate,
  processExcelFile,
} from '../../../utils/excelUtils';
import { convertExcelDataToJson } from '../../../utils/branchUtils';
import {
  GEOFENCE_FILTER,
  branchHasGeofence,
  buildGeofenceStatusCounts,
  filterBranchesByGeofenceFilter,
  getGeofenceSearchParam,
} from '../../../utils/branchGeofenceUtils';
import { exportToExcel, exportToCSV, formatDataForExport } from '@tms/shared';
import { saveAs } from 'file-saver';
import { excelConfig as branchExcelConfig } from '../../../constants/branchOptions';
import BranchExcelTable from '../BranchExcelTable';
import BranchExcelModal from './BranchExcelModal';
import ExcelJS from 'exceljs';
import { tr } from 'date-fns/locale';

// Pagination defaults
const PAGINATION_DEFAULTS = {
  DEFAULT_PAGE_SIZE: 10,
  DEFAULT_PAGE: 1,
  SORT_ORDER: 'createdAt,desc',
};

const Branches = ({
  selectedCustomerId: propSelectedCustomerId,
  onCustomerChange,
  userEmail,
}) => {
  const { t } = useTranslation('customer');
  const themeColors = getTenantColors(userEmail);

  // Branch export configuration
  const branchExportHeaders = [
    'id',
    'branchName',
    'addressId',
    'branchAddressLine1',
    'branchAddressLine2',
    'branchCity',
    'branchProvince',
    'branchCountry',
    'branchZipCode',
    'branchLatitude',
    'branchLongitude',
    'geofenceId',
    'geofenceName',
    'contactId',
    'branchFirstName',
    'branchLastName',
    'branchEmail',
    'branchPhone',
    'branchAltPhone',
    // 'active'
  ];

  const branchFieldMapping = {
    id: 'id',
    branchName: 'branchName',
    addressId: 'addressId',
    branchAddressLine1: 'branchAddressLine1',
    branchAddressLine2: 'branchAddressLine2',
    branchCity: 'branchCity',
    branchProvince: 'branchProvince',
    branchCountry: 'branchCountry',
    branchZipCode: 'branchZipCode',
    geofenceId: 'geofenceId',
    geofenceName: 'geofenceName',
    contactId: 'contactId',
    branchFirstName: 'branchFirstName',
    branchLastName: 'branchLastName',
    branchEmail: 'branchEmail',
    branchPhone: 'branchPhone',
    branchAltPhone: 'branchAltPhone',
    active: 'active',
  };
  // Auto-refresh configuration
  const AUTO_REFRESH_INTERVAL =
    Number(import.meta.env.VITE_AUTO_REFRESH_INTERVAL) || 21600000;
  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    propSelectedCustomerId || null
  );
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [allBranches, setAllBranches] = useState([]);
  const [filteredBranches, setFilteredBranches] = useState([]);
  const [showEntitiesPage, setShowEntitiesPage] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedGeofenceFilter, setSelectedGeofenceFilter] = useState(
    GEOFENCE_FILTER.ALL
  );
  const [statuses, setStatuses] = useState([
    { status: 'All', count: 0 },
    { status: 'Active', count: 0 },
    { status: 'Inactive', count: 0 },
  ]);
  const [geofenceStatuses, setGeofenceStatuses] = useState([
    { status: GEOFENCE_FILTER.ALL, count: 0 },
    { status: GEOFENCE_FILTER.WITHOUT, count: 0, statusKey: 'NoGeofence' },
    { status: GEOFENCE_FILTER.WITH, count: 0, statusKey: 'Assigned' },
  ]);
  const [showBranchForm, setShowBranchForm] = useState(false);
  const [formMode, setFormMode] = useState('edit');
  const [isStatusDropdown, setIsStatusDropdown] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState(null);
  const [selectedBranches, setSelectedBranches] = useState([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [geofenceWarning, setGeofenceWarning] = useState(null);
  const geofenceStatusColors = {
    NoGeofence: { backgroundColor: '#FFF3E0', color: '#E65100' },
    Assigned: { backgroundColor: '#E8F5E9', color: '#2E7D32' },
  };
  const geofenceStatusKeyMap = {
    [GEOFENCE_FILTER.WITHOUT]: 'NoGeofence',
    [GEOFENCE_FILTER.WITH]: 'Assigned',
  };
  // Pagination states
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState(null);

  // Sync state
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastWialonSyncTime, setLastWialonSyncTime] = useState(null);
  const [isSynced] = useState(false);
  const [showUnassignedModal, setShowUnassignedModal] = useState(false);
  const [unassignedGeofences, setUnassignedGeofences] = useState([]);
  const [unassignedLoading, setUnassignedLoading] = useState(false);
  const [creatingGeofenceId, setCreatingGeofenceId] = useState(null);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const hasActivatedSearchClearRef = useRef(false);
  const hasActivatedPaginationRef = useRef(false);
  const handleSyncToggleRef = useRef(null);

  // Helper function to format dates
  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0];
  };

  // Excel upload states
  const [modalOpen, setModalOpen] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [tableData, setTableData] = useState(null);
  const [validatedBranchData, setValidatedBranchData] = useState([]);
  const [previewData, setPreviewData] = useState(null);
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  useEffect(() => {
    setIsStatusDropdown(isMobile);
  }, [isMobile]);

  // Function to fetch all customers
  const fetchCustomers = async () => {
    setLoading(true);
    try {
      // Fetch all customers without pagination to get complete list
      const response = await getAllCustomers({ page: 0, size: 1000 });
      const allCustomers = response.content || response;
      setCustomers(allCustomers);

      // If no selectedCustomerId is provided, select the first customer
      if (!propSelectedCustomerId && allCustomers.length > 0) {
        const firstCustomerId =
          allCustomers[0].customerId || allCustomers[0].id;
        setSelectedCustomerId(firstCustomerId);
      }

      console.log('All customers fetched successfully:', allCustomers.length);
    } catch (error) {
      console.error('Error fetching customers:', error);
      setLoading(false);
      // Handle error - you might want to show a snackbar or error message
    } finally {
      // setLoading(false);
    }
  };

  // Function to fetch all branches for the selected customer
  const fetchBranches = useCallback(
    async (customerId, isSearch = false, showPageLoader = !isSearch) => {
      if (!customerId) return;

      if (isSearch) {
        setSearchLoading(true);
      } else if (showPageLoader) {
        setLoading(true);
      }
      try {
        const isGeofenceFilterActive =
          selectedGeofenceFilter !== GEOFENCE_FILTER.ALL;
        const params = {
          page: isGeofenceFilterActive ? 0 : currentPage - 1,
          size: isGeofenceFilterActive ? 1000 : pageSize,
          sort: 'id,desc',
        };

        // New API parameter names
        if (searchQuery.trim()) {
          params.globalSearch = searchQuery.trim();
        }

        if (selectedStatus && selectedStatus !== 'All') {
          params.statusSearch = `status,${String(
            selectedStatus
          ).toUpperCase()}`;
        }

        const geofenceSearch = getGeofenceSearchParam(selectedGeofenceFilter);
        if (geofenceSearch) {
          params.geofenceSearch = geofenceSearch;
        }

        const response = await getBranchesByCustomerId(customerId, params);
        const filteredByGeofence = filterBranchesByGeofenceFilter(
          response.content || [],
          selectedGeofenceFilter
        );

        if (isGeofenceFilterActive) {
          const start = (currentPage - 1) * pageSize;
          const pageSlice = filteredByGeofence.slice(start, start + pageSize);
          setAllBranches(pageSlice);
          setFilteredBranches(pageSlice);
        } else {
          setAllBranches(filteredByGeofence);
          setFilteredBranches(filteredByGeofence);
        }

        if (currentPage === 1 && !isGeofenceFilterActive) {
          const countSource = searchQuery.trim()
            ? filteredByGeofence
            : await getBranchesByCustomerId(customerId, {
                page: 0,
                size: 1000,
                ...(selectedStatus && selectedStatus !== 'All'
                  ? {
                      statusSearch: `status,${String(
                        selectedStatus
                      ).toUpperCase()}`,
                    }
                  : {}),
              }).then((res) => res.content || []);

          setGeofenceStatuses(buildGeofenceStatusCounts(countSource));
          const missingGeofenceCount = countSource.filter(
            (branch) => !branchHasGeofence(branch)
          ).length;

          if (
            missingGeofenceCount &&
            selectedGeofenceFilter === GEOFENCE_FILTER.ALL
          ) {
            setGeofenceWarning(
              `${missingGeofenceCount} branch${
                missingGeofenceCount !== 1 ? 'es do' : ' does'
              } not have a geofence assigned. Click to filter.`
            );
          } else {
            setGeofenceWarning(null);
          }
        }
        // Clear selection when data changes (pagination, search, filter)
        setSelectedBranches([]);

        // Extract lastWialonSync directly from the API response
        const syncTimestamp = response.lastWialonSync || null;
        if (syncTimestamp) {
          try {
            const syncDate = new Date(syncTimestamp);
            setLastWialonSyncTime(syncDate);
          } catch (e) {
            setLastWialonSyncTime(null);
          }
        } else {
          setLastWialonSyncTime(null);
        }

        // Calculate consistent total count
        let totalCount = response.totalElements || 0;
        if (response.statusCounts && response.statusCounts.length > 0) {
          const activeCount =
            response.statusCounts.find((s) => s.status === 'Active')?.count ||
            response.statusCounts.find((s) => s.active === true)?.count ||
            0;
          const inactiveCount =
            response.statusCounts.find((s) => s.status === 'Inactive')?.count ||
            response.statusCounts.find((s) => s.active === false)?.count ||
            0;
          totalCount = activeCount + inactiveCount;
        } else if (
          response.activeCount !== undefined ||
          response.inactiveCount !== undefined
        ) {
          totalCount =
            (response.activeCount || 0) + (response.inactiveCount || 0);
        }

        if (isGeofenceFilterActive) {
          setTotalItems(filteredByGeofence.length);
        } else if (currentPage === 1) {
          setTotalItems(totalCount);
        }

        // Only update status counts when on the first page to avoid inconsistent data from pagination
        if (currentPage === 1 && !isGeofenceFilterActive) {

          // Extract and update status counts - ensure All = Active + Inactive
          if (response.statusCounts && response.statusCounts.length > 0) {
            // Use API-provided status counts if available
            const activeCount =
              response.statusCounts.find((s) => s.status === 'Active')?.count ||
              response.statusCounts.find((s) => s.active === true)?.count ||
              0;
            const inactiveCount =
              response.statusCounts.find((s) => s.status === 'Inactive')
                ?.count ||
              response.statusCounts.find((s) => s.active === false)?.count ||
              0;
            const totalCount = activeCount + inactiveCount;

            // Update statuses with consistent counts
            setStatuses([
              { status: 'All', count: totalCount },
              { status: 'Active', count: activeCount },
              { status: 'Inactive', count: inactiveCount },
            ]);
          } else {
            // Fallback: calculate from individual counts
            const activeCount = response.activeCount ?? 0;
            const inactiveCount = response.inactiveCount ?? 0;
            const totalCount = activeCount + inactiveCount;

            setStatuses([
              { status: 'All', count: totalCount },
              { status: 'Active', count: activeCount },
              { status: 'Inactive', count: inactiveCount },
            ]);
          }
        }
      } catch (error) {
        console.error('Error fetching branches:', error);
        setAllBranches([]);
        setFilteredBranches([]);
        // Only reset totalItems on error if we're on page 1 (to avoid resetting during pagination)
        if (currentPage === 1) {
          setTotalItems(0);
        }
      } finally {
        if (isSearch) {
          setSearchLoading(false);
        } else if (showPageLoader) {
          setLoading(false);
        }
      }
    },
    [currentPage, pageSize, searchQuery, selectedStatus, selectedGeofenceFilter]
  );

  // Initial fetch of all customers on mount
  useEffect(() => {
    fetchCustomers();
    // fetchBranches(propSelectedCustomerId || selectedCustomerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update selectedCustomerId when prop changes
  useEffect(() => {
    if (propSelectedCustomerId !== undefined) {
      setSelectedCustomerId(propSelectedCustomerId);
    }
  }, [propSelectedCustomerId]);

  // // Update branches when customers or selectedCustomerId changes
  // useEffect(() => {
  //     if (customers.length > 0 && selectedCustomerId) {
  //         const selectedCustomer = customers.find(customer =>
  //             customer.customerId === selectedCustomerId || customer.id === selectedCustomerId
  //         );
  //         const branches = selectedCustomer?.branchLocations || [];
  //         setAllBranches(branches);
  //         setFilteredBranches(branches);
  //         console.log('Branches updated for customer:', selectedCustomerId, 'Branches count:', branches.length);
  //     }
  // }, [customers, selectedCustomerId]);

  // Branch operations
  const openConfirmation = (branchId) => {
    setSelectedBranchId(branchId);
    setShowConfirm(true);
  };

  const handleDeleteBranch = async () => {
    try {
      await deleteBranchLocation(selectedBranchId);
      setSnackbar({
        open: true,
        message: 'Branch deleted successfully!',
        severity: 'success',
      });

      // Clear selection if deleted branch was selected
      setSelectedBranches((prev) =>
        prev.filter(
          (branch) => (branch.branchId || branch.id) !== selectedBranchId
        )
      );

      // Refresh the customer data to update the branch list
      fetchCustomers();
      fetchBranches(selectedCustomerId);

      // Reset selection states
      setShowConfirm(false);
      setSelectedBranchId(null);
    } catch (error) {
      console.error('Error deleting branch:', error);
      setSnackbar({
        open: true,
        message:
          error?.response?.data?.message ||
          'Error deleting branch. Please try again.',
        severity: 'error',
      });
      setShowConfirm(false);
      setSelectedBranchId(null);
    }
  };

  const handleToggleSelectionMode = () => {
    setIsSelectionMode((prev) => {
      const next = !prev;
      if (!next) {
        setSelectedBranches([]);
      }
      return next;
    });
  };

  const handleExitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedBranches([]);
  };

  const handleCheckboxToggle = (branchId) => {
    setSelectedBranches((prevSelectedBranches) => {
      let updatedSelectedBranches = [...prevSelectedBranches];
      const selectedBranch = filteredBranches.find(
        (branch) => (branch.branchId || branch.id) === branchId
      );

      if (
        updatedSelectedBranches.some(
          (branch) => (branch.branchId || branch.id) === branchId
        )
      ) {
        // Remove the branch if it is already selected
        updatedSelectedBranches = updatedSelectedBranches.filter(
          (branch) => (branch.branchId || branch.id) !== branchId
        );
      } else if (selectedBranch) {
        // Add the full branch object if it is not already selected
        updatedSelectedBranches.push(selectedBranch);
      }

      // If nothing is selected anymore, exit selection mode
      if (updatedSelectedBranches.length === 0) {
        handleExitSelectionMode();
      }

      return updatedSelectedBranches;
    });
  };

  const allSelected =
    filteredBranches.length > 0 &&
    selectedBranches.length === filteredBranches.length;
  const someSelected =
    selectedBranches.length > 0 &&
    selectedBranches.length < filteredBranches.length;

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedBranches(filteredBranches);
    } else {
      setSelectedBranches([]);
      setIsSelectionMode(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedBranches.length === 0) return;

    const branchIds = selectedBranches.map(
      (branch) => branch.branchId || branch.id
    );

    try {
      const response = await bulkDeleteBranches(branchIds);

      // Check if API returned a response with success/failure details
      if (response && typeof response === 'object') {
        const {
          successfullyDeleted = [],
          failedDeletions = [],
          totalSuccessful = 0,
          totalFailed = 0,
        } = response;

        // If there are failed deletions, show error message
        if (failedDeletions.length > 0) {
          // Extract the reason from the first failed deletion
          const firstFailure = failedDeletions[0];
          let errorMessage =
            firstFailure?.reason || 'Cannot delete branch location.';

          // Format the message to be more user-friendly
          // Remove the branch ID and transport order IDs, keep the main message
          errorMessage = errorMessage
            .replace(
              /Cannot delete branch location \(ID: \d+\): /,
              'Cannot delete branch location, '
            )
            .replace(/\. Transport Order IDs: \[.*?\]\./, '.')
            .trim();

          // Ensure the message ends properly
          if (!errorMessage.endsWith('.')) {
            errorMessage += '.';
          }

          setSnackbar({
            open: true,
            message: errorMessage,
            severity: 'error',
          });

          // If some were successful, also show that info after a delay
          if (totalSuccessful > 0) {
            setTimeout(() => {
              setSnackbar({
                open: true,
                message: `${totalSuccessful} branch(es) deleted successfully, but ${totalFailed} failed.`,
                severity: 'warning',
              });
            }, 3000);
          }
        } else if (totalSuccessful > 0) {
          // All successful
          setSnackbar({
            open: true,
            message: `${totalSuccessful} branch(es) deleted successfully`,
            severity: 'success',
          });
        }

        // Clear selection and refresh only if there were successful deletions
        if (totalSuccessful > 0) {
          setSelectedBranches([]);
          await fetchBranches(selectedCustomerId);
        }
        // If all failed, keep selection so user can see which ones failed
      } else {
        // Fallback for simple success response
        setSnackbar({
          open: true,
          message: `${selectedBranches.length} branch(es) deleted successfully`,
          severity: 'success',
        });
        setSelectedBranches([]);
        await fetchBranches(selectedCustomerId);
      }
    } catch (error) {
      console.error('Error deleting bulk branches:', error);

      // Try to extract error message from response
      let errorMessage = 'Error deleting branches. Please try again.';

      if (error?.response?.data) {
        const errorData = error.response.data;

        // Check if it's the structured response format
        if (errorData.failedDeletions && errorData.failedDeletions.length > 0) {
          const firstFailure = errorData.failedDeletions[0];
          errorMessage = firstFailure?.reason || errorMessage;

          // Format the message
          errorMessage = errorMessage
            .replace(
              /Cannot delete branch location \(ID: \d+\): /,
              'Cannot delete branch location, '
            )
            .replace(/\. Transport Order IDs: \[.*?\]\./, '.')
            .trim();

          if (!errorMessage.endsWith('.')) {
            errorMessage += '.';
          }
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      }

      setSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error',
      });
    }
  };

  const handleUpdateBranch = (branch) => {
    setSelectedBranch(branch);
    setShowBranchForm(true);
    setFormMode('edit');
  };

  const handleViewBranch = (branch) => {
    setSelectedBranch(branch);
    setShowBranchForm(true);
    setFormMode('view');
  };

  const loadUnassignedGeofences = useCallback(async (customerId) => {
    if (!customerId) {
      setUnassignedGeofences([]);
      return [];
    }

    setUnassignedLoading(true);
    try {
      const list = await getUnassignedGeofences(customerId);
      setUnassignedGeofences(list);
      return list;
    } catch (error) {
      console.error('Error fetching unassigned geofences:', error);
      setUnassignedGeofences([]);
      return [];
    } finally {
      setUnassignedLoading(false);
    }
  }, []);

  const handleCreateBranchFromGeofence = useCallback(
    async (geofence) => {
      if (!selectedCustomerId || !geofence?.id) return;

      setCreatingGeofenceId(geofence.id);
      try {
        const payload = buildBranchPayloadFromGeofence(geofence);
        await createBranchLocation(selectedCustomerId, payload);

        setSnackbar({
          open: true,
          message: `Branch "${payload.branchName}" created from geofence.`,
          severity: 'success',
        });

        await fetchBranches(selectedCustomerId);
        const remaining = await loadUnassignedGeofences(selectedCustomerId);
        if (!remaining.length) {
          setShowUnassignedModal(false);
        }
      } catch (error) {
        console.error('Error creating branch from geofence:', error);
        setSnackbar({
          open: true,
          message:
            error?.response?.data?.message ||
            'Failed to create branch from geofence. Please try again.',
          severity: 'error',
        });
      } finally {
        setCreatingGeofenceId(null);
      }
    },
    [selectedCustomerId, fetchBranches, loadUnassignedGeofences]
  );

  // Sync handler
  const handleSyncToggle = useCallback(async () => {
    if (!selectedCustomerId) {
      setSnackbar({
        open: true,
        message: 'Please select a customer first',
        severity: 'warning',
      });
      return;
    }

    setIsSyncing(true);
    setLoading(true);

    try {
      const syncedGeofences = await syncBranchesWithWialon(selectedCustomerId);
      const syncedCount = Array.isArray(syncedGeofences)
        ? syncedGeofences.length
        : 0;

      setLastWialonSyncTime(new Date());

      const unassigned = await loadUnassignedGeofences(selectedCustomerId);

      setSnackbar({
        open: true,
        message:
          syncedCount > 0
            ? `Wialon sync completed. ${syncedCount} geofence${syncedCount !== 1 ? 's' : ''} synced.`
            : 'Wialon sync completed successfully.',
        severity: 'success',
      });

      if (unassigned.length > 0) {
        setShowUnassignedModal(true);
      }
    } catch (error) {
      console.error('Error syncing with Wialon:', error);
      setSnackbar({
        open: true,
        message: 'Error syncing with Wialon. Please try again later.',
        severity: 'error',
      });
    } finally {
      await fetchBranches(selectedCustomerId);
      setIsSyncing(false);
      setLoading(false);
    }
  }, [
    selectedCustomerId,
    fetchBranches,
    loadUnassignedGeofences,
  ]);

  useEffect(() => {
    handleSyncToggleRef.current = handleSyncToggle;
  }, [handleSyncToggle]);

  useEffect(() => {
    if (!selectedCustomerId) {
      setAllBranches([]);
      setFilteredBranches([]);
      setTotalItems(0);
      setInitialLoadComplete(false);
      return;
    }

    hasActivatedSearchClearRef.current = false;
    hasActivatedPaginationRef.current = false;
    setInitialLoadComplete(true);
  }, [selectedCustomerId]);

  useEffect(() => {
    if (!selectedCustomerId || !initialLoadComplete) return;
    setCurrentPage(1);
  }, [selectedStatus, selectedGeofenceFilter, selectedCustomerId, initialLoadComplete]);

  useEffect(() => {
    if (!selectedCustomerId || !initialLoadComplete) return;

    const trimmed = (searchQuery || '').trim();
    if (!trimmed) {
      setSearchLoading(false);
      return;
    }

    setSearchLoading(true);
    const delayed = setTimeout(() => {
      setCurrentPage(1);
      const fetchPromise = fetchBranches(selectedCustomerId, true);
      if (fetchPromise?.finally) {
        fetchPromise.finally(() => setSearchLoading(false));
      } else {
        setSearchLoading(false);
      }
    }, 500);

    return () => clearTimeout(delayed);
  }, [searchQuery, selectedCustomerId, initialLoadComplete]);

  useEffect(() => {
    if (!selectedCustomerId || !initialLoadComplete) return;

    fetchBranches(selectedCustomerId);
  }, [
    selectedCustomerId,
    currentPage,
    pageSize,
    selectedStatus,
    selectedGeofenceFilter,
    searchQuery,
    initialLoadComplete,
  ]);

  useEffect(() => {
    if (!selectedCustomerId || !initialLoadComplete) return;

    if (!searchQuery.trim()) {
      fetchBranches(selectedCustomerId);
    }
  }, [searchQuery, selectedCustomerId, fetchBranches, initialLoadComplete]);

  // Pagination handlers
  const handlePageChange = (newPage) => {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  // Ensure currentPage is always within valid range
  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    if (currentPage > totalPages && totalItems > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalItems, pageSize]); // Removed currentPage from dependencies to avoid loops

  // Excel upload handlers
  const handleDownloadTemplate = () => {
    try {
      generateBranchExcelTemplate();
    } catch (error) {
      console.error('Error generating template:', error);
      setSnackbar({
        open: true,
        message: 'Error generating template. Please try again.',
        severity: 'error',
      });
    }
  };

  // Export branches handler
  const handleExportBranches = async (format = 'excel') => {
    try {
      // Fetch all branches for export (up to 1000) regardless of current pagination
      const exportParams = {
        page: 0,
        size: 1000,
        // sort: PAGINATION_DEFAULTS.SORT_ORDER,
      };

      if (searchQuery?.trim()) {
        exportParams.globalSearch = searchQuery.trim();
      }

      // Add date range if set
      if (dateRange && dateRange.length === 2 && dateRange[0] && dateRange[1]) {
        const fromDate = formatDate(dateRange[0]);
        const toDate = formatDate(dateRange[1]);
        if (fromDate && toDate) {
          exportParams.fromDate = fromDate;
          exportParams.toDate = toDate;
        }
      }

      // Add status filter if set
      if (selectedStatus && selectedStatus !== 'All') {
        exportParams.statusSearch = `status,${String(
          selectedStatus
        ).toUpperCase()}`;
      }

      const exportGeofenceSearch = getGeofenceSearchParam(selectedGeofenceFilter);
      if (exportGeofenceSearch) {
        exportParams.geofenceSearch = exportGeofenceSearch;
      }

      // Fetch all branches for export using the selected customer
      if (!selectedCustomerId) {
        setSnackbar({
          open: true,
          message: 'Please select a customer to export branches',
          severity: 'warning',
        });
        return;
      }

      const exportResponse = await getBranchesByCustomerId(
        selectedCustomerId,
        exportParams
      );
      const allBranchesForExport = filterBranchesByGeofenceFilter(
        exportResponse.content || [],
        selectedGeofenceFilter
      );

      if (allBranchesForExport.length === 0) {
        setSnackbar({
          open: true,
          message: 'No branches found to export',
          severity: 'warning',
        });
        return;
      }

      // Export based on format
      if (format === 'csv') {
        // For CSV, flatten nested fields to match template structure
        const flattened = (allBranchesForExport || []).map((b) => ({
          id: b.id || b.branchId || '',
          branchName: b.branchName || b.name || '',
          addressId: b.addressDTO?.id || '',
          branchAddressLine1:
            b.branchAddressLine1 ||
            b.addressDTO?.street ||
            b.addressLine1 ||
            b.address ||
            '',
          branchAddressLine2: b.branchAddressLine2 || b.addressLine2 || '',
          branchCity: b.branchCity || b.addressDTO?.city || b.city || '',
          branchProvince:
            b.branchProvince ||
            b.addressDTO?.state ||
            b.province ||
            b.state ||
            '',
          branchCountry:
            b.branchCountry || b.addressDTO?.country || b.country || '',
          branchZipCode:
            b.branchZipCode ||
            b.addressDTO?.postalCode ||
            b.zip ||
            b.postalCode ||
            '',
          branchLatitude: b.branchLatitude ?? b.addressDTO?.latitude ?? '',
          branchLongitude: b.branchLongitude ?? b.addressDTO?.longitude ?? '',
          geofenceId: b.geofenceId || '',
          geofenceName: b.geofenceName || '',
          contactId: b.primaryContactDTO?.id || '',
          branchFirstName:
            b.branchFirstName ||
            b.primaryContactDTO?.firstName ||
            b.contactFirstName ||
            '',
          branchLastName:
            b.branchLastName ||
            b.primaryContactDTO?.lastName ||
            b.contactLastName ||
            '',
          branchEmail:
            b.branchEmail || b.primaryContactDTO?.email || b.email || '',
          branchPhone:
            b.branchPhone || b.primaryContactDTO?.phoneNumber || b.phone || '',
          branchAltPhone:
            b.branchAltPhone ||
            b.primaryContactDTO?.altPhoneNumber ||
            b.altPhone ||
            '',
          // active: typeof b.active === 'boolean' ? (b.active ? 'true' : 'false') : (b.status ? (String(b.status).toUpperCase() === 'ACTIVE' ? 'true' : 'false') : (b.active || '')),
        }));
        exportToCSV(flattened, branchExportHeaders, 'Branches_Export');
      } else {
        // For Excel, export into the same upload template with predefined columns
        await exportBranchesIntoTemplate(allBranchesForExport);
      }

      setSnackbar({
        open: true,
        message: `${
          allBranchesForExport.length
        } branches exported successfully to ${format.toUpperCase()}!`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Error exporting branches:', error);
      setSnackbar({
        open: true,
        message: 'Error exporting branches. Please try again.',
        severity: 'error',
      });
    }
  };

  // Export branches by filling a Branch upload template with current data
  const exportBranchesIntoTemplate = async (data) => {
    try {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('BranchUpload');

      // Define columns matching upload expectations
      sheet.columns = [
        { header: 'id', key: 'id', width: 15 },
        { header: 'branchName', key: 'branchName', width: 25 },
        { header: 'addressId', key: 'addressId', width: 15 },
        { header: 'branchAddressLine1', key: 'branchAddressLine1', width: 25 },
        { header: 'branchAddressLine2', key: 'branchAddressLine2', width: 25 },
        { header: 'branchCity', key: 'branchCity', width: 18 },
        { header: 'branchProvince', key: 'branchProvince', width: 18 },
        { header: 'branchCountry', key: 'branchCountry', width: 18 },
        { header: 'branchZipCode', key: 'branchZipCode', width: 14 },
        { header: 'branchLatitude', key: 'branchLatitude', width: 14 },
        { header: 'branchLongitude', key: 'branchLongitude', width: 14 },
        { header: 'geofenceId', key: 'geofenceId', width: 15 },
        { header: 'geofenceName', key: 'geofenceName', width: 20 },
        { header: 'contactId', key: 'contactId', width: 15 },
        { header: 'branchFirstName', key: 'branchFirstName', width: 18 },
        { header: 'branchLastName', key: 'branchLastName', width: 18 },
        { header: 'branchEmail', key: 'branchEmail', width: 22 },
        { header: 'branchPhone', key: 'branchPhone', width: 18 },
        { header: 'branchAltPhone', key: 'branchAltPhone', width: 18 },
        // { header: 'active', key: 'active', width: 10 },
      ];

      // Style header with required fields highlighted (example: branchName required)
      const headerRow = sheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
      const required = ['branchName'];
      headerRow.eachCell((cell, colNumber) => {
        const key = sheet.columns[colNumber - 1]?.key;
        if (required.includes(key)) {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF0000' },
          };
        } else {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: '4472C4' },
          };
        }
      });

      // Write branch rows first
      (data || []).forEach((b) => {
        sheet.addRow({
          id: b.id || b.branchId || '',
          branchName: b.branchName || b.name || '',
          addressId: b.addressDTO?.id || '',
          branchAddressLine1:
            b.branchAddressLine1 || b.addressLine1 || b.address || '',
          branchAddressLine2: b.branchAddressLine2 || b.addressLine2 || '',
          branchCity: b.branchCity || b.addressDTO?.city || b.city || '',
          branchProvince:
            b.branchProvince ||
            b.addressDTO?.state ||
            b.province ||
            b.state ||
            '',
          branchCountry:
            b.branchCountry || b.addressDTO?.country || b.country || '',
          branchZipCode:
            b.branchZipCode ||
            b.addressDTO?.postalCode ||
            b.zip ||
            b.postalCode ||
            '',
          branchLatitude: b.branchLatitude ?? b.addressDTO?.latitude ?? '',
          branchLongitude: b.branchLongitude ?? b.addressDTO?.longitude ?? '',
          geofenceId: b.geofenceId || '',
          geofenceName: b.geofenceName || '',
          contactId: b.primaryContactDTO?.id || '',
          branchFirstName:
            b.branchFirstName ||
            b.primaryContactDTO?.firstName ||
            b.contactFirstName ||
            '',
          branchLastName:
            b.branchLastName ||
            b.primaryContactDTO?.lastName ||
            b.contactLastName ||
            '',
          branchEmail:
            b.branchEmail || b.primaryContactDTO?.email || b.email || '',
          branchPhone:
            b.branchPhone || b.primaryContactDTO?.phoneNumber || b.phone || '',
          branchAltPhone:
            b.branchAltPhone ||
            b.primaryContactDTO?.altPhoneNumber ||
            b.altPhone ||
            '',
          active:
            typeof b.active === 'boolean'
              ? b.active
                ? 'true'
                : 'false'
              : b.active || '',
        });
      });

      // Simple formats
      const lastRow = sheet.lastRow?.number || 1;
      for (let r = 2; r <= Math.max(lastRow, 2) + 50; r++) {
        sheet.getCell(`G${r}`).numFmt = '@'; // Zip as text
      }

      // Download
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer]),
        `Branch_Upload_Template_Filled_${
          new Date().toISOString().split('T')[0]
        }.xlsx`
      );
    } catch (error) {
      console.error('Error exporting branches into template:', error);
      throw error;
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setUploading(false);
    setUploadStatus(null);
    setUploadMessage('');
    setTableData(null);
    setValidatedBranchData([]);
    setPreviewData(null);
    setEditRowIdx(null);
    setEditRowData([]);
  };

  // Function to handle saving validated data to backend (legacy - use handleSendToBackend instead)
  const handleSaveBranchData = async () => {
    if (!validatedBranchData || validatedBranchData.length === 0) {
      setSnackbar({
        open: true,
        message: 'No validated data to save',
        severity: 'error',
      });
      return;
    }

    if (!selectedCustomerId) {
      setSnackbar({
        open: true,
        message: 'Please select a customer first',
        severity: 'error',
      });
      return;
    }

    try {
      setUploading(true);

      // Validate payload structure before sending
      if (!validatedBranchData || validatedBranchData.length === 0) {
        throw new Error('No validated data to send');
      }

      // Ensure all branches have at least a branchName
      const invalidBranches = validatedBranchData.filter(
        (branch) => !branch.branchName
      );
      if (invalidBranches.length > 0) {
        throw new Error(
          `${invalidBranches.length} branches are missing required branch names`
        );
      }

      console.log('Sending bulk branches to API:', {
        customerId: selectedCustomerId,
        branchCount: validatedBranchData.length,
        data: validatedBranchData,
      });

      // Call the actual bulk API
      const response = await createBulkBranches(
        selectedCustomerId,
        validatedBranchData
      );

      // Show success message
      setSnackbar({
        open: true,
        message: `Successfully saved ${validatedBranchData.length} branches!`,
        severity: 'success',
      });

      // Refresh the branches list
      fetchBranches(selectedCustomerId);

      // Close modal and clear all state immediately
      handleModalClose();
    } catch (error) {
      console.error('Error creating bulk branches:', error);
      setUploadStatus('error');
      setUploadMessage(
        error.response?.data?.message ||
          error.message ||
          'Error saving branches. Please try again.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadStatus(null);
    setUploadMessage('');
    setPreviewData(null);
    setTableData(null);

    try {
      const { headers, dataRows } = await processExcelFile(file);

      console.log('Processed Excel data:', {
        headers,
        dataRows,
        totalRows: dataRows.length,
      });

      let hasError = false;
      const failedRows = [];

      // Normalize rows to ensure they have the correct number of columns
      const normalizedDataRows = dataRows.map((row) => {
        // Ensure row has the same number of columns as headers
        const normalizedRow = new Array(headers.length).fill('');
        row.forEach((cell, index) => {
          if (index < headers.length) {
            normalizedRow[index] = cell;
          }
        });
        return normalizedRow;
      });

      // Validate each row and attach errors
      const validatedRows = normalizedDataRows.map((row, rowIndex) => {
        const rowObj = {};

        // Map all schema fields, ensuring all required fields are included
        Object.keys(bulkUploadValidationSchema.fields).forEach((key) => {
          const idx = headers.findIndex(
            (schemaKey) => schemaKey.toLowerCase() === key.toLowerCase()
          );
          // Always include the field in validation, even if empty
          rowObj[key] =
            idx !== -1 && row[idx] !== undefined && row[idx] !== null
              ? row[idx]
              : '';
        });

        const errors = {};
        try {
          bulkUploadValidationSchema.validateSync(rowObj, {
            abortEarly: false,
          });
        } catch (err) {
          hasError = true;
          if (err.inner) {
            err.inner.forEach((e) => {
              errors[e.path] = e.message;
            });
          }
          failedRows.push({
            rowNumber: rowIndex + 2,
            data: rowObj,
            errors: { ...errors },
          });
        }

        return [...row, JSON.parse(JSON.stringify(errors))];
      });

      const previewWithErrors = [headers, ...validatedRows];

      console.log('Final preview data:', {
        previewWithErrors,
        totalPreviewRows: previewWithErrors.length,
        failedRowsCount: failedRows.length,
        headersLength: headers.length,
        validatedRowsLength: validatedRows.length,
      });

      // Log any rows with unexpected structure
      validatedRows.forEach((row, index) => {
        if (!Array.isArray(row) || row.length !== headers.length + 1) {
          console.warn(`Row ${index + 1} has unexpected structure:`, row);
        }
      });

      if (failedRows.length > 0) {
        console.error('Validation failed for rows:', failedRows);
      }

      setPreviewData(previewWithErrors);
      setTableData([headers, ...normalizedDataRows]);
      setUploading(false);

      // Always store validated data for backend submission using utility function
      const validatedData = convertExcelDataToJson([
        headers,
        ...normalizedDataRows,
      ]);

      console.log('Converted Excel data to JSON:', validatedData);

      // Additional validation: ensure we have at least one valid branch
      if (validatedData.length === 0) {
        setUploadStatus('error');
        setUploadMessage('No valid branches found in the uploaded file.');
        return;
      }

      setValidatedBranchData(validatedData);

      if (hasError) {
        setUploadStatus('error');
        setUploadMessage(
          `Validation errors found in ${failedRows.length} data row(s). Please review the highlighted errors below.`
        );
      } else {
        setUploadStatus('success');
        setUploadMessage('Bulk upload successful! All fields are correct.');
      }
    } catch (err) {
      console.error('Unexpected file upload error:', err);
      setUploading(false);
      setUploadStatus('error');
      setUploadMessage(
        'Bulk upload failed. Please check your file and required fields.'
      );
      setPreviewData(null);
      setTableData(null);
    }
  };

  // Table editing functions
  const handleEditRow = (rowIdx) => {
    setEditRowIdx(rowIdx);
    setEditRowData([
      ...previewData[rowIdx + 1].slice(0, previewData[0].length),
    ]);
  };

  const handleSaveRow = async (rowIdx) => {
    const headers = previewData[0];
    const rowObj = {};

    // Map all schema fields, ensuring all required fields are included
    Object.keys(bulkUploadValidationSchema.fields).forEach((key) => {
      const idx = headers.findIndex(
        (schemaKey) => schemaKey.toLowerCase() === key.toLowerCase()
      );
      // Always include the field in validation, even if empty
      rowObj[key] =
        idx !== -1 &&
        editRowData[idx] !== undefined &&
        editRowData[idx] !== null
          ? editRowData[idx]
          : '';
    });

    const errors = {};
    try {
      bulkUploadValidationSchema.validateSync(rowObj, { abortEarly: false });
    } catch (err) {
      if (err.inner) {
        err.inner.forEach((e) => {
          errors[e.path] = e.message;
        });
      }
    }

    const serializableErrors = JSON.parse(JSON.stringify(errors));

    const updatedPreviewData = previewData.map((row, idx) => {
      if (idx === rowIdx + 1) {
        return [...editRowData, serializableErrors];
      }
      return row;
    });

    setPreviewData(updatedPreviewData);

    const updatedTableData = tableData.map((row, idx) =>
      idx === rowIdx + 1 ? editRowData : row
    );
    setTableData(updatedTableData);

    // Update validatedBranchData with the edited data
    const updatedValidatedData = convertExcelDataToJson([
      headers,
      ...updatedTableData.slice(1),
    ]);
    setValidatedBranchData(updatedValidatedData);

    const newFailedRows = updatedPreviewData
      .slice(1)
      .reduce((acc, row, index) => {
        const rowErrors = row[row.length - 1];
        if (rowErrors && Object.keys(rowErrors).length > 0) {
          acc.push(index + 2);
        }
        return acc;
      }, []);

    if (newFailedRows.length > 0) {
      setUploadStatus('error');
      setUploadMessage(
        `Validation errors found in ${newFailedRows.length} data row(s). Please review the highlighted errors below.`
      );
    } else {
      setUploadStatus('success');
      setUploadMessage('Bulk upload successful! All fields are correct.');
    }

    setEditRowIdx(null);
    setEditRowData([]);
  };

  const handleCancelEdit = () => {
    setEditRowIdx(null);
    setEditRowData([]);
  };

  const handleDeleteRow = (rowIdx) => {
    const updatedPreviewData = previewData.filter(
      (_, idx) => idx !== rowIdx + 1
    );
    setPreviewData(updatedPreviewData);

    const updatedTableData = tableData.filter((_, idx) => idx !== rowIdx + 1);
    setTableData(updatedTableData);

    // Update validatedBranchData with the remaining data
    if (updatedTableData.length > 1) {
      // More than just headers
      const updatedValidatedData = convertExcelDataToJson(updatedTableData);
      setValidatedBranchData(updatedValidatedData);
    } else {
      setValidatedBranchData([]);
    }

    // Re-validate remaining rows to update upload status
    const remainingRows = updatedPreviewData.slice(1); // Skip header row
    const failedRows = remainingRows.reduce((acc, row, index) => {
      const rowErrors = row[row.length - 1]; // Errors are in the last column
      if (rowErrors && Object.keys(rowErrors).length > 0) {
        acc.push(index + 2); // +2 because we skip header and use 1-based indexing
      }
      return acc;
    }, []);

    // Update upload status based on remaining validation errors
    if (failedRows.length > 0) {
      setUploadStatus('error');
      setUploadMessage(
        `Validation errors found in ${failedRows.length} data row(s). Please review the highlighted errors below.`
      );
    } else if (remainingRows.length > 0) {
      setUploadStatus('success');
      setUploadMessage('Bulk upload successful! All fields are correct.');
    } else {
      // No rows left
      setUploadStatus(null);
      setUploadMessage('');
    }
  };

  const handleSendToBackend = async () => {
    try {
      setUploading(true);

      console.log(
        'handleSendToBackend called with validatedBranchData:',
        validatedBranchData
      );

      // Validate payload structure before sending
      if (!validatedBranchData || validatedBranchData.length === 0) {
        throw new Error('No validated data to send');
      }

      // Ensure all branches have at least a branchName
      const invalidBranches = validatedBranchData.filter(
        (branch) => !branch.branchName
      );
      if (invalidBranches.length > 0) {
        throw new Error(
          `${invalidBranches.length} branches are missing required branch names`
        );
      }

      // Split payload into updates (with id) and creates (without id)
      const updates = validatedBranchData.filter((b) => b.id);
      const creates = validatedBranchData.filter((b) => !b.id);

      console.log('Bulk operation breakdown:', {
        updates: updates.length,
        creates: creates.length,
      });

      // Execute updates first if any
      if (updates.length > 0) {
        await updateBulkBranches(updates);
      }

      // Then execute creates for the selected customer if any
      if (creates.length > 0) {
        await createBulkBranches(selectedCustomerId, creates);
      }

      // Show success message
      setSnackbar({
        open: true,
        message: `Successfully processed ${validatedBranchData.length} branch record(s)!`,
        severity: 'success',
      });

      // Refresh the branches list
      fetchBranches(selectedCustomerId);

      // Close modal and clear all state immediately
      handleModalClose();
    } catch (error) {
      console.error('Error creating bulk branches:', error);
      setUploadStatus('error');
      setUploadMessage(
        error.response?.data?.message ||
          error.message ||
          'Error saving branches. Please try again.'
      );
    } finally {
      setUploading(false);
    }
  };

  // If showing branch form, render it instead of the main content
  if (showBranchForm) {
    console.log(
      'Rendering SingleBranchAddForm with customerId:',
      selectedCustomerId
    );

    // Find the selected customer to get the name
    const selectedCustomer = customers.find(
      (customer) =>
        customer.customerId === selectedCustomerId ||
        customer.id === selectedCustomerId
    );
    const customerName =
      selectedCustomer?.customerName ||
      selectedCustomer?.name ||
      'Unknown Customer';

    return (
      <SingleBranchAddForm
        customerId={selectedCustomerId}
        customerName={customerName}
        branch={selectedBranch}
        userEmail={userEmail}
        mode={formMode}
        onSaveComplete={() => {
          setShowBranchForm(false);
          setSelectedBranch(null);
          // Refresh branches for the current customer
          fetchBranches(selectedCustomerId);
        }}
      />
    );
  }

  if (showEntitiesPage) {
    return <EntityPage userEmail={userEmail} />;
  }

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
    setCurrentPage(1);
  };

  const handleGeofenceFilterClick = (filter) => {
    setSelectedGeofenceFilter(filter);
    setCurrentPage(1);
    if (filter === GEOFENCE_FILTER.WITHOUT) {
      setGeofenceWarning(null);
    }
  };

  const handleCustomerChange = (event, newValue) => {
    const newCustomerId = newValue?.customerId || newValue?.id || newValue;
    setSelectedCustomerId(newCustomerId);

    // Reset pagination when customer changes
    setCurrentPage(1);
    setSearchQuery('');
    setSelectedStatus('All');
    setSelectedGeofenceFilter(GEOFENCE_FILTER.ALL);

    // Call the prop callback if provided
    if (onCustomerChange) {
      onCustomerChange(newCustomerId);
    }
  };

  const handleSearchResults = (searchTerm) => {
    const normalizedTerm = searchTerm || '';
    if (normalizedTerm !== searchQuery) {
      setSearchQuery(normalizedTerm);
      setCurrentPage(1); // Reset to first page when search changes
    }
  };

  const handleRefresh = async () => {
    if (!selectedCustomerId || refreshing) return;

    setRefreshing(true);
    try {
      setSearchQuery('');
      setCurrentPage(1);
      await fetchBranches(selectedCustomerId, false, false);
    } finally {
      setRefreshing(false);
    }
  };

  const handleBackToEntities = () => {
    // Use global function if available
    if (window.setActiveTab) {
      window.setActiveTab('Customers');
    }

    setShowEntitiesPage(true);
  };

  return (
    <Box
      sx={{
        height: '87vh',
        // backgroundColor: '#F7F7F7',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Combined Header, Controls, and Status Section */}
      <Box
        sx={{
          backgroundColor: themeColors.cardBackground || '#fff',
          padding: '16px',
          marginTop: '8px',
          borderRadius: '16px',
          border: `1px solid ${themeColors.borderColor}`,
          boxShadow: `0 1px 3px ${
            themeColors.shadowLight || 'rgba(0, 0, 0, 0.1)'
          }`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          marginRight: '10px',
        }}
      >
        {/* Left Section: Back Button and Customer Select */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            minWidth: 'fit-content',
          }}
        >
          {/* <Button
            startIcon={<ArrowBack />}
            variant="text"
            onClick={handleBackToEntities}
            sx={{
              color: themeColors.textPrimary,
              fontSize: '13px',
              fontWeight: 600,
              textTransform: 'none',
              padding: '8px 16px',
              borderRadius: '8px',
              height: '40px',
              border: '1px solid #E5E7EB',
              minWidth: '120px',
              '&:hover': {
                backgroundColor: themeColors.hover,
                borderColor: themeColors.borderColor,
                color: themeColors.textPrimary,
                transform: 'translateY(-1px)',
              },
              transition: 'all 0.2s ease-in-out',
            }}
          >
            Back
          </Button> */}

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 1,
              minWidth: 120,
            }}
          >
            {isStatusDropdown ? (
              <>
                <StatusDropdown
                  value={selectedStatus}
                  onChange={(e) => handleStatusClick(e.target.value)}
                  options={statuses}
                  sx={{ minWidth: 140 }}
                />
                <StatusDropdown
                  value={selectedGeofenceFilter}
                  onChange={(e) => handleGeofenceFilterClick(e.target.value)}
                  options={geofenceStatuses}
                  sx={{ minWidth: 160 }}
                />
              </>
            ) : (
              <>
                <StatusIndicators
                  statuses={statuses}
                  selectedStatus={selectedStatus}
                  handleStatusClick={handleStatusClick}
                  row
                />
                <Box
                  sx={{
                    width: '1px',
                    height: 24,
                    bgcolor: 'divider',
                    mx: 0.25,
                    display: { xs: 'none', sm: 'block' },
                  }}
                />
                <StatusIndicators
                  statuses={geofenceStatuses}
                  selectedStatus={selectedGeofenceFilter}
                  handleStatusClick={handleGeofenceFilterClick}
                  statusColors={geofenceStatusColors}
                  statusKeyMap={geofenceStatusKeyMap}
                  row
                />
              </>
            )}
          </Box>
          {geofenceWarning && selectedGeofenceFilter === GEOFENCE_FILTER.ALL && (
            <Box
              role="button"
              tabIndex={0}
              onClick={() => handleGeofenceFilterClick(GEOFENCE_FILTER.WITHOUT)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleGeofenceFilterClick(GEOFENCE_FILTER.WITHOUT);
                }
              }}
              sx={{
                border: '1px solid #EF5350',
                backgroundColor: '#FFEBEE',
                color: '#C62828',
                px: 2,
                py: 1,
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: '#FFCDD2',
                },
              }}
            >
              <WarningAmberIcon sx={{ fontSize: 18 }} />

              <Typography variant="body2" fontWeight={500}>
                {geofenceWarning}
              </Typography>
            </Box>
          )}
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            minWidth: 'fit-content',
          }}
        >
          <Box
            sx={{
              position: 'relative',
              '& .MuiOutlinedInput-root': {
                height: {
                  xs: 36,
                  '@media (min-width: 820px) and (max-width: 1180px)': 37,
                  sm: 38,
                },
              },
            }}
          >
            <GenericSearch
              onSearch={handleSearchResults}
              placeholder="Search branches..."
              value={searchQuery}
              isMobile={isMobile}
            />
            {searchLoading && (
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  right: '48px',
                  transform: 'translateY(-50%)',
                  zIndex: 1,
                  pointerEvents: 'none',
                }}
              >
                <LoadingSpinner
                  variant="dotted-circle"
                  size={16}
                  showMessage={false}
                />
              </Box>
            )}
          </Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={
              refreshing ? (
                <LoadingSpinner
                  variant="dotted-circle"
                  size={16}
                  color={themeColors.primary}
                  showMessage={false}
                />
              ) : (
                <RefreshIcon />
              )
            }
            onClick={handleRefresh}
            disabled={refreshing || loading}
            sx={{
              minWidth: '110px',
              height: {
                xs: 36,
                '@media (min-width: 820px) and (max-width: 1180px)': 37,
                sm: 38,
              },
              textTransform: 'none',
              borderColor: themeColors.primary,
              color: themeColors.primary,
              borderRadius: '8px',
              '&:hover': {
                borderColor: themeColors.primary,
                backgroundColor: `${themeColors.primary}0a`,
              },
            }}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Box
            display="flex"
            gap={1}
            alignItems="center"
            justifyContent={isMobile ? 'space-between' : 'flex-end'}
          >
            <SplitButton
              label={t('addNewOutlet')}
              onLabelClick={() => {
                setSelectedBranch(null);
                setShowBranchForm(true);
              }}
              showDropdown={true}
              onExport={handleExportBranches}
              onImport={() => setModalOpen(true)}
              onExecute={handleToggleSelectionMode}
              onSync={handleSyncToggle}
              isSyncing={isSyncing}
              isSynced={isSynced}
              lastSyncTime={lastWialonSyncTime}
              syncLabel="Wialon"
              exportLabel="Export Branches"
              importLabel="Import Branches"
              executeLabel={
                isSelectionMode ? 'Cancel selection' : 'Select to delete'
              }
              executeIcon={<DeleteForeverIcon />}
            />
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(event, nextMode) => {
                if (nextMode) {
                  setViewMode(nextMode);
                }
              }}
              size="small"
              sx={{
                '& .MuiToggleButton-root': {
                  border: '1px solid rgba(0, 0, 0, 0.12)',
                  px: {
                    xs: 1,
                    '@media (min-width: 820px) and (max-width: 1180px)': 1.25,
                    sm: 1.5,
                  },
                  minWidth: {
                    xs: 40,
                    '@media (min-width: 820px) and (max-width: 1180px)': 42,
                    sm: 44,
                  },
                  height: {
                    xs: 36,
                    '@media (min-width: 820px) and (max-width: 1180px)': 37,
                    sm: 38,
                  },
                  '&.Mui-selected': {
                    backgroundColor: 'primary.backgroundSecondary',
                    borderColor: 'black',
                    '&:hover': {
                      backgroundColor: 'primary.backgroundSecondary',
                      borderColor: 'primary.backgroundSecondary',
                    },
                  },
                  '&:hover': {
                    backgroundColor: 'action.hover',
                    borderColor: 'black',
                  },
                },
              }}
            >
              <ToggleButton value="list" aria-label="list view">
                <FormatListBulletedIcon
                  fontSize="small"
                  sx={{
                    fontSize: {
                      xs: '1.1rem',
                      '@media (min-width: 820px) and (max-width: 1180px)':
                        '1.15rem',
                      sm: '1.2rem',
                    },
                  }}
                />
              </ToggleButton>
              <ToggleButton value="grid" aria-label="grid view">
                <GridViewIcon
                  fontSize="small"
                  sx={{
                    fontSize: {
                      xs: '1.1rem',
                      '@media (min-width: 820px) and (max-width: 1180px)':
                        '1.15rem',
                      sm: '1.2rem',
                    },
                  }}
                />
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Box>
      </Box>

      {/* Content Section */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          backgroundColor:
            themeColors.cardsContainerBackground ||
            themeColors.cardBackground ||
            '#fff',
          borderRadius: '12px',
          boxShadow: `0 1px 3px ${
            themeColors.shadowLight || 'rgba(0, 0, 0, 0.1)'
          }`,
          // padding: '16px',
          minHeight: 0, // Important for flex child to shrink
        }}
      >
        {loading ? (
          <PageLoader
            message={`${t('loading')}...`}
            height="400px"
            backgroundColor={themeColors.cardBackground || '#fff'}
            sx={{
              borderRadius: '12px',
              boxShadow: `0 1px 3px ${
                themeColors.shadowLight || 'rgba(0, 0, 0, 0.1)'
              }`,
              marginRight: '10px',
            }}
          />
        ) : customers.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              minHeight: '300px',
            }}
          >
            <Typography
              variant="h6"
              sx={{ color: themeColors.textMuted, mb: 1 }}
            >
              No customers found
            </Typography>
            <Typography variant="body2" sx={{ color: themeColors.textMuted }}>
              Please add some customers first
            </Typography>
          </Box>
        ) : filteredBranches.length > 0 ? (
          viewMode === 'grid' ? (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '16px',
                height: '100%',
                alignContent: 'start',
                justifyContent: 'start',
                overflow: 'auto',
                width: '100%',
                pt: '5px',
                // More robust responsive grid adjustments
                '@media (max-width: 600px)': {
                  gridTemplateColumns: '1fr',
                  gap: '12px',
                },
                '@media (min-width: 601px) and (max-width: 900px)': {
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: '14px',
                },
                '@media (min-width: 901px) and (max-width: 1200px)': {
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '16px',
                },
                '@media (min-width: 1201px) and (max-width: 1600px)': {
                  gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
                  gap: '18px',
                },
                '@media (min-width: 1601px)': {
                  gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
                  gap: '20px',
                },
              }}
            >
              {filteredBranches.map((branch) => (
                <BranchCard
                  key={branch.id || branch.branchId}
                  branch={branch}
                  onDelete={openConfirmation}
                  onUpdate={handleUpdateBranch}
                  onView={handleViewBranch}
                  userEmail={userEmail}
                  isChecked={selectedBranches.some(
                    (b) =>
                      (b.branchId || b.id) === (branch.branchId || branch.id)
                  )}
                  onCheckboxToggle={
                    isSelectionMode ? handleCheckboxToggle : undefined
                  }
                />
              ))}
            </Box>
          ) : (
            <BranchTable
              branches={filteredBranches}
              selectedBranches={selectedBranches}
              isSelectionMode={isSelectionMode}
              allSelected={allSelected}
              someSelected={someSelected}
              handleSelectAll={handleSelectAll}
              handleCheckboxToggle={handleCheckboxToggle}
              handleView={handleViewBranch}
              handleUpdate={handleUpdateBranch}
              handleDelete={openConfirmation}
              userEmail={userEmail}
            />
          )
        ) : (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              minHeight: '300px',
            }}
          >
            <Typography
              variant="h6"
              sx={{ color: themeColors.textMuted, mb: 1 }}
            >
              No branches found
            </Typography>
            <Typography variant="body2" sx={{ color: themeColors.textMuted }}>
              {selectedCustomerId
                ? selectedGeofenceFilter === GEOFENCE_FILTER.WITHOUT
                  ? 'All branches for this customer have a geofence assigned.'
                  : selectedGeofenceFilter === GEOFENCE_FILTER.WITH
                    ? 'No branches with an assigned geofence match your filters.'
                    : 'Try adjusting your search or filters'
                : 'Please select a customer to view branches'}
            </Typography>
          </Box>
        )}
      </Box>

      {/* Pagination Component */}
      {selectedCustomerId &&
        (() => {
          const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
          const clampedCurrentPage = Math.min(currentPage, totalPages);
          return (
            <PaginationComponent
              totalItems={totalItems}
              pageSize={pageSize}
              currentPage={clampedCurrentPage}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
              first={clampedCurrentPage === 1}
              last={clampedCurrentPage >= totalPages}
              empty={totalItems === 0}
            />
          );
        })()}

      {/* Snackbar for notifications */}
      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />

      {/* Bulk selection actions - only visible in selection mode */}
      {isSelectionMode && (
        <BulkSelectionBar
          selectedCount={selectedBranches.length}
          totalCount={filteredBranches.length}
          allSelected={allSelected}
          someSelected={someSelected}
          onToggleAll={handleSelectAll}
          itemLabel="branch"
          onPrimaryAction={handleBulkDelete}
          primaryActionLabel="Delete selected"
        />
      )}

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        visible={showConfirm}
        onAccept={handleDeleteBranch}
        onReject={() => {
          setShowConfirm(false);
          setSelectedBranchId(null);
        }}
        message="Do you really want to delete this branch?"
        header="Delete Confirmation"
      />

      {/* Excel Upload Modal */}
      <ModalView
        open={modalOpen}
        onClose={handleModalClose}
        maxWidth={tableData ? 'md' : 'sm'}
      >
        <BranchExcelModal
          handleDownloadTemplate={handleDownloadTemplate}
          handleFileUpload={handleFileUpload}
          uploadStatus={uploadStatus}
          uploadMessage={uploadMessage}
          uploading={uploading}
          tableData={tableData}
          onBack={() => {
            setPreviewData(null);
            setTableData(null);
            setUploadStatus(null);
            setUploadMessage('');
            setEditRowIdx(null);
            setEditRowData([]);
            setValidatedBranchData([]);
          }}
        >
          <BranchExcelTable
            previewData={previewData}
            editRowIdx={editRowIdx}
            setEditRowData={setEditRowData}
            editRowData={editRowData}
            onCancelEdit={handleCancelEdit}
            onDeleteRow={handleDeleteRow}
            onEditRow={handleEditRow}
            onSaveRow={handleSaveRow}
            onSendToBackend={handleSendToBackend}
            uploading={uploading}
          />
        </BranchExcelModal>
      </ModalView>

      <ModalView
        open={showUnassignedModal}
        onClose={() => setShowUnassignedModal(false)}
        maxWidth="md"
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Unassigned Geofences
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            These geofences were synced from Wialon but are not linked to a branch yet.
            Create a branch for each geofence you want to use.
          </Typography>
          <UnassignedGeofencesPanel
            geofences={unassignedGeofences}
            loading={unassignedLoading}
            creatingGeofenceId={creatingGeofenceId}
            onCreateBranch={handleCreateBranchFromGeofence}
            onRefresh={() => loadUnassignedGeofences(selectedCustomerId)}
            refreshing={unassignedLoading}
          />
        </Box>
      </ModalView>
    </Box>
  );
};

export default Branches;
