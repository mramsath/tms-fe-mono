
import React, { useRef, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar } from 'primereact/calendar';
import TransportOrderPage from './TransportOrderPageV2';
// import TransportJobPage from '../TransportJob/TransportJobPage';
import OrderForm from './OrderForm';
// import JobForm from '../TransportJob/JobForm';
import {
  deleteTransportOrder,
  getAllCustomers,
  getAllDrivers,
  getAllTransportOrders,
  getAllVehicles,
  getAllTransportOrderData,
  getOrderStatusCount,
  searchTransportOrder,
  createBulkTransportOrders,
} from '../../../services/TransportOrderService';
import {
  deleteTransportJob,
  getAllTransportJobs,
} from '../../../services/TransportJobService';
import { getCategoryProductMasterData } from '../../../services/CategoryService';
import { getAllPackages } from '../../../services/packageService';
import { Box, Button, useMediaQuery } from '@mui/material';
import {
  ConfirmationDialog,
  GenericSearch,
  ModalView,
  PaginationComponent,
  SnackbarComponentMUI,
  SplitButton,
  StatusDropdown,
  StatusIndicators,
} from '@tms/shared';
import dayjs from 'dayjs';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Stack,
  Switch,
  FormControlLabel,
  CircularProgress,
} from '@mui/material';
import OrderExcelModal from './OrderExcelModal';
import OrderExcelTable from './OrderExcelTable';
import * as XLSX from 'xlsx';
import * as Yup from 'yup';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { validationSchema } from './OrderForm';

// No fallback branch data - only use branches from backend

// Excel upload validation schema
const excelValidationSchema = Yup.object({
  branchName: Yup.string().required('Branch name is required'),
  categoryName: Yup.string().optional(),
  productName: Yup.string().optional(),
  uomName: Yup.string().optional(),
  packageType: Yup.string().optional(),
  packageQty: Yup.number()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .positive('Package quantity must be positive')
    .optional(),
  totalItemQty: Yup.number()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .positive('Total item quantity must be positive')
    .optional(),
  deliveryDateFrom: Yup.date()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .required('Delivery date from is required'),
  deliveryDateTo: Yup.date()
    .transform((value, originalValue) => {
      // If empty string or null/undefined, return undefined (optional)
      if (originalValue === '' || originalValue === null || originalValue === undefined) {
        return undefined;
      }
      return value;
    })
    .required('Delivery date to is required'),
});

const SEARCH_FIELDS = [
  { label: 'Order ID', value: 'id' },
  { label: 'Customer Name', value: 'customerName' },
  { label: 'Branch Name', value: 'branchName' },
  // Add more fields as needed
];

const TransportOrderAllTabs = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedOrders, setSelectedOrders] = useState([]);

  const [transportOrders, setTransportOrders] = useState([]);
  const [transportJobs, setTransportJobs] = useState([]);
  const [orderStatuses, setOrderStatuses] = useState([
    { status: 'All', displayName: 'All', count: 0 }
  ]);
  const [jobStatuses, setJobStatuses] = useState([]);
  const [orderCountByStatus, setOrderCountByStatus] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const [dateRange, setDateRange] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [totalJobItems, setTotalJobItems] = useState(0);
  const [jobCurrentPage, setJobCurrentPage] = useState(1);
  const [jobPageSize, setJobPageSize] = useState(10);

  const { t } = useTranslation('transportOrder');
  const isMobile = useMediaQuery('(max-width: 885px)');
  const isStatusDropdown = useMediaQuery('(max-width: 1550px)');
  const [dropdownValue, setDropdownValue] = useState(selectedStatus);
  const [loading, setLoading] = useState(false); // Add loading state
  const [searchLoading, setSearchLoading] = useState(false); // Add search-specific loading state
  const [showFieldDialog, setShowFieldDialog] = useState(false);
  const [enabledFields, setEnabledFields] = useState(
    SEARCH_FIELDS.map((f) => f.value)
  ); // All enabled by default
  const [groupBy, setGroupBy] = useState(''); // State for group by option
  const [modalOpen, setModalOpen] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [defaultCustomerId, setDefaultCustomerId] = useState(null);
  const [masterData, setMasterData] = useState([]); // Store the master data from API
  const [branchData, setBranchData] = useState([]); // Store branch data from customers
  const [packageData, setPackageData] = useState([]); // Store package data from API
  
  // Function to get statuses with counts
  const getStatusesWithCounts = () => {
    const statusesWithCounts = [
      { status: 'All', displayName: 'All' }
    ];
    
    // Update counts for each status type
    orderCountByStatus.forEach(countItem => {
      const statusIndex = statusesWithCounts.findIndex(s => s.status === countItem.status);
      if (statusIndex !== -1) {
        statusesWithCounts[statusIndex] = {
          ...statusesWithCounts[statusIndex],
          count: countItem.count
        };
      } else {
        // Add new status if not exists
        statusesWithCounts.push({
          status: countItem.status,
          displayName: countItem.status === 'PENDING' ? 'Pending' : 
                      countItem.status === 'IN_PROGRESS' ? 'In Progress' :
                      countItem.status === 'COMPLETED' ? 'Completed' :
                      countItem.status === 'CANCELLED' ? 'Cancelled' : countItem.status,
          count: countItem.count
        });
      }
    });
    
    // Calculate total count for "All" status
    const totalCount = orderCountByStatus.reduce((sum, item) => sum + item.count, 0);
    const allStatusIndex = statusesWithCounts.findIndex(s => s.status === 'All');
    if (allStatusIndex !== -1) {
      statusesWithCounts[allStatusIndex] = {
        ...statusesWithCounts[allStatusIndex],
        count: totalCount
      };
    }
    
    return statusesWithCounts;
  };
  const calendarRef = useRef(null);

  // 🔹 Function: fetch customers and extract branches
  const fetchCustomers = async () => {
    try {
      const response = await getAllCustomers({ page: 0, size: 1000 });
      const customersList = response.content || [];
      setCustomers(customersList);
      
      // Set the first customer as default
      if (customersList.length > 0) {
        setDefaultCustomerId(customersList[0].id);
      }
      
      // Extract branch data from all customers with proper validation
      const allBranches = [];
      customersList.forEach(customer => {
        if (customer.branchLocations && Array.isArray(customer.branchLocations)) {
          customer.branchLocations.forEach(branch => {
            // Validate branch data before adding
            if (branch && branch.id && branch.branchName && 
                typeof branch.id === 'number' && 
                typeof branch.branchName === 'string' && 
                branch.branchName.trim() !== '') {
              allBranches.push({
                id: branch.id,
                branchName: branch.branchName.trim()
              });
            }
          });
        }
      });
      
      // Remove duplicates based on branch ID
      const uniqueBranches = allBranches.filter((branch, index, self) => 
        index === self.findIndex(b => b.id === branch.id)
      );
      
      // Only use branches from API - no fallback
      if (uniqueBranches.length > 0) {
        setBranchData(uniqueBranches);
        console.log('Using branches from API:', uniqueBranches);
      } else {
        setBranchData([]);
        console.log('No valid branches from API');
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      // Set default customer ID if fetch fails, but no fallback branches
      setDefaultCustomerId(59);
      setBranchData([]);
    }
  };

  // 🔹 Function: fetch master data
  const fetchMasterData = async () => {
    try {
      const data = await getCategoryProductMasterData();
      setMasterData(data);
      console.log('Fetched master data:', data);
    } catch (error) {
      console.error('Error fetching master data:', error);
      // Fallback to empty array if API fails
      setMasterData([]);
    }
  };

  // 🔹 Function: fetch package data
  const fetchPackageData = async () => {
    try {
      const response = await getAllPackages({ page: 0, size: 1000 });
      const packages = response.content || [];
      setPackageData(packages);
      console.log('Fetched package data:', packages);
    } catch (error) {
      console.error('Error fetching package data:', error);
      // Fallback to empty array if API fails
      setPackageData([]);
    }
  };

  // 🔹 States
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // success | error
  const [uploadMessage, setUploadMessage] = useState('');
  const [tableData, setTableData] = useState(null);
  const [previewData, setPreviewData] = useState(null); // Array of rows
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);

  // 🔹 Function: download template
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

  const generateExcel = async () => {
    try {
      const workbook = new ExcelJS.Workbook();

             // Main sheet with required columns only
       const uploadSheet = workbook.addWorksheet('OrderUpload');
       uploadSheet.columns = [
        { header: 'branchName', key: 'branchName', width: 25 },
        { header: 'categoryName', key: 'categoryName', width: 20 },
        { header: 'productName', key: 'productName', width: 25 },
        { header: 'uomName', key: 'uomName', width: 22 },
        { header: 'packageType', key: 'packageType', width: 20 },
        { header: 'packageQty', key: 'packageQty', width: 15 },
        { header: 'totalItemQty', key: 'totalItemQty', width: 15 },
        { header: 'deliveryDateFrom', key: 'deliveryDateFrom', width: 20 },
        { header: 'deliveryDateTo', key: 'deliveryDateTo', width: 20 }
      ];

      // Style header with required fields highlighted in red
      const headerRow = uploadSheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
      
             // Define required fields (only these three are required)
       const requiredFields = ['branchName', 'deliveryDateFrom', 'deliveryDateTo'];
      
      // Apply styling to each header cell
      headerRow.eachCell((cell, colNumber) => {
        const columnKey = uploadSheet.columns[colNumber - 1]?.key;
        if (requiredFields.includes(columnKey)) {
          // Red background for required fields
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0000' } };
        } else {
          // Blue background for optional fields (if any)
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
        }
      });

       // Hidden reference sheets
       const branchesSheet = workbook.addWorksheet('Branches');
       branchesSheet.state = 'veryHidden';
       branchesSheet.addRow(['BranchName']);
       
       // Use current branch data, ensuring proper formatting
       
       const currentBranchData = branchData || [];
       // Add all available branch rows (no limit)
       const branchesToAdd = currentBranchData;
       
       
       branchesToAdd.forEach((branch) => {
         if (branch && branch.branchName && typeof branch.branchName === 'string') {
           branchesSheet.addRow([branch.branchName.trim()]);
         }
       });

             const categoriesSheet = workbook.addWorksheet('Categories');
       categoriesSheet.state = 'veryHidden';
       categoriesSheet.addRow(['CategoryID', 'CategoryName']);
      if (masterData && masterData.length > 0) {
        masterData.forEach((cat) => categoriesSheet.addRow([cat.categoryId, cat.categoryName]));
      }

       const productsSheet = workbook.addWorksheet('Products');
       productsSheet.state = 'veryHidden';
       productsSheet.addRow(['CategoryID', 'CategoryName', 'ProductID', 'ProductName']);
      if (masterData && masterData.length > 0) {
        masterData.forEach((cat) => {
          cat.productLiteDTOS.forEach((prod) => {
            productsSheet.addRow([cat.categoryId, cat.categoryName, prod.id, prod.name]);
         });
       });
      }

       const uomsSheet = workbook.addWorksheet('UOMs');
       uomsSheet.state = 'veryHidden';
       uomsSheet.addRow(['ProductID', 'ProductName', 'UOMID', 'UOMName']);
      if (masterData && masterData.length > 0) {
        masterData.forEach((cat) => {
          cat.productLiteDTOS.forEach((prod) => {
            prod.uomData.forEach((uom) => uomsSheet.addRow([prod.id, prod.name, uom.id, uom.uomName]));
         });
       });
      }

               // Package Types sheet
        const packageTypesSheet = workbook.addWorksheet('PackageTypes');
        packageTypesSheet.state = 'veryHidden';
        packageTypesSheet.addRow(['PackageType']);
        
        // Use package data from backend, ensuring proper formatting
        const currentPackageData = packageData || [];
        const packageTypes = currentPackageData.length > 0 ? 
          [...new Set(currentPackageData.map(pkg => pkg.type).filter(type => type && typeof type === 'string' && type.trim() !== ''))] : 
          ['Box', 'Pallet', 'Container', 'Bag', 'Crate', 'Barrel', 'Drum', 'Bundle']; // Fallback to default types
        
        packageTypes.forEach((type) => packageTypesSheet.addRow([type]));

                                         // Data validation for first N rows
       const rowCount = 50; // allow up to 50 rows (more reasonable)
       const categoryNames = masterData && masterData.length > 0 ? masterData.map((c) => c.categoryName) : [];
       
              // Ensure branch names are properly formatted for Excel dropdown - use all available branches
       const branchNames = currentBranchData.length > 0 ? 
         currentBranchData.map(branch => branch.branchName).filter(name => name && typeof name === 'string' && name.trim() !== '').map(name => name.trim()) : 
         [];
       
       for (let row = 2; row <= rowCount + 1; row++) {
                 // Branch dropdown (from backend) - dynamic reference to hidden sheet
         if (branchNames.length > 0) {
         uploadSheet.getCell(`A${row}`).dataValidation = {
           type: 'list',
           allowBlank: false,
             formulae: ['=OFFSET(Branches!$A$2,0,0,COUNTA(Branches!$A:$A)-1,1)'],
           showErrorMessage: true,
           errorTitle: 'Invalid Branch',
           error: 'Please select a valid branch',
         };
         } else {
           // If no branches available, show a warning in the cell
           uploadSheet.getCell(`A${row}`).value = 'No branches available';
           uploadSheet.getCell(`A${row}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF00' } }; // Yellow background
         }

        // Category Name dropdown (static list)
         if (categoryNames.length > 0) {
        uploadSheet.getCell(`B${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`"${categoryNames.join(',')}"`],
          showErrorMessage: true,
          errorTitle: 'Invalid Category',
          error: 'Please select a valid category',
        };
         }

        // Product Name dropdown, dependent on Category Name
        const productFormula = `=OFFSET(Products!$D$2,MATCH(B${row},Products!$B$2:$B$1000,0)-1,0,COUNTIF(Products!$B$2:$B$1000,B${row}),1)`;
        uploadSheet.getCell(`C${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [productFormula],
          showErrorMessage: true,
          errorTitle: 'Invalid Product',
          error: 'Please select a valid product for the chosen category',
        };

        // UOM Name dropdown, dependent on Product Name
        const uomFormula = `=OFFSET(UOMs!$D$2,MATCH(C${row},UOMs!$B$2:$B$1000,0)-1,0,COUNTIF(UOMs!$B$2:$B$1000,C${row}),1)`;
        uploadSheet.getCell(`D${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [uomFormula],
          showErrorMessage: true,
          errorTitle: 'Invalid UOM',
          error: 'Please select a valid unit of measure for the chosen product',
        };

        // Package Type dropdown
        uploadSheet.getCell(`E${row}`).dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: ['=OFFSET(PackageTypes!$A$2,0,0,COUNTA(PackageTypes!$A:$A)-1,1)'],
          showErrorMessage: true,
          errorTitle: 'Invalid Package Type',
          error: 'Please select a valid package type',
        };

        // Quantity fields - set as number format
        uploadSheet.getCell(`F${row}`).numFmt = '0'; // packageQty
        uploadSheet.getCell(`G${row}`).numFmt = '0'; // totalItemQty
        
        // Date fields - set as text format for flexible date input
        uploadSheet.getCell(`H${row}`).numFmt = '@'; // deliveryDateFrom
        uploadSheet.getCell(`I${row}`).numFmt = '@'; // deliveryDateTo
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
      saveAs(new Blob([buffer]), `Order_Upload_Template_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (error) {
      console.error('Error generating Excel file:', error);
      setSnackbar({ open: true, message: 'Failed to generate Excel template', severity: 'error' });
    }
  };

  // 🔹 Function: handle file upload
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
        
        // Filter out completely empty rows BEFORE validation
        const nonEmptyRows = dataRows.filter(row => 
          row.some(cell => cell && cell.toString().trim() !== '')
        );
        
        console.log('Uploaded data:', {
          totalRows: dataRows.length,
          nonEmptyRows: nonEmptyRows.length,
          headers: headers,
          sampleRow: nonEmptyRows[0]
        });
        
        let hasError = false;
        const failedRows = []; // Track error rows here

                          // Enhanced validation with name-to-ID conversion
         const validatedRows = await Promise.all(
           nonEmptyRows.map(async (row, rowIndex) => {
             const rowObj = {};
             Object.keys(excelValidationSchema.fields).forEach((key) => {
                 // Find exact header match
               const idx = headers.findIndex(
                 (h) => h.toLowerCase() === key.toLowerCase()
               );
               rowObj[key] = idx !== -1 ? row[idx] : '';
             });
             
             const errors = {};
             const warnings = {};
             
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

             // Basic validation
             try {
               await excelValidationSchema.validate(cleanRowObj, { abortEarly: false });
             } catch (err) {
               hasError = true;
               if (err.inner) {
                 err.inner.forEach((e) => {
                   errors[e.path] = e.message;
                 });
               }
             }

                          // Enhanced name-to-ID validation
             if (cleanRowObj.branchName && !errors.branchName) {
                const branchId = getBranchIdByName(cleanRowObj.branchName);
                if (!branchId) {
                  const currentBranchData = branchData || [];
                  errors.branchName = `Invalid branch name "${cleanRowObj.branchName}". Valid branches: ${currentBranchData.map(b => b.branchName).join(', ')}`;
                  hasError = true;
                }
              }

             if (cleanRowObj.categoryName && !errors.categoryName) {
               const categoryId = getCategoryIdByName(cleanRowObj.categoryName);
               if (!categoryId) {
                 errors.categoryName = `Invalid category name "${cleanRowObj.categoryName}". Valid categories: ${masterData.map(c => c.categoryName).join(', ')}`;
                 hasError = true;
               }
             }

             if (cleanRowObj.productName && !errors.productName) {
               const productId = getProductIdByName(cleanRowObj.productName);
               if (!productId) {
                 const validProducts = masterData
                   .flatMap(cat => cat.productLiteDTOS)
                   .map(prod => prod.name);
                 errors.productName = `Invalid product name "${cleanRowObj.productName}". Valid products: ${validProducts.join(', ')}`;
                 hasError = true;
               } else if (cleanRowObj.categoryName) {
                 // Check if product belongs to the specified category
                 const category = masterData.find(cat => 
                   cat.categoryName.toLowerCase().trim() === cleanRowObj.categoryName.toLowerCase().trim()
                 );
                 if (category && !category.productLiteDTOS.find(prod => prod.id === productId)) {
                   warnings.productName = `Product "${cleanRowObj.productName}" does not belong to category "${cleanRowObj.categoryName}"`;
                 }
               }
             }

             if (cleanRowObj.uomName && !errors.uomName) {
               const uomId = getUomIdByName(cleanRowObj.uomName, cleanRowObj.productName);
               if (!uomId) {
                 const validUoms = masterData
                   .flatMap(cat => cat.productLiteDTOS)
                   .flatMap(prod => prod.uomData)
                   .map(uom => uom.uomName);
                 errors.uomName = `Invalid UOM name "${cleanRowObj.uomName}". Valid UOMs: ${validUoms.join(', ')}`;
                 hasError = true;
               } else if (cleanRowObj.productName) {
                 // Check if UOM belongs to the specified product
                 for (const category of masterData) {
                   const product = category.productLiteDTOS.find(prod => 
                     prod.name.toLowerCase().trim() === cleanRowObj.productName.toLowerCase().trim()
                   );
                   if (product && !product.uomData.find(uom => uom.id === uomId)) {
                     warnings.uomName = `UOM "${cleanRowObj.uomName}" does not belong to product "${cleanRowObj.productName}"`;
                     break;
                   }
                 }
               }
             }

             // Quantity validation
             if (cleanRowObj.packageQty !== undefined && cleanRowObj.packageQty !== null && cleanRowObj.packageQty !== '') {
               const packageQty = Number(cleanRowObj.packageQty);
               if (isNaN(packageQty) || packageQty <= 0) {
                 errors.packageQty = 'Package quantity must be a positive number';
                 hasError = true;
               }
             }

             if (cleanRowObj.totalItemQty !== undefined && cleanRowObj.totalItemQty !== null && cleanRowObj.totalItemQty !== '') {
               const totalItemQty = Number(cleanRowObj.totalItemQty);
               if (isNaN(totalItemQty) || totalItemQty <= 0) {
                 errors.totalItemQty = 'Total item quantity must be a positive number';
                 hasError = true;
               }
             }

             // Date validation - only validate if both dates are provided
             if (cleanRowObj.deliveryDateFrom && cleanRowObj.deliveryDateTo && 
                 cleanRowObj.deliveryDateFrom.trim() !== '' && cleanRowObj.deliveryDateTo.trim() !== '') {
               const fromDate = new Date(cleanRowObj.deliveryDateFrom);
               const toDate = new Date(cleanRowObj.deliveryDateTo);
               
               if (isNaN(fromDate.getTime())) {
                 errors.deliveryDateFrom = 'Invalid date format. Use YYYY-MM-DD';
                 hasError = true;
               }
               
               if (isNaN(toDate.getTime())) {
                 errors.deliveryDateTo = 'Invalid date format. Use YYYY-MM-DD';
                 hasError = true;
               }
               
               if (!isNaN(fromDate.getTime()) && !isNaN(toDate.getTime()) && fromDate > toDate) {
                 errors.deliveryDateTo = 'End date must be after start date';
                 hasError = true;
               }
             }

             // Push only rows that actually have errors; update global flag accordingly
             if (Object.keys(errors).length > 0) {
               failedRows.push({
                 rowNumber: rowIndex + 2,
                 data: rowObj,
                 errors,
                 warnings,
               });
               hasError = true;
             }

                           // Return row with errors and warnings in the correct positions
              // The row should have: [data fields..., errors object, warnings object]
              // Create a new array with the correct data fields first, then errors and warnings
              const resultRow = [];
              
              // Add data fields in the correct order based on the original row
              headers.forEach((header, idx) => {
                // Use the original row value at the correct index
                resultRow.push(row[idx] || '');
              });
              
              // Add errors and warnings at the end
              resultRow.push(errors);
              resultRow.push(warnings);
              
              return resultRow;
           })
         );

        const previewWithErrors = [headers, ...validatedRows];
        console.log({ previewWithErrors });

        if (failedRows.length > 0) {
          console.error('Validation failed for rows:', failedRows);
        }
        
        setPreviewData(previewWithErrors);
        setTableData([headers, ...nonEmptyRows]); // Keep tableData as original data without errors
        setUploading(false);

                 if (hasError) {
           setUploadStatus('error');
           setUploadMessage(
             `Validation errors found in ${failedRows.length} data row(s). Please review the highlighted errors below.`
           );
         } else {
           setUploadStatus('success');
           setUploadMessage(`Bulk upload successful! ${nonEmptyRows.length} data row(s) found and validated. All fields are correct.`);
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

     // Check if row has any data (not all empty)
     const hasData = Object.values(rowObj).some(value => value && value.toString().trim() !== '');
     
     const errors = {};
     const warnings = {};
     
           if (hasData) {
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

        // Basic validation
        try {
          await excelValidationSchema.validate(cleanRowObj, { abortEarly: false });
        } catch (err) {
          if (err.inner) {
            err.inner.forEach((e) => {
              errors[e.path] = e.message;
            });
          }
        }

               // Enhanced name-to-ID validation
                if (cleanRowObj.branchName && !errors.branchName) {
          const branchId = getBranchIdByName(cleanRowObj.branchName);
          if (!branchId) {
            const currentBranchData = branchData || [];
            errors.branchName = `Invalid branch name "${cleanRowObj.branchName}". Valid branches: ${currentBranchData.map(b => b.branchName).join(', ')}`;
          }
        }

       if (cleanRowObj.categoryName && !errors.categoryName) {
         const categoryId = getCategoryIdByName(cleanRowObj.categoryName);
         if (!categoryId) {
           errors.categoryName = `Invalid category name "${cleanRowObj.categoryName}". Valid categories: ${masterData.map(c => c.categoryName).join(', ')}`;
         }
       }

       if (cleanRowObj.productName && !errors.productName) {
         const productId = getProductIdByName(cleanRowObj.productName);
         if (!productId) {
           const validProducts = masterData
             .flatMap(cat => cat.productLiteDTOS)
             .map(prod => prod.name);
           errors.productName = `Invalid product name "${cleanRowObj.productName}". Valid products: ${validProducts.join(', ')}`;
         } else if (cleanRowObj.categoryName) {
           // Check if product belongs to the specified category
           const category = masterData.find(cat => 
             cat.categoryName.toLowerCase().trim() === cleanRowObj.categoryName.toLowerCase().trim()
           );
           if (category && !category.productLiteDTOS.find(prod => prod.id === productId)) {
             warnings.productName = `Product "${cleanRowObj.productName}" does not belong to category "${cleanRowObj.categoryName}"`;
           }
         }
       }

       if (cleanRowObj.uomName && !errors.uomName) {
         const uomId = getUomIdByName(cleanRowObj.uomName, cleanRowObj.productName);
         if (!uomId) {
           const validUoms = masterData
             .flatMap(cat => cat.productLiteDTOS)
             .flatMap(prod => prod.uomData)
             .map(uom => uom.uomName);
           errors.uomName = `Invalid UOM name "${cleanRowObj.uomName}". Valid UOMs: ${validUoms.join(', ')}`;
         } else if (cleanRowObj.productName) {
           // Check if UOM belongs to the specified product
           for (const category of masterData) {
             const product = category.productLiteDTOS.find(prod => 
               prod.name.toLowerCase().trim() === cleanRowObj.productName.toLowerCase().trim()
             );
             if (product && !product.uomData.find(uom => uom.id === uomId)) {
               warnings.uomName = `UOM "${cleanRowObj.uomName}" does not belong to product "${cleanRowObj.productName}"`;
               break;
             }
           }
         }
       }

       // Quantity validation
       if (cleanRowObj.packageQty !== undefined && cleanRowObj.packageQty !== null && cleanRowObj.packageQty !== '') {
         const packageQty = Number(cleanRowObj.packageQty);
         if (isNaN(packageQty) || packageQty <= 0) {
           errors.packageQty = 'Package quantity must be a positive number';
         }
       }

       if (cleanRowObj.totalItemQty !== undefined && cleanRowObj.totalItemQty !== null && cleanRowObj.totalItemQty !== '') {
         const totalItemQty = Number(cleanRowObj.totalItemQty);
         if (isNaN(totalItemQty) || totalItemQty <= 0) {
           errors.totalItemQty = 'Total item quantity must be a positive number';
         }
       }

       // Date validation - only validate if both dates are provided
       if (cleanRowObj.deliveryDateFrom && cleanRowObj.deliveryDateTo && 
           cleanRowObj.deliveryDateFrom.trim() !== '' && cleanRowObj.deliveryDateTo.trim() !== '') {
         const fromDate = new Date(cleanRowObj.deliveryDateFrom);
         const toDate = new Date(cleanRowObj.deliveryDateTo);
         
         if (isNaN(fromDate.getTime())) {
           errors.deliveryDateFrom = 'Invalid date format. Use YYYY-MM-DD';
         }
         
         if (isNaN(toDate.getTime())) {
           errors.deliveryDateTo = 'Invalid date format. Use YYYY-MM-DD';
         }
         
         if (!isNaN(fromDate.getTime()) && !isNaN(toDate.getTime()) && fromDate > toDate) {
           errors.deliveryDateTo = 'End date must be after start date';
         }
       }
     }

    // Update previewData with new errors and warnings for this row
    const updatedPreviewData = previewData.map((row, idx) => {
      if (idx === rowIdx + 1) {
        // Ensure we only include the data fields, not the error objects
        return [...editRowData, errors, warnings];
      }
      return row;
    });

    setPreviewData(updatedPreviewData);
    // Update tableData to reflect the edited row
    const updatedTableData = tableData.map((row, idx) => {
      if (idx === rowIdx + 1) {
        return editRowData;
      }
      return row;
    });
    setTableData(updatedTableData);

    // Recalculate failed rows after save
    const newFailedRows = updatedPreviewData
      .slice(1)
      .reduce((acc, row, index) => {
        const rowErrors = row[row.length - 2]; // errors are at second-to-last position
        if (rowErrors && Object.keys(rowErrors).length > 0) {
          acc.push(index + 2); // Excel row number (adjusted for filtered data)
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
    
    // Update tableData to remove the corresponding row
    const updatedTableData = tableData.filter(
      (_, idx) => idx !== rowIdx + 1
    );
    setTableData(updatedTableData);

    // Revalidate remaining data after row deletion
    setTimeout(() => {
      revalidateRemainingData(updatedPreviewData);
    }, 100);
  };

  // Function to revalidate remaining data after row deletion
  const revalidateRemainingData = async (dataToValidate) => {
    if (!dataToValidate || dataToValidate.length < 2) {
      // No data to validate, set success status
      setUploadStatus('success');
      setUploadMessage('All data is valid.');
      return;
    }

    const headers = dataToValidate[0];
    const dataRows = dataToValidate.slice(1);
    
    let hasError = false;
    const failedRows = [];

    // Validate each remaining row
    const validatedRows = await Promise.all(
      dataRows.map(async (row, rowIndex) => {
        const rowObj = {};
        Object.keys(excelValidationSchema.fields).forEach((key) => {
          const idx = headers.findIndex(
            (h) => h.toLowerCase() === key.toLowerCase()
          );
          rowObj[key] = idx !== -1 ? row[idx] : '';
        });
        
        const errors = {};
        const warnings = {};
        
        // Clean the data before validation
        const cleanRowObj = {};
        Object.keys(rowObj).forEach(key => {
          const value = rowObj[key];
          if (value === '' || value === null || value === undefined) {
            cleanRowObj[key] = undefined;
          } else {
            cleanRowObj[key] = value;
          }
        });

        // Basic validation
        try {
          await excelValidationSchema.validate(cleanRowObj, { abortEarly: false });
        } catch (err) {
          hasError = true;
          if (err.inner) {
            err.inner.forEach((e) => {
              errors[e.path] = e.message;
            });
          }
        }

        // Enhanced name-to-ID validation
        if (cleanRowObj.branchName && !errors.branchName) {
          const branchId = getBranchIdByName(cleanRowObj.branchName);
          if (!branchId) {
            const currentBranchData = branchData || [];
            errors.branchName = `Invalid branch name "${cleanRowObj.branchName}". Valid branches: ${currentBranchData.map(b => b.branchName).join(', ')}`;
            hasError = true;
          }
        }

        if (cleanRowObj.categoryName && !errors.categoryName) {
          const categoryId = getCategoryIdByName(cleanRowObj.categoryName);
          if (!categoryId) {
            errors.categoryName = `Invalid category name "${cleanRowObj.categoryName}". Valid categories: ${masterData.map(c => c.categoryName).join(', ')}`;
            hasError = true;
          }
        }

        if (cleanRowObj.productName && !errors.productName) {
          const productId = getProductIdByName(cleanRowObj.productName);
          if (!productId) {
            const validProducts = masterData
              .flatMap(cat => cat.productLiteDTOS)
              .map(prod => prod.name);
            errors.productName = `Invalid product name "${cleanRowObj.productName}". Valid products: ${validProducts.join(', ')}`;
            hasError = true;
          } else if (cleanRowObj.categoryName) {
            const category = masterData.find(cat => 
              cat.categoryName.toLowerCase().trim() === cleanRowObj.categoryName.toLowerCase().trim()
            );
            if (category && !category.productLiteDTOS.find(prod => prod.id === productId)) {
              warnings.productName = `Product "${cleanRowObj.productName}" does not belong to category "${cleanRowObj.categoryName}"`;
            }
          }
        }

        if (cleanRowObj.uomName && !errors.uomName) {
          const uomId = getUomIdByName(cleanRowObj.uomName, cleanRowObj.productName);
          if (!uomId) {
            const validUoms = masterData
              .flatMap(cat => cat.productLiteDTOS)
              .flatMap(prod => prod.uomData)
              .map(uom => uom.uomName);
            errors.uomName = `Invalid UOM name "${cleanRowObj.uomName}". Valid UOMs: ${validUoms.join(', ')}`;
            hasError = true;
          } else if (cleanRowObj.productName) {
            for (const category of masterData) {
              const product = category.productLiteDTOS.find(prod => 
                prod.name.toLowerCase().trim() === cleanRowObj.productName.toLowerCase().trim()
              );
              if (product && !product.uomData.find(uom => uom.id === uomId)) {
                warnings.uomName = `UOM "${cleanRowObj.uomName}" does not belong to product "${cleanRowObj.productName}"`;
                break;
              }
            }
          }
        }

        // Quantity validation
        if (cleanRowObj.packageQty !== undefined && cleanRowObj.packageQty !== null && cleanRowObj.packageQty !== '') {
          const packageQty = Number(cleanRowObj.packageQty);
          if (isNaN(packageQty) || packageQty <= 0) {
            errors.packageQty = 'Package quantity must be a positive number';
            hasError = true;
          }
        }

        if (cleanRowObj.totalItemQty !== undefined && cleanRowObj.totalItemQty !== null && cleanRowObj.totalItemQty !== '') {
          const totalItemQty = Number(cleanRowObj.totalItemQty);
          if (isNaN(totalItemQty) || totalItemQty <= 0) {
            errors.totalItemQty = 'Total item quantity must be a positive number';
            hasError = true;
          }
        }

        // Date validation
        if (cleanRowObj.deliveryDateFrom && cleanRowObj.deliveryDateTo && 
            cleanRowObj.deliveryDateFrom.trim() !== '' && cleanRowObj.deliveryDateTo.trim() !== '') {
          const fromDate = new Date(cleanRowObj.deliveryDateFrom);
          const toDate = new Date(cleanRowObj.deliveryDateTo);
          
          if (isNaN(fromDate.getTime())) {
            errors.deliveryDateFrom = 'Invalid date format. Use YYYY-MM-DD';
            hasError = true;
          }
          
          if (isNaN(toDate.getTime())) {
            errors.deliveryDateTo = 'Invalid date format. Use YYYY-MM-DD';
            hasError = true;
          }
          
          if (!isNaN(fromDate.getTime()) && !isNaN(toDate.getTime()) && fromDate > toDate) {
            errors.deliveryDateTo = 'End date must be after start date';
            hasError = true;
          }
        }

        // Track failed rows
        if (Object.keys(errors).length > 0) {
          failedRows.push({
            rowNumber: rowIndex + 2,
            data: rowObj,
            errors,
            warnings,
          });
        }

        // Return row with errors and warnings
        const resultRow = [];
        headers.forEach((header, idx) => {
          resultRow.push(row[idx] || '');
        });
        resultRow.push(errors);
        resultRow.push(warnings);
        
        return resultRow;
      })
    );

    // Update preview data with new validation results
    const newPreviewData = [headers, ...validatedRows];
    setPreviewData(newPreviewData);

    // Update status based on validation results
    if (hasError) {
      setUploadStatus('error');
      setUploadMessage(
        `Validation errors found in ${failedRows.length} data row(s). Please review the highlighted errors below.`
      );
    } else {
      setUploadStatus('success');
      setUploadMessage(`Bulk upload successful! ${dataRows.length} data row(s) found and validated. All fields are correct.`);
    }
  };

     // Helper functions to convert names to IDs
   const getCategoryIdByName = (categoryName) => {
     const category = masterData.find(cat => cat.categoryName === categoryName);
     return category ? category.categoryId : null;
   };

   const getProductIdByName = (productName) => {
     for (const category of masterData) {
       const product = category.productLiteDTOS.find(prod => prod.name === productName);
       if (product) return product.id;
     }
     return null;
   };

  const getUomIdByName = (uomName, productName) => {
    if (!uomName) return null;
    const targetName = String(uomName).trim().toLowerCase();

    // If product context is provided, resolve within that product only
    if (productName) {
      const targetProductName = String(productName).trim().toLowerCase();
      for (const category of masterData) {
        const product = category.productLiteDTOS.find(
          p => String(p.name).trim().toLowerCase() === targetProductName
        );
        if (product) {
          const uom = product.uomData.find(
            u => String(u.uomName).trim().toLowerCase() === targetName
          );
          return uom ? uom.id : null;
        }
      }
      return null;
    }

    // Fallback: search globally
    for (const category of masterData) {
      for (const product of category.productLiteDTOS) {
        const uom = product.uomData.find(
          u => String(u.uomName).trim().toLowerCase() === targetName
        );
        if (uom) return uom.id;
       }
     }
     return null;
  };

       const getBranchIdByName = (branchName) => {
      if (!branchName) return null;
      const currentBranchData = branchData || [];
      const branch = currentBranchData.find(branch => 
        branch.branchName.toLowerCase().trim() === branchName.toLowerCase().trim()
      );
      return branch ? branch.id : null;
   };

   // Helper function to organize bulk upload data
   // Expected Excel format:
   // - branchName, categoryName, productName, uomName, deliveryDateFrom, deliveryDateTo
   // - Multiple rows with same branchName/deliveryDates will be grouped into one order
   // - Each row represents a transport item
   const organizeBulkUploadData = (rawData) => {
     const orderGroups = {};
     
     // Filter out rows with invalid branch IDs first
     const validRows = rawData.filter((row) => {
       const branchId = getBranchIdByName(row.branchName);
       if (!branchId) {
         console.error(`No valid branch ID found for branch name: ${row.branchName}`);
         return false;
       }
       return true;
     });
     
     validRows.forEach((row) => {
       // Create a unique key for each order based on branch and delivery dates
       const orderKey = `${row.branchName || ''}_${row.deliveryDateFrom || ''}_${row.deliveryDateTo || ''}`;
       
       if (!orderGroups[orderKey]) {
          const branchId = getBranchIdByName(row.branchName);
         orderGroups[orderKey] = {
            customerId: defaultCustomerId || 59, // Use dynamically fetched customer ID with fallback
            branchId: branchId, // Map branch name to branch ID
           orderName: `Order from ${row.branchName || 'Unknown Branch'}`,
           orderDate: new Date().toISOString().slice(0, 16),
           pickupLocationId: 0,
            deliveryLocationId: branchId, // Set delivery location ID same as branch ID
           priority: 'LOW',
           deliveryDateFrom: row.deliveryDateFrom || new Date().toISOString(),
           deliveryDateTo: row.deliveryDateTo || new Date().toISOString(),
           packageCreateDTOS: []
         };
       }
       
       // Create a package for each transport item with quantities from Excel
       const packageData = {
         type: row.packageType || 'Box', // Use Excel package type or default to 'Box'
         packageQty: Number(row.packageQty) || 1, // Use Excel package quantity
         transportItemCreateDTOS: []
       };
       
       // Convert names to IDs and add transport item data
       const productId = getProductIdByName(row.productName);
       const uomId = getUomIdByName(row.uomName, row.productName);
       
       if (productId && uomId) {
         const transportItem = {
           productId: productId,
           totalItemQty: Number(row.totalItemQty) || 1, // Use Excel total item quantity
           uomId: uomId
         };
         packageData.transportItemCreateDTOS.push(transportItem);
       }
       
       // Add new package for each row
       orderGroups[orderKey].packageCreateDTOS.push(packageData);
     });

     return Object.values(orderGroups);
   };

  // Send to backend as JSON
  const handleSendToBackend = async () => {
    if (!tableData || tableData.length < 2) return;
    
    // Convert to array of objects using header row
    const headers = tableData[0];
    const rawData = tableData.slice(1).map((row) => {
      const obj = {};
      headers.forEach((header, idx) => {
        obj[header] = row[idx];
      });
      return obj;
    }).filter(obj => Object.values(obj).some(value => value && value.toString().trim() !== ''));

         // Validate that names can be converted to valid IDs
     const nameValidationErrors = [];
     rawData.forEach((row, index) => {
       if (row.branchName && !getBranchIdByName(row.branchName)) {
         const validBranches = branchData.map(b => b.branchName).join(', ');
         nameValidationErrors.push(`Row ${index + 2}: Invalid branch name "${row.branchName}". Valid branches: ${validBranches || 'None available'}`);
       }
       if (row.categoryName && !getCategoryIdByName(row.categoryName)) {
         nameValidationErrors.push(`Row ${index + 2}: Invalid category name "${row.categoryName}"`);
       }
       if (row.productName && !getProductIdByName(row.productName)) {
         nameValidationErrors.push(`Row ${index + 2}: Invalid product name "${row.productName}"`);
       }
       if (row.uomName && !getUomIdByName(row.uomName, row.productName)) {
         nameValidationErrors.push(`Row ${index + 2}: Invalid UOM name "${row.uomName}"`);
       }
     });

     if (nameValidationErrors.length > 0) {
       setSnackbar({
         open: true,
         message: `Name validation errors found: ${nameValidationErrors.join('; ')}`,
         severity: 'error',
       });
       
     }

     // Organize data into proper structure
     const jsonData = organizeBulkUploadData(rawData);

     // Validate the organized data
    const validationErrors = [];
    jsonData.forEach((order, index) => {
      if (!order.customerId || order.customerId <= 0) {
        validationErrors.push(`Order ${index + 1}: Customer ID is required and must be greater than 0`);
      }
      if (!order.branchId || order.branchId <= 0) {
        validationErrors.push(`Order ${index + 1}: Branch ID is required and must be greater than 0`);
      }
      if (!order.deliveryDateFrom || !order.deliveryDateTo) {
        validationErrors.push(`Order ${index + 1}: Delivery date range is required`);
      }
      if (!order.packageCreateDTOS || order.packageCreateDTOS.length === 0) {
        validationErrors.push(`Order ${index + 1}: At least one package is required`);
      }
      
      order.packageCreateDTOS.forEach((pkg, pkgIndex) => {
        if (!pkg.type) {
          validationErrors.push(`Order ${index + 1}, Package ${pkgIndex + 1}: Package type is required`);
        }
         if (!pkg.packageQty || pkg.packageQty <= 0) {
           validationErrors.push(`Order ${index + 1}, Package ${pkgIndex + 1}: Package quantity is required and must be greater than 0`);
        }
         // Removed strict requirement for at least one transport item to allow product-less orders
        pkg.transportItemCreateDTOS.forEach((item, itemIndex) => {
          if (!item.productId || item.productId <= 0) {
            validationErrors.push(`Order ${index + 1}, Package ${pkgIndex + 1}, Item ${itemIndex + 1}: Product ID is required and must be greater than 0`);
          }
          if (!item.totalItemQty || item.totalItemQty <= 0) {
            validationErrors.push(`Order ${index + 1}, Package ${pkgIndex + 1}, Item ${itemIndex + 1}: Total item quantity is required and must be greater than 0`);
          }
          if (!item.uomId || item.uomId <= 0) {
            validationErrors.push(`Order ${index + 1}, Package ${pkgIndex + 1}, Item ${itemIndex + 1}: UOM ID is required and must be greater than 0`);
          }
        });
      });
    });

    if (validationErrors.length > 0) {
      setSnackbar({
        open: true,
        message: `Validation errors found: ${validationErrors.join('; ')}`,
        severity: 'error',
      });
      return;
    }

    console.log('Organized bulk upload data:', jsonData);

    try {
      const res = await createBulkTransportOrders(jsonData);
      if (res && !res.error) {
        setSnackbar({
          open: true,
          message: 'Transport orders created successfully!',
          severity: 'success',
        });
        fetchTransportOrders();
        handleModalClose();
      } else {
        // Backend responded with an error object
        setSnackbar({
          open: true,
          message: res?.message || 'Bulk transport order creation failed.',
          severity: 'error',
        });
      }
    } catch (error) {
      // Network or server error
      let message = 'Bulk transport order creation failed.';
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

  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0];
  };

  // const fetchTransportOrders = async () => {
  //   try {
  //     setLoading(true); // Start loader

  //     const params = {
  //       page: currentPage - 1,
  //       size: pageSize,
  //       sort: 'orderDate,desc',
  //       search: searchQuery.trim() || undefined,
  //     };

  //     // Only add date range if both dates are valid
  //     if (
  //       Array.isArray(dateRange) &&
  //       dateRange.length === 2 &&
  //       dateRange[0] &&
  //       dateRange[1]
  //     ) {
  //       params.fromDate = formatDate(dateRange[0]);
  //       params.toDate = formatDate(dateRange[1]);
  //     }

  //     // Status
  //     if (selectedStatus && selectedStatus !== 'All') {
  //       params.status = selectedStatus;
  //     }

  //     // Use the new API for all cases
  //     const response = await getAllTransportOrderData(params);
  //     // console.log({ response });

  //     setTransportOrders(response.content || []);
  //     setTotalItems(response.totalElements || 0);
  //     // const status = response.statusCounts;
  //     // const pendingCount = status.PENDING || 0;
  //     // const completedCount = status.COMPLETED || 0;
  //     // const totalCount = pendingCount + completedCount;
  //     // setOrderStatuses([
  //     //   { status: 'All', count: totalCount },
  //     //   { status: 'Pending', count: pendingCount },
  //     //   { status: 'Completed', count: completedCount },
  //     // ]);
  //     // Optionally handle statusCounts if needed
  //     // setOrderStatuses(response.statusCounts || []);
  //   } catch (error) {
  //     console.error('Error fetching transport orders:', error);
  //     setSnackbar({
  //       open: true,
  //       message: 'Error fetching transport orders',
  //       severity: 'error',
  //     });
  //   } finally {
  //     setLoading(false); // Stop loader
  //   }
  // };

  const handleModalClose = () => {
    setModalOpen(false);
    setUploading(false);
    setUploadStatus(null);
    setUploadMessage('');
    setPreviewData(null);
    setTableData(null);
  };
  const buildSearchPayload = (searchTerm) => {
    const payload = { allTrue: false };

    // ✅ Handle search term
    if (searchTerm) {
      if (enabledFields.length === SEARCH_FIELDS.length) {
        payload.value = searchTerm;
        payload.allTrue = true;
      } else {
        SEARCH_FIELDS.forEach((field) => {
          if (enabledFields.includes(field.value)) {
            payload[field.value] = searchTerm;
          }
        });
      }
    }

    // ✅ Handle date range
    if (dateRange && dateRange[0] && dateRange[1]) {
      payload.deliveryDateFrom = dayjs(dateRange[0]).format('YYYY-MM-DD');
      payload.deliveryDateTo = dayjs(dateRange[1]).format('YYYY-MM-DD');
    }

    // ✅ Handle status (only if not "All")
    if (selectedStatus && selectedStatus !== 'All') {
      payload.orderStatus = selectedStatus;
    }
    return payload;
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    // fetchTransportOrders(query); // explicitly pass query
  };

  const fetchTransportOrders = async (searchTerm, isSearch = false) => {
    try {
      if (isSearch) {
        setSearchLoading(true);
      } else {
        setLoading(true);
      }

      const params = {
        page: currentPage - 1,
        size: pageSize,
        sort: 'orderDate,desc',
        search: searchTerm?.trim() || undefined,
      };

      const payload = buildSearchPayload(searchTerm);
      const response = await searchTransportOrder(params, payload);
      console.log('response', response);

      setTransportOrders(response.content || []);
      setTotalItems(response.totalElements || 0);
      
      // Update order count by status if available
      if (response.orderCountByStatusDTOS) {
        setOrderCountByStatus(response.orderCountByStatusDTOS);
      }
    } catch (error) {
      console.error('Error fetching transport orders:', error);
    } finally {
      if (isSearch) {
        setSearchLoading(false);
      } else {
        setLoading(false);
      }
    }
  };

  // Fetch customers on component mount
  useEffect(() => {
    fetchCustomers();
    fetchMasterData(); // Fetch master data on mount
    fetchPackageData(); // Fetch package data on mount
  }, []);

  // Update order statuses when order count data changes
  useEffect(() => {
    setOrderStatuses(getStatusesWithCounts());
  }, [orderCountByStatus]);

  // Debounced search effect - only trigger API call after user stops typing
  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      // If dateRange exists but only has start date → don't fetch yet
      if (dateRange && dateRange[0] && !dateRange[1]) {
        return;
      }

      if (currentPage !== 1) {
        setCurrentPage(1);
      } else {
        fetchTransportOrders(searchQuery, true); // Pass true to indicate this is a search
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
    // If dateRange exists but only has start date → don't fetch yet
    if (dateRange && dateRange[0] && !dateRange[1]) {
      return;
    }

    fetchTransportOrders(searchQuery);
  }, [currentPage, pageSize, selectedStatus, dateRange]);

  const fetchTransportJobs = async () => {
    try {
      const params = {
        page: jobCurrentPage - 1,
        size: jobPageSize,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      if (dateRange && dateRange.length === 2) {
        params.startDate = formatDate(dateRange[0]);
        params.endDate = formatDate(dateRange[1]);
      }

      if (selectedStatus && selectedStatus !== 'All') {
        params.status = selectedStatus;
      }

      const response = await getAllTransportJobs(params);
      setTransportJobs(response.content || []);
      setTotalJobItems(response.totalElements || 0);

      if (response.statusCounts) {
        const statusesWithCounts = response.statusCounts.map((status) => ({
          status: status.status,
          count: status.count,
        }));

        const totalCount = statusesWithCounts.reduce(
          (sum, status) => sum + status.count,
          0
        );
        setJobStatuses([
          { status: 'All', count: totalCount },
          ...statusesWithCounts,
        ]);
      }
    } catch (error) {
      console.error('Error fetching transport jobs:', error);
      setSnackbar({
        open: true,
        message: 'Error fetching transport jobs',
        severity: 'error',
      });
    }
  };

  // useEffect(() => {
  //   const fetchStatusCounts = async () => {
  //     try {
  //       const params = {};
  //       // Only add date range if both dates are valid
  //       if (
  //         Array.isArray(dateRange) &&
  //         dateRange.length === 2 &&
  //         dateRange[0] &&
  //         dateRange[1]
  //       ) {
  //         params.fromDate = formatDate(dateRange[0]);
  //         params.toDate = formatDate(dateRange[1]);
  //       }

  //       const res = await getOrderStatusCount(params);
  //       // Always show All, Pending, Completed
  //       const pendingCount = res.PENDING || 0;
  //       const completedCount = res.COMPLETED || 0;
  //       const totalCount = pendingCount + completedCount;
  //       setOrderStatuses([
  //         { status: 'All', count: totalCount },
  //         { status: 'Pending', count: pendingCount },
  //         { status: 'Completed', count: completedCount },
  //       ]);
  //     } catch (e) {
  //       setOrderStatuses([
  //         { status: 'All', count: 0 },
  //         { status: 'Pending', count: 0 },
  //         { status: 'Completed', count: 0 },
  //       ]);
  //     }
  //   };
  //   if (
  //     selectedTab === 0 &&
  //     (dateRange === null ||
  //       (Array.isArray(dateRange) &&
  //         dateRange.length === 2 &&
  //         dateRange[0] &&
  //         dateRange[1]))
  //   ) {
  //     fetchStatusCounts();
  //   }
  // }, [dateRange, selectedTab]);

  useEffect(() => {
    // When filters change, always reset to page 1 (but don't fetch here)
    if (selectedTab === 0) setCurrentPage(1);
    if (selectedTab === 1) setJobCurrentPage(1);
    // eslint-disable-next-line
  }, [searchQuery, dateRange, selectedStatus, selectedTab]);

  useEffect(() => {
    // Only fetch when currentPage, pageSize, or selectedTab changes for Orders
    if (
      selectedTab === 0 &&
      (dateRange === null ||
        (Array.isArray(dateRange) &&
          dateRange.length === 2 &&
          dateRange[0] &&
          dateRange[1]))
    ) {
      // fetchTransportOrders();
    }
    // eslint-disable-next-line
  }, [selectedTab, currentPage, pageSize, selectedStatus, dateRange]);

  // useEffect(() => {
  //   if (
  //     selectedTab === 0 &&
  //     Array.isArray(dateRange) &&
  //     dateRange.length === 2 &&
  //     dateRange[0] &&
  //     dateRange[1]
  //   ) {
  //     const fromDate = dayjs(dateRange[0]).format('YYYY-MM-DD');
  //     const toDate = dayjs(dateRange[1]).format('YYYY-MM-DD');

  //     const params = {
  //       page: currentPage - 1,
  //       size: pageSize,
  //       sort: 'orderDate,desc',
  //       fromDate,
  //       toDate,
  //     };

  //     fetchTransportOrders(params);
  //   }
  // }, [dateRange, selectedTab]);

  useEffect(() => {
    // Only fetch when jobCurrentPage, jobPageSize, or selectedTab changes for Jobs
    if (selectedTab === 1) {
      fetchTransportJobs();
    }
    // eslint-disable-next-line
  }, [selectedTab, jobCurrentPage, jobPageSize]);

  // Debounced search for pagination reset (optional, for better UX)
  useEffect(() => {
    const handler = setTimeout(() => {
      if (selectedTab === 0) setCurrentPage(1);
      if (selectedTab === 1) setJobCurrentPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const handleTabClick = (index) => {
    setSelectedTab(index);
    setSearchQuery('');
    setDateRange(null);
    setSelectedStatus('All');
  };

  const openConfirmation = (id) => {
    setSelectedId(id);
    setShowConfirm(true);
  };

  const handleDelete = async (id) => {
    try {
      selectedTab == 0
        ? await deleteTransportOrder(id)
        : await deleteTransportJob(id);
      setSnackbar({
        open: true,
        message: `${selectedTab == 0 ? 'Order' : 'Job'} deleted successfully`,
        severity: 'success',
      });
      selectedTab == 0
        ? await fetchTransportOrders()
        : await fetchTransportJobs();
    } catch (error) {
      console.error(
        `Error deleting ${selectedTab == 0 ? 'Order' : 'Job'}:`,
        error
      );
      setSnackbar({
        open: true,
        message: `Error deleting ${selectedTab == 0 ? 'Order' : 'Job'} : ${
          error.response.data.message
        }`,
        severity: 'error',
      });
    }
  };

  const handleUpdate = (item) => {
    setSelectedItem(item);
    if (selectedTab == 0) {
      setFormType('order');
      setShowForm(true);
    } else {
      setFormType('job');
      setShowForm(true);
    }
  };

  const handleDateRangeChange = (e) => {
    setDateRange(e.value);
    if (e.value && e.value[0] && e.value[1] && calendarRef.current) {
      calendarRef.current.hide();
    }
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setDateRange(null);
    setSelectedStatus('All');
    if (selectedTab === 0) {
      setCurrentPage(1);
    } else {
      setJobCurrentPage(1);
    }
  };

  const handleSelectedOrdersChange = (orders) => {
    setSelectedOrders(orders);
  };

  const handlePageChange = (newPage) => {
    if (selectedTab === 0) {
      setCurrentPage(newPage);
    } else {
      setJobCurrentPage(newPage);
    }
  };

  const handlePageSizeChange = (newSize) => {
    if (selectedTab === 0) {
      setPageSize(newSize);
      setCurrentPage(1);
    } else {
      setJobPageSize(newSize);
      setJobCurrentPage(1);
    }
  };

  const handleDropdownChange = (event) => {
    const newStatus = event.target.value;
    setDropdownValue(newStatus);
    handleStatusClick(newStatus);
  };

  const handleStatusClick = (status) => {
    // Map display names back to API status values
    const statusMapping = {
      'Pending': 'PENDING',
      'In Progress': 'IN_PROGRESS', 
      'Completed': 'COMPLETED',
      'Cancelled': 'CANCELLED',
      'All': 'All'
    };
    
    const apiStatus = statusMapping[status] || status;
    setSelectedStatus(apiStatus);
  };

  const handleNewOrderClick = () => {
    setFormType('order');
    setShowForm(true);
  };

  const handleNewJobClick = () => {
    setFormType('job');
    setShowForm(true);
  };

  // Handler for toggling fields
  const handleToggleField = (field) => {
    setEnabledFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    );
  };

  const getSearchPlaceholder = () => {
    if (enabledFields.length === 0) {
      return 'No fields selected';
    }
    if (enabledFields.length === 1) {
      const field = SEARCH_FIELDS.find((f) => f.value === enabledFields[0]);
      return field ? `Search by ${field.label}` : 'Search';
    }
    if (enabledFields.length === SEARCH_FIELDS.length) {
      return `Search all fields`;
    }
    // Multiple fields selected
    const labels = SEARCH_FIELDS.filter((f) => enabledFields.includes(f.value))
      .map((f) => f.label)
      .join(', ');
    return `Search by ${labels}`;
  };

  // const tabs = [
  //   {
  //     label: t('orders.transportOrders'),
  //     component: (
  //       <TransportOrderPage
  //         onSelectedOrdersChange={handleSelectedOrdersChange}
  //         orders={transportOrders}
  //         handleDelete={openConfirmation}
  //         handleUpdate={handleUpdate}
  //         loading={loading}
  //       />
  //     ),
  //   },
  //   {
  //     label: t('jobs.transportJobs'),
  //     component: <TransportJobPage jobs={transportJobs} />,
  //   },
  // ];

  const currentStatuses = selectedTab === 0 ? orderStatuses : jobStatuses;

  // if (showForm) {
  //   return formType === 'order' ? (
  //     <OrderForm order={selectedItem} />
  //   ) : (
  //     <JobForm selectedOrders={selectedOrders} />
  //   );
  // }
  if (showForm) {
    return <OrderForm order={selectedItem} />}

    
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
      {/* Tabs and StatusIndicators/Dropdown */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        gap={2}
        paddingRight= '10px'
      >
       
             {isStatusDropdown ? (
               <StatusDropdown
                 value={selectedStatus === 'All' ? 'All' : orderStatuses.find(s => s.status === selectedStatus)?.displayName || selectedStatus}
                 onChange={(e) => {
                   const statusObj = orderStatuses.find(s => s.displayName === e.target.value || s.status === e.target.value);
                   handleStatusClick(statusObj?.status || e.target.value);
                 }}
                 options={orderStatuses.map(s => ({ ...s, status: s.displayName || s.status }))}
                 sx={{ width: 'auto' }}
               />
             ) : (
               <StatusIndicators
                 statuses={orderStatuses.map(s => ({ ...s, status: s.displayName || s.status }))}
                 selectedStatus={selectedStatus === 'All' ? 'All' : orderStatuses.find(s => s.status === selectedStatus)?.displayName || selectedStatus}
                 handleStatusClick={(displayName) => {
                   const statusObj = orderStatuses.find(s => s.displayName === displayName || s.status === displayName);
                   handleStatusClick(statusObj?.status || displayName);
                 }}
               />
             )}
          
     
          <Box
            display="flex"
            justifyContent={{ xs: 'space-between', md: 'flex-end' }}
            alignItems="center"
            width="100%"
            gap={{ xs: 1, md: '16px' }}
          >
            <Box sx={{ width: { xs: '30%', md: 'auto' } }}>
              <Calendar
                ref={calendarRef}
                value={dateRange}
                onChange={handleDateRangeChange}
                selectionMode="range"
                placeholder="Select Date Range"
                showIcon
                dateFormat="yy-mm-dd"
                style={{
                  width: '100%',
                  borderColor: '#0056b3',
                  color: '#0056b3',
                  backgroundColor: 'transparent',
                }}
                inputStyle={{ backgroundColor: '#ffffff', color: '#276CB9' }}
              />
            </Box>

            <Box sx={{ width: { xs: '30%', md: 'auto' }, position: 'relative' }}>
              <GenericSearch
                placeholder={`${
                  selectedTab === 0 ? getSearchPlaceholder() : 'Search Jobs'
                }`}
                onSearch={handleSearch}
                value={searchQuery}
                isMobile={isMobile}
                onFilterClick={() => setShowFieldDialog(true)} // <-- Open dialog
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

            {(searchQuery || dateRange || selectedStatus !== 'All') && (
              <Button
                variant="outlined"
                onClick={clearAllFilters}
                size="small"
                sx={{ whiteSpace: 'nowrap', width: { xs: '30%', md: 'auto' } }}
              >
                Clear Filters
              </Button>
            )}

            {/* New Job/New Order Buttons */}
            <Box
              display="flex"
              gap={1}
              width={isMobile ? '50%' : 'auto'}
              justifyContent={isMobile ? 'space-between' : 'flex-end'}
            >
              <Button
                variant="contained"
                sx={{
                  width: { xs: '50%', md: 'auto' },
                  height: '38px',
                  borderRadius: '4px',
                  gap: '8px',
                  padding: '12px',
                  backgroundColor:
                    selectedOrders.length > 0 ? '#313131' : '#d3d3d3',
                  color: '#ffffff',
                  fontSize: { xs: '9px', md: '12px' },
                }}
                endIcon={<i className="pi pi-truck" />}
                onClick={handleNewJobClick}
                disabled={selectedOrders.length === 0}
              >
                {isMobile ? 'New Job' : t('jobs.newTransportJob')}
              </Button>

              {/* <Button
                variant="contained"
                sx={{
                  width: { xs: '50%', md: 'auto' },
                  height: '38px',
                  borderRadius: '4px',
                  gap: '6px',
                  padding: '12px',
                  backgroundColor:
                    selectedOrders.length > 0 ? '#d3d3d3' : '#313131',
                  color: '#ffffff',
                  fontSize: { xs: '9px', md: '12px' },
                }}
                endIcon={
                  <i style={{ fontSize: '12px' }} className="pi pi-plus" />
                }
                onClick={handleNewOrderClick}
                disabled={selectedOrders.length > 0}
              >
                {t('orders.newOrder')}
              </Button> */}
              <SplitButton
                label={t('orders.newOrder')}
                onLabelClick={handleNewOrderClick}
                onArrowClick={() => setModalOpen(true)}
              />
            </Box>
          </Box>
     
      </Box>

      {/* Filters, Search, and Action Buttons */}

      <Box flex={1} overflow="auto">
        <TransportOrderPage
          onSelectedOrdersChange={handleSelectedOrdersChange}
          orders={transportOrders}
          handleDelete={openConfirmation}
          handleUpdate={handleUpdate}
          loading={loading}
          searchLoading={searchLoading}
          searchQuery={searchQuery}
        />
      </Box>

      <PaginationComponent
        totalItems={selectedTab === 0 ? totalItems : totalJobItems}
        pageSize={selectedTab === 0 ? pageSize : jobPageSize}
        currentPage={selectedTab === 0 ? currentPage : jobCurrentPage}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        first={(selectedTab === 0 ? currentPage : jobCurrentPage) === 1}
        last={
          (selectedTab === 0 ? currentPage : jobCurrentPage) >=
          Math.ceil(
            (selectedTab === 0 ? totalItems : totalJobItems) /
              (selectedTab === 0 ? pageSize : jobPageSize)
          )
        }
        empty={(selectedTab === 0 ? totalItems : totalJobItems) === 0}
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
        message="Do you really want to delete this item?"
        header="Delete Confirmation"
      />

      {/* Field Selection Dialog */}
      <Dialog
        open={showFieldDialog}
        onClose={() => setShowFieldDialog(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3, p: 1.5 },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1.5 }}>
          Search Options
        </DialogTitle>
        <DialogContent>
          {/* --- Section 1: Customize Search Fields --- */}
          <Box sx={{ mb: 3 }}>
            <Box sx={{ fontWeight: 600, mb: 1, color: '#333', fontSize: 16 }}>
              Customize Search Fields
            </Box>
            <Stack spacing={1}>
              <FormControlLabel
                control={
                  <Switch
                    checked={enabledFields.length === SEARCH_FIELDS.length}
                    onChange={() => {
                      if (enabledFields.length === SEARCH_FIELDS.length) {
                        setEnabledFields([]);
                      } else {
                        setEnabledFields(SEARCH_FIELDS.map((f) => f.value));
                      }
                    }}
                    color="primary"
                  />
                }
                label="Select All"
                sx={{ fontWeight: 600, pl: 1 }}
              />
              {SEARCH_FIELDS.map((field) => (
                <FormControlLabel
                  key={field.value}
                  control={
                    <Switch
                      checked={enabledFields.includes(field.value)}
                      onChange={() => handleToggleField(field.value)}
                      color="primary"
                    />
                  }
                  label={field.label}
                  sx={{
                    pl: 1,
                    fontWeight: 500,
                    bgcolor: enabledFields.includes(field.value)
                      ? '#e3f2fd'
                      : undefined,
                    borderRadius: 2,
                    transition: 'all 0.2s',
                  }}
                />
              ))}
            </Stack>
            <Box sx={{ fontSize: 13, color: '#888', mt: 1 }}>
              Enable one or more fields to include in search.
            </Box>
          </Box>
          {/* --- Section 2: Group By --- */}
          <Box>
            <Box sx={{ fontWeight: 600, mb: 1, color: '#333', fontSize: 16 }}>
              Group By
            </Box>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: 6,
                border: '1px solid #ccc',
                fontSize: 15,
                background: '#f8f8f8',
              }}
            >
              <option value="">None</option>
              <option value="location">Location</option>
              {/* Add more group by options as needed */}
            </select>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setShowFieldDialog(false)}
            color="primary"
            variant="contained"
            sx={{ borderRadius: 2, minWidth: 100, fontWeight: 600 }}
          >
            Apply
          </Button>
        </DialogActions>
      </Dialog>
      <ModalView
        open={modalOpen}
        onClose={handleModalClose}
        maxWidth={tableData ? 'md' : 'sm'}
      >
        <OrderExcelModal
          handleDownloadTemplate={handleDownloadTemplate}
          handleFileUpload={handleFileUpload}
          uploadStatus={uploadStatus}
          uploadMessage={uploadMessage}
          uploading={uploading}
          tableData={tableData}
        >
                     <OrderExcelTable
             previewData={previewData}
             editRowIdx={editRowIdx}
             setEditRowData={setEditRowData}
             editRowData={editRowData}
             onCancelEdit={handleCancelEdit}
             onDeleteRow={handleDeleteRow}
             onEditRow={handleEditRow}
             onSaveRow={handleSaveRow}
             onSendToBackend={handleSendToBackend}
             masterData={masterData}
             branchData={branchData}
             packageData={packageData}
           />
        </OrderExcelModal>
      </ModalView>
    </div>
  );
};

export default TransportOrderAllTabs;
