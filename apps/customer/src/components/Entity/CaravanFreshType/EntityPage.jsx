import React, { useState, useEffect } from 'react';
import { Box, Button, Typography, useMediaQuery } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { getTenantColors } from '../../../utils/tenantTheme';

import EntityCard from './EntityCard';
import BranchV2Page from '../../Branch/CaravanFreshType/BranchV2Page';
import {
  deleteCustomer,
  getAllCustomers,
} from '../../../services/CustomerService';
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
} from '@tms/shared';
import EntityAddForm from './CustomerFormV2';

const dummyStatuses = [
  { status: 'All', count: 10 },
  { status: 'Active', count: 5 },
  { status: 'Inactive', count: 3 },
  { status: 'Pending', count: 2 },
];

const dummyEntities = [
  {
    id: 'E123',
    name: 'Entity 1',
    branchesCount: 5,
    imageSrc: 'https://placehold.co/80',
  },
  {
    id: 'E124',
    name: 'Entity 2',
    branchesCount: 3,
    imageSrc: 'https://placehold.co/80',
  },
  {
    id: 'E125',
    name: 'Entity 3',
    branchesCount: 8,
    imageSrc: 'https://placehold.co/80',
  },
];

const Entities = ({ userEmail }) => {
  const { t } = useTranslation('entity');
  const themeColors = getTenantColors(userEmail);
  const [entities, setEntities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [statuses, setStatuses] = useState([
    { status: 'All', count: 0 },
    { status: 'Active', count: 0 },
    { status: 'Inactive', count: 0 },
  ]);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [showEntityForm, setShowEntityForm] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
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
  const [showBranchesPage, setShowBranchesPage] = useState(false);

  const fetchEntities = async () => {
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

      const response = await getAllCustomers(params);
      setEntities(response.content);
      setTotalItems(response.totalElements);
    } catch (error) {
      console.error('Error fetching entities:', error);
      setEntities(dummyEntities);
      setTotalItems(dummyEntities.length);
    } finally {
      setLoading(false);
    }
  };

  // Main effect - fetch data when page, pageSize changes
  useEffect(() => {
    fetchEntities();
  }, [currentPage, pageSize]);

  // Debounced search effect
  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (currentPage !== 1) {
        setCurrentPage(1);
      } else {
        fetchEntities();
      }
    }, 500);

    return () => clearTimeout(delayedSearch);
  }, [searchQuery]);

  // Status effect
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    } else {
      fetchEntities();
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
      await deleteCustomer(id);
      setSnackbar({
        open: true,
        message: t('messages.deleteSuccess'),
        severity: 'success',
      });
      fetchEntities();
    } catch (error) {
      console.error('Error deleting customer:', error);
      setSnackbar({
        open: true,
        message: t('messages.error'),
        severity: 'error',
      });
    }
  };

  const handleUpdate = (entity) => {
    setSelectedEntity(entity);
    setShowEntityForm(true);
  };

  const handleSaveComplete = () => {
    setShowEntityForm(false);
    setSelectedEntity(null);
    fetchEntities();
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  if (showEntityForm) {
    return (
      <EntityAddForm
        entity={selectedEntity}
        onSaveComplete={handleSaveComplete}
        userEmail={userEmail}
      />
    );
  }

  if (showBranchesPage) {
    return (
      <BranchV2Page
        selectedCustomerId={selectedId}
        onCustomerChange={setSelectedId}
        userEmail={userEmail}
      />
    );
  }

  return (
    <Box
      style={{
        height: '87vh',
        padding: 0,
        backgroundColor: themeColors.backgroundTertiary || '#F7F7F7',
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
          borderRadius: '12px',
          boxShadow: `0 1px 3px ${themeColors.shadowLight || 'rgba(0, 0, 0, 0.1)'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        {/* Left Section: Status and Clear Filters */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            minWidth: 'fit-content',
          }}
        >
          {isStatusDropdown ? (
            <Box sx={{ width: 215 }}>
              <StatusDropdown
                value={selectedStatus}
                onChange={(e) => handleStatusClick(e.target.value)}
                options={statuses}
                sx={{
                  width: '215px',
                  height: '40px',
                }}
              />
            </Box>
          ) : (
            <StatusIndicators
              statuses={statuses}
              selectedStatus={selectedStatus}
              handleStatusClick={handleStatusClick}
            />
          )}

          {/* Clear Filters Button */}
          {(searchQuery || selectedStatus !== 'All') && (
            <Button
              variant="outlined"
              onClick={clearAllFilters}
              sx={{
                whiteSpace: 'nowrap',
                height: '40px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 500,
                textTransform: 'none',
                minWidth: '10px',
              }}
            >
              Clear Filters
            </Button>
          )}
        </Box>

        {/* Center Section: Search */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flex: 1,
            minWidth: 200,
            justifyContent: 'center',
          }}
        >
          <Box sx={{ flex: 1, maxWidth: 400 }}>
            <GenericSearch
              onSearch={handleSearch}
              placeholder="Search customers..."
              isMobile={isMobile}
              value={searchQuery}
            />
          </Box>
        </Box>

        {/* Right Section: Add Button */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            minWidth: 'fit-content',
          }}
        >
          <OpenFormButton
            label={t('addNewEntity')}
            onClick={() => setShowEntityForm(true)}
            backgroundColor={themeColors.primary}
            color="#FFFFFF"
            fontSize="13px"
            sx={{
              whiteSpace: 'nowrap',
              height: '40px',
              borderRadius: '8px',
              fontWeight: 500,
              padding: '0 16px',
              minWidth: '100px',
            }}
          />
        </Box>
      </Box>

      {loading ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="100%"
          padding={2}
        >
          <Typography variant="h6" color="textSecondary">
            Loading...
          </Typography>
        </Box>
      ) : entities.length === 0 ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="100%"
          padding={2}
        >
          <Typography variant="h6" color="textSecondary">
            {searchQuery || selectedStatus !== 'All'
              ? 'No entities found matching your criteria'
              : t('noEntitiesFound')}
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
          {entities.map((entity) => (
            <EntityCard
              key={entity.id || entity.customerId}
              entity={entity}
              setShowBranchesPage={setShowBranchesPage}
              setSelectedId={setSelectedId}
              onDelete={openConfirmation}
              userEmail={userEmail}
              onUpdate={handleUpdate}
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
        message="Do you really want to delete this entity?"
        header="Delete Confirmation"
      />
    </Box>
  );
};

export default Entities;
