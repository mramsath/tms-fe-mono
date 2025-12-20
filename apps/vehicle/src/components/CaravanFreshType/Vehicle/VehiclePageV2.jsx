import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Button,
  Typography,
  useMediaQuery,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Grid,
  Divider,
  Chip,
  Stack,
  useTheme,
  Tooltip,
  Checkbox,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PhoneIcon from '@mui/icons-material/Phone';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import EditIcon from '@mui/icons-material/Edit';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';

import VehicleCard from './VehicleCard';
import VehicleForm from './VehicleFormV2';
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
  SyncWialonButton,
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
  getServiceStatus,
} from '../../../utils/vehicleUtils';
import { exportToCSV, formatDataForExport, LoadingSpinner } from '@tms/shared';
import { saveAs } from 'file-saver';
import {
  generateVehicleExcelTemplate,
  processExcelFile,
  excelConfig,
} from '../../../utils/excelUtils';
import { getTenantColors } from '@tms/shared';
// Pagination defaults
const PAGINATION_DEFAULTS = {
  DEFAULT_PAGE_SIZE: 10,
  DEFAULT_PAGE: 1,
  SORT_ORDER: 'createdAt,desc',
};

const VehiclePageV2 = ({ userEmail }) => {
  const { t } = useTranslation('vehicle');
  const themeColors = getTenantColors(userEmail);

  // Vehicle export configuration
  const vehicleExportHeaders = [
    'name',
    'registrationPlate',
    'model',
    'brand',
    'duty',
    'vehicleCategory',
    'chassisNumber',
    'modelYear',
    'serviceDate',
    'phoneNumber',
    'color',
    'fuelType',
    'cargoType',
    'active',
  ];

  const vehicleFieldMapping = {
    name: 'name',
    registrationPlate: 'registrationPlate',
    model: 'model',
    brand: 'brand',
    duty: 'duty',
    vehicleCategory: 'vehicleCategory',
    chassisNumber: 'chassisNumber',
    modelYear: 'modelYear',
    serviceDate: 'serviceDate',
    phoneNumber: 'phoneNumber',
    color: 'color',
    fuelType: 'fuelType',
    cargoType: 'cargoType',
    active: 'active',
  };

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [statuses, setStatuses] = useState(orderStatuses);
  const [vehicleCountByDuty, setVehicleCountByDuty] = useState([]);
  const [selectedVehicles, setSelectedVehicles] = useState([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  // Add search state
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [isStatusDropdown, setIsStatusDropdown] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSynced] = useState(false);
  const [lastWialonSyncTime, setLastWialonSyncTime] = useState(null);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const hasActivatedSearchClearRef = useRef(false);
  const hasActivatedPaginationRef = useRef(false);
  const handleSyncToggleRef = useRef(null);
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
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [previewData, setPreviewData] = useState(null); // Array of rows
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);
  const [tableData, setTableData] = useState(null); // For editing/deleting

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
        message: `${
          allVehiclesForExport.length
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
        `Vehicle_Upload_Template_Filled_${
          new Date().toISOString().split('T')[0]
        }.xlsx`
      );
    } catch (error) {
      console.error('Error exporting vehicles into template:', error);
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
        Object.keys(validationSchemas.bulkUpload.fields).forEach((key) => {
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
          validationSchemas.bulkUpload.validateSync(rowObj, {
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

      // Provide more specific error messages
      let errorMessage =
        'Bulk upload failed. Please check your file and required fields.';
      if (err.message) {
        if (err.message.includes('Invalid file type')) {
          errorMessage = err.message;
        } else if (err.message.includes('File size too large')) {
          errorMessage = err.message;
        } else if (err.message.includes('File appears to be empty')) {
          errorMessage = err.message;
        } else if (err.message.includes('File must contain at least')) {
          errorMessage = err.message;
        }
      }

      setUploadMessage(errorMessage);
      setPreviewData(null);
      setTableData(null);
    }
  };

  // Edit row
  const handleEditRow = (rowIdx) => {
    setEditRowIdx(rowIdx);
    setEditRowData([
      ...previewData[rowIdx + 1].slice(0, previewData[0].length),
    ]);
  };

  // Save edited row
  const handleSaveRow = async (rowIdx) => {
    const headers = previewData[0];
    const rowObj = {};

    // Map all schema fields, ensuring all required fields are included
    Object.keys(validationSchemas.bulkUpload.fields).forEach((key) => {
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
      validationSchemas.bulkUpload.validateSync(rowObj, { abortEarly: false });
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

  // Cancel edit
  const handleCancelEdit = () => {
    setEditRowIdx(null);
    setEditRowData([]);
  };

  // Delete row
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

  // Send to backend as JSON
  const handleSendToBackend = async () => {
    console.log('tableData', tableData);

    if (!tableData || tableData.length < 2) return;
    // Convert to array of objects using header row
    const jsonData = convertExcelDataToJson(tableData);

    try {
      setUploading(true);
      // Split payload into updates (with id) and creates (without id)
      const updates = jsonData.filter((v) => v.id);
      const creates = jsonData.filter((v) => !v.id);

      console.log('Bulk operation breakdown:', {
        updates: updates.length,
        creates: creates.length,
      });

      // Execute updates first if any
      if (updates.length > 0) {
        await updateBulkVehicles(updates);
      }

      // Then execute creates if any
      if (creates.length > 0) {
        await createBulkVehicles(creates);
      }

      // Show success message
      setSnackbar({
        open: true,
        message: `Successfully processed ${jsonData.length} vehicle record(s)!`,
        severity: 'success',
      });

      // Refresh the vehicles list
      fetchVehicles();

      // Close modal and clear all state immediately
      handleModalClose();
    } catch (error) {
      console.error('Error processing bulk vehicles:', error);
      setUploadStatus('error');
      setUploadMessage(
        error.response?.data?.message ||
          error.message ||
          'Error saving vehicles. Please try again.'
      );
    } finally {
      setUploading(false);
    }
  };

  // Fetch vehicles from the API
  // const fetchVehicles = async () => {
  //   try {
  //     const params = {
  //       page: currentPage - 1, // Convert to 0-based for API
  //       size: pageSize,
  //     };

  //     // Add search query
  //     if (searchQuery.trim()) {
  //       params.search = searchQuery.trim();
  //     }

  //     // Add status filter
  //     if (selectedStatus && selectedStatus !== 'All') {
  //       params.status = selectedStatus;
  //     }

  //     const response = await getAllVehicles(params);
  //     setVehicles(response.content);
  //     setTotalItems(response.totalElements);
  //     // Don't update currentPage here to avoid loops
  //   } catch (error) {
  //     console.error('Error fetching vehicles: ', error);
  //     // setSnackbar({
  //     //     open: true,
  //     //     message: 'Error fetching vehicles',
  //     //     severity: 'error',
  //     // });
  //   }
  // };

  // Fetch vehicles from the API
  const fetchVehicles = useCallback(
    async (isSearch = false) => {
      try {
        if (isSearch) {
          setSearchLoading(true);
        } else {
          setLoading(true);
        }

        const payload = {
          page: currentPage - 1, // Convert to 0-based for API
          size: pageSize,
          sort: 'id,desc',
        };

        // Add search query if present
        if (searchQuery && searchQuery.trim()) {
          payload.allSearchValue = searchQuery.toLowerCase().trim();
        }

        // Add status filter if not "All"
        if (selectedStatus && selectedStatus !== 'All') {
          payload.filterFields = [
            {
              key: 'duty',
              keyValue: selectedStatus,
            },
          ];
        }

        const response = await filterVehicles(payload);

        setVehicles(response.vehicles.content);
        setTotalItems(response.vehicles.totalElements);

        // Clear selection when data changes (pagination, search, filter)
        setSelectedVehicles([]);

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

        // Update vehicle count by duty if available
        if (response.vehicleCountByDuty) {
          setVehicleCountByDuty(response.vehicleCountByDuty);
        }
        // Don't update currentPage here to avoid loops
      } catch (error) {
        console.error('Error fetching vehicles: ', error);
        // setSnackbar({
        //     open: true,
        //     message: 'Error fetching vehicles',
        //     severity: 'error',
        // });
      } finally {
        if (isSearch) {
          setSearchLoading(false);
        } else {
          setLoading(false);
        }
      }
    },
    [currentPage, pageSize, searchQuery, selectedStatus]
  );

  const fetchWialonVehicles = useCallback(async () => {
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

      const response = await getAllWialonVehicles(params);
      if (response) {
        await fetchVehicles(Boolean(trimmedSearch));

        setSnackbar({
          open: true,
          message: t('vehicleWialoanFetched'),
          severity: 'success',
        });
      }
    } catch (error) {
      console.error('Error fetching wialon vehicles: ', error);
      setSnackbar({
        open: true,
        message: t('errorFetchingWialonVehicles'),
        severity: 'error',
      });
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  }, [currentPage, pageSize, searchQuery, fetchVehicles, t]);

  const handleSyncToggle = useCallback(async () => {
    await fetchWialonVehicles();
  }, [fetchWialonVehicles]);

  // Check for vehicle filter from navigation on component mount
  useEffect(() => {
    const vehicleFilter = sessionStorage.getItem('vehicleFilter');
    if (vehicleFilter) {
      setSearchQuery(vehicleFilter);
      // Clear the filter from session storage after using it
      sessionStorage.removeItem('vehicleFilter');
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

  // Update statuses when vehicle count data changes
  useEffect(() => {
    setStatuses(getStatusesWithCounts(orderStatuses, vehicleCountByDuty));
  }, [vehicleCountByDuty]);

  // Debounced search effect - only trigger API call after user stops typing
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
        const fetchPromise = fetchVehicles(true); // Pass true to indicate this is a search
        if (fetchPromise?.finally) {
          fetchPromise.finally(() => setSearchLoading(false));
        } else {
          setSearchLoading(false);
        }
      }
    }, 800); // Increased debounce time to 800ms

    return () => clearTimeout(delayedSearch);
  }, [searchQuery, currentPage, fetchVehicles, initialLoadComplete]);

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
    searchQuery,
    fetchVehicles,
    initialLoadComplete,
  ]);

  // Handle search clearing - fetch data when search is cleared
  useEffect(() => {
    if (!initialLoadComplete) return;

    if (!hasActivatedSearchClearRef.current) {
      hasActivatedSearchClearRef.current = true;
      return;
    }

    if (!searchQuery.trim()) {
      fetchVehicles();
    }
  }, [searchQuery, fetchVehicles, initialLoadComplete]);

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
    setSearchQuery(query);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedStatus('All');
    setCurrentPage(1);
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
      setSelectedVehicles((prev) => prev.filter((v) => v.id !== id));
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

  const handleToggleSelectionMode = () => {
    setIsSelectionMode((prev) => {
      const next = !prev;
      if (!next) {
        setSelectedVehicles([]);
      }
      return next;
    });
  };

  const handleCheckboxToggle = (id) => {
    setSelectedVehicles((prevSelectedVehicles) => {
      let updatedSelectedVehicles = [...prevSelectedVehicles];
      const selectedVehicle = vehicles.find((vehicle) => vehicle.id === id);

      if (updatedSelectedVehicles.some((vehicle) => vehicle.id === id)) {
        // Remove the vehicle if it is already selected
        updatedSelectedVehicles = updatedSelectedVehicles.filter(
          (vehicle) => vehicle.id !== id
        );
      } else if (selectedVehicle) {
        // Add the full vehicle object if it is not already selected
        updatedSelectedVehicles.push(selectedVehicle);
      }

      // If nothing is selected anymore, exit selection mode
      if (updatedSelectedVehicles.length === 0) {
        setIsSelectionMode(false);
      }

      return updatedSelectedVehicles;
    });
  };

  const allSelected =
    vehicles.length > 0 && selectedVehicles.length === vehicles.length;
  const someSelected =
    selectedVehicles.length > 0 && selectedVehicles.length < vehicles.length;

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedVehicles(vehicles);
    } else {
      setSelectedVehicles([]);
      setIsSelectionMode(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedVehicles.length === 0) return;

    const vehicleIds = selectedVehicles.map((v) => v.id);

    try {
      await bulkDeleteVehicles(vehicleIds);
      setSnackbar({
        open: true,
        message: `${selectedVehicles.length} vehicle(s) deleted successfully`,
        severity: 'success',
      });
      setSelectedVehicles([]);
      fetchVehicles();
    } catch (error) {
      console.error('Error deleting vehicles in bulk:', error);
      setSnackbar({
        open: true,
        message: error?.response?.data?.message || 'Error deleting vehicles',
        severity: 'error',
      });
    }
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

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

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
          {/* <StatusIndicators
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
                (s) => s.displayName === displayName || s.status === displayName
              );
              handleStatusClick(statusObj?.status || displayName);
            }}
          /> */}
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
              gap: '12px',
              flex: 1,
              minWidth: 300,
              justifyContent: 'center',
            }}
          >
            <Box sx={{ position: 'relative' }}>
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
            label={t('vehicle')}
            onLabelClick={() => setShowVehicleForm(true)}
            showDropdown={true}
            onExport={handleExportVehicles}
            onImport={() => setModalOpen(true)}
            onExecute={handleToggleSelectionMode}
            exportLabel="Export Vehicles"
            importLabel="Import Vehicles"
            executeLabel={
              isSelectionMode ? 'Cancel selection' : 'Select to delete'
            }
            executeIcon={<DeleteForeverIcon />}
          />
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
            backgroundColor={themeColors?.cardBackground || '#fff'}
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
        ) : (
          <Box
            display="flex"
            flexWrap="wrap"
            gap={2}
            overflow={'auto'}
            // padding={2}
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
          <DirectionsCarIcon color="primary" />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Vehicle Details
          </Typography>
          {/* Edit Icon */}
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
          {vehicleToView && (
            <Box>
              {/* Basic Info */}
              <Typography
                variant="subtitle1"
                fontWeight={700}
                sx={{ mb: 1, mt: 1 }}
              >
                Basic Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Name
                  </Typography>
                  <Typography variant="h6" fontWeight={700}>
                    {vehicleToView.name}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Registration Plate
                  </Typography>
                  <Chip
                    label={vehicleToView.registrationPlate || 'N/A'}
                    color="primary"
                    variant="filled"
                    sx={{ fontWeight: 600, fontSize: 16 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Model
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {vehicleToView.model || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Brand
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {vehicleToView.brand || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('assignedDriver')}
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {vehicleToView.driver?.firstName || t('notAssignedYet')}
                  </Typography>
                </Grid>
              </Grid>

              {/* Technical Info */}
              <Typography
                variant="subtitle1"
                fontWeight={700}
                sx={{ mb: 1, mt: 3 }}
              >
                Technical Details
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Duty
                  </Typography>
                  <Chip
                    label={getOptionLabel(dutyOptions, vehicleToView.duty)}
                    color="secondary"
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Vehicle Type
                  </Typography>
                  <Chip
                    label={getOptionLabel(
                      vehicleCategoryOptions,
                      vehicleToView.vehicleCategory
                    )}
                    color="info"
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Chassis Number
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <InfoOutlinedIcon fontSize="small" color="action" />
                    <Typography variant="body1">
                      {vehicleToView.chassisNumber || 'N/A'}
                    </Typography>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Model Year
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <CalendarMonthIcon fontSize="small" color="action" />
                    <Typography variant="body1">
                      {vehicleToView.modelYear ||
                        vehicleToView.yearOfManufactor ||
                        'N/A'}
                    </Typography>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Service Date
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <CalendarMonthIcon fontSize="small" color="action" />
                    <Typography variant="body1">
                      {vehicleToView.serviceDate
                        ? new Date(
                            vehicleToView.serviceDate
                          ).toLocaleDateString()
                        : 'N/A'}
                    </Typography>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Status
                  </Typography>
                  <Chip
                    label={getServiceStatus(vehicleToView.serviceDate)}
                    color="success"
                    sx={{ fontWeight: 600 }}
                  />
                </Grid>
              </Grid>

              {/* Additional Info */}
              <Typography
                variant="subtitle1"
                fontWeight={700}
                sx={{ mb: 1, mt: 3 }}
              >
                Additional Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Phone Number
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <PhoneIcon fontSize="small" color="action" />
                    <Typography variant="body1">
                      {vehicleToView.phoneNumber || 'N/A'}
                    </Typography>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Color
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <ColorLensIcon fontSize="small" color="action" />
                    <Typography variant="body1">
                      {vehicleToView.color || 'N/A'}
                    </Typography>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Fuel Type
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <ElectricBoltIcon fontSize="small" color="action" />
                    <Typography variant="body1">
                      {vehicleToView.fuelType || 'N/A'}
                    </Typography>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Cargo Type
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <LocalShippingIcon fontSize="small" color="action" />
                    <Typography variant="body1">
                      {vehicleToView.cargoType || 'N/A'}
                    </Typography>
                  </Stack>
                </Grid>
              </Grid>

              {/* System Info */}
              <Typography
                variant="subtitle1"
                fontWeight={700}
                sx={{ mb: 1, mt: 3 }}
              >
                System Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2">
                    <AssignmentIcon
                      fontSize="small"
                      sx={{ mr: 1, verticalAlign: 'middle' }}
                    />
                    <b>ID:</b> {vehicleToView.id}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2">
                    Synced with Wialon:{' '}
                    <b>{vehicleToView.syncedWithWialon ? 'Yes' : 'No'}</b>
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2">
                    Last Wialon Sync:{' '}
                    <b>
                      {vehicleToView.lastWialonSync
                        ? new Date(
                            vehicleToView.lastWialonSync
                          ).toLocaleString()
                        : 'N/A'}
                    </b>
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2">
                    Created At:{' '}
                    <b>
                      {vehicleToView.createdAt
                        ? new Date(vehicleToView.createdAt).toLocaleString()
                        : 'N/A'}
                    </b>
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2">
                    Updated At:{' '}
                    <b>
                      {vehicleToView.updatedAt
                        ? new Date(vehicleToView.updatedAt).toLocaleString()
                        : 'N/A'}
                    </b>
                  </Typography>
                </Grid>
                {/* Add more fields as needed */}
              </Grid>
            </Box>
          )}
        </DialogContent>
      </Dialog>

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
            setEditRowIdx(null);
            setEditRowData([]);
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
