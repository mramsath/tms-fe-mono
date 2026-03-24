import { getTenantColors, StatusDropdown } from '@tms/shared';
import React, { useEffect, useState, useCallback } from 'react';
import ProductCard from './ProductCard';
import {
  getAllProducts,
  deleteProduct,
  createBulkProducts,
  deleteBulkProducts,
} from '../../../services/ProductService';
import { getAllCategories } from '../../../services/CategoryService';
import {
  Alert,
  Box,
  Button,
  Divider,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
  Select,
  MenuItem,
} from '@mui/material';
import ProductForm from './ProductFormV2';
import { useTranslation } from 'react-i18next';
import {
  ConfirmationDialog,
  GenericSearch,
  SplitButton,
  PaginationComponent,
  SnackbarComponentMUI,
  ModalView,
  PageLoader,
  StatusIndicators,
  BulkSelectionBar,
} from '@tms/shared';
import ProductExcelTable from './ProductExcelTable';
import ProductExcelModal from './ProductExcelModal';
import {
  generateProductExcelTemplate,
  processExcelFile,
} from '../../../utils/excelUtils';
import {
  convertExcelDataToJson,
  normalizeProductData,
} from '../../../utils/productUtils';
import { bulkUploadValidationSchema } from '../../../validation/productValidation';
import { exportToCSV } from '@tms/shared';
import { saveAs } from 'file-saver';
import ExcelJS from 'exceljs';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import GridViewIcon from '@mui/icons-material/GridView';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import ProductTable from './ProductTable';
import { getAllPackageTypes } from '../../../services/packageTypeService';

const ProductPageV2 = ({ userEmail }) => {
  const themeColors = getTenantColors(userEmail);
  // Product export configuration - only include specified keys
  const productExportHeaders = [
    'name',
    'itemCode',
    'categoryName',
    'uomData',
    'baseUom',
    'transportableVehicleCategory',
    'isPerishable',
    'expiryDate',
    'erpReference',
    'height',
    'heightUnit',
    'weight',
    'weightUnit',
    'volume',
    'volumeUnit',
  ];

  const [products, setProducts] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [productStatuses, setProductStatuses] = useState([
    { status: 'All', displayName: 'All', count: 0 },
    // Remove the 'select' option from here
  ]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [dateRange, setDateRange] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [viewProduct, setViewProduct] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [packageTypes, setPackageTypes] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  // Excel upload states
  const [modalOpen, setModalOpen] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [tableData, setTableData] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [viewMode, setViewMode] = useState('normal'); // New state for view mode
  const [displayMode, setDisplayMode] = useState('grid'); // New state for display mode
  const showCheckboxes = viewMode === 'select'; // Computed value
  const [isSelectionMode, setIsSelectionMode] = useState(false); // Add selection mode state

  const { t } = useTranslation('transportOrder');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const [isStatusDropdown, setIsStatusDropdown] = useState(false);
  const bulkDeleteLabel = `Delete Product (${selectedProducts.length})`;
  useEffect(() => {
    setIsStatusDropdown(isMobile);
  }, [isMobile]);

  // Helper function to format date
  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
  };

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage - 1, // Convert to 0-based for API
        size: pageSize,
        sort: 'id,desc',
      };

      // Add search query
      if (searchQuery && searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      // Add date range filter
      // if (dateRange && dateRange.length === 2) {
      //     params.startDate = formatDate(dateRange[0]);
      //     params.endDate = formatDate(dateRange[1]);
      // }

      const response = await getAllProducts(params);
      // Filter products to show only active ones

      setProducts(response.content);
      setTotalItems(response.totalElements);
      setCurrentPage(response.currentPage + 1); // Convert back to 1-based for state
      setProductStatuses((prev) =>
        prev.map((item) =>
          item.status === 'All'
            ? { ...item, count: response.totalElements }
            : item
        )
      );
    } catch (error) {
      console.error('Error fetching products:', error);
      // setSnackbar({
      //     open: true,
      //     message: 'Error fetching products',
      //     severity: 'error',
      // });
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchQuery]);

  // Fetch categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getAllCategories();
        setCategories(response.content || response);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategories();
  }, []);

  // Fetch package types (for resolving "Default Package" display)
  useEffect(() => {
    const fetchPackageTypes = async () => {
      try {
        const response = await getAllPackageTypes({ page: 0, size: 1000 });
        setPackageTypes(response.content || []);
      } catch (error) {
        console.error('Error fetching package types:', error);
        setPackageTypes([]);
      }
    };
    fetchPackageTypes();
  }, []);

  // Fetch products when filters change
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Debounced search - reset to first page when searching
  // useEffect(() => {
  //   const delayedSearch = setTimeout(() => {
  //     if (currentPage !== 1 && searchQuery) {
  //       setCurrentPage(1);
  //     }
  //   }, 500);

  //   return () => clearTimeout(delayedSearch);
  // }, [searchQuery, currentPage]);

  // Reset to first page when date range changes - COMMENTED OUT
  // useEffect(() => {
  //     if (dateRange && currentPage !== 1) {
  //         setCurrentPage(1);
  //     }
  // }, [dateRange, currentPage]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  const openConfirmation = (id) => {
    setSelectedId(id);
    setShowConfirm(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteProduct(id);
      setSnackbar({
        open: true,
        message: 'Product deleted successfully',
        severity: 'success',
      });
      // Clear selection if deleted product was selected
      setSelectedProducts((prev) => prev.filter((p) => p.id !== id));
      fetchProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      setSnackbar({
        open: true,
        message: 'Error deleting product: ' + error.response.data.message,
        severity: 'error',
      });
    }
  };

  const handleUpdate = (product) => {
    setSelectedProduct(product);
    setShowProductForm(true);
  };

  const handleOpenViewModal = (product) => {
    if (!product) return;
    setViewProduct(product);
    setViewModalOpen(true);
  };

  const handleViewById = (productId) => {
    const productToView = products.find((item) => item.id === productId);
    if (productToView) {
      handleOpenViewModal(productToView);
    }
  };

  const handleCloseViewModal = () => {
    setViewModalOpen(false);
    setViewProduct(null);
  };

  const handleViewEdit = () => {
    if (!viewProduct) return;
    handleCloseViewModal();
    handleUpdate(viewProduct);
  };

  const packageTypeNameById = React.useMemo(() => {
    const map = new Map();
    (packageTypes || []).forEach((pt) => {
      const id = pt?.packageTypeId ?? pt?.id;
      const name = pt?.name;
      if (id !== undefined && id !== null && id !== '' && name) {
        map.set(String(id), name);
        map.set(Number(id), name);
      }
    });
    return map;
  }, [packageTypes]);

  const handleSearch = (query) => {
    setSearchQuery((prev) => {
      if (prev === query) return prev; // 🔒 prevent page reset
      setCurrentPage(1);
      return query;
    });
  };

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
    setCurrentPage(1);
  };
  const handleDateRangeChange = (e) => {
    setDateRange(e.value);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    // setDateRange(null);
    setSelectedStatus('All');
    setCurrentPage(1);
  };

  // Excel upload handlers
  const handleDownloadTemplate = () => {
    try {
      generateProductExcelTemplate(categories);
    } catch (error) {
      console.error('Error generating template:', error);
      setSnackbar({
        open: true,
        message: 'Error generating template. Please try again.',
        severity: 'error',
      });
    }
  };

  // Export products handler
  const handleExportProducts = async (format = 'excel') => {
    try {
      // Fetch all products for export (up to 1000) regardless of current pagination
      const exportParams = {
        page: 0,
        size: 1000,
        search: searchQuery?.trim() || undefined,
      };

      // Add date range if set
      // if (dateRange && dateRange.length === 2 && dateRange[0] && dateRange[1]) {
      //     const fromDate = formatDate(dateRange[0]);
      //     const toDate = formatDate(dateRange[1]);
      //     if (fromDate && toDate) {
      //         exportParams.startDate = fromDate;
      //         exportParams.endDate = toDate;
      //     }
      // }

      // Fetch all products for export
      const exportResponse = await getAllProducts(exportParams);
      // Filter products to export only active ones
      const allProductsForExport = (exportResponse.content || []).filter(
        (product) => product.active === true
      );

      if (allProductsForExport.length === 0) {
        setSnackbar({
          open: true,
          message: t('products.noProductsFoundToExport'),
          severity: 'warning',
        });
        return;
      }

      // Export based on format
      if (format === 'csv') {
        // For CSV, flatten nested fields to match template structure
        const flattened = (allProductsForExport || []).map((p) => {
          // Resolve category name for CSV
          const categoryName = (() => {
            if (p.categoryName) return p.categoryName;
            const found = (categories || []).find(
              (c) =>
                (c.id && c.id === p.categoryId) ||
                (c.name &&
                  c.name.toLowerCase().trim() ===
                    String(p.categoryName || '')
                      .toLowerCase()
                      .trim()) ||
                (c.categoryId && c.categoryId === p.categoryId) ||
                (c.categoryName &&
                  c.categoryName.toLowerCase().trim() ===
                    String(p.categoryName || '')
                      .toLowerCase()
                      .trim())
            );
            return found ? found.name || found.categoryName : '';
          })();

          return {
            name: p.name || '',
            itemCode: p.itemCode || '',
            categoryName: categoryName || '',
            uomData: p.uomData ? JSON.stringify(p.uomData) : '',
            baseUom: p.baseUom || '',
            transportableVehicleCategory: p.transportableVehicleCategory || '',
            isPerishable:
              typeof p.isPerishable === 'boolean'
                ? p.isPerishable
                  ? 'true'
                  : 'false'
                : p.isPerishable || 'false',
            expiryDate: p.expiryDate || '',
            erpReference: p.erpReference || '',
            height: p.height || '',
            heightUnit: p.heightUnit || '',
            weight: p.weight || '',
            weightUnit: p.weightUnit || '',
            volume: p.volume || '',
            volumeUnit: p.volumeUnit || '',
          };
        });
        exportToCSV(flattened, productExportHeaders, 'Products_Export');
      } else {
        // For Excel, export into the same upload template with predefined columns and validation
        await exportProductsIntoTemplate(allProductsForExport, categories);
      }

      setSnackbar({
        open: true,
        message: `${
          allProductsForExport.length
        } products exported successfully to ${format.toUpperCase()}!`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Error exporting products:', error);
      setSnackbar({
        open: true,
        message: 'Error exporting products. Please try again.',
        severity: 'error',
      });
    }
  };

  // Export products by filling the existing Product upload template with current data
  const exportProductsIntoTemplate = async (data, categoryData = []) => {
    try {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Product Upload');

      // Define columns matching specified keys only
      sheet.columns = [
        { header: 'name', key: 'name', width: 25 },
        { header: 'itemCode', key: 'itemCode', width: 20 },
        { header: 'categoryName', key: 'categoryName', width: 20 },
        { header: 'uomData', key: 'uomData', width: 30 },
        { header: 'baseUom', key: 'baseUom', width: 15 },
        {
          header: 'transportableVehicleCategory',
          key: 'transportableVehicleCategory',
          width: 25,
        },
        { header: 'isPerishable', key: 'isPerishable', width: 15 },
        { header: 'expiryDate', key: 'expiryDate', width: 20 },
        { header: 'erpReference', key: 'erpReference', width: 20 },
        { header: 'height', key: 'height', width: 12 },
        { header: 'heightUnit', key: 'heightUnit', width: 12 },
        { header: 'weight', key: 'weight', width: 12 },
        { header: 'weightUnit', key: 'weightUnit', width: 12 },
        { header: 'volume', key: 'volume', width: 12 },
        { header: 'volumeUnit', key: 'volumeUnit', width: 12 },
      ];

      // Create hidden categories reference sheet
      const categoriesSheet = workbook.addWorksheet('Categories');
      categoriesSheet.state = 'veryHidden';
      categoriesSheet.addRow(['CategoryID', 'CategoryName']);

      // Add category data to hidden sheet
      if (categoryData && categoryData.length > 0) {
        categoryData.forEach((category) => {
          categoriesSheet.addRow([category.id, category.name]);
        });
      } else {
        // Add some default categories if none provided
        categoriesSheet.addRow([1, 'Electronics']);
        categoriesSheet.addRow([2, 'Clothing']);
        categoriesSheet.addRow([3, 'Food']);
        categoriesSheet.addRow([4, 'Books']);
        categoriesSheet.addRow([5, 'Home & Garden']);
      }

      // Last row index for categories (used in validation ranges)
      const categoriesLastRow = categoriesSheet.lastRow?.number || 2;

      // Style header with required fields highlighted
      const headerRow = sheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
      const required = [
        'name',
        'itemCode',
        'categoryName',
        'baseUom',
        'transportableVehicleCategory',
        'height',
        'heightUnit',
        'weight',
        'weightUnit',
        'volume',
        'volumeUnit',
      ];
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

      // Create hidden UOM reference sheet
      const uomSheet = workbook.addWorksheet('UOM Options');
      uomSheet.state = 'veryHidden';
      uomSheet.addRow(['UOMCode', 'UOMName']);

      // Add UOM data to hidden sheet (similar to product form)
      const uomMasterData = [
        { code: 'KG', name: 'Kilogram' },
        { code: 'G', name: 'Gram' },
        { code: 'LB', name: 'Pound' },
        { code: 'L', name: 'Liter' },
        { code: 'ML', name: 'Milliliter' },
        { code: 'M', name: 'Meter' },
        { code: 'CM', name: 'Centimeter' },
        { code: 'MM', name: 'Millimeter' },
        { code: 'FT', name: 'Feet' },
        { code: 'INCH', name: 'Inch' },
        { code: 'M3', name: 'Cubic Meter' },
        { code: 'CM3', name: 'Cubic Centimeter' },
        { code: 'BOX', name: 'Box' },
        { code: 'CARTON', name: 'Carton' },
        { code: 'PALLET', name: 'Pallet' },
        { code: 'BUNDLE', name: 'Bundle' },
        { code: 'SET', name: 'Set' },
      ];

      uomMasterData.forEach((uom) => {
        uomSheet.addRow([uom.code, uom.name]);
      });

      // Add data validation for predefined values (same as template)
      // Apply validation to all rows including existing data and extra rows for editing
      const rowCount = Math.max(data.length + 10, 50); // Add extra rows for editing
      for (let row = 2; row <= rowCount; row++) {
        // Category Name dropdown (choose from Categories hidden sheet)
        sheet.getCell(`C${row}`).numFmt = '@';
        sheet.getCell(`C${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`=Categories!$B$2:$B$${categoriesLastRow}`],
          showErrorMessage: true,
          errorStyle: 'warning',
          errorTitle: 'Invalid Category',
          error: 'Please select a valid category name from the list',
        };

        // Base UOM dropdown
        sheet.getCell(`E${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: ['"piece,box,pallet,bundle,set"'],
          showErrorMessage: true,
          errorTitle: 'Invalid Base UOM',
          error: 'Please select a valid base unit of measure',
        };

        // Transportable Vehicle Category dropdown
        sheet.getCell(`F${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: ['"Truck,Van,Bike"'],
          showErrorMessage: true,
          errorTitle: 'Invalid Vehicle Category',
          error: 'Please select a valid transportable vehicle category',
        };

        // Is Perishable dropdown
        sheet.getCell(`G${row}`).dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: ['"true,false"'],
          showErrorMessage: true,
          errorTitle: 'Invalid Perishable Value',
          error: 'Please select true or false',
        };

        // Height Unit dropdown
        sheet.getCell(`K${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: ['"cm,m,ft,inch"'],
          showErrorMessage: true,
          errorTitle: 'Invalid Height Unit',
          error: 'Please select a valid height unit',
        };

        // Weight Unit dropdown
        sheet.getCell(`M${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: ['"kg,g,mg"'],
          showErrorMessage: true,
          errorTitle: 'Invalid Weight Unit',
          error: 'Please select a valid weight unit',
        };

        // Volume Unit dropdown
        sheet.getCell(`O${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: ['"m³,cm³"'],
          showErrorMessage: true,
          errorTitle: 'Invalid Volume Unit',
          error: 'Please select a valid volume unit',
        };

        // Set number format for numeric fields
        sheet.getCell(`J${row}`).numFmt = '0.00'; // height
        sheet.getCell(`L${row}`).numFmt = '0.00'; // weight
        sheet.getCell(`N${row}`).numFmt = '0.00'; // volume
      }

      // Write product rows starting from row 2
      (data || []).forEach((p, index) => {
        // Add row at the correct position (row 2 + index)
        const rowNumber = 2 + index;
        // Resolve category name for export (prefer explicit field, otherwise lookup by id)
        const categoryNameVal = (() => {
          if (p.categoryName) return p.categoryName;
          const found = (categoryData || []).find(
            (c) =>
              (c.id && c.id === p.categoryId) ||
              (c.name &&
                c.name.toLowerCase().trim() ===
                  String(p.categoryName || '')
                    .toLowerCase()
                    .trim()) ||
              (c.categoryId && c.categoryId === p.categoryId) ||
              (c.categoryName &&
                c.categoryName.toLowerCase().trim() ===
                  String(p.categoryName || '')
                    .toLowerCase()
                    .trim())
          );
          return found
            ? found.name || found.categoryName
            : p.categoryName || '';
        })();

        sheet.getRow(rowNumber).values = [
          p.name || '',
          p.itemCode || '',
          categoryNameVal || '',
          p.uomData ? JSON.stringify(p.uomData) : '',
          p.baseUom || '',
          p.transportableVehicleCategory || '',
          typeof p.isPerishable === 'boolean'
            ? p.isPerishable
              ? 'true'
              : 'false'
            : p.isPerishable || 'false',
          p.expiryDate || '',
          p.erpReference || '',
          p.height || '',
          p.heightUnit || '',
          p.weight || '',
          p.weightUnit || '',
          p.volume || '',
          p.volumeUnit || '',
        ];
      });

      // Add empty rows after existing data for users to add new products
      const emptyRowsCount = 10;
      for (let i = 0; i < emptyRowsCount; i++) {
        const emptyRowNumber = 2 + (data || []).length + i;
        sheet.getRow(emptyRowNumber).values = new Array(15).fill(''); // 15 columns for the specified keys
      }

      // No borders

      // Download
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer]),
        `Product_Export_${new Date().toISOString().split('T')[0]}.xlsx`
      );
    } catch (error) {
      console.error('Error exporting products into template:', error);
      throw error;
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setUploading(false);
    setUploadStatus(null);
    setUploadMessage('');
    setTableData(null);
    setPreviewData(null);
    setEditRowIdx(null);
    setEditRowData([]);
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

    // Normalize data with category mapping
    const normalizedData = jsonData.map((productData) =>
      normalizeProductData(productData, categories)
    );

    try {
      setUploading(true);
      const res = await createBulkProducts(normalizedData);
      if (res && !res.error) {
        setSnackbar({
          open: true,
          message: 'Products created successfully!',
          severity: 'success',
        });
        fetchProducts();
        handleModalClose();
      } else {
        setSnackbar({
          open: true,
          message: res?.message || 'Bulk product creation failed.',
          severity: 'error',
        });
      }
    } catch (error) {
      let message = 'Bulk product creation failed.';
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
    } finally {
      setUploading(false);
    }
  };

  // Selection helpers for bulk delete
  const handleCheckboxToggle = (id) => {
    setSelectedProducts((prevSelected) => {
      let updatedSelected = [...prevSelected];
      const selectedProduct = products.find((product) => product.id === id);

      if (updatedSelected.some((product) => product.id === id)) {
        // Remove the product if it is already selected
        updatedSelected = updatedSelected.filter(
          (product) => product.id !== id
        );
      } else if (selectedProduct) {
        // Add the full product object if it is not already selected
        updatedSelected.push(selectedProduct);
      }

      // If no products selected, switch back to normal view
      if (updatedSelected.length === 0) {
        setViewMode('normal');
        setIsSelectionMode(false); // Also exit selection mode
      }

      return updatedSelected;
    });
  };

  const allSelected =
    products.length > 0 && selectedProducts.length === products.length;
  const someSelected =
    selectedProducts.length > 0 && selectedProducts.length < products.length;

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedProducts(products);
    } else {
      setSelectedProducts([]);
      // Switch back to normal view when unchecking select all
      setViewMode('normal');
      setIsSelectionMode(false); // Exit selection mode
    }
  };

  const handleBulkDelete = async () => {
    if (selectedProducts.length === 0) return;

    const productIds = selectedProducts.map((p) => p.id);

    try {
      await deleteBulkProducts(productIds);
      setSnackbar({
        open: true,
        message: `${selectedProducts.length} product(s) deleted successfully`,
        severity: 'success',
      });
      setSelectedProducts([]);
      setViewMode('normal'); // Reset to normal view after delete
      fetchProducts();
    } catch (error) {
      console.error('Error deleting bulk products:', error);
      setSnackbar({
        open: true,
        message:
          error?.response?.data?.message ||
          'Error deleting products. Please try again.',
        severity: 'error',
      });
    }
  };

  const handleToggleSelectionMode = () => {
    setIsSelectionMode((prev) => {
      const next = !prev;
      setViewMode(next ? 'select' : 'normal');
      if (!next) {
        setSelectedProducts([]);
      }
      return next;
    });
  };

  if (showProductForm) {
    return <ProductForm product={selectedProduct} />;
  }

  // ✅ Frontend search filtering (fallback)
  const filteredProducts = products.filter((p) => {
    if (!searchQuery) return true;

    const q = searchQuery.toLowerCase();

    return (
      p.name?.toLowerCase().includes(q) ||
      p.itemCode?.toLowerCase().includes(q) ||
      String(p.id)?.includes(q)
    );
  });

  return (
    <Box
      sx={{
        height: '84vh',
        // backgroundColor: themeColors?.backgroundTertiary || '#F7F7F7',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Header Section with Tabs and Controls */}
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
        {/* Left side - empty for now */}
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
                options={productStatuses}
              />
            ) : (
              <StatusIndicators
                statuses={productStatuses.map((s) => ({
                  ...s,
                  status: s.displayName || s.status,
                }))}
                selectedStatus={selectedStatus}
                handleStatusClick={handleStatusClick}
              />
            )}
          </Box>
        </Box>

        {/* Right side - Controls Section */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            minWidth: 'fit-content',
          }}
        >
          {/* <Calendar
                        value={dateRange}
                        onChange={handleDateRangeChange}
                        selectionMode="range"
                        placeholder="Select Date Range"
                        showIcon
                        style={{
                            width: isMobile ? '50%' : '250px',
                            borderColor: '#0056b3',
                            color: '#0056b3',
                            backgroundColor: 'transparent',
                        }}
                        inputStyle={{ backgroundColor: '#ffffff', color: '#276CB9' }}
                    /> */}

          <GenericSearch
            onSearch={handleSearch}
            placeholder={t('products.searchProducts')}
            isMobile={isMobile}
            value={searchQuery}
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
              {t('actions.clearFilters')}
            </Button>
          )}

          <SplitButton
            label={t('products.newProduct')}
            onLabelClick={() => setShowProductForm(true)}
            showDropdown={true}
            onExport={handleExportProducts}
            onImport={() => setModalOpen(true)}
            exportLabel={t('products.exportProducts')}
            importLabel={t('products.importProducts')}
            onExecute={handleToggleSelectionMode}
            executeLabel={
              isSelectionMode
                ? t('products.cancelSelection')
                : t('products.selectToDelete')
            }
            executeIcon={<DeleteForeverIcon />}
          />

          {/* View Mode Toggle Buttons */}
          <ToggleButtonGroup
            value={displayMode}
            exclusive
            onChange={(event, nextMode) => {
              if (nextMode) {
                setDisplayMode(nextMode);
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
          </ToggleButtonGroup>
        </Box>
      </Box>

      {/* Content Section */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <PageLoader
            message={t('products.loading')}
            height="400px"
            backgroundColor="transparent"
            sx={{
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              marginRight: '10px',
            }}
          />
        ) : filteredProducts === 0 ? (
          <Box
            sx={{
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              color: '#666',
              fontSize: '1.1rem',
            }}
          >
            {searchQuery
              ? t('products.noProductsFoundMatchingCriteria')
              : t('products.noProductsFound')}
          </Box>
        ) : displayMode === 'grid' ? (
          <Box display="flex" flexWrap="wrap" gap={2}>
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onDelete={openConfirmation}
                onUpdate={handleUpdate}
                onView={handleOpenViewModal}
                isChecked={selectedProducts.some((p) => p.id === product.id)}
                onCheckboxToggle={handleCheckboxToggle}
                showCheckboxes={showCheckboxes} // Pass to conditionally show checkboxes
              />
            ))}
          </Box>
        ) : (
          <ProductTable
            products={filteredProducts}
            onView={handleViewById}
            onEdit={(id) => {
              const product = products.find((p) => p.id === id);
              if (product) handleUpdate(product);
            }}
            onDelete={(id) => {
              setSelectedId(id);
              setShowConfirm(true);
            }}
          />
        )}
      </Box>

      {isSelectionMode && ( // Conditionally render BulkSelectionBar
        <BulkSelectionBar
          selectedCount={selectedProducts.length}
          totalCount={products.length}
          allSelected={allSelected}
          someSelected={someSelected}
          onToggleAll={handleSelectAll}
          itemLabel="product"
          onPrimaryAction={handleBulkDelete}
          primaryActionLabel={bulkDeleteLabel}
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
        message={t('products.deleteConfirm')}
        header={t('products.deleteTitle')}
      />

      {/* Excel Upload Modal */}
      <ModalView
        open={modalOpen}
        onClose={handleModalClose}
        maxWidth={tableData ? 'md' : 'sm'}
      >
        <ProductExcelModal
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
          <ProductExcelTable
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
        </ProductExcelModal>
      </ModalView>
      <ModalView
        open={viewModalOpen}
        onClose={handleCloseViewModal}
        title={t('products.productDetails')}
        maxWidth="md"
        hideActions
        contentSx={{ p: 2 }}
        titleSx={{ py: 1.5 }}
        headerActions={
          viewProduct ? (
            <>
              <IconButton
                size="small"
                aria-label={t('actions.edit')}
                onClick={handleViewEdit}
              >
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                aria-label={t('actions.cancel')}
                onClick={handleCloseViewModal}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </>
          ) : null
        }
      >
        {viewProduct ? (
          <ProductDetailsView
            product={viewProduct}
            t={t}
            packageTypeNameById={packageTypeNameById}
          />
        ) : (
          <Box sx={{ minHeight: 120 }}>Loading...</Box>
        )}
      </ModalView>
    </Box>
  );
};

const formatDateTimeForView = (value) => {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatUomSummary = (uomData = []) => {
  if (!Array.isArray(uomData) || uomData.length === 0) return 'N/A';
  const parts = uomData.map((uom) => {
    const code = uom?.uomCode || uom?.uomName || 'N/A';
    const factor =
      typeof uom?.factor !== 'undefined'
        ? ` (${uom.factor})`
        : typeof uom?.qtyPerBase !== 'undefined'
        ? ` (${uom.qtyPerBase})`
        : '';
    return `${code}${factor}`;
  });
  if (parts.length <= 5) {
    return parts.join(', ');
  }
  return `${parts.slice(0, 5).join(', ')} +${parts.length - 5}`;
};

const InfoRow = ({ label, value }) => {
  const displayValue =
    value !== undefined && value !== null && value !== '' ? value : 'N/A';
  return (
    <Box
      sx={{
        borderRadius: 1,
        p: 0.75,
        backgroundColor: '#F7F9FB',
      }}
    >
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={600}>
        {displayValue}
      </Typography>
    </Box>
  );
};

const InfoSection = ({ title, rows }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
    <Typography variant="subtitle2" color="text.secondary">
      {title}
    </Typography>
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
        gap: 0.75,
      }}
    >
      {rows.map((row) => (
        <InfoRow key={row.label} label={row.label} value={row.value} />
      ))}
    </Box>
  </Box>
);

const resolveDefaultPackageDisplay = (product, packageTypeNameById) => {
  const explicit =
    product?.defaultPackage ||
    product?.defaultPackageType ||
    product?.packageTypeName ||
    product?.packageType?.name;

  if (explicit !== undefined && explicit !== null && explicit !== '') return explicit;

  const id = product?.packageTypeId ?? product?.defaultPackageTypeId ?? product?.defaultPackageId;
  if (id === undefined || id === null || id === '') return '-';

  const resolved = packageTypeNameById?.get?.(String(id)) || packageTypeNameById?.get?.(Number(id));
  return resolved || '-';
};

const ProductDetailsView = ({ product, t, packageTypeNameById }) => {
  if (!product) return null;

  const basicRows = [
    { label: t('products.itemCode'), value: product.itemCode },
    {
      label: t('products.category'),
      value: product.categoryName || product.categoryId,
    },
    { label: t('products.erpReference'), value: product.erpReference },
    {
      label: t('products.defaultPackage'),
      value: resolveDefaultPackageDisplay(product, packageTypeNameById),
    },
  ];

  const transportRows = [
    { label: t('products.baseUnitOfMeasure'), value: product.baseUom },
    {
      label: t('products.transportableVehicleCategory'),
      value: product.transportableVehicleCategory,
    },
    {
      label: t('products.perishableProduct'),
      value: product.isPerishable ? t('products.yes') : t('products.no'),
    },
    {
      label: t('products.expiryDate'),
      value: formatDateTimeForView(product.expiryDate) || t('products.notAvailable'),
    },
  ];

  const dimensionRows = [
    {
      label: t('products.productItemHeight'),
      value: product.height
        ? `${product.height} ${product.heightUnit || ''}`.trim()
        : t('products.notAvailable'),
    },
    {
      label: t('products.productItemWeight'),
      value: product.weight
        ? `${product.weight} ${product.weightUnit || ''}`.trim()
        : t('products.notAvailable'),
    },
    {
      label: t('products.productItemVolume'),
      value: product.volume
        ? `${product.volume} ${product.volumeUnit || ''}`.trim()
        : t('products.notAvailable'),
    },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
      >
        <Box>
          <Typography variant="h6">{product.name || t('products.itemDetails')}</Typography>
          <Typography variant="body2" color="text.secondary">
            #{product.id}
          </Typography>
        </Box>
      </Stack>
      <Divider />
      <InfoSection title={t('products.productInformation')} rows={basicRows} />
      <InfoSection
        title={t('products.transportInformation')}
        rows={transportRows}
      />
      <InfoSection
        title={t('products.productDimensionInformation')}
        rows={dimensionRows}
      />
      <InfoSection
        title={t('products.unitOfMeasure')}
        rows={[
          {
            label: t('products.unitOfMeasure'),
            value: formatUomSummary(product.uomData),
          },
        ]}
      />
    </Box>
  );
};

export default ProductPageV2;
