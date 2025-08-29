import { useState, useEffect } from 'react';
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
  Tooltip,
  Stack,
  CircularProgress,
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

import VehicleCard from './VehicleCard';
import VehicleForm from './VehicleFormV2';
import { useTranslation } from 'react-i18next';
import {
  getAllVehicles,
  deleteVehicle,
  updateVehicle,
  getAllWialonVehicles,
  createBulkVehicles,
  filterVehicles,
} from '../../../services/VehicleService';
import AddIcon from '@mui/icons-material/Add';
import {
  AutocompleteField,
  ConfirmationDialog,
  GenericSearch,
  SplitButton,
  PaginationComponent,
  SnackbarComponent,
  SnackbarComponentMUI,
  StatusDropdown,
  StatusIndicators,
  ModalView,
} from '@tms/shared';
import SyncIcon from '@mui/icons-material/Sync';
import WialonCard from './WialonCard';
import {
  dutyOptions,
  vehicleCategoryOptions,
  modelOptions,
} from '../../../constants/vehicleOptions';
import VehicleExcelModal from './VehicleExcelModal';
import VehicleExcelTable from './VehicleExcelTable';
import * as XLSX from 'xlsx';
import * as Yup from 'yup';
import { validationSchema, bulkUploadValidationSchema } from './VehicleFormV2';

// Options arrays for validation (copied from VehicleFormV2.jsx)
const unitTypeOptions = [
  { label: 'Vehicle', value: 'vehicle' },
  { label: 'Person', value: 'person' },
  { label: 'Asset', value: 'asset' },
  { label: 'Container', value: 'container' },
];

const deviceTypeOptions = [
  { label: 'GPS Tracker', value: 'gps_tracker' },
  { label: 'OBD Device', value: 'obd_device' },
  { label: 'Fuel Sensor', value: 'fuel_sensor' },
  { label: 'Temperature Sensor', value: 'temperature_sensor' },
  { label: 'Camera', value: 'camera' },
];

const vehicleTypeOptions = [
  { label: 'Car', value: 'car' },
  { label: 'Truck', value: 'truck' },
  { label: 'Van', value: 'van' },
  { label: 'Bus', value: 'bus' },
  { label: 'Motorcycle', value: 'motorcycle' },
  { label: 'Bicycle', value: 'bicycle' },
  { label: 'Boat', value: 'boat' },
  { label: 'Plane', value: 'plane' },
];

const brandOptions = [
  { label: 'Toyota', value: 'toyota' },
  { label: 'Honda', value: 'honda' },
  { label: 'Ford', value: 'ford' },
  { label: 'Chevrolet', value: 'chevrolet' },
  { label: 'BMW', value: 'bmw' },
  { label: 'Mercedes-Benz', value: 'mercedes_benz' },
  { label: 'Audi', value: 'audi' },
  { label: 'Volkswagen', value: 'volkswagen' },
  { label: 'Nissan', value: 'nissan' },
  { label: 'Hyundai', value: 'hyundai' },
  { label: 'Kia', value: 'kia' },
  { label: 'Mazda', value: 'mazda' },
  { label: 'Subaru', value: 'subaru' },
  { label: 'Volvo', value: 'volvo' },
  { label: 'Peugeot', value: 'peugeot' },
  { label: 'Renault', value: 'renault' },
  { label: 'Fiat', value: 'fiat' },
  { label: 'Suzuki', value: 'suzuki' },
  { label: 'Mitsubishi', value: 'mitsubishi' },
  { label: 'Isuzu', value: 'isuzu' },
  { label: 'Tata', value: 'tata' },
  { label: 'Mahindra', value: 'mahindra' },
  { label: 'Ashok Leyland', value: 'ashok_leyland' },
];

const fuelTypeOptions = [
  { label: 'Petrol', value: 'petrol' },
  { label: 'Diesel', value: 'diesel' },
  { label: 'Electric', value: 'electric' },
  { label: 'Hybrid', value: 'hybrid' },
  { label: 'LPG', value: 'lpg' },
  { label: 'CNG', value: 'cng' },
  { label: 'Ethanol', value: 'ethanol' },
  { label: 'Hydrogen', value: 'hydrogen' },
];

const cargoTypeOptions = [
  { label: 'General Cargo', value: 'general_cargo' },
  { label: 'Refrigerated', value: 'refrigerated' },
  { label: 'Hazardous Materials', value: 'hazardous_materials' },
  { label: 'Liquid', value: 'liquid' },
  { label: 'Bulk', value: 'bulk' },
  { label: 'Container', value: 'container' },
  { label: 'Livestock', value: 'livestock' },
  { label: 'Automotive', value: 'automotive' },
  { label: 'Construction Materials', value: 'construction_materials' },
  { label: 'Food & Beverages', value: 'food_beverages' },
  { label: 'Electronics', value: 'electronics' },
  { label: 'Textiles', value: 'textiles' },
];

const orderStatuses = [
  { status: 'All', displayName: 'All' },
  { status: 'LIGHT_DUTY', displayName: 'Light Duty' },
  { status: 'MEDIUM_DUTY', displayName: 'Medium Duty' },
  { status: 'HEAVY_DUTY', displayName: 'Heavy Duty' },
];

const VehiclePageV2 = () => {
  const { t } = useTranslation('vehicle');

  const [vehicles, setVehicles] = useState([]);
  const [wialonVehicles, setWialonVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [statuses, setStatuses] = useState(orderStatuses);
  const [vehicleCountByDuty, setVehicleCountByDuty] = useState([]);
  const [viewType, setViewType] = useState('grid');
  
  // Function to get statuses with counts
  const getStatusesWithCounts = () => {
    const statusesWithCounts = [...orderStatuses];
    
    // Update counts for each duty type
    vehicleCountByDuty.forEach(countItem => {
      const statusIndex = statusesWithCounts.findIndex(s => s.status === countItem.duty);
      if (statusIndex !== -1) {
        statusesWithCounts[statusIndex] = {
          ...statusesWithCounts[statusIndex],
          count: countItem.size
        };
      }
    });
    
    // Calculate total count for "All" status
    const totalCount = vehicleCountByDuty.reduce((sum, item) => sum + item.size, 0);
    const allStatusIndex = statusesWithCounts.findIndex(s => s.status === 'All');
    if (allStatusIndex !== -1) {
      statusesWithCounts[allStatusIndex] = {
        ...statusesWithCounts[allStatusIndex],
        count: totalCount
      };
    }
    
    return statusesWithCounts;
  };
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  // Add search state
  const [searchQuery, setSearchQuery] = useState('');

  const isMobile = useMediaQuery('(max-width: 415px)');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const isStatusDropdown = useMediaQuery('(max-width: 1550px)');

  const [isSynced, setIsSynced] = useState(false);

  // View modal state
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [vehicleToView, setVehicleToView] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [previewData, setPreviewData] = useState(null); // Array of rows
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);
  const [tableData, setTableData] = useState(null); // For editing/deleting

  // Download template handler
  const handleDownloadTemplate = () => {
    const templateUrl = '/vehicle_excel_sheet.xlsx';
    if (templateUrl) {
      window.open(templateUrl, '_blank');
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
  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadStatus(null);
    setUploadMessage('');
    setPreviewData(null);
    setTableData(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        let rows;
        if (file.name.endsWith('.csv')) {
          const text = e.target.result;
          rows = text.split('\n').map((row) => row.split(','));
        } else {
          const workbook = XLSX.read(e.target.result, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        }

        const headers = rows[0].map((h) => h.trim());
        const dataRows = rows.slice(1);
        let hasError = false;
        const failedRows = []; // <-- Track error rows here

        // Validate each row and attach errors
        const validatedRows = await Promise.all(
          dataRows.map(async (row, rowIndex) => {
            const rowObj = {};
            Object.keys(bulkUploadValidationSchema.fields).forEach((key) => {
              const idx = headers.findIndex(
                (h) => h.toLowerCase() === key.toLowerCase()
              );
              rowObj[key] = idx !== -1 ? row[idx] : '';
            });

            // Set default duty value if empty
            if (!rowObj.duty || rowObj.duty.trim() === '') {
              rowObj.duty = 'LIGHT_DUTY';
            }

            let errors = null;
            
            // Clean the data before validation - convert empty strings to undefined
            const cleanRowObj = {};
            Object.keys(rowObj).forEach(key => {
              const value = rowObj[key];
              if (value === '' || value === null || value === undefined) {
                cleanRowObj[key] = undefined;
              } else {
                cleanRowObj[key] = value;
              }
            });
            
            try {
              await bulkUploadValidationSchema.validate(cleanRowObj, { abortEarly: false });
              console.log(`Row ${rowIndex + 2} validation passed:`, cleanRowObj);
            } catch (err) {
              hasError = true;
              console.log(`Row ${rowIndex + 2} validation failed:`, {
                rowObj,
                validationError: err,
                innerErrors: err.inner
              });
              errors = {};
              if (err.inner) {
                err.inner.forEach((e) => {
                  errors[e.path] = e.message;
                });
              }
              failedRows.push({
                rowNumber: rowIndex + 2, // +2 because index 0 is headers, and rows start at Excel line 2
                data: rowObj,
                errors,
              });
            }

            // Only attach errors object if there are actual errors
            // Ensure row has the correct number of elements to match headers
            const paddedRow = [...row];
            while (paddedRow.length < headers.length) {
              paddedRow.push('');
            }
            return errors ? [...paddedRow, errors] : paddedRow;
          })
        );

        const previewWithErrors = [headers, ...validatedRows];
        console.log({previewWithErrors});
        
        console.log('Preview Data:', {
          headers,
          validatedRowsCount: validatedRows.length,
          failedRowsCount: failedRows.length,
          failedRows,
          hasError,
          previewWithErrors: previewWithErrors.map((row, idx) => ({
            rowIndex: idx,
            isHeader: idx === 0,
            rowLength: row.length,
            lastElement: idx > 0 ? row[row.length - 1] : null,
            hasErrors: idx > 0 ? (row[row.length - 1] && typeof row[row.length - 1] === 'object' && Object.keys(row[row.length - 1]).length > 0) : false,
            errorKeys: idx > 0 ? (row[row.length - 1] ? Object.keys(row[row.length - 1]) : []) : []
          }))
        });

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
          setUploadMessage(`Bulk upload successful! ${dataRows.length} data row(s) found and validated. All fields are correct.`);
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

    if (file.name.endsWith('.csv')) {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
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
    headers.forEach((header, idx) => {
      rowObj[header] = editRowData[idx];
    });

    let errors = null;
    
    // Clean the data before validation - convert empty strings to undefined
    const cleanRowObj = {};
    Object.keys(rowObj).forEach(key => {
      const value = rowObj[key];
      if (value === '' || value === null || value === undefined) {
        cleanRowObj[key] = undefined;
      } else {
        cleanRowObj[key] = value;
      }
    });
    
    try {
      await bulkUploadValidationSchema.validate(cleanRowObj, { abortEarly: false });
    } catch (err) {
      errors = {};
      if (err.inner) {
        err.inner.forEach((e) => {
          errors[e.path] = e.message;
        });
      }
    }

    // Update previewData with new errors for this row
    const updatedPreviewData = previewData.map((row, idx) => {
      if (idx === rowIdx + 1) {
        // Only attach errors object if there are actual errors
        // Ensure editRowData has the correct number of elements to match headers
        const paddedEditRowData = [...editRowData];
        while (paddedEditRowData.length < headers.length) {
          paddedEditRowData.push('');
        }
        return errors ? [...paddedEditRowData, errors] : paddedEditRowData;
      }
      return row;
    });

    setPreviewData(updatedPreviewData);

    // Update tableData
    const updatedTableData = tableData.map((row, idx) =>
      idx === rowIdx + 1 ? editRowData : row
    );
    setTableData(updatedTableData);

         // ✅ Recalculate failed rows after save
     const newFailedRows = updatedPreviewData
       .slice(1)
       .reduce((acc, row, index) => {
         const rowErrors = row[row.length - 1];
         if (rowErrors && typeof rowErrors === 'object' && Object.keys(rowErrors).length > 0) {
           acc.push(index + 2); // Excel row number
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
      setUploadMessage(`Bulk upload successful! All data row(s) validated. All fields are correct.`);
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
  };

  // Helper function to normalize values to their correct format
  const normalizeValue = (value, options) => {
    if (!value || value.trim() === '') return value;
    
    const validValues = options.map(option => option.value);
    const validLabels = options.map(option => option.label);
    
    // Check if value matches any valid label (case-insensitive)
    const matchingLabel = validLabels.find(label => 
      label.toLowerCase() === value.toLowerCase()
    );
    
    if (matchingLabel) {
      // Find the corresponding value for this label
      const matchingOption = options.find(option => 
        option.label.toLowerCase() === value.toLowerCase()
      );
      return matchingOption ? matchingOption.value : value;
    }
    
    // Check if value already matches a valid value (case-insensitive)
    const matchingValue = validValues.find(validValue => 
      validValue.toLowerCase() === value.toLowerCase()
    );
    
    return matchingValue || value;
  };

  // Send to backend as JSON
  const handleSendToBackend = async () => {
    console.log('tableData', tableData);
    
    if (!tableData || tableData.length < 2) return;
    // Convert to array of objects using header row
    const headers = tableData[0];
    const jsonData = tableData.slice(1).map((row) => {
      const obj = {};
      headers.forEach((header, idx) => {
        obj[header] = row[idx];
      });
      
      // Set default duty value if empty
      if (!obj.duty || obj.duty.trim() === '') {
        obj.duty = 'LIGHT_DUTY';
      }
      
      // Normalize predefined values to their correct format
      if (obj.duty) {
        obj.duty = normalizeValue(obj.duty, dutyOptions);
      }
      if (obj.unitType) {
        obj.unitType = normalizeValue(obj.unitType, unitTypeOptions);
      }
      if (obj.deviceType) {
        obj.deviceType = normalizeValue(obj.deviceType, deviceTypeOptions);
      }
      if (obj.vehicleType) {
        obj.vehicleType = normalizeValue(obj.vehicleType, vehicleTypeOptions);
      }
      if (obj.brand) {
        obj.brand = normalizeValue(obj.brand, brandOptions);
      }
      if (obj.model) {
        obj.model = normalizeValue(obj.model, modelOptions);
      }
      if (obj.fuelType) {
        obj.fuelType = normalizeValue(obj.fuelType, fuelTypeOptions);
      }
      if (obj.cargoType) {
        obj.cargoType = normalizeValue(obj.cargoType, cargoTypeOptions);
      }
      if (obj.vehicleCategory) {
        obj.vehicleCategory = normalizeValue(obj.vehicleCategory, vehicleCategoryOptions);
      }
      
      return obj;
    });

    try {
      const res = await createBulkVehicles(jsonData);
      if (res && !res.error) {
        setSnackbar({
          open: true,
          message: 'Vehicle created successfully!',
          severity: 'success',
        });
        fetchVehicles();
        handleModalClose();
      } else {
        // Backend responded with an error object
        setSnackbar({
          open: true,
          message: res?.message || 'Bulk vehicle creation failed.',
          severity: 'error',
        });
      }
    } catch (error) {
      // Network or server error
      let message = 'Bulk vehicle creation failed.';
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      setSnackbar({
        open: true,
        message,
        severity: 'error',
      });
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
  const fetchVehicles = async (isSearch = false) => {
    try {
      if (isSearch) {
        setSearchLoading(true);
      } else {
        setLoading(true);
      }

      const payload = {
        page: currentPage - 1, // Convert to 0-based for API
        size: pageSize,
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
            keyValue: selectedStatus ,
          },
        ];
      }

      const response = await filterVehicles(payload);
      setVehicles(response.vehicles.content);
      setTotalItems(response.vehicles.totalElements);
      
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
  };

  const fetchWialonVehicles = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage - 1,
        size: pageSize,
      };

      // Add search query for Wialon vehicles too
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      const response = await getAllWialonVehicles(params);
      // setWialonVehicles(response.content);
      // setTotalItems(response.totalElements);
      if (response) {
        setSnackbar({
          open: true,
          message: t('vehicleWialoanFetched'),
          severity: 'success',
        });
        if (currentPage === 1) {
          fetchVehicles();
        }
        setSearchQuery('');
        setCurrentPage(1);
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
    }
  };

  const handleSyncToggle = () => {
    fetchWialonVehicles();
    // setIsSynced((prev) => !prev);
    // Clear search when switching sync modes
    // setSearchQuery('');
    // setCurrentPage(1);
  };

  const getOptionLabel = (options, value) => {
    if (!value) return 'N/A';
    const found = options.find(
      (opt) => String(opt.value).toLowerCase() === String(value).toLowerCase()
    );
    return found ? found.label : value;
  };

  const getServiceStatus = (serviceDate) => {
    if (!serviceDate) return 'N/A';
    const now = new Date();
    const date = new Date(serviceDate);

    // Remove time part for accurate day difference
    now.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);

    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Expired';
    if (diffDays <= 7) return 'Need service';
    if (diffDays <= 30) return 'Service is near';
    return 'Active';
  };

  // Update statuses when vehicle count data changes
  useEffect(() => {
    setStatuses(getStatusesWithCounts());
  }, [vehicleCountByDuty]);

  // Debounced search effect - only trigger API call after user stops typing
  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (currentPage !== 1) {
        setCurrentPage(1);
      } else {
        fetchVehicles(true); // Pass true to indicate this is a search
      }
    }, 800); // Increased debounce time to 800ms

    return () => clearTimeout(delayedSearch);
  }, [searchQuery]);

  // Clear search loading when search query is empty
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchLoading(false);
    }
  }, [searchQuery]);

  // Main effect for pagination and status changes (without search)
  useEffect(() => {
    fetchVehicles();
  }, [currentPage, pageSize, selectedStatus]);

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
      fetchVehicles();
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      setSnackbar({
        open: true,
        message: 'Error deleting vehicle: ' + error.response.data.message,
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

  if (showVehicleForm) {
    return (
      <VehicleForm
        vehicle={selectedVehicle}
        onSaveComplete={handleSaveComplete}
      />
    );
  }

  return (
    <div
      style={{
        height: '82vh',
        padding: 0,
        backgroundColor: '#F7F7F7',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        // paddingRight: '10px',
      }}
    >
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        gap={2}
        paddingRight= '10px'
      >
        {isStatusDropdown ? (
          <StatusDropdown
            value={selectedStatus === 'All' ? 'All' : statuses.find(s => s.status === selectedStatus)?.displayName || selectedStatus}
            onChange={(e) => {
              const statusObj = statuses.find(s => s.displayName === e.target.value || s.status === e.target.value);
              handleStatusClick(statusObj?.status || e.target.value);
            }}
            options={statuses.map(s => ({ ...s, status: s.displayName || s.status }))}
            sx={{ width: 'auto' }}
          />
        ) : (
          <StatusIndicators
            statuses={statuses.map(s => ({ ...s, status: s.displayName || s.status }))}
            selectedStatus={selectedStatus === 'All' ? 'All' : statuses.find(s => s.status === selectedStatus)?.displayName || selectedStatus}
            handleStatusClick={(displayName) => {
              const statusObj = statuses.find(s => s.displayName === displayName || s.status === displayName);
              handleStatusClick(statusObj?.status || displayName);
            }}
          />
        )}

        <Box display="flex" gap={2} alignItems="center">
          <Button
            variant="contained"
            color={isSynced ? 'error' : 'success'}
            sx={{ whiteSpace: 'nowrap', width: 'fit-content' }}
            endIcon={<SyncIcon />}
            onClick={handleSyncToggle}
          >
            {isSynced ? 'Unsync wialon' : 'Sync wialon'}
          </Button>

                     <Box flex={1} sx={{ minWidth: '300px', position: 'relative' }}>
             <GenericSearch
               onSearch={handleSearch}
               placeholder={`Search ${isSynced ? 'Wialon ' : ''}vehicles...`}
               isMobile={isMobile}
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
                 }}
               >
                 <CircularProgress size={16} />
               </Box>
             )}
           </Box>

          {/* Clear Filters Button */}
          {(searchQuery || selectedStatus !== 'All') && (
            <Button
              variant="outlined"
              onClick={clearAllFilters}
              size="small"
              sx={{ whiteSpace: 'nowrap' }}
            >
              Clear Filters
            </Button>
          )}

          <SplitButton
            label={t('vehicle')}
            onLabelClick={() => setShowVehicleForm(true)}
            onArrowClick={() => setModalOpen(true)}
          />
        </Box>
      </Box>

      {loading ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="100%"
        >
          <Typography variant="h6" color="textSecondary">
            {t('loading')}...
          </Typography>
        </Box>
             ) : vehicles.length === 0 ? (
         <Box
           display="flex"
           justifyContent="center"
           alignItems="center"
           height="100%"
           // padding={2}
         >
           <Typography variant="h6" color="textSecondary">
             {searchLoading && searchQuery.trim()
               ? 'Searching...'
               : searchQuery || selectedStatus !== 'All'
               ? 'No vehicles found matching your criteria'
               : t('noVehiclesFound')}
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
          {vehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              onDelete={openConfirmation}
              onUpdate={handleUpdate}
              onView={handleView} // Pass the view handler
            />
          ))}
        </Box>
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
          />
        </VehicleExcelModal>
      </ModalView>
    </div>
  );
};

export default VehiclePageV2;
