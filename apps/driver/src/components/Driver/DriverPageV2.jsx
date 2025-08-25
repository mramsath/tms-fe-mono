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
    const templateUrl = '/driver_excel_sheet.xlsx';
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
        const dataRows = rows.slice(1).filter(row => row.some(cell => cell !== null && cell !== undefined && cell !== ''));
        let hasError = false;
        const failedRows = [];

        // Validate each row and attach errors
        const validatedRows = dataRows.map((row, rowIndex) => {
          const rowObj = {};
          headers.forEach((header, headerIndex) => {
            const key = Object.keys(driverBulkValidationSchema.fields).find(
              schemaKey => schemaKey.toLowerCase() === header.toLowerCase()
            );
            if (key) {
              rowObj[key] = row[headerIndex] || '';
            }
          });

          const errors = {};
          try {
            driverBulkValidationSchema.validateSync(rowObj, { abortEarly: false });
          } catch (err) {
            hasError = true;
            if (err.inner) {
              err.inner.forEach((e) => {
                // Only store serializable error information
                errors[e.path] = e.message;
              });
            }
            failedRows.push({
              rowNumber: rowIndex + 2,
              data: rowObj,
              errors: { ...errors }, // Create a plain object copy
            });
          }

          // Return row with serializable errors object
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

    // Create serializable errors object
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

  const handleSendToBackend = async () => {
    if (!tableData || tableData.length < 2) return;
    
    const headers = tableData[0];
    const jsonData = tableData.slice(1).map((row) => {
      const obj = {};
      headers.forEach((header, idx) => {
        // Map Excel headers to API field names
        const key = Object.keys(driverBulkValidationSchema.fields).find(
          schemaKey => schemaKey.toLowerCase() === header.toLowerCase()
        );
        if (key) {
          obj[key] = row[idx] || '';
        }
      });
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
