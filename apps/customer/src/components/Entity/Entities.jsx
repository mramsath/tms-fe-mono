import React, { useState, useEffect } from 'react';
import { Box, Button, Typography, useMediaQuery } from '@mui/material';
import { useTranslation } from 'react-i18next';

import EntityCard from './EntityCard';
import Branches from './Branches';
import SyncIcon from '@mui/icons-material/Sync';
import { getAllCustomers, getEntities, getWialonCustomers } from '../../services/CustomerService';
import { AutocompleteField, ConfirmationDialog, GenericSearch, OpenFormButton, PaginationComponent, SnackbarComponent, StatusDropdown, StatusIndicators } from '@tms/shared';
import EntityAddForm from './EntityAddForm';

const dummyStatuses = [
  { status: 'All', count: 10 },
  { status: 'Active', count: 5 },
  { status: 'Inactive', count: 3 },
  { status: 'Pending', count: 2 },
];

const dummyEntities = [
  { id: 'E123', name: 'Entity 1', branchesCount: 5, imageSrc: 'https://placehold.co/80' },
  { id: 'E124', name: 'Entity 2', branchesCount: 3, imageSrc: 'https://placehold.co/80' },
  { id: 'E125', name: 'Entity 3', branchesCount: 8, imageSrc: 'https://placehold.co/80' },
];

const Entities = () => {
  const { t } = useTranslation("entity");
  const [entities, setEntities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [statuses, setStatuses] = useState(dummyStatuses);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [showEntityForm, setShowEntityForm] = useState(false);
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
  const [showBranchesPage, setShowBranchesPage] = useState(false);
  const [isSynced, setIsSynced] = useState(false);

  const fetchEntities = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage - 1, // Convert to 0-based for API
        size: pageSize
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
      // setSnackbar({
      //   open: true,
      //   message: 'Error fetching entities. Showing dummy data.',
      //   severity: 'error',
      // });
    } finally {
      setLoading(false);
    }
  };

  const fetchWialonCustomers = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage - 1,
        size: pageSize,
      };

      // Add search query for Wialon customers too
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      const response = await getWialonCustomers(params);
      setEntities(response.content || response); // Handle different response structures
      setTotalItems(response.totalElements || response.length);
      setSnackbar({
        open: true,
        message: 'Wialon customers fetched successfully',
        severity: 'success',
      });
    } catch (error) {
      console.error('Error fetching Wialon customers:', error);
      setEntities(dummyEntities);
      setTotalItems(dummyEntities.length);
      // setSnackbar({
      //   open: true,
      //   message: 'Error fetching Wialon customers. Showing dummy data.',
      //   severity: 'error',
      // });
    } finally {
      setLoading(false);
    }
  };

  const handleSyncToggle = () => {
    setIsSynced((prev) => !prev);
    // Clear search when switching sync modes
    setSearchQuery('');
    setCurrentPage(1);
  };

  // Main effect - fetch data when page, pageSize, or isSynced changes
  useEffect(() => {
    if (!isSynced) {
      fetchEntities();
    } else {
      fetchWialonCustomers();
    }
  }, [currentPage, pageSize, isSynced]);

  // Debounced search effect
  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (currentPage !== 1) {
        setCurrentPage(1);
      } else {
        if (!isSynced) {
          fetchEntities();
        } else {
          fetchWialonCustomers();
        }
      }
    }, 500);

    return () => clearTimeout(delayedSearch);
  }, [searchQuery]);

  // Status effect
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    } else {
      if (!isSynced) {
        fetchEntities();
      } else {
        fetchWialonCustomers();
      }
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
      // TODO: Replace with actual API call
      // await deleteEntity(id);
      setSnackbar({
        open: true,
        message: 'Entity deleted successfully',
        severity: 'success',
      });
      fetchEntities();
    } catch (error) {
      console.error('Error deleting entity:', error);
      setSnackbar({
        open: true,
        message: 'Error deleting entity',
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
    return <EntityAddForm entity={selectedEntity} onSaveComplete={handleSaveComplete} />;
  }

  if (showBranchesPage) {
    return (
      <Branches customers={entities} selectedCustomerId={selectedId} onCustomerChange={setSelectedId} />
    );
  }

  return (
    <Box style={{ height: '85vh', padding: 0, backgroundColor: '#F7F7F7', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <Box display={'flex'} gap={2} justifyContent={'space-between'} alignItems={'flex-end'}>
        <Box flex={1}>
          <GenericSearch
            onSearch={handleSearch}
            placeholder={`Search ${isSynced ? 'Wialon ' : ''}customers...`}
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
          label={t('addNewEntity')}
          onClick={() => setShowEntityForm(true)}
          backgroundColor="#313131"
          color="#FFFFFF"
          fontSize={{ xs: '9px', md: '12px' }}
          sx={{ whiteSpace: 'nowrap', height: '40px' }}
        />
      </Box>

      <Box display={'flex'} gap={2} justifyContent={'space-between'} >
        {isStatusDropdown ? (
          <Box width={300}>
            <StatusDropdown
              value={selectedStatus}
              onChange={(e) => handleStatusClick(e.target.value)}
              options={statuses}
            />
          </Box>
        ) : (
          <StatusIndicators
            statuses={statuses}
            selectedStatus={selectedStatus}
            handleStatusClick={handleStatusClick}
          />
        )}

        <Button
          variant="contained"
          color={isSynced ? "error" : "success"}
          sx={{ whiteSpace: 'nowrap', width: 'fit-content' }}
          endIcon={<SyncIcon />}
          onClick={handleSyncToggle}
        >
          {isSynced ? "Unsync wialon" : "Sync wialon"}
        </Button>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" height="100%" padding={2}>
          <Typography variant="h6" color="textSecondary">
            Loading...
          </Typography>
        </Box>
      ) : entities.length === 0 ? (
        <Box display="flex" justifyContent="center" alignItems="center" height="100%" padding={2}>
          <Typography variant="h6" color="textSecondary">
            {searchQuery || selectedStatus !== 'All'
              ? "No entities found matching your criteria"
              : t('noEntitiesFound')
            }
          </Typography>
        </Box>
      ) : (
        <Box display="flex" flexWrap="wrap" gap={2} overflow={'auto'} padding={2} flex={1}>
          {entities.map((entity) => (
            <EntityCard
              key={entity.id || entity.customerId}
              entity={entity}
              setShowBranchesPage={setShowBranchesPage}
              setSelectedId={setSelectedId}
              onDelete={openConfirmation}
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

      <SnackbarComponent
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