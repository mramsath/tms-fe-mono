import { useEffect, useState } from 'react';
import {
  getAllDrivers,
  deleteDriver,
  getAllWialonDrivers,
  createBulkDrivers,
} from '../../services/DriverService';
import {
  Box,
  Button,
  Typography,
  useMediaQuery,
  Grid,
  Divider,
  Chip,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import DriverCard from './DriverCard';
import DriverForm from './DriverFormV2';
import {
  ConfirmationDialog,
  GenericSearch,
  ModalView,
  PaginationComponent,
  SnackbarComponent,
  SnackbarComponentMUI,
  SplitButton,
  StatusIndicators,
} from '@tms/shared';
import SyncIcon from '@mui/icons-material/Sync';
import WialonCard from './WialonCard';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import EditIcon from '@mui/icons-material/Edit';
import DriverExcelModal from './DriverExcelModal';
import DriverExcelTable from './DriverExcelTable';
import * as XLSX from 'xlsx';
import { driverBulkValidationSchema } from '../../utils/driverValidation';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';



// Driver options for Excel dropdowns
const drivingLicenseTypes = [
  { label: "Learner's Permit", value: 'learners_permit' },
  { label: 'Motorcycle License', value: 'motorcycle' },
  { label: 'Light Motor Vehicle (LMV)', value: 'lmv' },
  { label: 'Heavy Motor Vehicle (HMV)', value: 'hmv' },
  { label: "Commercial Driver's License (CDL)", value: 'cdl' },
  { label: 'Passenger Vehicle License', value: 'passenger_vehicle' },
  { label: 'Tractor License', value: 'tractor' },
  { label: 'Bus Driver License', value: 'bus' },
  { label: 'Taxi Driver License', value: 'taxi' },
  { label: 'International Driving Permit (IDP)', value: 'idp' },
];

const genderList = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
];

const statusList = [
  { label: 'Active', value: true },
  { label: 'Inactive', value: false },
];

const eligibleVehicles = [
  { label: 'Sedan', value: 'sedan' },
  { label: 'SUV', value: 'suv' },
  { label: 'Hatchback', value: 'hatchback' },
  { label: 'Convertible', value: 'convertible' },
  { label: 'Coupe', value: 'coupe' },
  { label: 'Minivan', value: 'minivan' },
  { label: 'Pickup Truck', value: 'pickup_truck' },
  { label: 'Electric', value: 'electric' },
  { label: 'Hybrid', value: 'hybrid' },
  { label: 'Motorcycle', value: 'motorcycle' },
  { label: 'Van', value: 'van' },
  { label: 'Wagon', value: 'wagon' },
];

const healthConditions = [
  { label: 'Healthy', value: 'healthy' },
  { label: 'Unhealthy', value: 'unhealthy' },
];

const bloodGroups = [
  { label: 'A+', value: 'A+' },
  { label: 'A-', value: 'A-' },
  { label: 'B+', value: 'B+' },
  { label: 'B-', value: 'B-' },
  { label: 'AB+', value: 'AB+' },
  { label: 'AB-', value: 'AB-' },
  { label: 'O+', value: 'O+' },
  { label: 'O-', value: 'O-' },
];

const dummyStatuses = [
  { status: 'All', count: 10 },
  { status: 'Light Duty', count: 5 },
  { status: 'Medium Duty', count: 3 },
  { status: 'Heavy Duty', count: 2 },
];

const DriverPageV2 = () => {
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [wialonDrivers, setWialonDrivers] = useState([]);
  const [showNewDriverPage, setShowNewDriverPage] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [viewType, setViewType] = useState('grid');
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [driverToView, setDriverToView] = useState(null);

  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);
  const [tableData, setTableData] = useState(null);

  const isMobile = useMediaQuery('(max-width: 415px)');
  const { t } = useTranslation('driver');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const [isSynced, setIsSynced] = useState(false);

  // Generate Excel template with dropdowns
  const generateExcel = async () => {
    try {
      const workbook = new ExcelJS.Workbook();

      // Main sheet with required columns - matching API keys exactly
      const uploadSheet = workbook.addWorksheet('DriverUpload');
      uploadSheet.columns = [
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
        { header: 'secondaryPhoneNumber', key: 'secondaryPhoneNumber', width: 20 },
        { header: 'email', key: 'email', width: 25 },
        { header: 'address', key: 'address', width: 30 },
        { header: 'vehicleCategories', key: 'vehicleCategories', width: 30 },
        { header: 'hireDate', key: 'hireDate', width: 15 },
        { header: 'healthCondition', key: 'healthCondition', width: 20 },
        { header: 'active', key: 'active', width: 15 },
      ];

      // Style header with required fields highlighted in red
      const headerRow = uploadSheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
      
             // Define required fields for driver Excel - all fields are required
       const requiredFields = ['firstName', 'lastName', 'dateOfBirth', 'nationalId', 'gender', 'bloodGroup', 'licenseNumber', 'licenseValidity', 'licenseType', 'primaryPhoneNumber', 'secondaryPhoneNumber', 'email', 'address', 'vehicleCategories', 'hireDate', 'healthCondition', 'active'];
      
      // Apply styling to each header cell
      headerRow.eachCell((cell, colNumber) => {
        const columnKey = uploadSheet.columns[colNumber - 1]?.key;
        if (requiredFields.includes(columnKey)) {
          // Red background for required fields
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0000' } };
        } else {
          // Blue background for optional fields
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
        }
      });

      // Hidden reference sheets for dropdowns
      const genderSheet = workbook.addWorksheet('Gender');
      genderSheet.state = 'veryHidden';
      genderSheet.addRow(['Gender']);
      genderList.forEach((gender) => genderSheet.addRow([gender.value]));

      const bloodGroupSheet = workbook.addWorksheet('BloodGroups');
      bloodGroupSheet.state = 'veryHidden';
      bloodGroupSheet.addRow(['BloodGroup']);
      bloodGroups.forEach((bg) => bloodGroupSheet.addRow([bg.value]));

      const licenseTypeSheet = workbook.addWorksheet('LicenseTypes');
      licenseTypeSheet.state = 'veryHidden';
      licenseTypeSheet.addRow(['LicenseType']);
      drivingLicenseTypes.forEach((lt) => licenseTypeSheet.addRow([lt.value]));

      const vehicleCategorySheet = workbook.addWorksheet('VehicleCategories');
      vehicleCategorySheet.state = 'veryHidden';
      vehicleCategorySheet.addRow(['VehicleCategory']);
      eligibleVehicles.forEach((vc) => vehicleCategorySheet.addRow([vc.value]));

      const statusSheet = workbook.addWorksheet('Status');
      statusSheet.state = 'veryHidden';
      statusSheet.addRow(['Status']);
             statusList.forEach((s) => statusSheet.addRow([String(s.value)]));

      const healthConditionSheet = workbook.addWorksheet('HealthConditions');
      healthConditionSheet.state = 'veryHidden';
      healthConditionSheet.addRow(['HealthCondition']);
      healthConditions.forEach((hc) => healthConditionSheet.addRow([hc.value]));

      // Data validation for first 100 rows
      const rowCount = 100;
      const genderValues = genderList.map(g => g.value);
      const bloodGroupValues = bloodGroups.map(bg => bg.value);
      const licenseTypeValues = drivingLicenseTypes.map(lt => lt.value);
      const vehicleCategoryValues = eligibleVehicles.map(vc => vc.value);
             const statusValues = statusList.map(s => String(s.value));
      const healthConditionValues = healthConditions.map(hc => hc.value);

      for (let row = 2; row <= rowCount + 1; row++) {
        // Gender dropdown (column E)
        uploadSheet.getCell(`E${row}`).dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: [`"${genderValues.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid Gender',
          error: 'Please select a valid gender',
        };

        // Blood Group dropdown (column F)
        uploadSheet.getCell(`F${row}`).dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: [`"${bloodGroupValues.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid Blood Group',
          error: 'Please select a valid blood group',
        };

        // License Type dropdown (column I)
        uploadSheet.getCell(`I${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`"${licenseTypeValues.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid License Type',
          error: 'Please select a valid license type',
        };

        // Vehicle Categories dropdown (column N)
        uploadSheet.getCell(`N${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`"${vehicleCategoryValues.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid Vehicle Category',
          error: 'Please select a valid vehicle category',
        };

        // Active dropdown (column Q)
        uploadSheet.getCell(`Q${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`"${statusValues.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid Status',
          error: 'Please select a valid status',
        };

        // Health Condition dropdown (column P)
        uploadSheet.getCell(`P${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`"${healthConditionValues.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid Health Condition',
          error: 'Please select a valid health condition',
        };

        // Date fields - set as text format for flexible date input
        uploadSheet.getCell(`C${row}`).numFmt = '@'; // dateOfBirth
        uploadSheet.getCell(`H${row}`).numFmt = '@'; // licenseValidity
        uploadSheet.getCell(`O${row}`).numFmt = '@'; // hireDate
        
        // Phone number fields - set as text format to preserve leading zeros and formatting
        uploadSheet.getCell(`J${row}`).numFmt = '@'; // primaryPhoneNumber
        uploadSheet.getCell(`K${row}`).numFmt = '@'; // secondaryPhoneNumber
      }



      // Borders for readability
      uploadSheet.eachRow((row) => {
        row.eachCell((cell) => {
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' },
          };
        });
      });

      // Download
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), `Driver_Upload_Template_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (error) {
      console.error('Error generating Excel file:', error);
      setSnackbar({ open: true, message: 'Failed to generate Excel template', severity: 'error' });
    }
  };

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
  };

  const handleCancelClick = () => {
    setShowNewDriverPage(false);
    setSelectedDriver(null);
  };

  const handleUpdate = (driver) => {
    setSelectedDriver(driver);
    setShowNewDriverPage(true);
  };

  const fetchDrivers = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage - 1,
        size: pageSize,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      if (selectedStatus && selectedStatus !== 'All') {
        params.status = selectedStatus;
      }

      const response = await getAllDrivers(params);
      setDrivers(response.content);
      setTotalItems(response.totalElements);
    } catch (error) {
      console.error('Error fetching drivers:', error);
      setSnackbar({
        open: true,
        message: 'Error fetching drivers',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchWialonDrivers = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage - 1,
        size: pageSize,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      const response = await getAllWialonDrivers(params);
      if (response) {
        setSnackbar({
          open: true,
          message: t('messages.driverWialoanFetched'),
          severity: 'success',
        });
        if (currentPage === 1) {
          fetchDrivers();
        }
        setSearchQuery('');
        setCurrentPage(1);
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
    }
  };

  const handleSyncToggle = () => {
    fetchWialonDrivers();
  };

  useEffect(() => {
    fetchDrivers();
  }, [currentPage, pageSize]);

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (currentPage !== 1) {
        setCurrentPage(1);
      } else {
        fetchDrivers();
      }
    }, 500);

    return () => clearTimeout(delayedSearch);
  }, [searchQuery]);

  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    } else {
      fetchDrivers();
    }
  }, [selectedStatus]);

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
      fetchDrivers();
    } catch (error) {
      console.error('Error deleting driver:', error);
      setSnackbar({
        open: true,
        message: 'Error deleting driver',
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

  const handleCardClick = (driver) => {
    setSelectedDriver(driver);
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

  const handleDownloadTemplate = () => {
    try {
      generateExcel();
    } catch (error) {
      console.error('Error generating template:', error);
      setSnackbar({
        open: true,
        message: 'Error generating template. Please try again.',
        severity: 'error',
      });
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
        const dataRows = rows.slice(1).filter(row => row.some(cell => cell !== null && cell !== undefined && cell !== ''));
        let hasError = false;
        const failedRows = [];

        // Validate each row and attach errors
        const validatedRows = dataRows.map((row, rowIndex) => {
          const rowObj = {};
          Object.keys(driverBulkValidationSchema.fields).forEach((key) => {
            const idx = headers.findIndex(
              schemaKey => schemaKey.toLowerCase() === key.toLowerCase()
            );
            if (idx !== -1) {
              rowObj[key] = row[idx] || '';
            }
          });

          const errors = {};
          try {
            driverBulkValidationSchema.validateSync(rowObj, { abortEarly: false });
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
            `Some rows have validation errors. Please review. (Rows: ${failedRows
              .map((r) => r.rowNumber)
              .join(', ')})`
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

    if (file.name.endsWith('.csv')) {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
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
    headers.forEach((header, idx) => {
      const key = Object.keys(driverBulkValidationSchema.fields).find(
        schemaKey => schemaKey.toLowerCase() === header.toLowerCase()
      );
      if (key) {
        rowObj[key] = editRowData[idx] || '';
      }
    });

    const errors = {};
    try {
      driverBulkValidationSchema.validateSync(rowObj, { abortEarly: false });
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
        `Some rows have validation errors. Please review. (Rows: ${newFailedRows.join(
          ', '
        )})`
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
  };

  // Helper function to normalize values to their correct format
  const normalizeValue = (value, options) => {
    // Handle null, undefined, empty string, or falsy values (but allow false and 0)
    if (!value && value !== false && value !== 0) return value;
    
    // Convert to string for trimming and comparison
    const stringValue = String(value).trim();
    if (stringValue === '') return value;
    
    const validValues = options.map(option => option.value);
    const validLabels = options.map(option => option.label);
    
    // Check if value matches any valid label (case-insensitive)
    const matchingLabel = validLabels.find(label => 
      label.toLowerCase() === stringValue.toLowerCase()
    );
    
    if (matchingLabel) {
      // Find the corresponding value for this label
      const matchingOption = options.find(option => 
        option.label.toLowerCase() === stringValue.toLowerCase()
      );
      return matchingOption ? matchingOption.value : value;
    }
    
    // Check if value already matches a valid value (case-insensitive)
    const matchingValue = validValues.find(validValue => 
      String(validValue).toLowerCase() === stringValue.toLowerCase()
    );
    
    return matchingValue || value;
  };

  const handleSendToBackend = async () => {
    if (!tableData || tableData.length < 2) return;
    
    const headers = tableData[0];
    const jsonData = tableData.slice(1).map((row) => {
      const obj = {};
      headers.forEach((header, idx) => {
        const key = Object.keys(driverBulkValidationSchema.fields).find(
          schemaKey => schemaKey.toLowerCase() === header.toLowerCase()
        );
        if (key) {
          obj[key] = row[idx] || '';
        }
      });
      
      // Normalize predefined values to their correct format
      if (obj.gender) {
        obj.gender = normalizeValue(obj.gender, genderList);
      }
      if (obj.bloodGroup) {
        obj.bloodGroup = normalizeValue(obj.bloodGroup, bloodGroups);
      }
      if (obj.licenseType) {
        obj.licenseType = normalizeValue(obj.licenseType, drivingLicenseTypes);
      }
      if (obj.vehicleCategories) {
        const normalizedVehicleCategory = normalizeValue(obj.vehicleCategories, eligibleVehicles);
        // Convert string to array as required by API
        obj.vehicleCategories = [normalizedVehicleCategory];
      }
      if (obj.active !== undefined && obj.active !== null && obj.active !== '') {
        const normalizedStatus = normalizeValue(obj.active, statusList);
        // Convert string 'true'/'false' to boolean
        if (normalizedStatus === 'true') {
          obj.active = true;
        } else if (normalizedStatus === 'false') {
          obj.active = false;
        } else {
          obj.active = normalizedStatus;
        }
      }
      if (obj.healthCondition) {
        obj.healthCondition = normalizeValue(obj.healthCondition, healthConditions);
      }
      
      return obj;
    });

    try {
      const res = await createBulkDrivers(jsonData);
      if (res && !res.error) {
        setSnackbar({
          open: true,
          message: 'Drivers created successfully!',
          severity: 'success',
        });
        fetchDrivers();
        handleModalClose();
      } else {
        setSnackbar({
          open: true,
          message: res?.message || 'Bulk driver creation failed.',
          severity: 'error',
        });
      }
    } catch (error) {
      let message = 'Bulk driver creation failed.';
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

  if (showNewDriverPage) {
    return (
      <DriverForm
        getAllDriversData={fetchDrivers}
        selectedDriver={selectedDriver}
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
      }}
    >
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        gap={2}
      >
        <StatusIndicators
          statuses={dummyStatuses}
          selectedStatus={selectedStatus}
          handleStatusClick={handleStatusClick}
        />

        <Box
          display="flex"
          gap={2}
          flexDirection={{ sm: 'column', md: 'row', xs: 'column' }}
        >
          <Button
            variant="contained"
            color={isSynced ? 'error' : 'success'}
            sx={{ whiteSpace: 'nowrap', width: 'fit-content' }}
            endIcon={<SyncIcon />}
            onClick={handleSyncToggle}
          >
            {isSynced ? 'Unsync wialon' : 'Sync wialon'}
          </Button>

          <GenericSearch
            onSearch={handleSearch}
            placeholder={`Search ${isSynced ? 'Wialon ' : ''}drivers...`}
            isMobile={isMobile}
            value={searchQuery}
          />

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
            label={t('addDriver')}
            onLabelClick={() => setShowNewDriverPage(true)}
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
      ) : drivers.length === 0 ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="100%"
          padding={2}
        >
          <Typography variant="h6" color="textSecondary">
            {searchQuery || selectedStatus !== 'All'
              ? 'No drivers found matching your criteria'
              : t('noDriversFound')}
          </Typography>
        </Box>
      ) : (
        <Box
          display="flex"
          flexWrap="wrap"
          gap={2}
          overflow={'auto'}
          padding={2}
          flex={1}
        >
          {drivers.map((driver) => (
            <DriverCard
              key={driver.id}
              driver={driver}
              onDelete={openConfirmation}
              onUpdate={handleUpdate}
              onView={handleView}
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
        message="Do you really want to delete this driver?"
        header="Delete Confirmation"
      />

      <ModalView
        open={modalOpen}
        onClose={handleModalClose}
        maxWidth={tableData ? 'md' : 'sm'}
      >
        <DriverExcelModal
          handleDownloadTemplate={handleDownloadTemplate}
          handleFileUpload={handleFileUpload}
          uploadStatus={uploadStatus}
          uploadMessage={uploadMessage}
          uploading={uploading}
          tableData={tableData}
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
          />
        </DriverExcelModal>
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
                    src={driverToView.imageUrl}
                    alt="Driver"
                    style={{
                      width: 120,
                      height: 120,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid #1976d2',
                      backgroundColor: '#fff',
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
                    Vehicle Categories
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
    </div>
  );
};

export default DriverPageV2;
