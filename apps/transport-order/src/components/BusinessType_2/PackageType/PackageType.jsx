import React, { useEffect, useState } from 'react';
import PackageTypeCard from './PackageCard';
import {
  getAllPackageTypes,
  deletePackageType,
} from '../../../services/packageService';
import { Box, Button, useMediaQuery } from '@mui/material';
import { Calendar } from 'primereact/calendar';
import PackageTypeForm from './PackageForm';
import AddIcon from '@mui/icons-material/Add';
import {
  ConfirmationDialog,
  GenericSearch,
  OpenFormButton,
  PaginationComponent,
  SnackbarComponentMUI,
} from '@tms/shared';

const PackageTypePageV2 = () => {
  const [packageTypes, setPackageTypes] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dateRange, setDateRange] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedPackageType, setSelectedPackageType] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const isMobile = useMediaQuery('(max-width: 885px)');

  const fetchPackageTypes = async () => {
    try {
      const params = {
        page: currentPage - 1,
        size: pageSize,
      };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (dateRange && dateRange.length === 2) {
        params.startDate = dateRange[0]?.toISOString().split('T')[0];
        params.endDate = dateRange[1]?.toISOString().split('T')[0];
      }
      const response = await getAllPackageTypes(params);
      setPackageTypes(response.content);
      setTotalItems(response.totalElements);
    } catch (error) {
      setPackageTypes([]);
    }
  };

  useEffect(() => {
    fetchPackageTypes();
  }, [currentPage, pageSize]);
  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (currentPage !== 1) setCurrentPage(1);
      else fetchPackageTypes();
    }, 500);
    return () => clearTimeout(delayedSearch);
  }, [searchQuery]);
  useEffect(() => {
    if (currentPage !== 1) setCurrentPage(1);
    else fetchPackageTypes();
  }, [dateRange]);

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
      await deletePackageType(id);
      setSnackbar({
        open: true,
        message: 'Package type deleted successfully',
        severity: 'success',
      });
      fetchPackageTypes();
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Error deleting package type',
        severity: 'error',
      });
    }
  };
  const handleUpdate = (packageType) => {
    setSelectedPackageType(packageType);
    setShowForm(true);
  };
  const handleSearch = (query) => setSearchQuery(query);
  const handleDateRangeChange = (e) => setDateRange(e.value);
  const clearAllFilters = () => {
    setSearchQuery('');
    setDateRange(null);
    setCurrentPage(1);
  };

  if (showForm) {
    return (
      <PackageTypeForm
        packageType={selectedPackageType}
        onBack={() => {
          setShowForm(false);
          setSelectedPackageType(null);
        }}
        onSuccess={() => {
          setShowForm(false);
          setSelectedPackageType(null);
          fetchPackageTypes();
        }}
      />
    );
  }

  return (
    <Box
      sx={{
        height: '84vh',
        backgroundColor: '#F7F7F7',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      <Box
        display="flex"
        flexWrap={'wrap'}
        justifyContent="space-between"
        alignItems="center"
        gap={2}
        style={{
          height: 'auto',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          backgroundColor: '#F7F7F7',
        }}
      >
        <Box
          display="flex"
          alignItems="center"
          width={isMobile ? '100%' : 'auto'}
          gap={isMobile ? 1 : '16px'}
        >
          <Calendar
            value={dateRange}
            onChange={handleDateRangeChange}
            selectionMode="range"
            placeholder="Select Date Range"
            showIcon
            style={{
              width: isMobile ? '50%' : '250px',
              borderColor: '#0056b3',
              color: '#0056b3',
              backgroundColor: 'transparent',
            }}
            inputStyle={{ backgroundColor: '#ffffff', color: '#276CB9' }}
          />
          <GenericSearch
            onSearch={handleSearch}
            placeholder="Search Package Types"
            isMobile={isMobile}
            value={searchQuery}
          />
          {(searchQuery || dateRange) && (
            <Button
              variant="outlined"
              onClick={clearAllFilters}
              size="small"
              sx={{ whiteSpace: 'nowrap' }}
            >
              Clear Filters
            </Button>
          )}
        </Box>
        <OpenFormButton
          label="New Package Type"
          onClick={() => setShowForm(true)}
          backgroundColor="#0E4E97"
          color="#FFFFFF"
          fontSize={{ xs: '9px', md: '12px' }}
          endIcon={<AddIcon />}
          sx={{ whiteSpace: 'nowrap' }}
        />
      </Box>
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        <Box display="flex" flexWrap="wrap" gap={2} padding={2}>
          {packageTypes.length === 0 ? (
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
              {searchQuery || dateRange
                ? 'No package types found matching your criteria'
                : 'No package types found'}
            </Box>
          ) : (
            packageTypes.map((packageType) => (
              <PackageTypeCard
                key={packageType.id}
                packageType={packageType}
                onDelete={openConfirmation}
                onUpdate={handleUpdate}
              />
            ))
          )}
        </Box>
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
        message="Do you really want to delete this package type?"
        header="Delete Confirmation"
      />
    </Box>
  );
};

export default PackageTypePageV2;
