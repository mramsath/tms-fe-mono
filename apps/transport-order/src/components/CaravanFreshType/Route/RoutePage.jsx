import React, { useEffect, useState } from 'react';
import { Box, Button, useMediaQuery } from '@mui/material';
import { Calendar } from 'primereact/calendar';
import { useTranslation } from 'react-i18next';
import {
  ConfirmationDialog,
  GenericSearch,
  SplitButton,
  PaginationComponent,
  SnackbarComponentMUI,
  PageLoader,
} from '@tms/shared';
import {
  getAllRoutes,
  deleteRoute,
} from '../../../services/CaravanFreshType/RouteService';
import RouteCard from './RouteCard';
import RouteForm from './RouteForm';

import { getTenantColors } from '@tms/shared';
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
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const isMobile = useMediaQuery('(max-width: 885px)');

  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0];
  };

  const fetchRoutes = async () => {
    try {
      setLoading(true);
      const params = { page: currentPage - 1, size: pageSize,sort:"id,desc" };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (dateRange && dateRange.length === 2) {
        params.startDate = formatDate(dateRange[0]);
        params.endDate = formatDate(dateRange[1]);
      }
      const response = await getAllRoutes(params);
      setRoutes(response.content);
      setTotalItems(response.totalElements);
    } catch (error) {
      console.error('Error fetching routes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRoutes(); }, [currentPage, pageSize]);

  useEffect(() => {
    const delayed = setTimeout(() => {
      if (currentPage !== 1) setCurrentPage(1); else fetchRoutes();
    }, 500);
    return () => clearTimeout(delayed);
  }, [searchQuery]);

  useEffect(() => {
    if (currentPage !== 1) setCurrentPage(1); else fetchRoutes();
  }, [dateRange]);

  const handlePageChange = (newPage) => setCurrentPage(newPage);
  const handlePageSizeChange = (newSize) => { setPageSize(newSize); setCurrentPage(1); };

  const openConfirmation = (id) => { setSelectedId(id); setShowConfirm(true); };

  const handleDelete = async (id) => {
    try {
      await deleteRoute(id);
      setSnackbar({ open: true, message: 'Route deleted successfully', severity: 'success' });
      fetchRoutes();
    } catch (error) {
      console.error('Error deleting route:', error);
      setSnackbar({ open: true, message: 'Error deleting route', severity: 'error' });
    }
  };

  const handleUpdate = (route) => { setSelectedRoute(route); setShowForm(true); };
  const handleSearch = (query) => setSearchQuery(query);
  const handleDateRangeChange = (e) => setDateRange(e.value);
  const clearAllFilters = () => { setSearchQuery(''); setDateRange(null); setCurrentPage(1); };

  if (showForm) {
    return <RouteForm route={selectedRoute} onSaved={() => { setShowForm(false); fetchRoutes(); }} onCancel={() => setShowForm(false)} />;
  }
  return (
    <Box sx={{ height: '84vh', backgroundColor: themeColors?.backgroundTertiary || '#F7F7F7', display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
        <Box></Box>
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
          <GenericSearch onSearch={handleSearch} placeholder="Search Routes" isMobile={isMobile} value={searchQuery} />
          {(searchQuery || dateRange) && (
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
            onLabelClick={() => { setSelectedRoute(null); setShowForm(true); }}
            showDropdown={false}
          />
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <PageLoader 
            message="Loading routes..." 
            height="400px"
          />
        ) : (
          <Box display="flex" flexWrap="wrap" gap={2} padding={2}>
            {routes.length === 0 ? (
              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#666', fontSize: '1.1rem' }}>
                {searchQuery || dateRange ? 'No routes found matching your criteria' : 'No routes found'}
              </Box>
            ) : (
              routes.map((route) => (
                <RouteCard key={route.id} route={route} onDelete={openConfirmation} onUpdate={handleUpdate} />
              ))
            )}
          </Box>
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

      <SnackbarComponentMUI open={snackbar.open} handleClose={() => setSnackbar({ ...snackbar, open: false })} message={snackbar.message} severity={snackbar.severity} />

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


