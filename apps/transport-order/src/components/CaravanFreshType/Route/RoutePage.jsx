import React, { useEffect, useState, useCallback } from 'react';
import { Box, Button, useMediaQuery, useTheme, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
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
  ModalView,
} from '@tms/shared';
import {
  getAllRoutes,
  deleteRoute,
  deleteBulkRoutes,
  createRoute,
} from '../../../services/CaravanFreshType/RouteService';
import { processExcelFile } from '../../../utils/excelUtils';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import RouteCard from './RouteCard';
import RouteForm from './RouteForm';
import RouteExcelModal from './RouteExcelModal';
import RouteExcelTable from './RouteExcelTable';
import RouteDetailsDialog from './RouteDetailsDialog';
import RouteTable from './RouteTable';
import UnassignedBranchesBanner from '../../common/UnassignedBranchesBanner';

import { getTenantColors } from '@tms/shared';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import GridViewIcon from '@mui/icons-material/GridView';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import { ToggleButton, ToggleButtonGroup, Tabs, Tab } from '@mui/material';
const RoutePageV2 = ({ userEmail }) => {
  const { t } = useTranslation('transportOrder');
  const themeColors = getTenantColors(userEmail);

  const [routes, setRoutes] = useState([]);
  const [allRoutes, setAllRoutes] = useState([]);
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
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [routeToView, setRouteToView] = useState(null);

  // Excel upload states
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [tableData, setTableData] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);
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
  const [displayMode, setDisplayMode] = useState('grid'); // New state for display mode
  const [selectedTab, setSelectedTab] = useState(0); // New state for tabs
  const [selectedRouteForTab, setSelectedRouteForTab] = useState(null); // Selected route for branches tab
  const [viewOnlyMode, setViewOnlyMode] = useState(false); // New state for view-only mode

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const [isStatusDropdown, setIsStatusDropdown] = useState(false);
  
  useEffect(() => {
    setIsStatusDropdown(isMobile);
  }, [isMobile]);

  // Check for route filter from navigation on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const routeId = urlParams.get('routeId');
    const search = urlParams.get('search');

    let searchValue = '';

    if (routeId) {
      searchValue = routeId;
    } else if (search) {
      searchValue = search;
    }

    // Also check sessionStorage for route filter
    const routeFilter = sessionStorage.getItem('routeFilter');
    if (routeFilter) {
      searchValue = routeFilter;
      sessionStorage.removeItem('routeFilter');
    }

    // Set search query if we have a search value
    // This will trigger the existing useEffect that resets currentPage,
    // which will cause fetchRoutes to be called with the new searchQuery
    if (searchValue) {
      setSearchQuery(searchValue);
      setCurrentPage(1); // Ensure we start from page 1 when filtering
    }
  }, []);

  const bulkDeleteLabel = `Delete Route (${selectedRoutes.length})`;

  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0];
  };

  const fetchRoutes = useCallback(async () => {
    try {
      setLoading(true);
      // Build params WITHOUT page/size for front-end pagination
      const params = {};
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

      // Store full data and derive client-side pagination
      const fullContent = response.content || [];
      setAllRoutes(fullContent);
      setTotalItems(fullContent.length || response.totalElements || 0);

      // Update status counts from routeCountByStatusDTOS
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
  }, [searchQuery, dateRange, selectedStatus]);

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  // Slice full routes into current page for client-side pagination
  useEffect(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageItems = allRoutes.slice(startIndex, endIndex);
    setRoutes(pageItems);
    setPaginationInfo({
      first: currentPage === 1,
      last: endIndex >= (allRoutes.length || totalItems),
      empty: (allRoutes.length || totalItems) === 0,
    });
  }, [allRoutes, currentPage, pageSize, totalItems]);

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

  const handleView = (route) => {
    setRouteToView(route);
    setViewModalOpen(true);
  };

  const handleCloseViewModal = () => {
    setViewModalOpen(false);
    setRouteToView(null);
  };

  const handleEditFromView = () => {
    setSelectedRoute(routeToView);
    setShowForm(true);
    setViewModalOpen(false);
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

  // Import routes (Excel)
const handleImportRoutes = () => {
  setModalOpen(true); // Route Excel modal
};

// Export routes - Excel
const handleExportRoutesExcel = () => {
  // route export logic (route folder)
  console.log('Export Routes Excel');
};

// Export routes - CSV
const handleExportRoutesCSV = () => {
  console.log('Export Routes CSV');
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

  const handleExportRoutes = async (format = 'excel') => {
    try {
      // Fetch all routes for export
      const exportParams = {
        page: 0,
        size: 1000,
        search: searchQuery?.trim() || undefined,
      };

      const exportResponse = await getAllRoutes(exportParams);
      const allRoutesForExport = exportResponse.content || [];

      if (allRoutesForExport.length === 0) {
        setSnackbar({
          open: true,
          message: 'No routes found to export',
          severity: 'warning',
        });
        return;
      }

      if (format === 'csv') {
        // Simple CSV export
        const headers = ['ID', 'Name', 'Description', 'Active'];
        const csvContent = [
          headers.join(','),
          ...allRoutesForExport.map(route => [
            route.id,
            `"${route.routeName || route.name || ''}"`,
            `"${route.description || ''}"`,
            route.active
          ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'routes.csv';
        link.click();
      } else {
        // Excel export
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Routes');

        // Define columns
        worksheet.columns = [
          { header: 'ID', key: 'id', width: 10 },
          { header: 'Name', key: 'name', width: 30 },
          { header: 'Description', key: 'description', width: 50 },
          { header: 'Active', key: 'active', width: 10 },
        ];

        // Style header row
        const headerRow = worksheet.getRow(1);
        headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
        headerRow.eachCell((cell) => {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: '4472C4' },
          };
        });

        // Add data rows
        allRoutesForExport.forEach((route) => {
          worksheet.addRow({
            id: route.id,
            name: route.routeName || route.name || '',
            description: route.description || '',
            active: route.active ? 'Yes' : 'No',
          });
        });

        // Generate Excel file
        workbook.xlsx.writeBuffer().then((buffer) => {
          const blob = new Blob([buffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          });
          saveAs(blob, 'routes.xlsx');
        });
      }
    } catch (error) {
      console.error('Error exporting routes:', error);
      setSnackbar({
        open: true,
        message: 'Error exporting routes. Please try again.',
        severity: 'error',
      });
    }
  };

  // Excel upload handlers
  const handleDownloadTemplate = () => {
    try {
      // Create a simple CSV template for routes
      const headers = ['name', 'description', 'active'];
      const sampleData = [
        ['Sample Route 1', 'Description for route 1', 'true'],
        ['Sample Route 2', 'Description for route 2', 'false'],
      ];

      const csvContent = [
        headers.join(','),
        ...sampleData.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'route_template.csv';
      link.click();

      setSnackbar({
        open: true,
        message: 'Route template downloaded successfully',
        severity: 'success',
      });
    } catch (error) {
      console.error('Error generating template:', error);
      setSnackbar({
        open: true,
        message: 'Error generating template. Please try again.',
        severity: 'error',
      });
    }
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

      // Basic validation for routes - expecting columns: name, description, active
      const validatedRows = dataRows.map((row, rowIndex) => {
        const rowObj = {
          name: row[0] || '',
          description: row[1] || '',
          active: row[2] !== undefined ? String(row[2]).toLowerCase() === 'true' : true,
        };

        const errors = {};
        if (!rowObj.name || rowObj.name.trim() === '') {
          errors.name = 'Route name is required';
          hasError = true;
        }

        if (hasError) {
          failedRows.push({
            rowNumber: rowIndex + 2,
            data: rowObj,
            errors: { ...errors },
          });
        }

        return [...row, errors];
      });

      const previewWithErrors = [headers, ...validatedRows];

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
        'Bulk upload failed. Please check your file format.'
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
    // TODO: Implement row saving with validation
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

    // Convert table data to route objects
    const routeData = tableData.slice(1).map(row => ({
      routeName: row[0] || '',
      description: row[1] || '',
      active: row[2] !== undefined ? String(row[2]).toLowerCase() === 'true' : true,
    }));

    try {
      setUploading(true);
      const results = [];
      for (const route of routeData) {
        try {
          const res = await createRoute(route);
          results.push(res);
        } catch (error) {
          console.error('Error creating route:', route, error);
          results.push({ error: error.message || 'Failed to create route' });
        }
      }

      const successCount = results.filter(r => !r.error).length;
      const errorCount = results.filter(r => r.error).length;

      if (successCount > 0) {
        setSnackbar({
          open: true,
          message: `${successCount} route(s) created successfully${errorCount > 0 ? `, ${errorCount} failed` : ''}!`,
          severity: successCount === routeData.length ? 'success' : 'warning',
        });
        fetchRoutes();
        handleModalClose();
      } else {
        setSnackbar({
          open: true,
          message: 'Failed to create any routes. Please try again.',
          severity: 'error',
        });
      }
    } catch (error) {
      let message = 'Bulk route creation failed.';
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

  const handleModalClose = () => {
    setModalOpen(false);
    setUploadStatus(null);
    setUploadMessage('');
    setPreviewData(null);
    setTableData(null);
    setEditRowIdx(null);
    setEditRowData([]);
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
        viewOnlyMode={viewOnlyMode}
        onSaved={() => {
          setShowForm(false);
          setViewOnlyMode(false);
          fetchRoutes();
        }}
        onCancel={() => {
          setShowForm(false);
          setViewOnlyMode(false);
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
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        {/* Status filters */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexShrink: 0,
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

        <UnassignedBranchesBanner
          variant="inline"
          refreshToken={`${loading}-${totalItems}-${searchQuery}-${selectedStatus}`}
        />

        {/* Search and actions */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexShrink: 0,
            flexWrap: 'wrap',
            ml: { xs: 0, md: 'auto' },
            width: { xs: '100%', md: 'auto' },
            justifyContent: { xs: 'flex-start', md: 'flex-end' },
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
            onExport={handleExportRoutes}
            onImport={() => setModalOpen(true)}
            exportLabel="Export Routes"
            importLabel="Import Routes"
            onExecute={handleToggleSelectionMode}
            executeLabel={
              isSelectionMode ? 'Cancel selection' : 'Select to delete'
            }
            executeIcon={<DeleteForeverIcon />}
          />

          {/* View Mode Toggle Buttons (hidden on Branches tab) */}
          {selectedTab === 0 && (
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
                    '@media (min-width: 820px) and (max-width: 1180px)': '1.15rem',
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
                    '@media (min-width: 820px) and (max-width: 1180px)': '1.15rem',
                    sm: '1.2rem',
                  },
                }}
              />
            </ToggleButton>
          </ToggleButtonGroup>
          )}
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {/* Only show tabs in list view */}
        {displayMode === 'list' && (
          <Tabs value={selectedTab} onChange={(event, newValue) => setSelectedTab(newValue)}>
            <Tab label="Routes" />
            <Tab label="Branches" disabled={!selectedRouteForTab} />
          </Tabs>
        )}
        {/* In grid view, always show routes. In list view, show based on selected tab */}
        {(displayMode === 'grid' || selectedTab === 0) && (
          loading ? (
            <PageLoader message="Loading routes..." height="400px"   backgroundColor={themeColors.cardBackground || '#fff'}
            sx={{
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              marginRight:"10px"
            }}/>
          ) : displayMode === 'grid' ? (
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
                    onView={handleView}
                    userEmail={userEmail}
                    isChecked={selectedRoutes.some((r) => r.id === route.id)}
                    onCheckboxToggle={handleCheckboxToggle}
                    showCheckboxes={showCheckboxes}
                  />
                ))
              )}
            </Box>
          ) : (
            <RouteTable
              routes={routes}
              onView={(route) => {
                setSelectedRoute(route);
                setViewOnlyMode(true);
                setShowForm(true);
              }}
              onEdit={handleUpdate}
              onDelete={(id) => {
                setSelectedId(id);
                setShowConfirm(true);
              }}
              onSelectForBranches={(route) => {
                setSelectedRouteForTab(route);
                setSelectedTab(1);
              }}
            />
          )
        )}
        {selectedTab === 1 && selectedRouteForTab && (
          <Box sx={{ backgroundColor: themeColors?.cardBackground || '#fff', p: 2, borderRadius: '12px', mt: 2 }}>
            <Typography 
              variant="h6" 
              sx={{ 
                mb: 2, 
                fontWeight: 600,
                fontSize: '16px',
                color: '#1F1E1E' 
              }}
            >
              Branches for Route: {selectedRouteForTab.routeName || selectedRouteForTab.name}
            </Typography>
            {selectedRouteForTab.defaultBranchLocationDTOS?.length > 0 ? (
              <Box
                sx={{
                  width: '100%',
                  overflowX: 'auto',
                  pr: { xs: 1, sm: 2 },
                }}
              >
                <TableContainer
                  component={Paper}
                  sx={{
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                    borderRadius: 2,
                    overflow: 'auto',
                    width: '100%',
                    maxHeight: 'calc(75vh - 100px)',
                  }}
                >
                  <Table size="small" stickyHeader>
                    <TableHead
                      sx={{
                        backgroundColor: '#f7f9fb',
                        '& .MuiTableCell-root': {
                          backgroundColor: '#f7f9fb',
                        },
                      }}
                    >
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Branch ID</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Branch Name</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedRouteForTab.defaultBranchLocationDTOS.map((branch, index) => (
                        <TableRow key={index} hover>
                          <TableCell>{branch.id || branch.branchId || 'N/A'}</TableCell>
                          <TableCell>{branch.branchName || branch.name || `Branch ${index + 1}`}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            ) : (
              <Typography>No branches associated with this route.</Typography>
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

      <RouteDetailsDialog
        open={viewModalOpen}
        onClose={handleCloseViewModal}
        route={routeToView}
        onEdit={handleEditFromView}
        themeColors={themeColors}
      />

      {/* Import Routes Modal */}
      <ModalView
        open={modalOpen}
        onClose={handleModalClose}
        title="Import Routes"
      >
        <RouteExcelModal
          handleDownloadTemplate={handleDownloadTemplate}
          handleFileUpload={handleFileUpload}
          uploadStatus={uploadStatus}
          uploadMessage={uploadMessage}
          uploading={uploading}
          tableData={tableData}
          onBack={() => {
            setPreviewData(null);
            setTableData(null);
          }}
        >
          <RouteExcelTable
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
        </RouteExcelModal>
      </ModalView>
    </Box>
  );
};

export default RoutePageV2;
