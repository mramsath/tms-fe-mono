import { getTenantColors, StatusDropdown } from '@tms/shared';
import React, { useEffect, useState, useRef } from 'react';
import CategoryCard from './CategoryCard';
import {
  getAllCategories,
  deleteCategory,
  updateCategory,
  createBulkCategories,
  updateBulkCategories,
  deleteBulkCategories,
} from '../../../services/CategoryService';
import {
  Alert,
  Box,
  Button,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import CategoryForm from './CategoryForm';
import GridViewIcon from '@mui/icons-material/GridView';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import CategoryTable from './CategoryTable';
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
import CategoryExcelTable from './CategoryExcelTable';
import CategoryExcelModal from './CategoryExcelModal';
import {
  generateCategoryExcelTemplate,
  processExcelFile,
} from '../../../utils/excelUtils';
import { convertExcelDataToJson } from '../../../utils/categoryUtils';
import { bulkUploadValidationSchema } from '../../../validation/categoryValidation';
import { exportToCSV } from '@tms/shared';
import { saveAs } from 'file-saver';
import ExcelJS from 'exceljs';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';

const CategoryPageV2 = ({ userEmail }) => {
  const themeColors = getTenantColors(userEmail);
  // Category export configuration
  const categoryExportHeaders = ['id', 'name', 'description'];

  const categoryFieldMapping = {
    id: 'id',
    name: 'name',
    description: 'description',
  };

  const [categories, setCategories] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [categoryStatuses, setCategoryStatuses] = useState([
    { status: 'All', displayName: 'All', count: 0 },
  ]);
  const [dateRange, setDateRange] = useState(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  // Selection mode states
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [viewMode, setViewMode] = useState('normal');
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const showCheckboxes = viewMode === 'select';
  const [displayMode, setDisplayMode] = useState('grid');
  const [modalOpen, setModalOpen] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [tableData, setTableData] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);

  const { t } = useTranslation('transportOrder');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const [isStatusDropdown, setIsStatusDropdown] = useState(false);

  // Track refs to avoid duplicate fetches
  const hasActivatedPaginationRef = useRef(false);
  const hasActivatedSearchClearRef = useRef(false);

  useEffect(() => {
    setIsStatusDropdown(isMobile);
  }, [isMobile]);

  // Helper function to format date
  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
  };

  // Main effect - fetch categories when page, pageSize, search, or dateRange changes
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const params = {
          page: 0, // Always fetch from page 0 for client-side filtering
          size: 1000, // Fetch more items to allow client-side filtering/pagination
          sort: 'id,desc',
        };

        const response = await getAllCategories(params);
        let filteredContent = response.content || [];

        // Apply search filter client-side since backend doesn't support it
        if (searchQuery.trim()) {
          const searchLower = searchQuery.trim().toLowerCase();
          filteredContent = filteredContent.filter(
            (category) =>
              category.id.toString().includes(searchLower) ||
              (category.name && category.name.toLowerCase().includes(searchLower)) ||
              (category.description && category.description.toLowerCase().includes(searchLower))
          );
        }

        // Apply pagination after filtering
        const startIdx = (currentPage - 1) * pageSize;
        const endIdx = startIdx + pageSize;
        const paginatedContent = filteredContent.slice(startIdx, endIdx);

        console.log('Fetching categories with params:', params);
        console.log('After filtering:', filteredContent.length, 'categories');
        console.log('Current page results:', paginatedContent);

        setCategories(paginatedContent);
        setTotalItems(filteredContent.length);
        setCategoryStatuses((prev) =>
          prev.map((item) =>
            item.status === 'All'
              ? { ...item, count: filteredContent.length }
              : item
          )
        );
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [currentPage, pageSize, searchQuery]);

  // Debounced search effect - only for non-empty search
  useEffect(() => {
    const trimmed = (searchQuery || '').trim();
    if (!trimmed) {
      return; // Don't debounce empty search, handled by search-clear effect
    }
    
    const delayedSearch = setTimeout(() => {
      if (currentPage !== 1) {
        setCurrentPage(1); // Triggers main fetch via dependency
      }
    }, 500);

    return () => clearTimeout(delayedSearch);
  }, [searchQuery, currentPage]);

  // Pagination and search change effect with first-run skip
  useEffect(() => {
    // ⛔ Skip first run after initial load to avoid double fetch
    if (!hasActivatedPaginationRef.current) {
      hasActivatedPaginationRef.current = true;
      return;
    }
    // Main fetch is already triggered by dependencies in main effect
  }, [currentPage, pageSize, searchQuery]);

  // Search clear effect - trigger fetch when search is emptied
  useEffect(() => {
    if (!hasActivatedSearchClearRef.current) {
      hasActivatedSearchClearRef.current = true;
      return;
    }
    if (!(searchQuery || '').trim()) {
      // Search was just cleared, reset to page 1 to trigger fetch
      setCurrentPage(1);
    }
  }, [searchQuery]);

  // Date range effect - COMMENTED OUT
  // useEffect(() => {
  //     if (currentPage !== 1) {
  //         setCurrentPage(1); // This will trigger fetchCategories via the main effect
  //     } else {
  //         fetchCategories(); // If already on page 1, fetch directly
  //     }
  // }, [dateRange]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  const openConfirmation = (id) => {
    setSelectedId(id);
    setShowConfirm(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteCategory(id);
      setSnackbar({
        open: true,
        message: 'Category deleted successfully',
        severity: 'success',
      });
      setCurrentPage(1);
      setSearchQuery('');
    } catch (error) {
      console.error('Error deleting category:', error.response.data.message);

      // Check if error is due to foreign key constraint
      const errorMessage = error.response?.data?.message || '';
      let displayMessage = 'Error deleting category: ' + errorMessage;

      if (
        errorMessage.includes(
          'could not execute statement [ERROR: update or delete on table "product" violates foreign key constraint'
        )
      ) {
        displayMessage =
          "Can't delete this category since it's still referenced by some products. Try removing the products or references first.";
      }

      setSnackbar({
        open: true,
        message: displayMessage,
        severity: 'error',
      });
    }
  };

  const handleUpdate = (category) => {
    setSelectedCategory(category);
    setShowCategoryForm(true);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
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

  // Selection mode handlers
  const handleToggleSelectionMode = () => {
    setIsSelectionMode((prev) => {
      const next = !prev;
      setViewMode(next ? 'select' : 'normal');
      if (!next) {
        setSelectedCategories([]);
      }
      return next;
    });
  };

  const handleCheckboxToggle = (id) => {
    setSelectedCategories((prevSelected) => {
      let updatedSelected = [...prevSelected];
      const selectedCategory = categories.find(
        (category) => category.id === id
      );

      if (updatedSelected.some((category) => category.id === id)) {
        // Remove the category if it is already selected
        updatedSelected = updatedSelected.filter(
          (category) => category.id !== id
        );
      } else if (selectedCategory) {
        // Add the full category object if it is not already selected
        updatedSelected.push(selectedCategory);
      }

      // If no categories selected, switch back to normal view
      if (updatedSelected.length === 0) {
        setViewMode('normal');
        setIsSelectionMode(false);
      }

      return updatedSelected;
    });
  };

  const allSelected =
    categories.length > 0 && selectedCategories.length === categories.length;
  const someSelected =
    selectedCategories.length > 0 &&
    selectedCategories.length < categories.length;

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedCategories(categories);
    } else {
      setSelectedCategories([]);
      // Switch back to normal view when unchecking select all
      setViewMode('normal');
      setIsSelectionMode(false);
    }
  };

  const handleBulkDelete = async () => {
    try {
      const categoryIds = selectedCategories.map((category) => category.id);
      await deleteBulkCategories(categoryIds);
      setSnackbar({
        open: true,
        message: `${selectedCategories.length} categories deleted successfully`,
        severity: 'success',
      });
      setSelectedCategories([]);
      setViewMode('normal');
      setIsSelectionMode(false);
      // Refresh the categories list
      setCurrentPage(1);
      setSearchQuery('');
    } catch (error) {
      console.error('Error deleting categories:', error);
      setSnackbar({
        open: true,
        message: 'Error deleting categories',
        severity: 'error',
      });
    }
  };

  // Excel upload handlers
  const handleDownloadTemplate = () => {
    try {
      generateCategoryExcelTemplate();
    } catch (error) {
      console.error('Error generating template:', error);
      setSnackbar({
        open: true,
        message: 'Error generating template. Please try again.',
        severity: 'error',
      });
    }
  };

  // Export categories handler
  const handleExportCategories = async (format = 'excel') => {
    try {
      // Fetch all categories for export (up to 1000) regardless of current pagination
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

      // Fetch all categories for export
      const exportResponse = await getAllCategories(exportParams);
      const allCategoriesForExport = exportResponse.content || [];

      if (allCategoriesForExport.length === 0) {
        setSnackbar({
          open: true,
          message: 'No categories found to export',
          severity: 'warning',
        });
        return;
      }

      // Export based on format
      if (format === 'csv') {
        // For CSV, include id to enable bulk update on re-import
        const flattened = (allCategoriesForExport || []).map((c) => ({
          id: c.id || '',
          name: c.name || '',
          description: c.description || '',
        }));
        exportToCSV(flattened, categoryExportHeaders, 'Categories_Export');
      } else {
        // For Excel, export into the same upload template with predefined columns
        await exportCategoriesIntoTemplate(allCategoriesForExport);
      }

      setSnackbar({
        open: true,
        message: `${allCategoriesForExport.length
          } categories exported successfully to ${format.toUpperCase()}!`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Error exporting categories:', error);
      setSnackbar({
        open: true,
        message: 'Error exporting categories. Please try again.',
        severity: 'error',
      });
    }
  };

  // Export categories by filling the existing Category upload template with current data
  const exportCategoriesIntoTemplate = async (data) => {
    try {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Category Upload');

      // Define columns including id for bulk updates
      sheet.columns = [
        { header: 'id', key: 'id', width: 12 },
        { header: 'name', key: 'name', width: 25 },
        { header: 'description', key: 'description', width: 30 },
      ];

      // Style header with required fields highlighted
      const headerRow = sheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
      const required = ['name'];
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

      // Write category rows (include id)
      (data || []).forEach((c) => {
        sheet.addRow({
          id: c.id || '',
          name: c.name || '',
          description: c.description || '',
        });
      });

      // No borders

      // Download
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer]),
        `Category_Upload_Template_Filled_${new Date().toISOString().split('T')[0]
        }.xlsx`
      );
    } catch (error) {
      console.error('Error exporting categories into template:', error);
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

    try {
      setUploading(true);
      // Split into updates (with id) and creates (without id)
      const updates = jsonData.filter((c) => c.id);
      const creates = jsonData.filter((c) => !c.id);

      if (updates.length > 0) {
        await updateBulkCategories(updates);
      }

      if (creates.length > 0) {
        await createBulkCategories(creates);
      }

      setSnackbar({
        open: true,
        message: `Successfully processed ${jsonData.length} category record(s)!`,
        severity: 'success',
      });
      setCurrentPage(1);
      setSearchQuery('');
      handleModalClose();
    } catch (error) {
      let message = 'Bulk category creation failed.';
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

  if (showCategoryForm) {
    return <CategoryForm category={selectedCategory} />;
  }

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
                options={categoryStatuses}
              />
            ) : (
              <StatusIndicators
                statuses={categoryStatuses.map((s) => ({
                  ...s,
                  status: s.displayName || s.status,
                }))}
                selectedStatus={
                  selectedStatus === 'All'
                    ? 'All'
                    : categoryStatuses.find((s) => s.status === selectedStatus)
                      ?.displayName || selectedStatus
                }
                handleStatusClick={(displayName) => {
                  const statusObj = categoryStatuses.find(
                    (s) =>
                      s.displayName === displayName || s.status === displayName
                  );
                  handleStatusClick(statusObj?.status || displayName);
                }}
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
            placeholder="Search Categories"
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
              Clear Filters
            </Button>
          )}{' '}
          <SplitButton
            label={t('categories.newCategory')}
            onLabelClick={() => setShowCategoryForm(true)}
            showDropdown={true}
            onExport={handleExportCategories}
            onImport={() => setModalOpen(true)}
            exportLabel="Export Categories"
            importLabel="Import Categories"
            onExecute={handleToggleSelectionMode}
            executeLabel={
              isSelectionMode ? 'Cancel selection' : 'Select to delete'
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
            message="Loading categories..."
            height="400px"
            backgroundColor={themeColors.cardBackground || '#fff'}
            sx={{
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              marginRight: '10px',
            }}
          />
        ) : displayMode === 'grid' ? (
          <Box display="flex" flexWrap="wrap" gap={2}>
            {categories.length === 0 ? (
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
                {searchQuery || selectedStatus !== 'All'
                  ? 'No categories found matching your criteria'
                  : 'No categories found'}
              </Box>
            ) : (
              categories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  onDelete={openConfirmation}
                  onUpdate={handleUpdate}
                  isChecked={selectedCategories.some(
                    (c) => c.id === category.id
                  )}
                  onCheckboxToggle={handleCheckboxToggle}
                  showCheckboxes={showCheckboxes}
                />
              ))
            )}
          </Box>
        ) : (
          <CategoryTable
            categories={categories}
            onView={(id) => {
              const category = categories.find((c) => c.id === id);
              if (category) handleUpdate(category);
            }}
            onEdit={(category) => handleUpdate(category)}
            onDelete={(id) => openConfirmation(id)}
          />
        )}
      </Box>

      {isSelectionMode && (
        <BulkSelectionBar
          selectedCount={selectedCategories.length}
          totalCount={categories.length}
          allSelected={allSelected}
          someSelected={someSelected}
          onToggleAll={handleSelectAll}
          itemLabel="categorie"
          onPrimaryAction={handleBulkDelete}
          primaryActionLabel="Delete Selected Categories"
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
        message="Do you really want to delete this category?"
        header="Delete Confirmation"
      />

      {/* Excel Upload Modal */}
      <ModalView
        open={modalOpen}
        onClose={handleModalClose}
        maxWidth={tableData ? 'md' : 'sm'}
      >
        <CategoryExcelModal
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
          <CategoryExcelTable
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
        </CategoryExcelModal>
      </ModalView>
    </Box>
  );
};

export default CategoryPageV2;
