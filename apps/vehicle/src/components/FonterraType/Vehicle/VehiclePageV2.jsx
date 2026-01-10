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
} from '../../../services/VehicleService';
import AddIcon from '@mui/icons-material/Add';
import {
  AutocompleteField,
  ConfirmationDialog,
  GenericSearch,
  OpenFormButton,
  PaginationComponent,
  SnackbarComponent,
  SnackbarComponentMUI,
  StatusDropdown,
  StatusIndicators,
  PageLoader,
} from '@tms/shared';
import SyncIcon from '@mui/icons-material/Sync';
import WialonCard from './WialonCard';
import {
  dutyOptions,
  vehicleCategoryOptions,
} from '../../../constants/vehicleOptions';
import { getOptionLabel } from '../../../validation/vehicleValidation';

const dummyStatuses = [
  { status: 'All', count: 10 },
  { status: 'Light Duty', count: 5 },
  { status: 'Medium Duty', count: 3 },
  { status: 'Heavy Duty', count: 2 },
];

const VehiclePageV2 = () => {
  const { t } = useTranslation('vehicle');

  const [vehicles, setVehicles] = useState([]);
  const [wialonVehicles, setWialonVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [statuses, setStatuses] = useState(dummyStatuses);
  const [viewType, setViewType] = useState('grid');
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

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

  // Fetch vehicles from the API
  const fetchVehicles = async () => {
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

      const response = await getAllVehicles(params);
      setVehicles(response.content);
      setTotalItems(response.totalElements);
      // Don't update currentPage here to avoid loops
    } catch (error) {
      console.error('Error fetching vehicles: ', error);
      // setSnackbar({
      //     open: true,
      //     message: 'Error fetching vehicles',
      //     severity: 'error',
      // });
    }
  };

  const fetchWialonVehicles = async () => {
    setLoading(true);
    try {
      const params = {
        page: 0,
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
        // Reset search and page
        setSearchQuery('');
        setCurrentPage(1);
        
        // Always fetch the updated vehicle list after syncing
        await fetchVehicles();
        
        setSnackbar({
          open: true,
          message: t('vehicleWialoanFetched'),
          severity: 'success',
        });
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

  useEffect(() => {
    // if (!isSynced) {
    fetchVehicles();
    // } else {
    //   fetchWialonVehicles();
    // }
  }, [currentPage, pageSize]);

  // Debounced search effect
  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (currentPage !== 1) {
        setCurrentPage(1);
      } else {
        // if (!isSynced) {
        fetchVehicles();
        // } else {
        //   fetchWialonVehicles();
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
      fetchVehicles();
      // } else {
      //   fetchWialonVehicles();
      // }
    }
  }, [selectedStatus]);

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
        message: error?.response?.data?.message || 'Error deleting vehicle',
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
      }}
    >
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        gap={2}
      >
        {isStatusDropdown ? (
          <StatusDropdown
            value={selectedStatus}
            onChange={(e) => handleStatusClick(e.target.value)}
            options={statuses}
          />
        ) : (
          <StatusIndicators
            statuses={statuses}
            selectedStatus={selectedStatus}
            handleStatusClick={handleStatusClick}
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

          <Box flex={1} sx={{ minWidth: '300px' }}>
            <GenericSearch
              onSearch={handleSearch}
              placeholder={`Search ${isSynced ? 'Wialon ' : ''}vehicles...`}
              isMobile={isMobile}
              value={searchQuery}
            />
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

          <OpenFormButton
            label={t('addVehicle')}
            onClick={() => setShowVehicleForm(true)}
            backgroundColor="#232323"
            color="#FFFFFF"
            fontSize="13px"
            sx={{
              whiteSpace: 'nowrap',
              height: '40px',
              borderRadius: '8px',
              fontWeight: 500,
              padding: '0 16px',
              minWidth: '200px',
            }}
          />
        </Box>
      </Box>

      {loading ? (
        <PageLoader 
          message={`${t('loading')}...`}
          height="400px"
        />
      ) : vehicles.length === 0 ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="100%"
          padding={2}
        >
          <Typography variant="h6" color="textSecondary">
            {searchQuery || selectedStatus !== 'All'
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
          padding={2}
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
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('assignedDriver')}
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {vehicleToView.driver?.firstName || t('notAssignedYet')}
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
    </div>
  );
};

export default VehiclePageV2;
