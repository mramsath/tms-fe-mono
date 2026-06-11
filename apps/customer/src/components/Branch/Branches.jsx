import React, { useState, useEffect, useCallback } from 'react';
import Entities from '../Entity/Entities';
import { Box, Button, Typography } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack';
import SyncIcon from '@mui/icons-material/Sync';
import BranchCard from './BranchCard';
import { useTranslation } from 'react-i18next';
import {
  AutocompleteField,
  ConfirmationDialog,
  OpenFormButton,
  PaginationComponent,
  SnackbarComponentMUI,
  StatusDropdown,
  StatusIndicators,
  GenericSearch,
  PageLoader,
  LoadingButton,
  ModalView,
} from '@tms/shared';
import { getAllCustomers } from '../../services/CustomerService';
import SingleBranchAddForm from './SingleBranchAddForm';
import {
  deleteBranchLocation,
  getBranchesByCustomerId,
  syncBranchesWithWialon,
  createBranchLocation,
} from '../../services/BranchService';
import { getUnassignedGeofences } from '../../services/GeofenceService';
import { buildBranchPayloadFromGeofence } from '../../utils/geofenceUtils';
import UnassignedGeofencesPanel from './UnassignedGeofencesPanel';
import { useTheme, useMediaQuery } from '@mui/material';

const Branches = ({
  selectedCustomerId: propSelectedCustomerId,
  onCustomerChange,
}) => {
  const { t } = useTranslation('customer');
  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    propSelectedCustomerId || null
  );
  const [loading, setLoading] = useState(false);
  const [allBranches, setAllBranches] = useState([]);
  const [filteredBranches, setFilteredBranches] = useState([]);
  const [showEntitiesPage, setShowEntitiesPage] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [statuses, setStatuses] = useState([]);
  const [showBranchForm, setShowBranchForm] = useState(false);
  const [isStatusDropdown, setIsStatusDropdown] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState(null);

  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [showUnassignedModal, setShowUnassignedModal] = useState(false);
  const [unassignedGeofences, setUnassignedGeofences] = useState([]);
  const [unassignedLoading, setUnassignedLoading] = useState(false);
  const [creatingGeofenceId, setCreatingGeofenceId] = useState(null);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));

  useEffect(() => {
    setIsStatusDropdown(isMobile);
  }, [isMobile]);

  const calculateStatusCounts = async (customerId) => {
    if (!customerId) {
      setStatuses([{ status: 'All', count: 0 }]);
      return;
    }

    try {
      const response = await getBranchesByCustomerId(customerId, {
        page: 0,
        size: 1000,
      });
      const allBranchesForCount = response.content || [];

      const statusCounts = {};
      allBranchesForCount.forEach((branch) => {
        const status = branch.status || 'UNKNOWN';
        statusCounts[status] = (statusCounts[status] || 0) + 1;
      });

      const statusArray = [
        { status: 'All', count: allBranchesForCount.length },
      ];
      Object.keys(statusCounts).forEach((status) => {
        statusArray.push({ status, count: statusCounts[status] });
      });

      setStatuses(statusArray);
    } catch (error) {
      console.error('Error calculating status counts:', error);
      setStatuses([{ status: 'All', count: 0 }]);
    }
  };

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const response = await getAllCustomers({ page: 0, size: 1000 });
      const allCustomers = response.content || response;
      setCustomers(allCustomers);

      if (!propSelectedCustomerId && allCustomers.length > 0) {
        const firstCustomerId =
          allCustomers[0].customerId || allCustomers[0].id;
        setSelectedCustomerId(firstCustomerId);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBranches = async (customerId) => {
    if (!customerId) return;

    setLoading(true);
    try {
      const response = await getBranchesByCustomerId(customerId, {
        page: 0,
        size: 1000,
      });
      const branches = response.content || [];
      setAllBranches(branches);

      // Apply initial status filter
      const initialFiltered =
        selectedStatus === 'All'
          ? branches
          : branches.filter((branch) => branch.status === selectedStatus);

      setFilteredBranches(initialFiltered);
      setTotalItems(branches.length);
    } catch (error) {
      console.error('Error fetching branches:', error);
      setAllBranches([]);
      setFilteredBranches([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    if (propSelectedCustomerId !== undefined) {
      setSelectedCustomerId(propSelectedCustomerId);
    }
  }, [propSelectedCustomerId]);

  useEffect(() => {
    if (selectedCustomerId) {
      fetchBranches(selectedCustomerId);
      calculateStatusCounts(selectedCustomerId);
    } else {
      setAllBranches([]);
      setFilteredBranches([]);
      setTotalItems(0);
      setStatuses([{ status: 'All', count: 0 }]);
    }
  }, [selectedCustomerId]);

  const handleSearchResults = (searchTerm) => {
    setSearchQuery(searchTerm || '');
    if (!searchTerm.trim()) {
      setFilteredBranches(allBranches);
      return;
    }

    const lowerTerm = searchTerm.toLowerCase();
    const filtered = allBranches.filter((branch) =>
      Object.values(branch).some((value) =>
        String(value || '')
          .toLowerCase()
          .includes(lowerTerm)
      )
    );
    setFilteredBranches(filtered);
  };

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
    const filtered =
      status === 'All'
        ? allBranches
        : allBranches.filter((branch) => branch.status === status);
    setFilteredBranches(filtered);
  };

  const handleCustomerChange = (event, newValue) => {
    const newCustomerId = newValue?.customerId || newValue?.id || newValue;
    setSelectedCustomerId(newCustomerId);
    setCurrentPage(1);
    setSearchQuery('');
    setSelectedStatus('All');

    if (onCustomerChange) onCustomerChange(newCustomerId);
  };

  const handleBackToEntities = () => {
    if (window.setActiveTab) window.setActiveTab('Customers');
    setShowEntitiesPage(true);
  };

  const openConfirmation = (branchId) => {
    setSelectedBranchId(branchId);
    setShowConfirm(true);
  };

  const handleDeleteBranch = async () => {
    try {
      await deleteBranchLocation(selectedBranchId);
      setSnackbar({
        open: true,
        message: 'Branch deleted successfully!',
        severity: 'success',
      });

      fetchBranches(selectedCustomerId);
      calculateStatusCounts(selectedCustomerId);
      setShowConfirm(false);
      setSelectedBranchId(null);
    } catch (error) {
      console.error('Error deleting branch:', error);
      setSnackbar({
        open: true,
        message: error?.response?.data?.message || 'Error deleting branch. Please try again.',
        severity: 'error',
      });
      setShowConfirm(false);
      setSelectedBranchId(null);
    }
  };

  const handleUpdateBranch = (branch) => {
    setSelectedBranch(branch);
    setShowBranchForm(true);
  };

  const loadUnassignedGeofences = useCallback(async (customerId) => {
    if (!customerId) {
      setUnassignedGeofences([]);
      return [];
    }

    setUnassignedLoading(true);
    try {
      const list = await getUnassignedGeofences(customerId);
      setUnassignedGeofences(list);
      return list;
    } catch (error) {
      console.error('Error fetching unassigned geofences:', error);
      setUnassignedGeofences([]);
      return [];
    } finally {
      setUnassignedLoading(false);
    }
  }, []);

  const handleCreateBranchFromGeofence = async (geofence) => {
    if (!selectedCustomerId || !geofence?.id) return;

    setCreatingGeofenceId(geofence.id);
    try {
      const payload = buildBranchPayloadFromGeofence(geofence);
      await createBranchLocation(selectedCustomerId, payload);

      setSnackbar({
        open: true,
        message: `Branch "${payload.branchName}" created from geofence.`,
        severity: 'success',
      });

      fetchBranches(selectedCustomerId);
      calculateStatusCounts(selectedCustomerId);

      const remaining = await loadUnassignedGeofences(selectedCustomerId);
      if (!remaining.length) {
        setShowUnassignedModal(false);
      }
    } catch (error) {
      console.error('Error creating branch from geofence:', error);
      setSnackbar({
        open: true,
        message:
          error?.response?.data?.message ||
          'Failed to create branch from geofence. Please try again.',
        severity: 'error',
      });
    } finally {
      setCreatingGeofenceId(null);
    }
  };

  const handleSyncToggle = async () => {
    if (!selectedCustomerId) {
      setSnackbar({
        open: true,
        message: 'Please select a customer first',
        severity: 'warning',
      });
      return;
    }

    setIsSyncing(true);

    try {
      const syncedGeofences = await syncBranchesWithWialon(selectedCustomerId);
      const syncedCount = Array.isArray(syncedGeofences)
        ? syncedGeofences.length
        : 0;

      const unassigned = await loadUnassignedGeofences(selectedCustomerId);

      setSnackbar({
        open: true,
        message:
          syncedCount > 0
            ? `Wialon sync completed. ${syncedCount} geofence${syncedCount !== 1 ? 's' : ''} synced.`
            : 'Wialon sync completed successfully.',
        severity: 'success',
      });

      if (unassigned.length > 0) {
        setShowUnassignedModal(true);
      }
    } catch (error) {
      console.error('Error syncing with Wialon:', error);
      setSnackbar({
        open: true,
        message: 'Error syncing with Wialon. Please try again later.',
        severity: 'error',
      });
    } finally {
      fetchBranches(selectedCustomerId);
      calculateStatusCounts(selectedCustomerId);
      setIsSyncing(false);
    }
  };

  if (showBranchForm) {
    const selectedCustomer = customers.find(
      (customer) =>
        customer.customerId === selectedCustomerId ||
        customer.id === selectedCustomerId
    );
    const customerName =
      selectedCustomer?.customerName ||
      selectedCustomer?.name ||
      'Unknown Customer';

    return (
      <SingleBranchAddForm
        customerId={selectedCustomerId}
        customerName={customerName}
        branch={selectedBranch}
        onSaveComplete={() => {
          setShowBranchForm(false);
          setSelectedBranch(null);
          fetchBranches(selectedCustomerId);
          calculateStatusCounts(selectedCustomerId);
        }}
      />
    );
  }

  if (showEntitiesPage) return <Entities />;

  if (loading) {
    return (
      <PageLoader 
        message="Loading Branches..." 
        height="82vh"
        backgroundColor="#F7F7F7"
      />
    );
  }

  return (
    <Box
      sx={{
        height: '87vh',
        backgroundColor: '#F7F7F7',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Header Section */}
      <Box
        sx={{
          backgroundColor: '#fff',
          padding: '16px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            minWidth: 'fit-content',
          }}
        >
          <Button
            startIcon={<ArrowBack />}
            variant="text"
            onClick={handleBackToEntities}
            sx={{
              color: '#374151',
              fontSize: '13px',
              fontWeight: 600,
              textTransform: 'none',
              padding: '8px 16px',
              borderRadius: '8px',
              height: '40px',
              border: '1px solid #E5E7EB',
              minWidth: '120px',
              '&:hover': {
                backgroundColor: '#F9FAFB',
                borderColor: '#D1D5DB',
                color: '#111827',
                transform: 'translateY(-1px)',
              },
              transition: 'all 0.2s ease-in-out',
            }}
          >
            Back
          </Button>

          <Box sx={{ minWidth: 200, width: 200 }}>
            <AutocompleteField
              options={customers}
              value={selectedCustomerId}
              onChange={handleCustomerChange}
              placeholder={t('customer')}
              getOptionLabel={(option) =>
                option.name || option.customerName || ''
              }
              valueKey="id"
              labelKey="customerName"
              disabled={loading || customers.length === 0}
            />
          </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flex: 1,
            minWidth: 300,
            justifyContent: 'center',
          }}
        >
          <Box sx={{ minWidth: 120 }}>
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
          </Box>

          <Box sx={{ minWidth: 120, maxWidth: 250 }}>
            <GenericSearch
              onSearch={handleSearchResults}
              placeholder="Search branches..."
              value={searchQuery}
            />
          </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            minWidth: 'fit-content',
          }}
        >
          <Button
            variant="contained"
            color={'success'}
            sx={{
              whiteSpace: 'nowrap',
              minWidth: '120px',
              height: '40px',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '13px',
              padding: '0 16px',
            }}
            endIcon={<SyncIcon />}
            onClick={handleSyncToggle}
            disabled={isSyncing || !selectedCustomerId}
          >
            {isSyncing ? 'Syncing...' : 'Sync Wialon'}
          </Button>

          <OpenFormButton
            label={t('addNewBranch')}
            onClick={() => {
              setSelectedBranch(null);
              setShowBranchForm(true);
            }}
            backgroundColor="#232323"
            color="#FFFFFF"
            fontSize="13px"
            sx={{
              whiteSpace: 'nowrap',
              height: '40px',
              borderRadius: '8px',
              fontWeight: 500,
              padding: '0 16px',
              minWidth: '173px',
            }}
          />
        </Box>
      </Box>

      {/* Branch List Section */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {customers.length === 0 && !loading ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '300px',
              backgroundColor: '#fff',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            }}
          >
            <Typography variant="h6" sx={{ color: '#666', mb: 1 }}>
              No customers found
            </Typography>
            <Typography variant="body2" sx={{ color: '#999' }}>
              Please add some customers first
            </Typography>
          </Box>
        ) : filteredBranches.length > 0 ? (
          <Box
            display="flex"
            flexWrap="wrap"
            gap={2}
            overflow={'auto'}
            padding={2}
            flex={1}
          >
            {filteredBranches.map((branch) => (
              <BranchCard
                key={branch.id || branch.branchId}
                branch={branch}
                onDelete={openConfirmation}
                onUpdate={handleUpdateBranch}
              />
            ))}
          </Box>
        ) : (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '300px',
              backgroundColor: '#fff',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            }}
          >
            <Typography variant="h6" sx={{ color: '#666', mb: 1 }}>
              No branches found
            </Typography>
            <Typography variant="body2" sx={{ color: '#999' }}>
              {selectedCustomerId
                ? 'Try adjusting your search or filters'
                : 'Please select a customer to view branches'}
            </Typography>
          </Box>
        )}
      </Box>

      {selectedCustomerId && (
        <PaginationComponent
          totalItems={totalItems}
          pageSize={pageSize}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          first={currentPage === 1}
          last={currentPage >= Math.ceil(totalItems / pageSize)}
          empty={totalItems === 0}
        />
      )}

      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />

      <ConfirmationDialog
        visible={showConfirm}
        onAccept={handleDeleteBranch}
        onReject={() => {
          setShowConfirm(false);
          setSelectedBranchId(null);
        }}
        message="Do you really want to delete this branch?"
        header="Delete Confirmation"
      />

      <ModalView
        open={showUnassignedModal}
        onClose={() => setShowUnassignedModal(false)}
        maxWidth="md"
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Unassigned Geofences
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Create a branch for each unassigned geofence synced from Wialon.
          </Typography>
          <UnassignedGeofencesPanel
            geofences={unassignedGeofences}
            loading={unassignedLoading}
            creatingGeofenceId={creatingGeofenceId}
            onCreateBranch={handleCreateBranchFromGeofence}
            onRefresh={() => loadUnassignedGeofences(selectedCustomerId)}
            refreshing={unassignedLoading}
          />
        </Box>
      </ModalView>
    </Box>
  );
};

export default Branches;
