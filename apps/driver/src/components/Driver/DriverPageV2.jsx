import { useCallback, useEffect, useState, useRef } from 'react';
import {
  getAllDrivers,
  deleteDriver,
  getAllWialonDrivers,
  createBulkDrivers,
  updateBulkDrivers,
  filterDrivers,
  bulkDeleteDrivers,
} from '../../services/DriverService';
import {
  Box,
  Button,
  Typography,
  useMediaQuery,
  Grid,
  Divider,
  Chip,
  useTheme,
  Tooltip,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import DriverCard from './DriverCard';
import DriverForm from './DriverFormV2';
import {
  ConfirmationDialog,
  GenericSearch,
  ModalView,
  PaginationComponent,
  SnackbarComponentMUI,
  SplitButton,
  StatusIndicators,
  PageLoader,
  LoadingSpinner,
  SyncWialonButton,
  StatusDropdown,
  BulkSelectionBar,
} from '@tms/shared';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import EditIcon from '@mui/icons-material/Edit';
import DriverExcelModal from './DriverExcelModal';
import DriverExcelTable from './DriverExcelTable';
import ExcelJS from 'exceljs';
import { bulkUploadValidationSchema } from '../../validation/driverValidation';
import {
  generateDriverExcelTemplate,
  processExcelFile,
} from '../../utils/excelUtils';
import { convertExcelDataToJson } from '../../utils/driverUtils';
import { exportToCSV } from '@tms/shared';
import { saveAs } from 'file-saver';
import {
  excelConfig as driverExcelConfig,
  drivingLicenseTypes,
  genderList,
  statusList,
  eligibleVehicles,
  healthConditions,
  bloodGroups,
} from '../../constants/driverOptions';
import { getTenantColors } from '@tms/shared';

// Helper function to format dates to YYYY-MM-DD format for Excel export
const formatDateForExport = (dateValue) => {
  if (!dateValue) return '';

  try {
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return '';

    // Format as YYYY-MM-DD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return '';
  }
};

// Pagination defaults
const PAGINATION_DEFAULTS = {
  DEFAULT_PAGE_SIZE: 10,
  DEFAULT_PAGE: 1,
  SORT_ORDER: 'createdAt,desc',
};

const DriverPageV2 = ({ userEmail }) => {
  const { t } = useTranslation('driver');
  const themeColors = getTenantColors(userEmail);

  // Driver export configuration
  const driverExportHeaders = [
    'firstName',
    'lastName',
    'dateOfBirth',
    'nationalId',
    'gender',
    'bloodGroup',
    'licenseNumber',
    'licenseValidity',
    'licenseType',
    'primaryPhoneNumber',
    'secondaryPhoneNumber',
    'email',
    'address',
    'vehicleCategories',
    'hireDate',
    'healthCondition',
    'active',
  ];

  const [selectedStatus, setSelectedStatus] = useState('All');
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showNewDriverPage, setShowNewDriverPage] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedDrivers, setSelectedDrivers] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  // Delete All modal mode and selection state
  const [deleteAllMode, setDeleteAllMode] = useState(false);
  const [modalSelectedDrivers, setModalSelectedDrivers] = useState([]);
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [driverToView, setDriverToView] = useState(null);

  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);
  const [tableData, setTableData] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const [isSynced] = useState(false);
  const [lastWialonSyncTime, setLastWialonSyncTime] = useState(null);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const hasActivatedSearchClearRef = useRef(false);
  const hasActivatedPaginationRef = useRef(false);
  const handleSyncToggleRef = useRef(null);
  const [isStatusDropdown, setIsStatusDropdown] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));

  useEffect(() => {
    setIsStatusDropdown(isMobile);
  }, [isMobile]);
  // Auto-refresh configuration
  const AUTO_REFRESH_INTERVAL =
    Number(import.meta.env.VITE_AUTO_REFRESH_INTERVAL) || 21600000;

  // Status filter options with counts
  const [statuses, setStatuses] = useState([
    { status: 'All', count: 0 },
    { status: 'Active', count: 0 },
    { status: 'Inactive', count: 0 },
  ]);

  // Helper function to format dates
  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0];
  };

  const handleUpdate = (driver) => {
    setSelectedDriver(driver);
    setShowNewDriverPage(true);
  };

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
  };

  const fetchDrivers = useCallback(
    async (isSearch = false) => {
      if (isSearch) {
        setSearchLoading(true);
      } else {
        setLoading(true);
      }
      try {
        const params = {
          page: currentPage - 1,
          size: pageSize,
          sort: 'id,desc',
        };

        // if (selectedStatus && selectedStatus !== 'All') {
        //   params.status = selectedStatus;
        // }

        const trimmed = (searchQuery || '').trim();
        const normalizedSearch = trimmed.toLowerCase();

        // Build payload based on selected status
        let payload = {};

        if (selectedStatus === 'Active') {
          // Active status payload
          payload = {
            value: normalizedSearch,
            allTrue: false,
            active: true,
            deleted: false,
          };
        } else if (selectedStatus === 'Inactive') {
          // Inactive status payload
          payload = {
            value: normalizedSearch,
            allTrue: false,
            active: false,
            deleted: false,
          };
        } else {
          // All status payload
          payload = {
            value: normalizedSearch,
            allTrue: true,
            deleted: false,
          };
        }

        const response = await filterDrivers(params, payload);
        setDrivers(response.content);
        setTotalItems(response.totalElements);

        // Clear selection when data changes (pagination, search, filter)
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

        // Extract and update status counts
        if (response.statusCounts && response.statusCounts.length > 0) {
          const activeCount =
            response.statusCounts.find((s) => s.active === true)?.count || 0;
          const inactiveCount =
            response.statusCounts.find((s) => s.active === false)?.count || 0;
          const totalCount = activeCount + inactiveCount;

          // Update statuses with counts
          setStatuses([
            { status: 'All', count: totalCount },
            { status: 'Active', count: activeCount },
            { status: 'Inactive', count: inactiveCount },
          ]);
        }
      } catch (error) {
        console.error('Error fetching drivers:', error);
        setSnackbar({
          open: true,
          message: 'Error fetching drivers',
          severity: 'error',
        });
      } finally {
        if (isSearch) {
          setSearchLoading(false);
        } else {
          setLoading(false);
        }
      }
    },
    [currentPage, pageSize, selectedStatus, searchQuery]
  );

  const fetchWialonDrivers = useCallback(async () => {
    setLoading(true);
    try {
      setIsSyncing(true);
      const params = {
        page: currentPage - 1,
        size: pageSize,
      };

      const trimmedSearch = (searchQuery || '').trim();
      if (trimmedSearch) {
        params.search = trimmedSearch.toLowerCase();
      }

      const response = await getAllWialonDrivers(params);
      if (response) {
        await fetchDrivers(Boolean(trimmedSearch));
        setSnackbar({
          open: true,
          message: t('messages.driverWialoanFetched'),
          severity: 'success',
        });
      }
    } catch (error) {
      console.error('Error fetching wialon drivers:', error);
      setSnackbar({
        open: true,
        message: t('messages.errorFetchingWialondrivers'),
        severity: 'error',
      });
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  }, [currentPage, pageSize, searchQuery, fetchDrivers, t]);

  const handleSyncToggle = useCallback(async () => {
    await fetchWialonDrivers();
  }, [fetchWialonDrivers]);

  // Check for driver filter from navigation on component mount
  useEffect(() => {
    const driverFilter = sessionStorage.getItem('driverFilter');
    if (driverFilter) {
      setSearchQuery(driverFilter);
      // Clear the filter from session storage after using it
      sessionStorage.removeItem('driverFilter');
    }
  }, []);

  useEffect(() => {
    handleSyncToggleRef.current = handleSyncToggle;
  }, [handleSyncToggle]);

  useEffect(() => {
    let isMounted = true;

    const runInitialSync = async () => {
      try {
        if (handleSyncToggleRef.current) {
          await handleSyncToggleRef.current();
        }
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
        if (fetchPromise?.finally) {
          fetchPromise.finally(() => setSearchLoading(false));
        } else {
          setSearchLoading(false);
        }
      }
    }, 600);

    return () => {
      clearTimeout(delayedSearch);
    };
  }, [searchQuery, fetchDrivers, currentPage, initialLoadComplete]);

  useEffect(() => {
    if (!initialLoadComplete) return;

    // Avoid immediate fetch during active search typing
    const trimmed = (searchQuery || '').trim();
    if (trimmed) return;

    if (!hasActivatedPaginationRef.current) {
      hasActivatedPaginationRef.current = true;
      return;
    }

    if (currentPage !== 1) {
      setCurrentPage(1);
    } else {
      fetchDrivers();
    }
  }, [
    selectedStatus,
    currentPage,
    fetchDrivers,
    searchQuery,
    initialLoadComplete,
  ]);

  // When search is cleared, fetch immediately without debounce
  useEffect(() => {
    if (!initialLoadComplete) return;

    if (!hasActivatedSearchClearRef.current) {
      hasActivatedSearchClearRef.current = true;
      return;
    }

    if (!searchQuery.trim()) {
      fetchDrivers();
    }
  }, [searchQuery, fetchDrivers, initialLoadComplete]);

  // Auto-refresh Wialon sync
  useEffect(() => {
    if (!initialLoadComplete) return;
    if (isSyncing) return;
    if (!AUTO_REFRESH_INTERVAL || AUTO_REFRESH_INTERVAL < 1000) return;

    const autoRefreshInterval = setInterval(() => {
      if (!isSyncing && handleSyncToggleRef.current) {
        handleSyncToggleRef.current();
      }
    }, AUTO_REFRESH_INTERVAL);

    return () => clearInterval(autoRefreshInterval);
  }, [initialLoadComplete, isSyncing, AUTO_REFRESH_INTERVAL]);

  const openConfirmation = (id) => {
    setSelectedId(id);
    setShowConfirm(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteDriver(id);
      setSnackbar({
        open: true,
        message: 'Driver deleted successfully',
        severity: 'success',
      });
      // Clear selection if deleted driver was selected
      setSelectedDrivers((prev) => prev.filter((d) => d.id !== id));
      fetchDrivers();
    } catch (error) {
      console.error('Error deleting driver:', error);
      setSnackbar({
        open: true,
        message: error?.response?.data?.message || 'Error deleting driver',
        severity: 'error',
      });
    }
  };

  const handleCheckboxToggle = (id) => {
    setSelectedDrivers((prevSelectedDrivers) => {
      let updatedSelectedDrivers = [...prevSelectedDrivers];
      const selectedDriver = drivers.find((driver) => driver.id === id);

      if (updatedSelectedDrivers.some((driver) => driver.id === id)) {
        // Remove the driver if it is already selected
        updatedSelectedDrivers = updatedSelectedDrivers.filter(
          (driver) => driver.id !== id
        );
      } else if (selectedDriver) {
        // Add the full driver object if it is not already selected
        updatedSelectedDrivers.push(selectedDriver);
      }

      return updatedSelectedDrivers;
    });
  };

  const allSelected =
    drivers.length > 0 && selectedDrivers.length === drivers.length;
  const someSelected =
    selectedDrivers.length > 0 && selectedDrivers.length < drivers.length;

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedDrivers(drivers);
    } else {
      setSelectedDrivers([]);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedDrivers.length === 0) return;

    const driverIds = selectedDrivers.map((d) => d.id);

    try {
      await bulkDeleteDrivers(driverIds);
      setSnackbar({
        open: true,
        message: `${selectedDrivers.length} driver(s) deleted successfully`,
        severity: 'success',
      });
      setSelectedDrivers([]);
      fetchDrivers();
    } catch (error) {
      console.error('Error deleting drivers in bulk:', error);
      setSnackbar({
        open: true,
        message: error?.response?.data?.message || 'Error deleting drivers',
        severity: 'error',
      });
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedStatus('All');
    setCurrentPage(1);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  const handleView = (driver) => {
    setDriverToView(driver);
    setViewModalOpen(true);
  };

  const handleCloseViewModal = () => {
    setViewModalOpen(false);
    setDriverToView(null);
  };

  const handleEditFromView = () => {
    setSelectedDriver(driverToView);
    setShowNewDriverPage(true);
    setViewModalOpen(false);
  };

  const lastSyncTime = lastWialonSyncTime;

  const handleDownloadTemplate = () => {
    try {
      generateDriverExcelTemplate();
    } catch (error) {
      console.error('Error generating template:', error);
      setSnackbar({
        open: true,
        message: 'Error generating template. Please try again.',
        severity: 'error',
      });
    }
  };

  // Open delete-all modal (shows list with checkboxes)
  const handleOpenDeleteAll = () => {
    setDeleteAllMode(true);
    setModalSelectedDrivers([]);
    setModalOpen(true);
  };

  const toggleModalSelectDriver = (id) => {
    setModalSelectedDrivers((prev) => {
      const exists = prev.some((d) => d.id === id);
      if (exists) return prev.filter((d) => d.id !== id);
      const drv = drivers.find((d) => d.id === id);
      return drv ? [...prev, drv] : prev;
    });
  };

  const handleModalSelectAll = (checked) => {
    if (checked) {
      setModalSelectedDrivers([...drivers]);
    } else {
      setModalSelectedDrivers([]);
    }
  };

  const performModalBulkDelete = async () => {
    if (modalSelectedDrivers.length === 0) return;
    const driverIds = modalSelectedDrivers.map((d) => d.id);
    try {
      await bulkDeleteDrivers(driverIds);
      setSnackbar({
        open: true,
        message: `${modalSelectedDrivers.length} driver(s) deleted successfully`,
        severity: 'success',
      });
      // reset selection and close modal
      setModalSelectedDrivers([]);
      setDeleteAllMode(false);
      setModalOpen(false);
      // refresh drivers list
      fetchDrivers();
    } catch (error) {
      console.error('Error deleting drivers in bulk:', error);
      setSnackbar({
        open: true,
        message: error?.response?.data?.message || 'Error deleting drivers',
        severity: 'error',
      });
    } finally {
      setShowDeleteAllConfirm(false);
    }
  };

  const handleExportDrivers = async (format = 'excel') => {
    try {
      // Fetch all drivers for export (up to 1000) regardless of current pagination
      const exportParams = {
        page: 0,
        size: 1000,
        sort: PAGINATION_DEFAULTS.SORT_ORDER,
      };

      const exportTrimmed = (searchQuery || '').trim();

      // Build export payload based on selected status (same logic as fetchDrivers)
      let exportPayload = {};

      if (selectedStatus === 'Active') {
        // Active status payload
        exportPayload = {
          value: exportTrimmed,
          allTrue: false,
          active: true,
          deleted: false,
        };
      } else if (selectedStatus === 'Inactive') {
        // Inactive status payload
        exportPayload = {
          value: exportTrimmed,
          allTrue: false,
          active: false,
          deleted: false,
        };
      } else {
        // All status payload
        exportPayload = {
          value: exportTrimmed,
          allTrue: true,
          deleted: false,
        };
      }

      // Fetch all drivers for export using filter API
      const exportResponse = await filterDrivers(exportParams, exportPayload);
      const allDriversForExport = exportResponse.content || [];

      if (allDriversForExport.length === 0) {
        setSnackbar({
          open: true,
          message: 'No drivers found to export',
          severity: 'warning',
        });
        return;
      }

      // Export based on format
      if (format === 'csv') {
        // For CSV, format data with proper date formatting
        const formattedData = allDriversForExport.map((driver) => ({
          firstName: driver.firstName || '',
          lastName: driver.lastName || '',
          dateOfBirth: formatDateForExport(driver.dateOfBirth),
          nationalId: driver.nationalId || '',
          gender: driver.gender || '',
          bloodGroup: driver.bloodGroup || '',
          licenseNumber: driver.licenseNumber || '',
          licenseValidity: formatDateForExport(driver.licenseValidity),
          licenseType: driver.licenseType || '',
          primaryPhoneNumber: driver.primaryPhoneNumber || '',
          secondaryPhoneNumber: driver.secondaryPhoneNumber || '',
          email: driver.email || '',
          address: driver.address || '',
          vehicleCategories: Array.isArray(driver.vehicleCategories)
            ? driver.vehicleCategories.join(',')
            : driver.vehicleCategories || '',
          hireDate: formatDateForExport(driver.hireDate),
          healthCondition: driver.healthCondition || '',
          active:
            typeof driver.active === 'boolean'
              ? driver.active
                ? 'true'
                : 'false'
              : driver.active || '',
        }));
        exportToCSV(formattedData, driverExportHeaders, 'Drivers_Export');
      } else {
        // For Excel, export into the same upload template with predefined validations
        await exportDriversIntoTemplate(allDriversForExport);
      }

      setSnackbar({
        open: true,
        message: `${
          allDriversForExport.length
        } drivers exported successfully to ${format.toUpperCase()}!`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Error exporting drivers:', error);
      setSnackbar({
        open: true,
        message: 'Error exporting drivers. Please try again.',
        severity: 'error',
      });
    }
  };

  // Export drivers by filling the existing Driver upload template with current data
  const exportDriversIntoTemplate = async (data) => {
    try {
      const workbook = new ExcelJS.Workbook();

      // Main sheet matching upload template
      const uploadSheet = workbook.addWorksheet(
        driverExcelConfig.sheetName || 'Driver Upload'
      );
      uploadSheet.columns = [
        { header: 'id', key: 'id', width: 15 },
        { header: 'firstName', key: 'firstName', width: 20 },
        { header: 'lastName', key: 'lastName', width: 20 },
        { header: 'dateOfBirth', key: 'dateOfBirth', width: 15 },
        { header: 'nationalId', key: 'nationalId', width: 20 },
        { header: 'gender', key: 'gender', width: 15 },
        { header: 'bloodGroup', key: 'bloodGroup', width: 15 },
        { header: 'licenseNumber', key: 'licenseNumber', width: 20 },
        { header: 'licenseValidity', key: 'licenseValidity', width: 15 },
        { header: 'licenseType', key: 'licenseType', width: 25 },
        { header: 'primaryPhoneNumber', key: 'primaryPhoneNumber', width: 20 },
        {
          header: 'secondaryPhoneNumber',
          key: 'secondaryPhoneNumber',
          width: 20,
        },
        { header: 'email', key: 'email', width: 25 },
        { header: 'address', key: 'address', width: 30 },
        { header: 'vehicleCategories', key: 'vehicleCategories', width: 30 },
        { header: 'hireDate', key: 'hireDate', width: 15 },
        { header: 'healthCondition', key: 'healthCondition', width: 20 },
        { header: 'active', key: 'active', width: 15 },
      ];

      // Header styling (required fields red, others blue)
      const headerRow = uploadSheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
      headerRow.eachCell((cell, colNumber) => {
        const columnKey = uploadSheet.columns[colNumber - 1]?.key;
        if ((driverExcelConfig.requiredFields || []).includes(columnKey)) {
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

      // Hidden sheets for dropdowns
      const addHiddenList = (title, values) => {
        const ws = workbook.addWorksheet(title);
        ws.state = 'veryHidden';
        ws.addRow([title]);
        values.forEach((v) =>
          ws.addRow([String(typeof v === 'string' ? v : v?.value)])
        );
      };
      addHiddenList(
        'Gender',
        (genderList || []).map((g) => g.value)
      );
      addHiddenList(
        'BloodGroups',
        (bloodGroups || []).map((bg) => bg.value)
      );
      addHiddenList(
        'LicenseTypes',
        (drivingLicenseTypes || []).map((lt) => lt.value)
      );
      addHiddenList(
        'VehicleCategories',
        (eligibleVehicles || []).map((vc) => vc.value)
      );
      addHiddenList(
        'Status',
        (statusList || []).map((s) => String(s.value))
      );
      addHiddenList(
        'HealthConditions',
        (healthConditions || []).map((hc) => hc.value)
      );

      // Add driver rows first
      (data || []).forEach((d) => {
        uploadSheet.addRow({
          id: d.id || '',
          firstName: d.firstName || '',
          lastName: d.lastName || '',
          dateOfBirth: formatDateForExport(d.dateOfBirth),
          nationalId: d.nationalId || '',
          gender: d.gender || '',
          bloodGroup: d.bloodGroup || '',
          licenseNumber: d.licenseNumber || '',
          licenseValidity: formatDateForExport(d.licenseValidity),
          licenseType: d.licenseType || '',
          primaryPhoneNumber: d.primaryPhoneNumber || '',
          secondaryPhoneNumber: d.secondaryPhoneNumber || '',
          email: d.email || '',
          address: d.address || '',
          vehicleCategories: Array.isArray(d.vehicleCategories)
            ? d.vehicleCategories.join(',')
            : d.vehicleCategories || '',
          hireDate: formatDateForExport(d.hireDate),
          healthCondition: d.healthCondition || '',
          active:
            typeof d.active === 'boolean'
              ? d.active
                ? 'true'
                : 'false'
              : d.active || '',
        });
      });

      // Apply validations AFTER data, with buffer
      const lastRow = uploadSheet.lastRow?.number || 1;
      const validationBuffer = 50;
      const applyUntil = Math.max(lastRow + validationBuffer, 2);

      const genderValues = (genderList || []).map((g) => g.value);
      const bloodGroupValues = (bloodGroups || []).map((bg) => bg.value);
      const licenseTypeValues = (drivingLicenseTypes || []).map(
        (lt) => lt.value
      );
      const vehicleCategoryValues = (eligibleVehicles || []).map(
        (vc) => vc.value
      );
      const statusValues = (statusList || []).map((s) => String(s.value));
      const healthConditionValues = (healthConditions || []).map(
        (hc) => hc.value
      );

      for (let row = 2; row <= applyUntil; row++) {
        // Gender (F)
        uploadSheet.getCell(`F${row}`).dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: [`"${genderValues.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid Gender',
          error: 'Please select a valid gender',
        };
        // Blood Group (G)
        uploadSheet.getCell(`G${row}`).dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: [`"${bloodGroupValues.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid Blood Group',
          error: 'Please select a valid blood group',
        };
        // License Type (J)
        uploadSheet.getCell(`J${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`"${licenseTypeValues.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid License Type',
          error: 'Please select a valid license type',
        };
        // Vehicle Categories (O)
        uploadSheet.getCell(`O${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`"${vehicleCategoryValues.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid Vehicle Category',
          error: 'Please select a valid vehicle category',
        };
        // Health Condition (Q)
        uploadSheet.getCell(`Q${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`"${healthConditionValues.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid Health Condition',
          error: 'Please select a valid health condition',
        };
        // Active (R)
        uploadSheet.getCell(`R${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`"${statusValues.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid Status',
          error: 'Please select a valid status',
        };

        // Formats: dates as text, phones as text
        uploadSheet.getCell(`D${row}`).numFmt = '@';
        uploadSheet.getCell(`I${row}`).numFmt = '@';
        uploadSheet.getCell(`P${row}`).numFmt = '@';
        uploadSheet.getCell(`K${row}`).numFmt = '@';
        uploadSheet.getCell(`L${row}`).numFmt = '@';
      }

      // No borders

      // Download
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer]),
        `Driver_Upload_Template_Filled_${
          new Date().toISOString().split('T')[0]
        }.xlsx`
      );
    } catch (error) {
      console.error('Error exporting drivers into template:', error);
      throw error;
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setUploading(false);
    setUploadStatus(null);
    setUploadMessage('');
    setPreviewData(null);
    setTableData(null);
    // reset delete all mode when modal closes
    setDeleteAllMode(false);
    setModalSelectedDrivers([]);
    setShowDeleteAllConfirm(false);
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

      let hasError = false;
      const failedRows = [];

      // Validate each row and attach errors
      const validatedRows = dataRows.map((row, rowIndex) => {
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

      if (failedRows.length > 0) {
        console.error('Validation failed for rows:', failedRows);
      }

      setPreviewData(previewWithErrors);
      setTableData([headers, ...dataRows]);
      setUploading(false);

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
    if (!tableData || tableData.length < 2) return;

    const jsonData = convertExcelDataToJson(tableData);

    try {
      setUploading(true);
      // Split payload into updates (with id) and creates (without id)
      const updates = jsonData.filter((d) => d.id);
      const creates = jsonData.filter((d) => !d.id);

      if (updates.length > 0) {
        await updateBulkDrivers(updates);
      }

      if (creates.length > 0) {
        await createBulkDrivers(creates);
      }

      setSnackbar({
        open: true,
        message: `Successfully processed ${jsonData.length} driver record(s)!`,
        severity: 'success',
      });
      fetchDrivers();
      handleModalClose();
    } catch (error) {
      let message = 'Bulk driver save failed.';
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      setSnackbar({
        open: true,
        message,
        severity: 'error',
      });
    } finally {
      setUploading(false);
    }
  };

  if (showNewDriverPage) {
    return (
      <DriverForm
        getAllDriversData={fetchDrivers}
        selectedDriver={selectedDriver}
        userEmail={userEmail}
      />
    );
  }

  return (
    <Box
      sx={{
        height: 'calc(100vh - 80px)',
        // backgroundColor: themeColors.backgroundTertiary || '#F7F7F7',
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
          marginRight: '10px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        {/* Left Section: Status Filters */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            minWidth: 'fit-content',
          }}
        >
          <Box sx={{ minWidth: 120 }}>
            {isStatusDropdown ? (
              <StatusDropdown
                value={selectedStatus}
                onChange={(e) => handleStatusClick(e.target.value)}
                options={statuses}
              />
            ) : (
              <StatusIndicators
                statuses={statuses}
                selectedStatus={selectedStatus}
                handleStatusClick={handleStatusClick}
              />
            )}
          </Box>
        </Box>

        {/* Right Section: Action Buttons */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            minWidth: 'fit-content',
          }}
        >
          {/* Center Section: Search */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              minWidth: 300,
              justifyContent: 'flex-end',
              position: 'relative',
            }}
          >
            <Box sx={{ position: 'relative', flex: 1 }}>
              <GenericSearch
                onSearch={handleSearch}
                placeholder={`Search ${isSynced ? 'Wialon ' : ''}drivers...`}
                isMobile={isMobile}
                value={searchQuery}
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
                    color="#053E7F"
                    showMessage={false}
                  />
                </Box>
              )}
            </Box>
          </Box>

          <SyncWialonButton
            isSynced={isSynced}
            lastSyncTime={lastSyncTime}
            onSync={handleSyncToggle}
            label="Wialon"
            isLoading={isSyncing}
          />

          {/* Clear Filters Button */}
          {(searchQuery || selectedStatus !== 'All') && (
            <Button
              variant="outlined"
              onClick={clearAllFilters}
              sx={{
                whiteSpace: 'nowrap',
                minWidth: '120px',
                height: '40px',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '13px',
                padding: '0 16px',
              }}
            >
              Clear Filters
            </Button>
          )}

          <SplitButton
            label={t('addDriver')}
            onLabelClick={() => setShowNewDriverPage(true)}
            showDropdown={true}
            onExport={handleExportDrivers}
            onImport={() => setModalOpen(true)}
            onDeleteAll={handleOpenDeleteAll}
            exportLabel="Export Drivers"
            importLabel="Import Drivers"
            deleteAllLabel="Delete All"
          />
        </Box>
      </Box>

      {/* Content Section */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <PageLoader
            message={`${t('loading')}...`}
            height="400px"
            backgroundColor={themeColors.cardBackground || '#fff'}
            sx={{
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              marginRight: '10px',
            }}
          />
        ) : drivers.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '300px',
              backgroundColor: themeColors.cardBackground || '#fff',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            }}
          >
            <Typography variant="h6" sx={{ color: '#666', mb: 1 }}>
              {searchQuery || selectedStatus !== 'All'
                ? 'No drivers found matching your criteria'
                : t('noDriversFound')}
            </Typography>
            <Typography variant="body2" sx={{ color: '#999' }}>
              {searchQuery || selectedStatus !== 'All'
                ? 'Try adjusting your search or filters'
                : 'No drivers available'}
            </Typography>
          </Box>
        ) : (
          <Box
            display="flex"
            flexWrap="wrap"
            gap={2}
            overflow={'auto'}
            flex={1}
          >
            {drivers.map((driver) => (
              <DriverCard
                key={driver.id}
                driver={driver}
                onDelete={openConfirmation}
                onUpdate={handleUpdate}
                onView={handleView}
                userEmail={userEmail}
                isChecked={selectedDrivers.some((d) => d.id === driver.id)}
                onCheckboxToggle={handleCheckboxToggle}
              />
            ))}
          </Box>
        )}
      </Box>

      <BulkSelectionBar
        selectedCount={selectedDrivers.length}
        totalCount={drivers.length}
        allSelected={allSelected}
        someSelected={someSelected}
        onToggleAll={handleSelectAll}
        itemLabel="driver"
        onPrimaryAction={handleBulkDelete}
        primaryActionLabel="Delete selected"
      />

      <PaginationComponent
        totalItems={totalItems}
        pageSize={pageSize}
        currentPage={currentPage}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        first={currentPage === 1}
        last={currentPage >= Math.ceil(totalItems / pageSize)}
        empty={totalItems === 0}
      />

      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />

      <ConfirmationDialog
        visible={showConfirm}
        onAccept={() => handleDelete(selectedId)}
        onReject={() => setShowConfirm(false)}
        message="Do you really want to delete this driver?"
        header="Delete Confirmation"
      />

      <ModalView
        open={modalOpen}
        onClose={handleModalClose}
        maxWidth={tableData ? 'md' : 'sm'}
        title={deleteAllMode ? 'Delete Drivers' : undefined}
      >
        {deleteAllMode ? (
          <Box mt={2}>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={1}
            >
              <Typography variant="subtitle1" fontWeight={600}>
                Delete Drivers
              </Typography>
            </Box>

            <Box display="flex" alignItems="center" gap={2} mb={2}>
              <Checkbox
                checked={
                  drivers.length > 0 &&
                  modalSelectedDrivers.length === drivers.length
                }
                indeterminate={
                  modalSelectedDrivers.length > 0 &&
                  modalSelectedDrivers.length < drivers.length
                }
                onChange={(e) => handleModalSelectAll(e.target.checked)}
              />
              <Typography>Select All</Typography>

              <Button
                variant="contained"
                color="error"
                disabled={modalSelectedDrivers.length === 0}
                onClick={() => setShowDeleteAllConfirm(true)}
                sx={{ ml: 'auto' }}
              >
                Delete Selected
              </Button>
            </Box>

            {drivers.length === 0 ? (
              <Typography>No drivers available</Typography>
            ) : (
              <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ width: 40 }} />
                      <TableCell>Display name</TableCell>
                      <TableCell>ID</TableCell>
                      <TableCell>Primary phone</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {drivers.map((drv) => {
                      const checked = modalSelectedDrivers.some(
                        (d) => d.id === drv.id
                      );
                      return (
                        <TableRow key={drv.id} hover>
                          <TableCell>
                            <Checkbox
                              checked={checked}
                              onChange={() => toggleModalSelectDriver(drv.id)}
                            />
                          </TableCell>
                          <TableCell>
                            {drv.displayName ||
                              `${drv.firstName || ''} ${drv.lastName || ''}`}
                          </TableCell>
                          <TableCell>{drv.id}</TableCell>
                          <TableCell>
                            {drv.primaryPhoneNumber || 'N/A'}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            <ConfirmationDialog
              visible={showDeleteAllConfirm}
              onAccept={performModalBulkDelete}
              onReject={() => setShowDeleteAllConfirm(false)}
              message="Do you really want to delete selected drivers?"
              header="Delete Confirmation"
            />
          </Box>
        ) : (
          <DriverExcelModal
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
            }}
          >
            <DriverExcelTable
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
          </DriverExcelModal>
        )}
      </ModalView>

      <Dialog
        open={viewModalOpen}
        onClose={handleCloseViewModal}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            bgcolor: '#f5f7fa',
          }}
        >
          <PersonIcon color="primary" />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Driver Details
          </Typography>
          <IconButton
            aria-label="edit"
            onClick={handleEditFromView}
            sx={{ mr: 1 }}
          >
            <EditIcon />
          </IconButton>
          <IconButton aria-label="close" onClick={handleCloseViewModal}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ bgcolor: '#f9fbfd' }}>
          {driverToView && (
            <Box>
              <Box
                display="flex"
                alignItems="center"
                gap={3}
                p={2}
                mb={3}
                sx={{ bgcolor: '#fff', borderRadius: 2, boxShadow: 1 }}
              >
                <Box>
                  <img
                    src={driverToView.imageUrl || '/favicon.png'}
                    alt="Driver"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/favicon.png';
                    }}
                    style={{
                      width: 120,
                      height: 120,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid #1976d2',
                      backgroundColor: themeColors.cardBackground || '#fff',
                    }}
                  />
                </Box>
                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    {driverToView.firstName} {driverToView.lastName}
                  </Typography>
                  <Box display="flex" gap={1} mt={1}>
                    <Chip label={driverToView.gender || 'N/A'} color="info" />
                    <Chip
                      label={driverToView.bloodGroup || 'N/A'}
                      color="secondary"
                    />
                    <Chip
                      label={driverToView.active ? 'Active' : 'Inactive'}
                      color={driverToView.active ? 'success' : 'default'}
                    />
                  </Box>
                </Box>
              </Box>

              <Typography
                variant="subtitle1"
                fontWeight={700}
                sx={{ mb: 1, mt: 1 }}
              >
                Basic Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    National ID
                  </Typography>
                  <Typography variant="body1">
                    {driverToView.nationalId || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Date of Birth
                  </Typography>
                  <Typography variant="body1">
                    {driverToView.dateOfBirth
                      ? new Date(driverToView.dateOfBirth).toLocaleDateString()
                      : 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Hire Date
                  </Typography>
                  <Typography variant="body1">
                    {driverToView.hireDate
                      ? new Date(driverToView.hireDate).toLocaleDateString()
                      : 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Health Condition
                  </Typography>
                  <Chip
                    label={driverToView.healthCondition || 'N/A'}
                    color="warning"
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                </Grid>
              </Grid>

              <Typography
                variant="subtitle1"
                fontWeight={700}
                sx={{ mb: 1, mt: 3 }}
              >
                License Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    License Number
                  </Typography>
                  <Typography variant="body1">
                    {driverToView.licenseNumber || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    License Validity
                  </Typography>
                  <Typography variant="body1">
                    {driverToView.licenseValidity
                      ? new Date(
                          driverToView.licenseValidity
                        ).toLocaleDateString()
                      : 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    License Type
                  </Typography>
                  <Typography variant="body1">
                    {driverToView.licenseType || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Vehicle Categories Eligible
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={1}>
                    {driverToView.vehicleCategories &&
                    driverToView.vehicleCategories.length > 0 ? (
                      driverToView.vehicleCategories.map((cat) => (
                        <Chip
                          key={cat}
                          label={cat}
                          color="primary"
                          size="small"
                        />
                      ))
                    ) : (
                      <Typography variant="body2">N/A</Typography>
                    )}
                  </Box>
                </Grid>
              </Grid>

              <Typography
                variant="subtitle1"
                fontWeight={700}
                sx={{ mb: 1, mt: 3 }}
              >
                Contact Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Primary Phone
                  </Typography>
                  <Typography variant="body1">
                    {driverToView.primaryPhoneNumber || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Secondary Phone
                  </Typography>
                  <Typography variant="body1">
                    {driverToView.secondaryPhoneNumber || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Email
                  </Typography>
                  <Typography variant="body1">
                    {driverToView.email || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Address
                  </Typography>
                  <Typography variant="body1">
                    {driverToView.address || 'N/A'}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default DriverPageV2;
