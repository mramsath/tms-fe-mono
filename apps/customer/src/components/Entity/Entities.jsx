import React, { useState, useEffect } from 'react';
import { Box, Button, Typography, useMediaQuery } from '@mui/material';
import { useTranslation } from 'react-i18next';

import EntityCard from './EntityCard';
import Branches from './Branches';
import SyncIcon from '@mui/icons-material/Sync'; // Import the Sync icon
import { getEntities, getWialonCustomers } from '../../services/CustomerService';
import { AutocompleteField, ConfirmationDialog, GenericSearch, OpenFormButton, PaginationComponent, SnackbarComponent, StatusDropdown, StatusIndicators } from '@tms/shared';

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
  const { t } = useTranslation("customer");
  const [entities, setEntities] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [statuses, setStatuses] = useState(dummyStatuses);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [showEntityForm, setShowEntityForm] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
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
  const [isSynced, setIsSynced] = useState(false); // State to manage sync status

  const fetchEntities = async () => {
    try {
      const response = await getEntities();
      setEntities(response);
    } catch (error) {
      setEntities(dummyEntities);
      setSnackbar({
        open: true,
        message: 'Error fetching entities. Showing dummy data.',
        severity: 'error',
      });
    }
  };

  const fetchWialonCustomers = async () => {
    try {
      const response = await getWialonCustomers();
      setEntities(response);
    } catch (error) {
      setEntities(dummyEntities);
      setSnackbar({
        open: true,
        message: 'Error fetching Wialon customers. Showing dummy data.',
        severity: 'error',
      });
    }
  };

  const handleSyncToggle = () => {
    setIsSynced(!isSynced);
    if (!isSynced) {
      fetchWialonCustomers(); // Fetch Wialon customers when syncing
    } else {
      fetchEntities(); // Fetch entities when unsyncing
    }
  };

  useEffect(() => {
    fetchEntities(); // Fetch entities when the component mounts
  }, []);

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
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
    // TODO: Replace with actual EntityForm component
    return (
      <Box>
        Not yet implemented
        <Button variant='contained' onClick={() => setShowEntityForm(false)}>go Back</Button>
        {/* <EntityForm
                    entity={selectedEntity}
                    onSaveComplete={handleSaveComplete}
                /> */}
      </Box>
    );
  }

  if (showBranchesPage) {
    return (
      <Branches entityId={selectedId} />
    );
  }

  return (
    <Box style={{ height: '85vh', padding: 0, backgroundColor: '#F7F7F7', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <Box display={'flex'} gap={2} justifyContent={'space-between'} alignItems={'flex-end'}>
        <Box width={600}>
          <AutocompleteField
            label={t('selectType')}
            options={[]}
            placeholder={t('type')}
          />
        </Box>
        <Box flex={1}>
          <GenericSearch
            data={entities}
            onSearch={(data) => setEntities(data)}
            placeholder="Search entities..."
          />
        </Box>
        <OpenFormButton
          label={t('addNewEntity')}
          onClick={() => setShowEntityForm(true)}
          backgroundColor="#313131"
          color="#FFFFFF"
          fontSize={{ xs: '9px', md: '12px' }}
          // endIcon={<AddIcon />}
          sx={{ whiteSpace: 'nowrap', height: '67%' }}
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
          color={isSynced ? "error" : "success"} // Change color based on state
          sx={{ whiteSpace: 'nowrap', width: 'fit-content' }}
          endIcon={<SyncIcon />}
          onClick={handleSyncToggle} // Handle button click
        >
          {isSynced ? "Unsync wialon" : "Sync wialon"} {/* Change text based on state */}
        </Button>
      </Box>

      {entities.length === 0 ? (
        <Box display="flex" justifyContent="center" alignItems="center" height="100%" padding={2}>
          <Typography variant="h6" color="textSecondary">
            {t('noEntitiesFound')}
          </Typography>
        </Box>
      ) : (
        <Box display="flex" flexWrap="wrap" gap={2} overflow={'auto'} padding={2} flex={1}>
          {entities.map((entity) => (
            <EntityCard
              key={entity.id}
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