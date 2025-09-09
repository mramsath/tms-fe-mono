import React, { useEffect, useState } from 'react';
import ProductCard from './ProductCard';
import { getAllProducts, deleteProduct, createBulkProducts } from '../../../services/ProductService';
import { getAllCategories } from '../../../services/CategoryService';
import { Box, Button, useMediaQuery } from '@mui/material';
import { Calendar } from 'primereact/calendar';
import ProductForm from './ProductFormV2';
import { useTranslation } from 'react-i18next';
import AddIcon from '@mui/icons-material/Add';
import { ConfirmationDialog, GenericSearch, SplitButton, PaginationComponent, SnackbarComponent, SnackbarComponentMUI, ModalView, ExcelUpload } from '@tms/shared';
import ProductExcelTable from './ProductExcelTable';
import { generateProductExcelTemplate, processExcelFile } from '../../../utils/excelUtils';
import { convertExcelDataToJson, normalizeProductData } from '../../../utils/productUtils';
import { bulkUploadValidationSchema } from '../../../validation/productValidation';
import { exportToExcel, exportToCSV, formatDataForExport } from '@tms/shared';
import { saveAs } from 'file-saver';
import ExcelJS from 'exceljs';

const ProductPageV2 = () => {
    // Product export configuration
    const productExportHeaders = [
        'name',
        'itemCode',
        'categoryName',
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
        'width',
        'length',
        'quantity',
        'temperatureControlled',
        'hazardousMaterial',
        'fragility',
        'orientation',
        'handlingInstructions',
        'handlingCharge',
        'active'
    ];

    const productFieldMapping = {
        name: 'name',
        itemCode: 'itemCode',
        categoryName: 'categoryName',
        baseUom: 'baseUom',
        transportableVehicleCategory: 'transportableVehicleCategory',
        isPerishable: 'isPerishable',
        expiryDate: 'expiryDate',
        erpReference: 'erpReference',
        height: 'height',
        heightUnit: 'heightUnit',
        weight: 'weight',
        weightUnit: 'weightUnit',
        volume: 'volume',
        volumeUnit: 'volumeUnit',
        width: 'width',
        length: 'length',
        quantity: 'quantity',
        temperatureControlled: 'temperatureControlled',
        hazardousMaterial: 'hazardousMaterial',
        fragility: 'fragility',
        orientation: 'orientation',
        handlingInstructions: 'handlingInstructions',
        handlingCharge: 'handlingCharge',
        active: 'active'
    };

    const [products, setProducts] = useState([]);
    const [totalItems, setTotalItems] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [dateRange, setDateRange] = useState(null);
    const [showProductForm, setShowProductForm] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [categories, setCategories] = useState([]);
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

    const isMobile = useMediaQuery('(max-width: 885px)');
    const { t } = useTranslation('transportOrder');

    // Helper function to format date
    const formatDate = (date) => {
        if (!date) return null;
        return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    };

    const fetchProducts = async () => {
        try {
            const params = {
                page: currentPage - 1, // Convert to 0-based for API
                size: pageSize
            };

            // Add search query
            if (searchQuery.trim()) {
                params.search = searchQuery.trim();
            }

            // Add date range filter
            if (dateRange && dateRange.length === 2) {
                params.startDate = formatDate(dateRange[0]);
                params.endDate = formatDate(dateRange[1]);
            }

            const response = await getAllProducts(params);
            setProducts(response.content);
            setTotalItems(response.totalElements);
            setCurrentPage(response.currentPage + 1); // Convert back to 1-based for state
        } catch (error) {
            console.error('Error fetching products:', error);
            // setSnackbar({
            //     open: true,
            //     message: 'Error fetching products',
            //     severity: 'error',
            // });
        }
    };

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

    // Fetch products when filters change
    useEffect(() => {
        fetchProducts();
    }, [currentPage, pageSize, searchQuery, dateRange]);

    // Debounced search - reset to first page when searching
    useEffect(() => {
        const delayedSearch = setTimeout(() => {
            if (currentPage !== 1 && searchQuery) {
                setCurrentPage(1);
            }
        }, 500);

        return () => clearTimeout(delayedSearch);
    }, [searchQuery]);

    // Reset to first page when date range changes
    useEffect(() => {
        if (dateRange && currentPage !== 1) {
            setCurrentPage(1);
        }
    }, [dateRange]);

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

    const handleSearch = (query) => {
        setSearchQuery(query);
    };

    const handleDateRangeChange = (e) => {
        setDateRange(e.value);
    };

    const clearAllFilters = () => {
        setSearchQuery('');
        setDateRange(null);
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
            if (dateRange && dateRange.length === 2 && dateRange[0] && dateRange[1]) {
                const fromDate = formatDate(dateRange[0]);
                const toDate = formatDate(dateRange[1]);
                if (fromDate && toDate) {
                    exportParams.startDate = fromDate;
                    exportParams.endDate = toDate;
                }
            }

            // Fetch all products for export
            const exportResponse = await getAllProducts(exportParams);
            const allProductsForExport = exportResponse.content || [];

            if (allProductsForExport.length === 0) {
                setSnackbar({
                    open: true,
                    message: 'No products found to export',
                    severity: 'warning',
                });
                return;
            }

            // Export based on format
            if (format === 'csv') {
                // For CSV, flatten nested fields to match template structure
                const flattened = (allProductsForExport || []).map((p) => {
                    // Find category name by categoryId
                    let categoryName = '';
                    if (p.categoryId && categories && categories.length > 0) {
                        const category = categories.find(cat => cat.id === p.categoryId);
                        categoryName = category ? category.name : '';
                    } else if (p.category?.name) {
                        categoryName = p.category.name;
                    }

                    return {
                        name: p.name || '',
                        itemCode: p.itemCode || '',
                        categoryName: categoryName,
                        baseUom: p.baseUom || '',
                        transportableVehicleCategory: p.transportableVehicleCategory || '',
                        isPerishable: typeof p.isPerishable === 'boolean' ? (p.isPerishable ? 'true' : 'false') : (p.isPerishable || 'false'),
                        expiryDate: p.expiryDate || '',
                        erpReference: p.erpReference || '',
                        height: p.height || '',
                        heightUnit: p.heightUnit || '',
                        weight: p.weight || '',
                        weightUnit: p.weightUnit || '',
                        volume: p.volume || '',
                        volumeUnit: p.volumeUnit || '',
                        width: p.width || '',
                        length: p.length || '',
                        quantity: p.quantity || '',
                        temperatureControlled: typeof p.temperatureControlled === 'boolean' ? (p.temperatureControlled ? 'true' : 'false') : (p.temperatureControlled || ''),
                        hazardousMaterial: typeof p.hazardousMaterial === 'boolean' ? (p.hazardousMaterial ? 'true' : 'false') : (p.hazardousMaterial || ''),
                        fragility: p.fragility || '',
                        orientation: p.orientation || '',
                        handlingInstructions: p.handlingInstructions || '',
                        handlingCharge: p.handlingCharge || '',
                        active: typeof p.active === 'boolean' ? (p.active ? 'true' : 'false') : (p.active || 'true')
                    };
                });
                exportToCSV(flattened, productExportHeaders, 'Products_Export');
            } else {
                // For Excel, export into the same upload template with predefined columns and validation
                await exportProductsIntoTemplate(allProductsForExport, categories);
            }
            
            setSnackbar({
                open: true,
                message: `${allProductsForExport.length} products exported successfully to ${format.toUpperCase()}!`,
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

            // Define columns matching upload expectations
            sheet.columns = [
                { header: 'name', key: 'name', width: 25 },
                { header: 'itemCode', key: 'itemCode', width: 20 },
                { header: 'categoryName', key: 'categoryName', width: 20 },
                { header: 'baseUom', key: 'baseUom', width: 15 },
                { header: 'transportableVehicleCategory', key: 'transportableVehicleCategory', width: 25 },
                { header: 'isPerishable', key: 'isPerishable', width: 15 },
                { header: 'expiryDate', key: 'expiryDate', width: 20 },
                { header: 'erpReference', key: 'erpReference', width: 20 },
                { header: 'height', key: 'height', width: 12 },
                { header: 'heightUnit', key: 'heightUnit', width: 12 },
                { header: 'weight', key: 'weight', width: 12 },
                { header: 'weightUnit', key: 'weightUnit', width: 12 },
                { header: 'volume', key: 'volume', width: 12 },
                { header: 'volumeUnit', key: 'volumeUnit', width: 12 },
                { header: 'width', key: 'width', width: 12 },
                { header: 'length', key: 'length', width: 12 },
                { header: 'quantity', key: 'quantity', width: 12 },
                { header: 'temperatureControlled', key: 'temperatureControlled', width: 18 },
                { header: 'hazardousMaterial', key: 'hazardousMaterial', width: 18 },
                { header: 'fragility', key: 'fragility', width: 15 },
                { header: 'orientation', key: 'orientation', width: 15 },
                { header: 'handlingInstructions', key: 'handlingInstructions', width: 25 },
                { header: 'handlingCharge', key: 'handlingCharge', width: 18 },
                { header: 'active', key: 'active', width: 12 }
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

            // Style header with required fields highlighted
            const headerRow = sheet.getRow(1);
            headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
            const required = ['name', 'itemCode', 'categoryName', 'baseUom', 'transportableVehicleCategory', 'height', 'heightUnit', 'weight', 'weightUnit', 'volume', 'volumeUnit', 'active'];
            headerRow.eachCell((cell, colNumber) => {
                const key = sheet.columns[colNumber - 1]?.key;
                if (required.includes(key)) {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0000' } };
                } else {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
                }
            });

            // Add data validation for predefined values (same as template)
            // Apply validation to all rows including existing data and extra rows for editing
            const rowCount = Math.max(data.length + 10, 50); // Add extra rows for editing
            for (let row = 2; row <= rowCount; row++) {
                // Category Name dropdown (from hidden sheet)
                sheet.getCell(`C${row}`).dataValidation = {
                    type: 'list',
                    allowBlank: false,
                    formulae: ['=OFFSET(Categories!$B$2,0,0,COUNTA(Categories!$B:$B)-1,1)'],
                    showErrorMessage: true,
                    errorTitle: 'Invalid Category',
                    error: 'Please select a valid category name',
                };

                // Base UOM dropdown
                sheet.getCell(`D${row}`).dataValidation = {
                    type: 'list',
                    allowBlank: false,
                    formulae: ['"piece,box,pallet,bundle,set"'],
                    showErrorMessage: true,
                    errorTitle: 'Invalid Base UOM',
                    error: 'Please select a valid base unit of measure',
                };

                // Transportable Vehicle Category dropdown
                sheet.getCell(`E${row}`).dataValidation = {
                    type: 'list',
                    allowBlank: false,
                    formulae: ['"Truck,Van,Bike"'],
                    showErrorMessage: true,
                    errorTitle: 'Invalid Vehicle Category',
                    error: 'Please select a valid transportable vehicle category',
                };

                // Is Perishable dropdown
                sheet.getCell(`F${row}`).dataValidation = {
                    type: 'list',
                    allowBlank: true,
                    formulae: ['"true,false"'],
                    showErrorMessage: true,
                    errorTitle: 'Invalid Perishable Value',
                    error: 'Please select true or false',
                };

                // Height Unit dropdown
                sheet.getCell(`J${row}`).dataValidation = {
                    type: 'list',
                    allowBlank: false,
                    formulae: ['"cm,m,ft,inch"'],
                    showErrorMessage: true,
                    errorTitle: 'Invalid Height Unit',
                    error: 'Please select a valid height unit',
                };

                // Weight Unit dropdown
                sheet.getCell(`L${row}`).dataValidation = {
                    type: 'list',
                    allowBlank: false,
                    formulae: ['"kg,g,mg"'],
                    showErrorMessage: true,
                    errorTitle: 'Invalid Weight Unit',
                    error: 'Please select a valid weight unit',
                };

                // Volume Unit dropdown
                sheet.getCell(`N${row}`).dataValidation = {
                    type: 'list',
                    allowBlank: false,
                    formulae: ['"m³,cm³"'],
                    showErrorMessage: true,
                    errorTitle: 'Invalid Volume Unit',
                    error: 'Please select a valid volume unit',
                };

                // Temperature Controlled dropdown
                sheet.getCell(`R${row}`).dataValidation = {
                    type: 'list',
                    allowBlank: true,
                    formulae: ['"true,false"'],
                    showErrorMessage: true,
                    errorTitle: 'Invalid Temperature Controlled Value',
                    error: 'Please select true or false',
                };

                // Hazardous Material dropdown
                sheet.getCell(`S${row}`).dataValidation = {
                    type: 'list',
                    allowBlank: true,
                    formulae: ['"true,false"'],
                    showErrorMessage: true,
                    errorTitle: 'Invalid Hazardous Material Value',
                    error: 'Please select true or false',
                };

                // Active dropdown
                sheet.getCell(`Y${row}`).dataValidation = {
                    type: 'list',
                    allowBlank: false,
                    formulae: ['"true,false"'],
                    showErrorMessage: true,
                    errorTitle: 'Invalid Active Value',
                    error: 'Please select true or false',
                };

                // Set number format for numeric fields
                sheet.getCell(`I${row}`).numFmt = '0.00'; // height
                sheet.getCell(`K${row}`).numFmt = '0.00'; // weight
                sheet.getCell(`M${row}`).numFmt = '0.00'; // volume
                sheet.getCell(`O${row}`).numFmt = '0.00'; // width
                sheet.getCell(`P${row}`).numFmt = '0.00'; // length
                sheet.getCell(`Q${row}`).numFmt = '0.00'; // quantity
                sheet.getCell(`V${row}`).numFmt = '0.00'; // handlingCharge
            }

            // Write product rows starting from row 2
            (data || []).forEach((p, index) => {
                // Find category name by categoryId
                let categoryName = '';
                if (p.categoryId && categoryData && categoryData.length > 0) {
                    const category = categoryData.find(cat => cat.id === p.categoryId);
                    categoryName = category ? category.name : '';
                } else if (p.category?.name) {
                    categoryName = p.category.name;
                }

                // Add row at the correct position (row 2 + index)
                const rowNumber = 2 + index;
                sheet.getRow(rowNumber).values = [
                    p.name || '',
                    p.itemCode || '',
                    categoryName,
                    p.baseUom || '',
                    p.transportableVehicleCategory || '',
                    typeof p.isPerishable === 'boolean' ? (p.isPerishable ? 'true' : 'false') : (p.isPerishable || 'false'),
                    p.expiryDate || '',
                    p.erpReference || '',
                    p.height || '',
                    p.heightUnit || '',
                    p.weight || '',
                    p.weightUnit || '',
                    p.volume || '',
                    p.volumeUnit || '',
                    p.width || '',
                    p.length || '',
                    p.quantity || '',
                    typeof p.temperatureControlled === 'boolean' ? (p.temperatureControlled ? 'true' : 'false') : (p.temperatureControlled || ''),
                    typeof p.hazardousMaterial === 'boolean' ? (p.hazardousMaterial ? 'true' : 'false') : (p.hazardousMaterial || ''),
                    p.fragility || '',
                    p.orientation || '',
                    p.handlingInstructions || '',
                    p.handlingCharge || '',
                    typeof p.active === 'boolean' ? (p.active ? 'true' : 'false') : (p.active || 'true')
                ];
            });

            // Add empty rows after existing data for users to add new products
            const emptyRowsCount = 10;
            for (let i = 0; i < emptyRowsCount; i++) {
                const emptyRowNumber = 2 + (data || []).length + i;
                sheet.getRow(emptyRowNumber).values = new Array(24).fill('');
            }

            // Add borders to all rows (header + data + empty rows)
            const totalRows = 1 + (data || []).length + 10; // header + data + empty rows
            for (let rowNum = 1; rowNum <= totalRows; rowNum++) {
                const row = sheet.getRow(rowNum);
                row.eachCell((cell) => {
                    cell.border = {
                        top: { style: 'thin' },
                        left: { style: 'thin' },
                        bottom: { style: 'thin' },
                        right: { style: 'thin' },
                    };
                });
            }

            // Download
            const buffer = await workbook.xlsx.writeBuffer();
            saveAs(new Blob([buffer]), `Product_Export_${new Date().toISOString().split('T')[0]}.xlsx`);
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
                        schemaKey => schemaKey.toLowerCase() === key.toLowerCase()
                    );
                    // Always include the field in validation, even if empty
                    rowObj[key] = (idx !== -1 && row[idx] !== undefined && row[idx] !== null) 
                        ? row[idx] 
                        : '';
                });

                const errors = {};
                try {
                    bulkUploadValidationSchema.validateSync(rowObj, { abortEarly: false });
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
                schemaKey => schemaKey.toLowerCase() === key.toLowerCase()
            );
            // Always include the field in validation, even if empty
            rowObj[key] = (idx !== -1 && editRowData[idx] !== undefined && editRowData[idx] !== null) 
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

        // Update validatedProductData with the remaining data
        if (updatedTableData.length > 1) { // More than just headers
            const updatedValidatedData = convertExcelDataToJson(updatedTableData);
            // setValidatedProductData(updatedValidatedData);
        } else {
            // setValidatedProductData([]);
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
        if (!tableData || tableData.length < 2) return;
        
        const jsonData = convertExcelDataToJson(tableData);
        
        // Normalize data with category mapping
        const normalizedData = jsonData.map(productData => 
            normalizeProductData(productData, categories)
        );

        try {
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
        }
    };

    if (showProductForm) {
        return <ProductForm product={selectedProduct} />;
    }

    return (
        <Box sx={{
            height: '84vh',
            backgroundColor: '#F7F7F7',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
        }}>
            {/* Header Section with Tabs and Controls */}
            <Box display="flex" flexWrap={'wrap'} justifyContent="space-between" alignItems="center" gap={2} style={{ height: 'auto', position: 'sticky', top: 0, zIndex: 10, backgroundColor: '#F7F7F7' }}>
                {/* Controls Section */}
                <Box display="flex" alignItems="center" width={isMobile ? '100%' : 'auto'} gap={isMobile ? 1 : '16px'}>
                    <Calendar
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
                    />

                    <GenericSearch
                        onSearch={handleSearch}
                        placeholder="Search Products"
                        isMobile={isMobile}
                        value={searchQuery}
                    />
                    
                    {/* Clear Filters Button */}
                    {(searchQuery || dateRange) && (
                        <Button 
                            variant="outlined" 
                            onClick={clearAllFilters}
                            size="small"
                            sx={{ whiteSpace: 'nowrap' }}
                        >
                            Clear Filters
                        </Button>
                    )}
                </Box>

                <SplitButton
                    label={t('products.newProduct')}
                    onLabelClick={() => setShowProductForm(true)}
                    showDropdown={true}
                    onExport={handleExportProducts}
                    onImport={() => setModalOpen(true)}
                    exportLabel="Export Products"
                    importLabel="Import Products"
                />
            </Box>

            {/* Content Section */}
            <Box sx={{ flex: 1, overflow: 'auto' }}>
                <Box display="flex" flexWrap="wrap" gap={2} padding={2}>
                    {products.length === 0 ? (
                        <Box sx={{ 
                            width: "100%", 
                            display: "flex", 
                            justifyContent: "center", 
                            alignItems: "center",
                            color: "#666",
                            fontSize: "1.1rem"
                        }}>
                            {searchQuery || dateRange 
                                ? "No products found matching your criteria" 
                                : "No products found"
                            }
                        </Box>
                    ) : (
                        products.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                onDelete={openConfirmation}
                                onUpdate={handleUpdate}
                            />
                        ))
                    )}
                </Box>
            </Box>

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
                message="Do you really want to delete this product?"
                header="Delete Confirmation"
            />

            {/* Excel Upload Modal */}
            <ModalView
                open={modalOpen}
                onClose={handleModalClose}
                maxWidth={previewData ? 'md' : 'sm'}
            >
                <ExcelUpload
                    handleDownloadTemplate={handleDownloadTemplate}
                    handleFileUpload={handleFileUpload}
                    uploadStatus={uploadStatus}
                    uploadMessage={uploadMessage}
                    uploading={uploading}
                />
                {/* Editable Preview Table - Show when there's data */}
                {previewData && previewData.length > 0 && (uploadStatus === 'error' || uploadStatus === 'success') && (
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
                    />
                )}
            </ModalView>
        </Box>
    );
};

export default ProductPageV2;