import React, { useEffect, useState, useCallback } from 'react';
import { Box, Button, useMediaQuery, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  ConfirmationDialog,
  GenericSearch,
  SplitButton,
  PaginationComponent,
  SnackbarComponentMUI,
  PageLoader,
  StatusIndicators,
  StatusDropdown,
  BulkSelectionBar,
} from '@tms/shared';
import {
  getAllRoutes,
  deleteRoute,
  deleteBulkRoutes,
} from '../../../services/CaravanFreshType/RouteService';
import RouteCard from './RouteCard';
import RouteForm from './RouteForm';

import { getTenantColors } from '@tms/shared';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
const RoutePageV2 = ({ userEmail }) => {
  const { t } = useTranslation('transportOrder');
  const themeColors = getTenantColors(userEmail);

  const [routes, setRoutes] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedRoutes, setSelectedRoutes] = useState([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [viewMode, setViewMode] = useState('normal');
  const showCheckboxes = viewMode === 'select';
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [routeStatuses, setRouteStatuses] = useState([
    { status: 'All', displayName: 'All', count: 0 },
  ]);
  const [paginationInfo, setPaginationInfo] = useState({
    first: true,
    last: false,
    empty: false,
  });

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const [isStatusDropdown, setIsStatusDropdown] = useState(false);
  useEffect(() => {
    setIsStatusDropdown(isMobile);
  }, [isMobile]);

  const bulkDeleteLabel = `Delete Route (${selectedRoutes.length})`;

  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0];
  };

  const fetchRoutes = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page: currentPage - 1, size: pageSize, sort: 'id,desc' };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (dateRange && dateRange.length === 2) {
        params.startDate = formatDate(dateRange[0]);
        params.endDate = formatDate(dateRange[1]);
      }

      // Add status filter if not 'All'
      if (selectedStatus && selectedStatus !== 'All') {
        params.status = selectedStatus === 'Active' ? 'true' : 'false';
      }

      const response = await getAllRoutes(params);
      setRoutes(response.content);
      setTotalItems(response.totalElements);

      // Update pagination info
      setPaginationInfo({
        first: response.first || false,
        last: response.last || false,
        empty: response.content?.length === 0 || false,
      });

      // Get status counts from routeCountByStatusDTOS
      const routeCountByStatusDTOS = response.routeCountByStatusDTOS || [];
      const activeStatusData = routeCountByStatusDTOS.find(
        (status) => status.active === true
      );
      const inactiveStatusData = routeCountByStatusDTOS.find(
        (status) => status.active === false
      );

      const activeCount = activeStatusData?.count || 0;
      const inactiveCount = inactiveStatusData?.count || 0;
      const totalCount = activeCount + inactiveCount;

      setRouteStatuses([
        { status: 'All', displayName: 'All', count: totalCount },
        { status: 'Active', displayName: 'Active', count: activeCount },
        { status: 'Inactive', displayName: 'Inactive', count: inactiveCount },
      ]);
    } catch (error) {
      console.error('Error fetching routes:', error);
      setSnackbar({
        open: true,
        message: 'Error fetching routes',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchQuery, dateRange, selectedStatus]);

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  useEffect(() => {
    const delayed = setTimeout(() => {
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(delayed);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [dateRange]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedStatus]);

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
      await deleteRoute(id);
      setSnackbar({
        open: true,
        message: 'Route deleted successfully',
        severity: 'success',
      });
      fetchRoutes();
    } catch (error) {
      console.error('Error deleting route:', error);
      setSnackbar({
        open: true,
        message: 'Error deleting route',
        severity: 'error',
      });
    }
  };

  const handleUpdate = (route) => {
    setSelectedRoute(route);
    setShowForm(true);
  };
  const handleSearch = (query) => setSearchQuery(query);
  const handleStatusClick = (status) => {
    setSelectedStatus(status);
  };
  const clearAllFilters = () => {
    setSearchQuery('');
    setDateRange(null);
    setSelectedStatus('All');
  };

  // Selection helpers for bulk delete
  const handleCheckboxToggle = (routeId) => {
    setSelectedRoutes((prev) =>
      prev.some((r) => r.id === routeId)
        ? prev.filter((r) => r.id !== routeId)
        : [...prev, routes.find((r) => r.id === routeId)]
    );
  };

  const handleSelectAll = () => {
    if (selectedRoutes.length === routes.length) {
      setSelectedRoutes([]);
    } else {
      setSelectedRoutes([...routes]);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedRoutes.length === 0) return;

    const routeIds = selectedRoutes.map((r) => r.id);

    try {
      await deleteBulkRoutes(routeIds);
      setSnackbar({
        open: true,
        message: `${selectedRoutes.length} route(s) deleted successfully`,
        severity: 'success',
      });
      setSelectedRoutes([]);
      setViewMode('normal');
      setIsSelectionMode(false);
      fetchRoutes();
    } catch (error) {
      console.error('Error deleting bulk routes:', error);
      setSnackbar({
        open: true,
        message:
          error?.response?.data?.message ||
          'Error deleting routes. Please try again.',
        severity: 'error',
      });
    }
  };

  const handleToggleSelectionMode = () => {
    setIsSelectionMode((prev) => {
      const next = !prev;
      setViewMode(next ? 'select' : 'normal');
      if (!next) {
        setSelectedRoutes([]);
      }
      return next;
    });
  };

  const allSelected = selectedRoutes.length === routes.length && routes.length > 0;
  const someSelected = selectedRoutes.length > 0 && selectedRoutes.length < routes.length;

  if (showForm) {
    return (
      <RouteForm
        route={selectedRoute}
        onSaved={() => {
          setShowForm(false);
          fetchRoutes();
        }}
        onCancel={() => setShowForm(false)}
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
                options={routeStatuses}
              />
            ) : (
              <StatusIndicators
                statuses={routeStatuses.map((s) => ({
                  ...s,
                  status: s.displayName || s.status,
                }))}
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
          {/* <Calendar
            value={dateRange}
            onChange={handleDateRangeChange}
            selectionMode="range"
            placeholder="Select Date Range"
            showIcon
            style={{ width: isMobile ? '50%' : '250px', borderColor: '#0056b3', color: '#0056b3', backgroundColor: 'transparent' }}
            inputStyle={{ backgroundColor: '#ffffff', color: '#276CB9' }}
          /> */}
          <GenericSearch
            onSearch={handleSearch}
            placeholder="Search Routes"
            isMobile={isMobile}
            value={searchQuery}
          />
          {(searchQuery || dateRange || selectedStatus !== 'All') && (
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
          <SplitButton
            label={t('routes.newRoute') || 'New Route'}
            onLabelClick={() => {
              setSelectedRoute(null);
              setShowForm(true);
            }}
            showDropdown={true}
            onExecute={handleToggleSelectionMode}
            executeLabel={
              isSelectionMode ? 'Cancel selection' : 'Select to delete'
            }
            executeIcon={<DeleteForeverIcon />}
          />
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <PageLoader message="Loading routes..." height="400px"   backgroundColor={themeColors.cardBackground || '#fff'}
          sx={{
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            marginRight:"10px"
          }}/>
        ) : (
          <Box display="flex" flexWrap="wrap" gap={2} pt={1}>
            {routes.length === 0 ? (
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
                {searchQuery || dateRange || selectedStatus !== 'All'
                  ? 'No routes found matching your criteria'
                  : 'No routes found'}
              </Box>
            ) : (
              routes.map((route) => (
                <RouteCard
                  key={route.id}
                  route={route}
                  onDelete={openConfirmation}
                  onUpdate={handleUpdate}
                  userEmail={userEmail}
                  isChecked={selectedRoutes.some((r) => r.id === route.id)}
                  onCheckboxToggle={handleCheckboxToggle}
                  showCheckboxes={showCheckboxes}
                />
              ))
            )}
          </Box>
        )}
      </Box>

      {isSelectionMode && (
        <BulkSelectionBar
          selectedCount={selectedRoutes.length}
          totalCount={routes.length}
          allSelected={allSelected}
          someSelected={someSelected}
          onToggleAll={handleSelectAll}
          itemLabel="route"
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
        first={paginationInfo.first}
        last={paginationInfo.last}
        empty={paginationInfo.empty}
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
        message="Do you really want to delete this route?"
        header="Delete Confirmation"
      />
    </Box>
  );
};

export default RoutePageV2;
