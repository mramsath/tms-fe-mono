import { useCallback, useEffect, useState, useRef } from 'react';
import {
  getAllDrivers,
  deleteDriver,
  getAllWialonDrivers,
  createBulkDrivers,
  updateBulkDrivers,
  filterDrivers,
  bulkDeleteDrivers,
} from '../../services/DriverService';
import {
  Box,
  Button,
  Typography,
  useMediaQuery,
  Grid,
  Divider,
  Chip,
  useTheme,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import DriverCard from './DriverCard';
import DriverForm from './DriverFormV2';
import {
  ConfirmationDialog,
  GenericSearch,
  ModalView,
  PaginationComponent,
  SnackbarComponentMUI,
  SplitButton,
  StatusIndicators,
  PageLoader,
  LoadingSpinner,
  StatusDropdown,
  BulkSelectionBar,
} from '@tms/shared';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import EditIcon from '@mui/icons-material/Edit';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import GridViewIcon from '@mui/icons-material/GridView';
import RefreshIcon from '@mui/icons-material/Refresh';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import DriverTable from './DriverTable';
import DriverExcelModal from './DriverExcelModal';
import DriverExcelTable from './DriverExcelTable';
import { bulkUploadValidationSchema } from '../../validation/driverValidation';
import {
  generateDriverExcelTemplate,
  processExcelFile,
} from '../../utils/excelUtils';
import useDriverUpload from '../../hooks/useDriverUpload';
import { exportToCSV } from '@tms/shared';
import { getTenantColors } from '@tms/shared';

import useDrivers from '../../hooks/useDrivers';
import {
  exportDriversIntoTemplate,
  formatDateForExport,
} from '../../utils/excelUtils';
import DriverDetailsDialog from './DriverDetailsDialog';
import { driverExportHeaders } from '../../constants/driverOptions';

// Pagination defaults
const PAGINATION_DEFAULTS = {
  DEFAULT_PAGE_SIZE: 10,
  DEFAULT_PAGE: 1,
  SORT_ORDER: 'createdAt,desc',
};

const DriverPageV2 = ({ userEmail, tenantId }) => {
  const { t } = useTranslation('driver');
  const themeColors = getTenantColors(userEmail);
  const tenantColors = getTenantColors(userEmail);
  const [showNewDriverPage, setShowNewDriverPage] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [refreshing, setRefreshing] = useState(false);

  const [dateRange] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [driverToView, setDriverToView] = useState(null);

  // Upload state and handlers delegated to `useDriverUpload` hook

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const [isSynced] = useState(false);

  // Driver business logic from hook
  const showSnackbar = useCallback(({ message, severity }) => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const driversHook = useDrivers({ onSnack: showSnackbar });

  const {
    drivers,
    loading,
    totalItems,
    statuses,
    selectedStatus,
    setSelectedStatus,
    currentPage,
    pageSize,
    selectedDrivers,
    isSelectionMode,
    fetchDrivers,
    handleSyncToggle,
    handleSearch,
    clearAllFilters,
    handlePageChange,
    handlePageSizeChange,
    handleCheckboxToggle,
    handleSelectAll,
    allSelected,
    someSelected,
    handleBulkDelete,
    handleToggleSelectionMode,
    handleDelete,
    searchQuery,
    searchLoading,
    isSyncing,
    lastWialonSyncTime,
    initialLoadComplete,
    setInitialLoadComplete,
  } = driversHook;

  const [isStatusDropdown, setIsStatusDropdown] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));

  useEffect(() => {
    setIsStatusDropdown(isMobile);
  }, [isMobile]);
  // Auto-refresh configuration
  const AUTO_REFRESH_INTERVAL =
    Number(import.meta.env.VITE_AUTO_REFRESH_INTERVAL) || 21600000;

  // Helper function to format dates
  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0];
  };

  const handleUpdate = (driver) => {
    setSelectedDriver(driver);
    setShowNewDriverPage(true);
  };

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
  };

  // Check for driver filter from navigation on component mount
  useEffect(() => {
    const driverFilter = sessionStorage.getItem('driverFilter');
    if (driverFilter) {
      // delegate to hook's search handler
      handleSearch(driverFilter);
      // Clear the filter from session storage after using it
      sessionStorage.removeItem('driverFilter');
    }
  }, []);

  const openConfirmation = (id) => {
    setSelectedId(id);
    setShowConfirm(true);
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

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      clearAllFilters();
      await fetchDrivers(false);
    } finally {
      setRefreshing(false);
    }
  };

  const lastSyncTime = lastWialonSyncTime;

  const handleDownloadTemplate = () => {
    try {
      generateDriverExcelTemplate();
    } catch (error) {
      console.error('Error generating template:', error);
      setSnackbar({
        open: true,
        message: 'Error generating template. Please try again.',
        severity: 'error',
      });
    }
  };

  const handleExportDrivers = async (format = 'excel') => {
    try {
      // Fetch all drivers for export (up to 1000) regardless of current pagination
      const exportParams = {
        page: 0,
        size: 1000,
        sort: PAGINATION_DEFAULTS.SORT_ORDER,
      };

      const exportTrimmed = (searchQuery || '').trim();

      // Build export payload based on selected status (same logic as fetchDrivers)
      let exportPayload = {};

      if (selectedStatus === 'Active') {
        // Active status payload
        exportPayload = {
          value: exportTrimmed,
          allTrue: false,
          active: true,
          deleted: false,
        };
      } else if (selectedStatus === 'Inactive') {
        // Inactive status payload
        exportPayload = {
          value: exportTrimmed,
          allTrue: false,
          active: false,
          deleted: false,
        };
      } else {
        // All status payload
        exportPayload = {
          value: exportTrimmed,
          allTrue: true,
          deleted: false,
        };
      }

      // Fetch all drivers for export using filter API
      const exportResponse = await filterDrivers(exportParams, exportPayload);
      const allDriversForExport = exportResponse.content || [];

      if (allDriversForExport.length === 0) {
        setSnackbar({
          open: true,
          message: 'No drivers found to export',
          severity: 'warning',
        });
        return;
      }

      // Export based on format
      if (format === 'csv') {
        // For CSV, format data with proper date formatting
        const formattedData = allDriversForExport.map((driver) => ({
          firstName: driver.firstName || '',
          lastName: driver.lastName || '',
          dateOfBirth: formatDateForExport(driver.dateOfBirth),
          nationalId: driver.nationalId || '',
          gender: driver.gender || '',
          bloodGroup: driver.bloodGroup || '',
          licenseNumber: driver.licenseNumber || '',
          licenseValidity: formatDateForExport(driver.licenseValidity),
          licenseType: driver.licenseType || '',
          primaryPhoneNumber: driver.primaryPhoneNumber || '',
          secondaryPhoneNumber: driver.secondaryPhoneNumber || '',
          email: driver.email || '',
          address: driver.address || '',
          vehicleCategories: Array.isArray(driver.vehicleCategories)
            ? driver.vehicleCategories.join(',')
            : driver.vehicleCategories || '',
          hireDate: formatDateForExport(driver.hireDate),
          healthCondition: driver.healthCondition || '',
          active:
            typeof driver.active === 'boolean'
              ? driver.active
                ? 'true'
                : 'false'
              : driver.active || '',
        }));
        exportToCSV(formattedData, driverExportHeaders, 'Drivers_Export');
      } else {
        // For Excel, export into the same upload template with predefined validations
        await exportDriversIntoTemplate(allDriversForExport);
      }

      setSnackbar({
        open: true,
        message: `${allDriversForExport.length
          } drivers exported successfully to ${format.toUpperCase()}!`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Error exporting drivers:', error);
      setSnackbar({
        open: true,
        message: 'Error exporting drivers. Please try again.',
        severity: 'error',
      });
    }
  };

  // upload handlers are delegated to `useDriverUpload` hook
  const driverUpload = useDriverUpload({
    onSnack: showSnackbar,
    onSuccess: fetchDrivers,
  });

  const handleModalClose = () => {
    setModalOpen(false);
    setUploadStatus(null);
    setUploadMessage('');
    setPreviewData(null);
    setTableData(null);
    handleCancelEdit();
  };
  const {
    uploadStatus,
    uploadMessage,
    uploading,
    previewData,
    tableData,
    editRowIdx,
    editRowData,
    handleFileUpload,
    handleEditRow,
    handleSaveRow,
    handleCancelEdit,
    handleDeleteRow,
    handleSendToBackend,
    setPreviewData,
    setTableData,
    setUploadStatus,
    setUploadMessage,
    setEditRowData,
  } = driverUpload;
  if (showNewDriverPage) {
    return (
      <DriverForm
        getAllDriversData={fetchDrivers}
        selectedDriver={selectedDriver}
        userEmail={userEmail}
        tenantId={tenantId}
      />
    );
  }

  return (
    <Box
      sx={{
        height: 'calc(100vh - 80px)',
        // backgroundColor: themeColors.backgroundTertiary || '#F7F7F7',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Combined Header, Controls, and Status Section */}
      <Box
        sx={{
          backgroundColor: themeColors.cardBackground || '#fff',
          padding: '16px',
          marginTop: '8px',
          marginRight: '10px',
          borderRadius: '16px',
          border: `1px solid ${tenantColors.borderColor}`,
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
                options={statuses}
                tenantColors={tenantColors}
              />
            ) : (
              <StatusIndicators
                statuses={statuses}
                selectedStatus={selectedStatus}
                handleStatusClick={handleStatusClick}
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
          {/* Center Section: Search */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              minWidth: 300,
              justifyContent: 'flex-end',
              position: 'relative',
            }}
          >
          <Box
            sx={{
              position: 'relative',
              flex: 1,
              '& .MuiOutlinedInput-root': {
                height: {
                  xs: 36,
                  '@media (min-width: 820px) and (max-width: 1180px)': 37,
                  sm: 38,
                },
              },
            }}
          >
              <GenericSearch
                onSearch={handleSearch}
                placeholder={`Search ${isSynced ? 'Wialon ' : ''}drivers...`}
                isMobile={isMobile}
                value={searchQuery}
              />
              {searchLoading && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    right: '48px',
                    transform: 'translateY(-50%)',
                    zIndex: 1,
                    pointerEvents: 'none',
                  }}
                >
                  <LoadingSpinner
                    variant="dotted-circle"
                    size={16}
                    color="#053E7F"
                    showMessage={false}
                  />
                </Box>
              )}
            </Box>
          </Box>

          <Button
            variant="outlined"
            size="small"
            startIcon={
              refreshing ? (
                <LoadingSpinner
                  variant="dotted-circle"
                  size={16}
                  color={themeColors.primary}
                  showMessage={false}
                />
              ) : (
                <RefreshIcon />
              )
            }
            onClick={handleRefresh}
            disabled={refreshing || loading}
            sx={{
              minWidth: '110px',
              height: {
                xs: 36,
                '@media (min-width: 820px) and (max-width: 1180px)': 37,
                sm: 38,
              },
              textTransform: 'none',
              borderColor: themeColors.primary,
              color: themeColors.primary,
              borderRadius: '8px',
              '&:hover': {
                borderColor: themeColors.primary,
                backgroundColor: `${themeColors.primary}0a`,
              },
            }}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>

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
          )}

          <Box
            display="flex"
            gap={1}
            alignItems="center"
            justifyContent={isMobile ? 'space-between' : 'flex-end'}
          >
            <SplitButton
              label={t('addDriver')}
              onLabelClick={() => setShowNewDriverPage(true)}
              showDropdown={true}
              onExport={handleExportDrivers}
              onImport={() => setModalOpen(true)}
              onExecute={handleToggleSelectionMode}
              onSync={handleSyncToggle}
              isSyncing={isSyncing}
              isSynced={isSynced}
              lastSyncTime={lastSyncTime}
              syncLabel="Wialon"
              exportLabel="Export Drivers"
              importLabel="Import Drivers"
              executeLabel={
                isSelectionMode ? 'Cancel selection' : 'Select to delete'
              }
              executeIcon={<DeleteForeverIcon />}
            />
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(event, nextMode) => {
                if (nextMode) {
                  setViewMode(nextMode);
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
            </ToggleButtonGroup>
          </Box>
        </Box>
      </Box>

      {/* Content Section */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <PageLoader
            message={`${t('loading')}...`}
            height="400px"
            backgroundColor="transparent"
            sx={{
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              marginRight: '10px',
            }}
          />
        ) : drivers.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '300px',
              backgroundColor: themeColors.cardBackground || '#fff',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            }}
          >
            <Typography variant="h6" sx={{ color: '#666', mb: 1 }}>
              {searchQuery || selectedStatus !== 'All'
                ? 'No drivers found matching your criteria'
                : t('noDriversFound')}
            </Typography>
            <Typography variant="body2" sx={{ color: '#999' }}>
              {searchQuery || selectedStatus !== 'All'
                ? 'Try adjusting your search or filters'
                : 'No drivers available'}
            </Typography>
          </Box>
        ) : viewMode === 'grid' ? (
          <Box
            display="flex"
            flexWrap="wrap"
            gap={2}
            overflow={'auto'}
            flex={1}
            pt={1}
          >
            {drivers.map((driver) => (
              <DriverCard
                key={driver.id}
                driver={driver}
                onDelete={openConfirmation}
                onUpdate={handleUpdate}
                onView={handleView}
                userEmail={userEmail}
                isChecked={
                  isSelectionMode &&
                  selectedDrivers.some((d) => d.id === driver.id)
                }
                onCheckboxToggle={
                  isSelectionMode ? handleCheckboxToggle : undefined
                }
              />
            ))}
          </Box>
        ) : (
          <DriverTable
            drivers={drivers}
            selectedDrivers={selectedDrivers}
            isSelectionMode={isSelectionMode}
            allSelected={allSelected}
            someSelected={someSelected}
            handleSelectAll={handleSelectAll}
            handleCheckboxToggle={handleCheckboxToggle}
            handleView={handleView}
            handleUpdate={handleUpdate}
            handleDelete={openConfirmation}
            userEmail={userEmail}
          />
        )}
      </Box>

      {/* Bulk selection actions - only visible in selection mode */}
      {isSelectionMode && (
        <BulkSelectionBar
          selectedCount={selectedDrivers.length}
          totalCount={drivers.length}
          allSelected={allSelected}
          someSelected={someSelected}
          onToggleAll={handleSelectAll}
          itemLabel="driver"
          onPrimaryAction={handleBulkDelete}
          primaryActionLabel="Delete selected"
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
          handleFileUpload={(e) => {
            const file = e?.target?.files?.[0];
            if (file) handleFileUpload(file);
          }}
          uploadStatus={uploadStatus}
          uploadMessage={uploadMessage}
          uploading={uploading}
          tableData={tableData}
          onBack={() => {
            setPreviewData(null);
            setTableData(null);
            setUploadStatus(null);
            setUploadMessage('');
            handleCancelEdit();
          }}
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
            uploading={uploading}
          />
        </DriverExcelModal>
      </ModalView>

      <DriverDetailsDialog
        open={viewModalOpen}
        onClose={handleCloseViewModal}
        driver={driverToView}
        onEdit={handleEditFromView}
        themeColors={themeColors}
      />
    </Box>
  );
};

export default DriverPageV2;
