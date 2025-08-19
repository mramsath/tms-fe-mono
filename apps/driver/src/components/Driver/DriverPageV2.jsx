import { useEffect, useState } from 'react';
import {
  getAllDrivers,
  deleteDriver,
  getAllWialonDrivers,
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

  // Add search state
  const [searchQuery, setSearchQuery] = useState('');
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [driverToView, setDriverToView] = useState(null);

  const isMobile = useMediaQuery('(max-width: 415px)');
  const { t } = useTranslation('driver');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const [isSynced, setIsSynced] = useState(false);
  const [tableData, setTableData] = useState(null); // For editing/deleting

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
        page: currentPage - 1, // Convert to 0-based for API
        size: pageSize,
      };

      // Add search query
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      // Add status filter
      if (selectedStatus && selectedStatus !== 'All') {
        params.status = selectedStatus;
      }

      const response = await getAllDrivers(params);
      setDrivers(response.content);
      setTotalItems(response.totalElements);
      // Don't update currentPage here to avoid loops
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

      // Add search query for Wialon drivers too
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
      // setWialonDrivers(response.content);
      // setTotalItems(response.totalElements);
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
    // setIsSynced((prev) => !prev);
    // Clear search when switching sync modes
    // setSearchQuery('');
    // setCurrentPage(1);
  };

  // Main effect - fetch data when page, pageSize, or isSynced changes
  useEffect(() => {
    // if (!isSynced) {
    fetchDrivers();
    // } else {
    //   fetchWialonDrivers();
    // }
  }, [currentPage, pageSize]);

  // Debounced search effect
  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (currentPage !== 1) {
        setCurrentPage(1);
      } else {
        // if (!isSynced) {
        fetchDrivers();
        // } else {
        //   fetchWialonDrivers();
        // }
      }
    }, 500);

    return () => clearTimeout(delayedSearch);
  }, [searchQuery]);

  // Status effect
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    } else {
      // if (!isSynced) {
      fetchDrivers();
      // } else {
      //   fetchWialonDrivers();
      // }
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

  // Add this handler to open update form from view modal
  const handleEditFromView = () => {
    setSelectedDriver(driverToView);
    setShowNewDriverPage(true);
    setViewModalOpen(false);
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
        {/* Status Indicators */}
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

          {/* <Button
            variant="contained"
            style={{
              backgroundColor: '#313131',
              color: '#ffffff',
              fontSize: isMobile ? '9px' : '12px',
            }}
            onClick={() => setShowNewDriverPage(true)}
            endIcon={
              <i
                className="pi pi-plus"
                style={{ fontSize: '1rem', color: '#ffffff' }}
              ></i>
            }
          >
            {t('addDriver')}
          </Button> */}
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
              onView={handleView} // <-- Pass the view handler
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
        onClose={() => setModalOpen(false)}
        maxWidth={tableData ? 'md' : 'sm'}
      ></ModalView>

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
          <PersonIcon color="primary" />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Driver Details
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
          {driverToView && (
            <Box>
              {/* Profile Section */}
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

              {/* Basic Info */}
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

              {/* License Info */}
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

              {/* Contact Info */}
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
