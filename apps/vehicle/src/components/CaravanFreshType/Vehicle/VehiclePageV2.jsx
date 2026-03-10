import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Button,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import GridViewIcon from '@mui/icons-material/GridView';
import RefreshIcon from '@mui/icons-material/Refresh';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';

import VehicleCard from './VehicleCard';
import VehicleTable from './VehicleTable';
import VehicleForm from './VehicleFormV2';
import VehicleDetailsDialog from './VehicleDetailsDialog';
import { useTranslation } from 'react-i18next';
import {
  getAllVehicles,
  deleteVehicle,
  getAllWialonVehicles,
  createBulkVehicles,
  updateBulkVehicles,
  filterVehicles,
  bulkDeleteVehicles,
} from '../../../services/VehicleService';
import {
  ConfirmationDialog,
  GenericSearch,
  SplitButton,
  PaginationComponent,
  SnackbarComponentMUI,
  StatusDropdown,
  StatusIndicators,
  ModalView,
  PageLoader,
  BulkSelectionBar,
} from '@tms/shared';
import {
  dutyOptions,
  vehicleCategoryOptions,
  orderStatuses,
  unitTypeOptions,
  deviceTypeOptions,
  vehicleTypeOptions,
  brandOptions,
  modelOptions,
  fuelTypeOptions,
  cargoTypeOptions,
  vehicleFieldMapping,
  vehicleExportHeaders,
} from '../../../constants/vehicleOptions';
import VehicleExcelModal from './VehicleExcelModal';
import VehicleExcelTable from './VehicleExcelTable';
import DriverAssignmentModal from './DriverAssignmentModal';
import ExcelJS from 'exceljs';
import {
  validationSchemas,
  getOptionLabel,
} from '../../../validation/vehicleValidation';
import {
  getStatusesWithCounts,
  convertExcelDataToJson,
} from '../../../utils/vehicleUtils';
import { exportToCSV, formatDataForExport, LoadingSpinner } from '@tms/shared';
import { saveAs } from 'file-saver';
import {
  generateVehicleExcelTemplate,
  processExcelFile,
  excelConfig,
} from '../../../utils/excelUtils';
import { getTenantColors } from '@tms/shared';
import useVehicles from '../../../hooks/useVehicles';
import useVehicleUpload from '../../../hooks/useVehicleUpload';
// Pagination defaults
const PAGINATION_DEFAULTS = {
  DEFAULT_PAGE_SIZE: 10,
  DEFAULT_PAGE: 1,
  SORT_ORDER: 'createdAt,desc',
};

const VehiclePageV2 = ({ userEmail }) => {
  const { t } = useTranslation('vehicle');
  const themeColors = getTenantColors(userEmail);
  const tenantColors = getTenantColors(userEmail);
  // snack state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  // Stable snackbar helper passed into hooks to avoid effect re-creation loops
  const showSnackbar = useCallback(({ message, severity = 'success' }) => {
    setSnackbar({ open: true, message, severity });
  }, []);

  // Vehicle business logic delegated to hook
  const {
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
    fetchVehicles,
    handleSyncToggle,
    handleSearch: handleSearchHook,
    clearAllFilters: clearAllFiltersHook,
    handlePageChange,
    handlePageSizeChange,
    handleCheckboxToggle,
    handleSelectAll: handleSelectAllHook,
    allSelected,
    someSelected,
    handleBulkDelete: handleBulkDeleteHook,
    handleToggleSelectionMode,
    removeSelectedVehicle,
    handleDelete: handleDeleteHook,
    searchQuery,
    searchLoading,
    isSyncing,
    lastWialonSyncTime,
    initialLoadComplete,
    // setInitialLoadComplete,
    vehicleCountByDuty,
    setVehicleCountByDuty,
  } = useVehicles({ onSnack: showSnackbar });

  // Local UI state still kept in the page
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [dateRange] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [isStatusDropdown, setIsStatusDropdown] = useState(false);
  const [isSynced] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const hasActivatedSearchClearRef = useRef(false);
  const hasActivatedPaginationRef = useRef(false);
  const handleSyncToggleRef = useRef(null);
  const initialFilterAppliedRef = useRef(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));

  useEffect(() => {
    setIsStatusDropdown(isMobile);
  }, [isMobile]);

  // Auto-refresh configuration
  const AUTO_REFRESH_INTERVAL =
    Number(import.meta.env.VITE_AUTO_REFRESH_INTERVAL) || 21600000;

  // Helper function to format dates
  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0];
  };

  // View modal state
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [vehicleToView, setVehicleToView] = useState(null);

  // Driver assignment modal state
  const [driverAssignmentModalOpen, setDriverAssignmentModalOpen] =
    useState(false);
  const [vehicleToAssignDriver, setVehicleToAssignDriver] = useState(null);
  // Upload state and handlers are managed through `useVehicleUpload` hook

  // Download template handler
  const handleDownloadTemplate = () => {
    try {
      generateVehicleExcelTemplate();
    } catch (error) {
      console.error('Error generating template:', error);
      setSnackbar({
        open: true,
        message: 'Error generating template. Please try again.',
        severity: 'error',
      });
    }
  };

  // Export vehicles handler
  const handleExportVehicles = async (format = 'excel') => {
    try {
      // Fetch all vehicles for export (up to 1000) regardless of current pagination
      const exportParams = {
        page: 0,
        size: 1000,
        sort: PAGINATION_DEFAULTS.SORT_ORDER,
        search: searchQuery?.trim() || undefined,
      };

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
        exportParams.status = selectedStatus;
      }

      // Fetch all vehicles for export
      const exportResponse = await getAllVehicles(exportParams);
      const allVehiclesForExport = exportResponse.content || [];

      if (allVehiclesForExport.length === 0) {
        setSnackbar({
          open: true,
          message: 'No vehicles found to export',
          severity: 'warning',
        });
        return;
      }

      // Export based on format
      if (format === 'csv') {
        // For CSV, use the shared function since CSV doesn't support styling
        const formattedData = formatDataForExport(
          allVehiclesForExport,
          vehicleFieldMapping
        );
        exportToCSV(formattedData, vehicleExportHeaders, 'Vehicles_Export');
      } else {
        // For Excel, export into the same upload template with predefined dropdowns
        await exportVehiclesIntoTemplate(allVehiclesForExport);
      }

      setSnackbar({
        open: true,
        message: `${allVehiclesForExport.length
          } vehicles exported successfully to ${format.toUpperCase()}!`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Error exporting vehicles:', error);
      setSnackbar({
        open: true,
        message: 'Error exporting vehicles. Please try again.',
        severity: 'error',
      });
    }
  };

  // Export vehicles by filling the existing Vehicle Upload template with current data
  const exportVehiclesIntoTemplate = async (data) => {
    try {
      const workbook = new ExcelJS.Workbook();

      // Main sheet matching the upload template
      const sheet = workbook.addWorksheet(excelConfig.sheetName);
      sheet.columns = [
        { header: 'id', key: 'id', width: 15 },
        { header: 'name', key: 'name', width: 25 },
        { header: 'registrationPlate', key: 'registrationPlate', width: 20 },
        { header: 'model', key: 'model', width: 20 },
        { header: 'brand', key: 'brand', width: 20 },
        { header: 'duty', key: 'duty', width: 20 },
        { header: 'vehicleCategory', key: 'vehicleCategory', width: 25 },
        { header: 'chassisNumber', key: 'chassisNumber', width: 25 },
        { header: 'modelYear', key: 'modelYear', width: 15 },
        { header: 'serviceDate', key: 'serviceDate', width: 15 },
        { header: 'phoneNumber', key: 'phoneNumber', width: 20 },
        { header: 'color', key: 'color', width: 15 },
        { header: 'fuelType', key: 'fuelType', width: 20 },
        { header: 'cargoType', key: 'cargoType', width: 25 },
        { header: 'active', key: 'active', width: 15 },
        { header: 'unitType', key: 'unitType', width: 20 },
        { header: 'deviceType', key: 'deviceType', width: 25 },
        { header: 'uniqueId', key: 'uniqueId', width: 20 },
        { header: 'capacity', key: 'capacity', width: 15 },
        { header: 'averageCO2Emission', key: 'averageCO2Emission', width: 25 },
        {
          header: 'mileageCounterValue',
          key: 'mileageCounterValue',
          width: 25,
        },
        {
          header: 'engineHoursCounterValue',
          key: 'engineHoursCounterValue',
          width: 25,
        },
        { header: 'gprsTrafficCounter', key: 'gprsTrafficCounter', width: 25 },
        { header: 'vnCode', key: 'vnCode', width: 20 },
        { header: 'vehicleType', key: 'vehicleType', width: 20 },
        { header: 'engineModel', key: 'engineModel', width: 25 },
        { header: 'enginePower', key: 'enginePower', width: 20 },
        { header: 'engineDisplacement', key: 'engineDisplacement', width: 25 },
      ];

      // Style header with required fields highlighted in red
      const headerRow = sheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
      headerRow.eachCell((cell, colNumber) => {
        const columnKey = sheet.columns[colNumber - 1]?.key;
        if (excelConfig.requiredFields.includes(columnKey)) {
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

      // Hidden reference sheets
      const addHiddenList = (title, values) => {
        const ws = workbook.addWorksheet(title);
        ws.state = 'veryHidden';
        ws.addRow([title]);
        values.forEach((v) =>
          ws.addRow([typeof v === 'string' ? v : v?.value])
        );
        return ws;
      };

      addHiddenList(
        'Duty',
        dutyOptions.map((x) => x.value)
      );
      addHiddenList(
        'VehicleCategory',
        vehicleCategoryOptions.map((x) => x.value)
      );
      addHiddenList('UnitType', unitTypeOptions?.map((x) => x.value) || []);
      addHiddenList('DeviceType', deviceTypeOptions?.map((x) => x.value) || []);
      addHiddenList(
        'VehicleType',
        vehicleTypeOptions?.map((x) => x.value) || []
      );
      addHiddenList('Brands', brandOptions?.map((x) => x.value) || []);
      addHiddenList('Models', modelOptions?.map((x) => x.value) || []);
      addHiddenList('FuelType', fuelTypeOptions?.map((x) => x.value) || []);
      addHiddenList('CargoType', cargoTypeOptions?.map((x) => x.value) || []);

      // Add vehicle rows first
      (data || []).forEach((v) => {
        sheet.addRow({
          id: v.id || '',
          name: v.name || '',
          registrationPlate: v.registrationPlate || '',
          model: v.model || '',
          brand: v.brand || '',
          duty: v.duty || '',
          vehicleCategory: v.vehicleCategory || '',
          chassisNumber: v.chassisNumber || '',
          modelYear: v.modelYear || v.yearOfManufactor || '',
          serviceDate: v.serviceDate || '',
          phoneNumber: v.phoneNumber || '',
          color: v.color || '',
          fuelType: v.fuelType || '',
          cargoType: v.cargoType || '',
          active:
            typeof v.active === 'boolean'
              ? v.active
                ? 'true'
                : 'false'
              : v.active || '',
          unitType: v.unitType || '',
          deviceType: v.deviceType || '',
          uniqueId: v.uniqueId || '',
          capacity: v.capacity || '',
          averageCO2Emission: v.averageCO2Emission || '',
          mileageCounterValue: v.mileageCounterValue || '',
          engineHoursCounterValue: v.engineHoursCounterValue || '',
          gprsTrafficCounter: v.gprsTrafficCounter || '',
          vnCode: v.vnCode || '',
          vehicleType: v.vehicleType || '',
          engineModel: v.engineModel || '',
          enginePower: v.enginePower || '',
          engineDisplacement: v.engineDisplacement || '',
        });
      });

      // Apply data validations after adding data (and some buffer rows)
      const lastDataRow = sheet.lastRow?.number || 1;
      const validationBuffer = 50;
      const applyUntil = Math.max(lastDataRow + validationBuffer, 2);

      const addListValidation = (colLetter, listSheet) => {
        for (let row = 2; row <= applyUntil; row++) {
          sheet.getCell(`${colLetter}${row}`).dataValidation = {
            type: 'list',
            allowBlank: true,
            formulae: [
              `=OFFSET(${listSheet}!$A$2,0,0,COUNTA(${listSheet}!$A:$A)-1,1)`,
            ],
            showErrorMessage: true,
            errorTitle: 'Invalid value',
            error: 'Please select a valid value from the list',
          };
        }
      };

      // Column letters per defined columns (shifted by 1 due to id column)
      addListValidation('F', 'Duty');
      addListValidation('G', 'VehicleCategory');
      addListValidation('D', 'Models');
      addListValidation('E', 'Brands');
      addListValidation('M', 'FuelType');
      addListValidation('N', 'CargoType');
      addListValidation('P', 'UnitType');
      addListValidation('Q', 'DeviceType');
      addListValidation('Y', 'VehicleType');

      // Formats
      for (let row = 2; row <= applyUntil; row++) {
        sheet.getCell(`A${row}`).numFmt = '@'; // id as text
        sheet.getCell(`I${row}`).numFmt = '0'; // modelYear
        sheet.getCell(`J${row}`).numFmt = '@'; // serviceDate as text
        sheet.getCell(`S${row}`).numFmt = '0'; // capacity
        sheet.getCell(`T${row}`).numFmt = '0'; // averageCO2Emission
        sheet.getCell(`U${row}`).numFmt = '0'; // mileageCounterValue
        sheet.getCell(`V${row}`).numFmt = '0'; // engineHoursCounterValue
        sheet.getCell(`W${row}`).numFmt = '0'; // gprsTrafficCounter
      }

      // No borders

      // Download
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      saveAs(
        blob,
        `Vehicle_Upload_Template_Filled_${new Date().toISOString().split('T')[0]
        }.xlsx`
      );
    } catch (error) {
      console.error('Error exporting vehicles into template:', error);
      throw error;
    }
  };

  // Upload handlers delegated to `useVehicleUpload` hook
  const vehicleUpload = useVehicleUpload({
    onSnack: showSnackbar,
    onSuccess: fetchVehicles,
  });
  const {
    uploadStatus,
    uploadMessage,
    uploading,
    previewData,
    tableData,
    editRowIdx,
    editRowData,
    handleFileUpload,
    handleEditRow,
    handleSaveRow,
    handleCancelEdit,
    handleDeleteRow,
    handleSendToBackend,
    setPreviewData,
    setTableData,
    setUploadStatus,
    setUploadMessage,
    setEditRowData,
  } = vehicleUpload;

  const handleModalClose = () => {
    setModalOpen(false);
    setUploadStatus(null);
    setUploadMessage('');
    setPreviewData(null);
    setTableData(null);
    handleCancelEdit();
  };

  // Check for vehicle filter from navigation on component mount
  useEffect(() => {
    const vehicleFilter = sessionStorage.getItem('vehicleFilter');
    if (vehicleFilter) {
      handleSearchHook(vehicleFilter);
      initialFilterAppliedRef.current = true;
      // Clear the filter from session storage after using it
      sessionStorage.removeItem('vehicleFilter');
    }
  }, []);

  useEffect(() => {
    handleSyncToggleRef.current = handleSyncToggle;
  }, [handleSyncToggle]);

  useEffect(() => {
    // Skip initial sync if we just applied a navigation filter
    if (initialFilterAppliedRef.current) return;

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
          // setInitialLoadComplete(true);
        }
      }
    };

    runInitialSync();

    return () => {
      isMounted = false;
    };
  }, []);

  // Main effect for pagination and status changes (without search)
  useEffect(() => {
    if (!initialLoadComplete) return;

    if ((searchQuery || '').trim()) return;

    if (!hasActivatedPaginationRef.current) {
      hasActivatedPaginationRef.current = true;
      return;
    }

    fetchVehicles();
  }, [
    currentPage,
    pageSize,
    selectedStatus,
    fetchVehicles,
    initialLoadComplete,
  ]);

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

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
  };

  const handleSearch = (query) => {
    handleSearchHook(query);
  };

  const clearAllFilters = () => {
    clearAllFiltersHook();
    handlePageChange(1);
  };

  const openConfirmation = (id) => {
    setSelectedId(id);
    setShowConfirm(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteVehicle(id);
      setSnackbar({
        open: true,
        message: 'Vehicle deleted successfully',
        severity: 'success',
      });
      // Clear selection if deleted vehicle was selected
      removeSelectedVehicle(id);
      fetchVehicles();
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      setSnackbar({
        open: true,
        message: error?.response?.data?.message || 'Error deleting vehicle',
        severity: 'error',
      });
    }
  };

  const handleSelectAll = (checked) => {
    handleSelectAllHook(checked);
    if (checked && !isSelectionMode) handleToggleSelectionMode();
    if (!checked && isSelectionMode) handleToggleSelectionMode();
  };

  const handleBulkDelete = async () => {
    if (selectedVehicles.length === 0) return;
    const vehicleIds = selectedVehicles.map((v) => v.id);
    await handleBulkDeleteHook(vehicleIds);
    // hook will refresh list and show snackbar
  };

  const handleUpdate = (vehicle) => {
    setSelectedVehicle(vehicle);
    setShowVehicleForm(true);
  };

  const handleSaveComplete = () => {
    setSelectedVehicle(null);
    setShowVehicleForm(false);
    fetchVehicles();
  };

  // Pagination handlers delegated to `useVehicles` hook (`handlePageChange`, `handlePageSizeChange`).

  const handleView = (vehicle) => {
    setVehicleToView(vehicle);
    setViewModalOpen(true);
  };

  const handleCloseViewModal = () => {
    setViewModalOpen(false);
    setVehicleToView(null);
  };

  // Add this handler to open update form from view modal
  const handleEditFromView = () => {
    setSelectedVehicle(vehicleToView);
    setShowVehicleForm(true);
    setViewModalOpen(false);
  };

  // Driver assignment handlers
  const handleAssignDriver = (vehicle) => {
    setVehicleToAssignDriver(vehicle);
    setDriverAssignmentModalOpen(true);
  };

  const handleCloseDriverAssignmentModal = () => {
    setDriverAssignmentModalOpen(false);
    setVehicleToAssignDriver(null);
  };

  const handleDriverAssignmentSuccess = () => {
    // Refresh vehicle data after successful assignment
    fetchVehicles();
  };

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchVehicles();
    } finally {
      setRefreshing(false);
    }
  };

  const lastSyncTime = lastWialonSyncTime;

  if (showVehicleForm) {
    return (
      <VehicleForm
        vehicle={selectedVehicle}
        userEmail={userEmail}
        onSaveComplete={handleSaveComplete}
      />
    );
  }

  return (
    <Box
      sx={{
        height: 'calc(100vh - 80px)',
        // backgroundColor: themeColors?.backgroundTertiary || '#F7F7F7',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Combined Header, Controls, and Status Section */}
      <Box
        sx={{
          backgroundColor: themeColors?.cardBackground || '#fff',
          padding: '16px',
          marginTop: '8px',
          marginRight: '10px',
          borderRadius: '16px',
          border: `1px solid ${tenantColors.borderColor}`,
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
                value={
                  selectedStatus === 'All'
                    ? 'All'
                    : statuses.find((s) => s.status === selectedStatus)
                      ?.displayName || selectedStatus
                }
                onChange={(e) => {
                  const statusObj = statuses.find(
                    (s) =>
                      s.displayName === e.target.value ||
                      s.status === e.target.value
                  );
                  handleStatusClick(statusObj?.status || e.target.value);
                }}
                options={statuses.map((s) => ({
                  ...s,
                  status: s.displayName || s.status,
                }))}
              />
            ) : (
              <StatusIndicators
                statuses={statuses.map((s) => ({
                  ...s,
                  status: s.displayName || s.status,
                }))}
                selectedStatus={
                  selectedStatus === 'All'
                    ? 'All'
                    : statuses.find((s) => s.status === selectedStatus)
                      ?.displayName || selectedStatus
                }
                handleStatusClick={(displayName) => {
                  const statusObj = statuses.find(
                    (s) =>
                      s.displayName === displayName || s.status === displayName
                  );
                  handleStatusClick(statusObj?.status || displayName);
                }}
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
              gap: '8px',
              flex: 1,
              minWidth: 300,
              justifyContent: 'center',
            }}
          >
            <Box
              sx={{
                position: 'relative',
                minWidth: { xs: '240px', sm: '300px' },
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
                onSearch={handleSearch}
                placeholder={`Search ${isSynced ? 'Wialon ' : ''}vehicles...`}
                value={searchQuery}
              />
              {searchLoading && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    right: '60px',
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

          <Box
            display="flex"
            gap={1}
            alignItems="center"
            justifyContent={isMobile ? 'space-between' : 'flex-end'}
          >
            <SplitButton
              label={t('vehicle')}
              onLabelClick={() => setShowVehicleForm(true)}
              showDropdown={true}
              onExport={handleExportVehicles}
              onImport={() => setModalOpen(true)}
              onExecute={handleToggleSelectionMode}
              onSync={handleSyncToggle}
              isSyncing={isSyncing}
              isSynced={isSynced}
              lastSyncTime={lastSyncTime}
              syncLabel="Wialon"
              exportLabel="Export Vehicles"
              importLabel="Import Vehicles"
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
            themeColors?.cardsContainerBackground || 'transparent',
          // borderRadius: '12px',
          // p: 1,
        }}
      >
        {loading ? (
          <PageLoader
            message={`${t('loading')}...`}
            height="400px"
            backgroundColor="transparent"
            sx={{
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              marginRight: '10px',
            }}
          />
        ) : vehicles.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '300px',
              backgroundColor: themeColors?.cardBackground || '#fff',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            }}
          >
            <Typography variant="h6" sx={{ color: '#666', mb: 1 }}>
              {searchLoading && searchQuery.trim()
                ? 'Searching...'
                : searchQuery || selectedStatus !== 'All'
                  ? 'No vehicles found matching your criteria'
                  : t('noVehiclesFound')}
            </Typography>
            <Typography variant="body2" sx={{ color: '#999' }}>
              {searchQuery || selectedStatus !== 'All'
                ? 'Try adjusting your search or filters'
                : 'No vehicles available'}
            </Typography>
          </Box>
        ) : viewMode === 'grid' ? (
          <Box
            display="flex"
            flexWrap="wrap"
            gap={2}
            overflow={'auto'}
            // padding={2}
            pt={1}
            flex={1}
          >
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                onDelete={openConfirmation}
                onUpdate={handleUpdate}
                onView={handleView} // Pass the view handler
                onAssignDriver={handleAssignDriver} // Pass the assign driver handler
                isChecked={
                  isSelectionMode &&
                  selectedVehicles.some((v) => v.id === vehicle.id)
                }
                onCheckboxToggle={
                  isSelectionMode ? handleCheckboxToggle : undefined
                }
              />
            ))}
          </Box>
        ) : (
          <VehicleTable
            vehicles={vehicles}
            selectedVehicles={selectedVehicles}
            isSelectionMode={isSelectionMode}
            allSelected={allSelected}
            someSelected={someSelected}
            handleSelectAll={handleSelectAll}
            handleCheckboxToggle={handleCheckboxToggle}
            handleView={handleView}
            handleUpdate={handleUpdate}
            handleDelete={openConfirmation}
            handleAssignDriver={handleAssignDriver}
            userEmail={userEmail}
          />
        )}
      </Box>

      {/* Bulk selection actions - only visible in selection mode */}
      {isSelectionMode && (
        <BulkSelectionBar
          selectedCount={selectedVehicles.length}
          totalCount={vehicles.length}
          allSelected={allSelected}
          someSelected={someSelected}
          onToggleAll={handleSelectAll}
          itemLabel="vehicle"
          onPrimaryAction={handleBulkDelete}
          primaryActionLabel="Delete selected"
        />
      )}
      <PaginationComponent
        totalItems={totalItems}
        pageSize={pageSize}
        currentPage={currentPage}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        first={currentPage === 1}
        last={currentPage >= Math.ceil(totalItems / pageSize)}
        empty={totalItems === 0}
        tenantColors={themeColors}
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
        message="Do you really want to delete this vehicle?"
        header="Delete Confirmation"
      />

      {/* View Modal */}
      <VehicleDetailsDialog
        open={viewModalOpen}
        onClose={handleCloseViewModal}
        vehicle={vehicleToView}
        onEdit={handleEditFromView}
      />

      <ModalView
        open={modalOpen}
        onClose={handleModalClose}
        maxWidth={tableData ? 'md' : 'sm'}
      >
        <VehicleExcelModal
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
            handleCancelEdit();
          }}
        >
          <VehicleExcelTable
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
        </VehicleExcelModal>
      </ModalView>

      {/* Driver Assignment Modal */}
      <DriverAssignmentModal
        open={driverAssignmentModalOpen}
        onClose={handleCloseDriverAssignmentModal}
        vehicle={vehicleToAssignDriver}
        onSuccess={handleDriverAssignmentSuccess}
      />
    </Box>
  );
};

export default VehiclePageV2;
