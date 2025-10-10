import React, { useEffect, useState } from 'react';
import PackageTypeCard from './PackageCard';
import {
  getAllPackages,
  deletePackage,
} from '../../../services/packageService';
import { Box, Button, useMediaQuery } from '@mui/material';
import { Calendar } from 'primereact/calendar';
import PackageTypeForm from './PackageForm';
import AddIcon from '@mui/icons-material/Add';
import {
  ConfirmationDialog,
  GenericSearch,
  SplitButton,
  PaginationComponent,
  SnackbarComponentMUI,
  ModalView,
  ExcelUpload,
} from '@tms/shared';
import PackageExcelTable from './PackageExcelTable';
import { generatePackageExcelTemplate, processExcelFile } from '../../../utils/excelUtils';
import { convertExcelDataToJson, normalizePackageData } from '../../../utils/packageUtils';
import { bulkUploadValidationSchema } from '../../../validation/packageValidation';
import { exportToExcel, exportToCSV, formatDataForExport } from '@tms/shared';
import { saveAs } from 'file-saver';
import ExcelJS from 'exceljs';
import { getTenantColors } from '@tms/shared';
import { createBulkPackages } from '../../../services/packageService';

const PackageTypePageV2 = ({ userEmail }) => {
  const themeColors = getTenantColors(userEmail);
  // Package export configuration
  const packageExportHeaders = [
    'name',
    'description',
    'active'
  ];

  const packageFieldMapping = {
    name: 'name',
    description: 'description',
    active: 'active'
  };

  const [packageTypes, setPackageTypes] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dateRange, setDateRange] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedPackageType, setSelectedPackageType] = useState(null);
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

  const isMobile = useMediaQuery('(max-width: 885px)');

  const fetchPackageTypes = async () => {
    try {
      const params = {
        page: currentPage - 1,
        size: pageSize,
      };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (dateRange && dateRange.length === 2) {
        params.startDate = dateRange[0]?.toISOString().split('T')[0];
        params.endDate = dateRange[1]?.toISOString().split('T')[0];
      }
      const response = await getAllPackages(params);
      
      // Deduplicate packages based on type field (case-insensitive)
      const uniquePackages = response.content.reduce((acc, current) => {
        const existingPackage = acc.find(pkg => 
          pkg.type && current.type && 
          pkg.type.toLowerCase() === current.type.toLowerCase()
        );
        
        if (!existingPackage) {
          acc.push(current);
        } else {
          // Keep the one with the latest createdAt date or higher ID
          if (current.createdAt && existingPackage.createdAt) {
            const currentDate = new Date(current.createdAt);
            const existingDate = new Date(existingPackage.createdAt);
            if (currentDate > existingDate) {
              const index = acc.findIndex(pkg => pkg.id === existingPackage.id);
              acc[index] = current;
            }
          } else if (current.id > existingPackage.id) {
            const index = acc.findIndex(pkg => pkg.id === existingPackage.id);
            acc[index] = current;
          }
        }
        
        return acc;
      }, []);
      
      setPackageTypes(uniquePackages);
      setTotalItems(uniquePackages.length);
    } catch (error) {
      setPackageTypes([]);
    }
  };

  useEffect(() => {
    fetchPackageTypes();
  }, [currentPage, pageSize, dateRange]);
  
  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (currentPage !== 1) setCurrentPage(1);
      else fetchPackageTypes();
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
      await deletePackage(id);
      setSnackbar({
        open: true,
        message: 'Package type deleted successfully',
        severity: 'success',
      });
      fetchPackageTypes();
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Error deleting package type',
        severity: 'error',
      });
    }
  };
  const handleUpdate = (packageType) => {
    setSelectedPackageType(packageType);
    setShowForm(true);
  };
  const handleSearch = (query) => setSearchQuery(query);
  const handleDateRangeChange = (e) => setDateRange(e.value);
  const clearAllFilters = () => {
    setSearchQuery('');
    setDateRange(null);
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
      if (dateRange && dateRange.length === 2 && dateRange[0] && dateRange[1]) {
        const fromDate = dateRange[0]?.toISOString().split('T')[0];
        const toDate = dateRange[1]?.toISOString().split('T')[0];
        if (fromDate && toDate) {
          exportParams.startDate = fromDate;
          exportParams.endDate = toDate;
        }
      }

      // Fetch all packages for export
      const exportResponse = await getAllPackages(exportParams);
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
          active: typeof p.active === 'boolean' ? (p.active ? 'true' : 'false') : (p.active || ''),
        }));
        exportToCSV(flattened, packageExportHeaders, 'Packages_Export');
      } else {
        // For Excel, export into the same upload template with predefined columns
        await exportPackagesIntoTemplate(allPackagesForExport);
      }
      
      setSnackbar({
        open: true,
        message: `${allPackagesForExport.length} packages exported successfully to ${format.toUpperCase()}!`,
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
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0000' } };
        } else {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
        }
      });

      // Write package rows
      (data || []).forEach((p) => {
        sheet.addRow({
          name: p.name || '',
          description: p.description || '',
          active: typeof p.active === 'boolean' ? (p.active ? 'true' : 'false') : (p.active || ''),
        });
      });

      // No borders

      // Download
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), `Package_Upload_Template_Filled_${new Date().toISOString().split('T')[0]}.xlsx`);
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
          const res = await createBulkPackages(jsonData);
          if (res && !res.error) {
            setSnackbar({
              open: true,
              message: 'Packages created successfully!',
              severity: 'success',
            });
            fetchPackageTypes();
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
          fetchPackageTypes();
        }}
      />
    );
  }
  return (
    <Box
      sx={{
        height: '84vh',
        backgroundColor: themeColors?.backgroundTertiary || '#F7F7F7',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      <Box
        display="flex"
        flexWrap={'wrap'}
        justifyContent="space-between"
        alignItems="center"
        gap={2}
        style={{
          height: 'auto',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          backgroundColor: (themeColors && themeColors.backgroundTertiary) || '#F7F7F7',
        }}
      >
        {/* Left side - empty for now */}
        <Box></Box>

        {/* Right side - Controls Section */}
        <Box
          display="flex"
          alignItems="center"
          width={isMobile ? '100%' : 'auto'}
          gap={isMobile ? 1 : '16px'}
        >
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
            placeholder="Search Package Types"
            isMobile={isMobile}
            value={searchQuery}
          />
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
          <SplitButton
            label="Package"
            onLabelClick={() => setShowForm(true)}
            showDropdown={true}
            onExport={handleExportPackages}
            onImport={() => setModalOpen(true)}
            exportLabel="Export Packages"
            importLabel="Import Packages"
          />
        </Box>
      </Box>
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        <Box display="flex" flexWrap="wrap" gap={2} padding={2}>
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
              {searchQuery || dateRange
                ? 'No package types found matching your criteria'
                : 'No package types found'}
            </Box>
          ) : (
            packageTypes.map((packageType) => (
              <PackageTypeCard
                key={packageType.id}
                packageType={packageType}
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
        message="Do you really want to delete this package type?"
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
          />
        )}
      </ModalView>
    </Box>
  );
};

export default PackageTypePageV2;
