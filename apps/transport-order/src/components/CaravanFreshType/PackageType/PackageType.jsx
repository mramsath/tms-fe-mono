import React, { useEffect, useState } from 'react';
import PackageTypeCard from './PackageCard';
import GridViewIcon from '@mui/icons-material/GridView';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import PackageTypeTable from './PackageTypeTable';
import {
  getAllPackageTypes,
  deletePackageType,
} from '../../../services/packageTypeService';
import {
  Alert,
  Box,
  Button,
  Typography,
  useMediaQuery,
  useTheme,
  Divider,
  IconButton,
  Stack,
} from '@mui/material';
import PackageTypeForm from './PackageForm';
import {
  ConfirmationDialog,
  GenericSearch,
  SplitButton,
  PaginationComponent,
  SnackbarComponentMUI,
  ModalView,
  PageLoader,
  StatusIndicators,
  StatusDropdown,
} from '@tms/shared';
import PackageExcelTable from './PackageExcelTable';
import PackageTypeExcelModal from './PackageTypeExcelModal';
import {
  generatePackageExcelTemplate,
  processExcelFile,
} from '../../../utils/excelUtils';
import {
  convertExcelDataToJson,
  normalizePackageData,
} from '../../../utils/packageUtils';
import { bulkUploadValidationSchema } from '../../../validation/packageValidation';
import { exportToExcel, exportToCSV } from '@tms/shared';
import { saveAs } from 'file-saver';
import ExcelJS from 'exceljs';
import { getTenantColors } from '@tms/shared';
import { createBulkPackages } from '../../../services/packageService';
import { useTranslation } from 'react-i18next';

const PackageTypePageV2 = ({ userEmail }) => {
  const themeColors = getTenantColors(userEmail);
  // Package export configuration
  const packageExportHeaders = ['name', 'description', 'active'];

  const packageFieldMapping = {
    name: 'name',
    description: 'description',
    active: 'active',
  };

  const [packageTypes, setPackageTypes] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [displayMode, setDisplayMode] = useState('grid');
  // const [dateRange, setDateRange] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedPackageType, setSelectedPackageType] = useState(null);
  const [viewPackageType, setViewPackageType] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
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
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [packageTypeStatuses, setPackageTypeStatuses] = useState([
    { status: 'All', displayName: 'All', count: 0 },
  ]);
  const [isStatusDropdown, setIsStatusDropdown] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { t } = useTranslation('transportOrder');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));

  const fetchPackageTypes = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage - 1,
        size: pageSize,
      };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      // if (dateRange && dateRange.length === 2) {
      //   params.startDate = dateRange[0]?.toISOString().split('T')[0];
      //   params.endDate = dateRange[1]?.toISOString().split('T')[0];
      // }
      const response = await getAllPackageTypes(params);

      setPackageTypes(response.content);
      setTotalItems(response.totalElements);
      setPackageTypeStatuses((prev) =>
        prev.map((item) =>
          item.status === 'All'
            ? { ...item, count: response.totalElements }
            : item
        )
      );
    } catch (error) {
      setPackageTypes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setIsStatusDropdown(isMobile);
  }, [isMobile]);

  useEffect(() => {
    fetchPackageTypes();
  }, [currentPage, pageSize, searchQuery, refreshTrigger]);

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (currentPage !== 1) setCurrentPage(1);
    }, 500);
    return () => clearTimeout(delayedSearch);
  }, [searchQuery]);

  const handlePageChange = (newPage) => setCurrentPage(newPage);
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
      await deletePackageType(id);
      setSnackbar({
        open: true,
        message: 'Package type deleted successfully',
        severity: 'success',
      });
      setRefreshTrigger((prev) => prev + 1);
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Error deleting package type',
        severity: 'error',
      });
    }
    // Refetch after delete - reset to page 1 to trigger useEffect
    setCurrentPage(1);
    setSearchQuery('');
  };
  const handleUpdate = (packageType) => {
    setSelectedPackageType(packageType);
    setShowForm(true);
  };
  const handleOpenViewModal = (packageType) => {
    if (!packageType) return;
    setViewPackageType(packageType);
    setViewModalOpen(true);
  };
  const handleCloseViewModal = () => {
    setViewModalOpen(false);
    setViewPackageType(null);
  };
  const handleViewEdit = () => {
    if (!viewPackageType) return;
    handleCloseViewModal();
    handleUpdate(viewPackageType);
  };
  const handleSearch = (query) => setSearchQuery(query);
  const handleStatusClick = (status) => {
    setSelectedStatus(status);
    setCurrentPage(1);
  };
  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedStatus('All');
    setCurrentPage(1);
  };

  // Excel upload handlers
  const handleDownloadTemplate = () => {
    try {
      generatePackageExcelTemplate();
    } catch (error) {
      console.error('Error generating template:', error);
      setSnackbar({
        open: true,
        message: 'Error generating template. Please try again.',
        severity: 'error',
      });
    }
  };

  // Export packages handler
  const handleExportPackages = async (format = 'excel') => {
    try {
      // Fetch all packages for export (up to 1000) regardless of current pagination
      const exportParams = {
        page: 0,
        size: 1000,
        search: searchQuery?.trim() || undefined,
      };

      // Add date range if set
      // if (dateRange && dateRange.length === 2 && dateRange[0] && dateRange[1]) {
      //   const fromDate = dateRange[0]?.toISOString().split('T')[0];
      //   const toDate = dateRange[1]?.toISOString().split('T')[0];
      //   if (fromDate && toDate) {
      //     exportParams.startDate = fromDate;
      //     exportParams.endDate = toDate;
      //   }
      // }

      // Fetch all packages for export
      const exportResponse = await getAllPackageTypes(exportParams);
      const allPackagesForExport = exportResponse.content || [];

      if (allPackagesForExport.length === 0) {
        setSnackbar({
          open: true,
          message: 'No packages found to export',
          severity: 'warning',
        });
        return;
      }

      // Export based on format
      if (format === 'csv') {
        // For CSV, flatten nested fields to match template structure
        const flattened = (allPackagesForExport || []).map((p) => ({
          name: p.name || '',
          description: p.description || '',
          active:
            typeof p.active === 'boolean'
              ? p.active
                ? 'true'
                : 'false'
              : p.active || '',
        }));
        exportToCSV(flattened, packageExportHeaders, 'Packages_Export');
      } else {
        // For Excel, export into the same upload template with predefined columns
        await exportPackagesIntoTemplate(allPackagesForExport);
      }

      setSnackbar({
        open: true,
        message: `${
          allPackagesForExport.length
        } packages exported successfully to ${format.toUpperCase()}!`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Error exporting packages:', error);
      setSnackbar({
        open: true,
        message: 'Error exporting packages. Please try again.',
        severity: 'error',
      });
    }
  };

  // Export packages by filling the existing Package upload template with current data
  const exportPackagesIntoTemplate = async (data) => {
    try {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Package Upload');

      // Define columns matching upload expectations
      sheet.columns = [
        { header: 'name', key: 'name', width: 25 },
        { header: 'description', key: 'description', width: 30 },
        { header: 'active', key: 'active', width: 15 },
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

      // Write package rows
      (data || []).forEach((p) => {
        sheet.addRow({
          name: p.name || '',
          description: p.description || '',
          active:
            typeof p.active === 'boolean'
              ? p.active
                ? 'true'
                : 'false'
              : p.active || '',
        });
      });

      // No borders

      // Download
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer]),
        `Package_Upload_Template_Filled_${
          new Date().toISOString().split('T')[0]
        }.xlsx`
      );
    } catch (error) {
      console.error('Error exporting packages into template:', error);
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
      const res = await createBulkPackages(jsonData);
      if (res && !res.error) {
        setSnackbar({
          open: true,
          message: 'Packages created successfully!',
          severity: 'success',
        });
        setCurrentPage(1);
        setSearchQuery('');
        handleModalClose();
      } else {
        setSnackbar({
          open: true,
          message: res?.message || 'Bulk package creation failed.',
          severity: 'error',
        });
      }
    } catch (error) {
      let message = 'Bulk package creation failed.';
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

  if (showForm) {
    return (
      <PackageTypeForm
        packageType={selectedPackageType}
        onBack={() => {
          setShowForm(false);
          setSelectedPackageType(null);
        }}
        onSuccess={() => {
          setShowForm(false);
          setSelectedPackageType(null);
          setCurrentPage(1);
          setSearchQuery('');
          setRefreshTrigger((prev) => prev + 1);
        }}
      />
    );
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
          <Box sx={{ minWidth: 120 }}>
            {isStatusDropdown ? (
              <StatusDropdown
                value={selectedStatus}
                onChange={(e) => handleStatusClick(e.target.value)}
                options={packageTypeStatuses}
              />
            ) : (
              <StatusIndicators
                statuses={packageTypeStatuses.map((s) => ({
                  ...s,
                  status: s.displayName || s.status,
                }))}
                selectedStatus={
                  selectedStatus === 'All'
                    ? 'All'
                    : packageTypeStatuses.find(
                        (s) => s.status === selectedStatus
                      )?.displayName || selectedStatus
                }
                handleStatusClick={(displayName) => {
                  const statusObj = packageTypeStatuses.find(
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
            placeholder="Search Package Types"
            isMobile={isMobile}
            value={searchQuery}
          />
          {searchQuery || selectedStatus !== 'All' ? (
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
          ) : null}
          <SplitButton
            label="Package"
            onLabelClick={() => setShowForm(true)}
            showDropdown={true}
            onExport={handleExportPackages}
            onImport={() => setModalOpen(true)}
            exportLabel="Export Packages"
            importLabel="Import Packages"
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
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <PageLoader
            message={`${t('packageTypes.loading')}`}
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
            {packageTypes.length === 0 ? (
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
                  ? 'No package types found matching your criteria'
                  : 'No package types found'}
              </Box>
            ) : (
              packageTypes.map((packageType) => (
                <PackageTypeCard
                  key={packageType.packageTypeId}
                  packageType={packageType}
                  onDelete={openConfirmation}
                  onUpdate={handleUpdate}
                  onView={handleOpenViewModal}
                />
              ))
            )}
          </Box>
        ) : (
          <PackageTypeTable
            packageTypes={packageTypes}
            onView={handleOpenViewModal}
            onEdit={handleUpdate}
            onDelete={(id) => openConfirmation(id)}
          />
        )}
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
        message="Do you really want to delete this package type?"
        header="Delete Confirmation"
      />
      {/* Excel Upload Modal */}
      <ModalView
        open={modalOpen}
        onClose={handleModalClose}
        maxWidth={tableData ? 'md' : 'sm'}
      >
        <PackageTypeExcelModal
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
          <PackageExcelTable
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
        </PackageTypeExcelModal>
      </ModalView>
      <ModalView
        open={viewModalOpen}
        onClose={handleCloseViewModal}
        title="Package Type Details"
        maxWidth="sm"
        hideActions
        contentSx={{ p: 2 }}
        titleSx={{ py: 1.5 }}
        headerActions={
          viewPackageType ? (
            <>
              <IconButton
                size="small"
                aria-label="edit package type"
                onClick={handleViewEdit}
              >
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                aria-label="close package view"
                onClick={handleCloseViewModal}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </>
          ) : null
        }
      >
        {viewPackageType ? (
          <PackageDetailsView packageType={viewPackageType} />
        ) : (
          <Box sx={{ minHeight: 120 }}>Loading...</Box>
        )}
      </ModalView>
    </Box>
  );
};

const PackageDetailsView = ({ packageType }) => {
  if (!packageType) return null;

  const attributeRows = (packageType.attributes || []).map((attr, index) => ({
    label: attr.type || attr.name || `Attribute ${index + 1}`,
    value: formatAttributeValue(attr),
  }));

  const generalRows = [
    {
      label: 'Package Type ID',
      value: packageType.packageTypeId ?? 'N/A',
    },
    {
      label: 'Name',
      value: packageType.name || 'N/A',
    },
    {
      label: 'Description',
      value: packageType.description || 'N/A',
    },
    {
      label: 'Active',
      value:
        typeof packageType.active === 'boolean'
          ? packageType.active
            ? 'Yes'
            : 'No'
          : packageType.status || 'N/A',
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
          <Typography variant="h6">
            {packageType.name || 'Package type details'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            #{packageType.packageTypeId ?? 'N/A'}
          </Typography>
        </Box>
        <Stack alignItems="flex-end" spacing={0.25}>
          <Typography variant="caption" color="text.secondary">
            Created
          </Typography>
          <Typography variant="body2" fontWeight={600}>
            {formatDateTimeForView(packageType.createdAt)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Updated
          </Typography>
          <Typography variant="body2" fontWeight={600}>
            {formatDateTimeForView(packageType.updatedAt)}
          </Typography>
        </Stack>
      </Stack>

      <Divider />

      <InfoSection title="General Information" rows={generalRows} />

      <Divider />

      <InfoSection
        title="Attributes"
        rows={
          attributeRows.length > 0
            ? attributeRows
            : [{ label: 'Attributes', value: 'No attributes added' }]
        }
      />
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
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: 0.75,
      }}
    >
      {rows.map((row, index) => (
        <InfoRow
          key={`${row.label}-${index}`}
          label={row.label}
          value={row.value}
        />
      ))}
    </Box>
  </Box>
);

const InfoRow = ({ label, value }) => (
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
      {value ?? 'N/A'}
    </Typography>
  </Box>
);

const formatAttributeValue = (attr) => {
  if (!attr) return 'N/A';
  const isColor =
    attr.type === 'Color' ||
    (attr.name && attr.name.toLowerCase().includes('color'));
  const rawValue = attr.value ?? attr.numberValue ?? attr.stringValue ?? '';
  const unit = attr.unit ?? attr.unitName ?? attr.unitLabel ?? '';
  if (isColor && attr.value) {
    return attr.value;
  }
  if (
    rawValue === undefined ||
    rawValue === null ||
    (typeof rawValue === 'string' && rawValue.trim() === '')
  ) {
    return 'N/A';
  }
  if (unit) {
    return `${rawValue} ${unit}`.trim();
  }
  return String(rawValue);
};

const formatDateTimeForView = (value) => {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  return parsed.toLocaleString();
};

export default PackageTypePageV2;
