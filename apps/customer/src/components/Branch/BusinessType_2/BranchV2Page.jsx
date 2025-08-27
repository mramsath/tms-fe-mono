import React, { useState, useEffect } from 'react';
import EntityPage from '../../Entity/BusinessType_2/EntityPage';
import { Box, Button, Typography } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack';
import SyncIcon from '@mui/icons-material/Sync'; // Add this import
import BranchCard from '../BranchCard';
// Remove BranchSearch import
// import BranchSearch from './BranchSearch';
import { useTranslation } from 'react-i18next';
import {
  AutocompleteField,
  ConfirmationDialog,
  PaginationComponent,
  StatusDropdown,
  StatusIndicators,
  GenericSearch,
  SnackbarComponentMUI,
  SplitButton,
  ModalView,
  ExcelUpload,
} from '@tms/shared';
import { getAllCustomers } from '../../../services/CustomerService';
import SingleBranchAddForm from './SingleBranchAddFormV2';
import {
  deleteBranchLocation,
  getBranchesByCustomerId,
  syncBranchesWithWialon,
} from '../../../services/BranchService';
import { useTheme, useMediaQuery } from '@mui/material';
import * as XLSX from 'xlsx';
import { branchBulkValidationSchema } from '../../../utils/branchValidation';
import BranchExcelTable from '../BranchExcelTable';

const dummyStatuses = [
  { status: 'All', count: 10 },
  { status: 'Active', count: 5 },
  { status: 'Inactive', count: 3 },
  { status: 'Pending', count: 2 },
];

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
  const [statuses, setStatuses] = useState(dummyStatuses);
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

  // Pagination states
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');

  // Sync state
  const [isSyncing, setIsSyncing] = useState(false);

  // Excel upload states
  const [modalOpen, setModalOpen] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [tableData, setTableData] = useState(null);
  const [validatedBranchData, setValidatedBranchData] = useState([]);
  const [previewData, setPreviewData] = useState(null);
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  useEffect(() => {
    setIsStatusDropdown(isMobile);
  }, [isMobile]);

  // Function to fetch all customers
  const fetchCustomers = async () => {
    setLoading(true);
    try {
      // Fetch all customers without pagination to get complete list
      const response = await getAllCustomers({ page: 0, size: 1000 });
      const allCustomers = response.content || response;
      setCustomers(allCustomers);

      // If no selectedCustomerId is provided, select the first customer
      if (!propSelectedCustomerId && allCustomers.length > 0) {
        const firstCustomerId =
          allCustomers[0].customerId || allCustomers[0].id;
        setSelectedCustomerId(firstCustomerId);
      }

      console.log('All customers fetched successfully:', allCustomers.length);
    } catch (error) {
      console.error('Error fetching customers:', error);
      // Handle error - you might want to show a snackbar or error message
    } finally {
      setLoading(false);
    }
  };

  // Function to fetch all branches for the selected customer
  const fetchBranches = async (customerId) => {
    if (!customerId) return;

    setLoading(true);
    try {
      const params = {
        page: currentPage - 1, // Convert to 0-based for API
        size: pageSize,
      };

      // Add search query if present
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      // Add status filter if not 'All'
      if (selectedStatus && selectedStatus !== 'All') {
        params.status = selectedStatus;
      }

      const response = await getBranchesByCustomerId(customerId, params);
      setAllBranches(response.content || []);
      setFilteredBranches(response.content || []);
      setTotalItems(response.totalElements || 0);
    } catch (error) {
      console.error('Error fetching branches:', error);
      setAllBranches([]);
      setFilteredBranches([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch of all customers on mount
  useEffect(() => {
    fetchCustomers();
    // fetchBranches(propSelectedCustomerId || selectedCustomerId);
  }, []);

  // Update selectedCustomerId when prop changes
  useEffect(() => {
    if (propSelectedCustomerId !== undefined) {
      setSelectedCustomerId(propSelectedCustomerId);
    }
  }, [propSelectedCustomerId]);

  // // Update branches when customers or selectedCustomerId changes
  // useEffect(() => {
  //     if (customers.length > 0 && selectedCustomerId) {
  //         const selectedCustomer = customers.find(customer =>
  //             customer.customerId === selectedCustomerId || customer.id === selectedCustomerId
  //         );
  //         const branches = selectedCustomer?.branchLocations || [];
  //         setAllBranches(branches);
  //         setFilteredBranches(branches);
  //         console.log('Branches updated for customer:', selectedCustomerId, 'Branches count:', branches.length);
  //     }
  // }, [customers, selectedCustomerId]);

  // Update branches when selectedCustomerId or pagination/filter parameters change
  useEffect(() => {
    if (selectedCustomerId) {
      fetchBranches(selectedCustomerId);
    } else {
      setAllBranches([]);
      setFilteredBranches([]);
      setTotalItems(0);
    }
  }, [selectedCustomerId, currentPage, pageSize, searchQuery, selectedStatus]);

  // Branch operations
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

      // Refresh the customer data to update the branch list
      fetchCustomers();
      fetchBranches(selectedCustomerId);

      // Reset selection states
      setShowConfirm(false);
      setSelectedBranchId(null);
    } catch (error) {
      console.error('Error deleting branch:', error);
      setSnackbar({
        open: true,
        message: 'Error deleting branch. Please try again.',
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

  // Sync handler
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
    // Wait for 2 seconds before proceeding
    await new Promise((resolve) => setTimeout(resolve, 1000));

    try {
      // Add your Wialon sync logic here
      // Example API call:
      await syncBranchesWithWialon(selectedCustomerId);

      setSnackbar({
        open: true,
        message: 'Wialon sync completed successfully',
        severity: 'success',
      });

      // Refresh branches after sync
      fetchBranches(selectedCustomerId);
    } catch (error) {
      console.error('Error syncing with Wialon:', error);
      setSnackbar({
        open: true,
        message: 'Error syncing with Wialon. Please try again.',
        severity: 'error',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  // Pagination handlers
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  // Excel upload handlers
  const handleDownloadTemplate = () => {
    // Create CSV template content with correct structure
    const templateContent = `branchName,geofenceId,phoneNumber,altPhoneNumber
Sample Branch 1,183,+94771234567,+94112345678
Sample Branch 2,184,+94771234568,+94112345679`;

    // Create and download the template
    const blob = new Blob([templateContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'branch_template.csv');
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Show instructions
    setSnackbar({
      open: true,
      message: 'Template downloaded! Required columns: branchName, geofenceId, phoneNumber, altPhoneNumber',
      severity: 'info',
    });
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setUploading(false);
    setUploadStatus(null);
    setUploadMessage('');
    setTableData(null);
    setValidatedBranchData([]);
    setPreviewData(null);
    setEditRowIdx(null);
    setEditRowData([]);
  };

  // Function to handle saving validated data to backend
  const handleSaveBranchData = async () => {
    if (!validatedBranchData || validatedBranchData.length === 0) {
      setSnackbar({
        open: true,
        message: 'No validated data to save',
        severity: 'error',
      });
      return;
    }

    if (!selectedCustomerId) {
      setSnackbar({
        open: true,
        message: 'Please select a customer first',
        severity: 'error',
      });
      return;
    }

    try {
      setUploading(true);
      
      // TODO: Replace with actual API call to save branches
      // Example: await createBulkBranches(selectedCustomerId, validatedBranchData);
      
      // For now, simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setUploadStatus('success');
      setUploadMessage(`Successfully saved ${validatedBranchData.length} branches!`);
      
      // Refresh the branches list
      fetchBranches(selectedCustomerId);
      
      // Close modal after short delay
      setTimeout(() => {
        setModalOpen(false);
        setSnackbar({
          open: true,
          message: `${validatedBranchData.length} branches added successfully`,
          severity: 'success',
        });
      }, 1500);
      
    } catch (error) {
      setUploadStatus('error');
      setUploadMessage('Error saving branches: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    setUploadStatus(null);
    setUploadMessage('');
    setTableData(null);
    setPreviewData(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        let rows;
        if (file.name.endsWith('.csv')) {
          const text = e.target.result;
          rows = text.split('\n').map((row) => row.split(',').map(cell => cell.trim()));
        } else {
          const workbook = XLSX.read(e.target.result, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        }

        if (rows.length < 2) {
          setUploading(false);
          setUploadStatus('error');
          setUploadMessage('File must contain at least header row and one data row');
          return;
        }

        const headers = rows[0].map((h) => h?.toString().trim() || '');
        const dataRows = rows.slice(1).filter(row => row.some(cell => cell && cell.toString().trim()));

        // Expected columns for branch payload structure
        const expectedColumns = ['branchName', 'geofenceId', 'phoneNumber', 'altPhoneNumber'];
        
        // Check for required columns
        const missingColumns = expectedColumns.filter(col => 
          !headers.some(h => h.toLowerCase().replace(/\s+/g, '') === col.toLowerCase())
        );

        if (missingColumns.length > 0) {
          setUploading(false);
          setUploadStatus('error');
          setUploadMessage(`Missing required columns: ${missingColumns.join(', ')}`);
          return;
        }

        // Validate data similar to driver page
        let hasError = false;
        const failedRows = [];

        const validatedRows = await Promise.all(
          dataRows.map(async (row, rowIndex) => {
            const rowObj = {};
            Object.keys(branchBulkValidationSchema.fields).forEach((key) => {
              const idx = headers.findIndex(
                (h) => h.toLowerCase().replace(/\s+/g, '') === key.toLowerCase()
              );
              rowObj[key] = idx !== -1 ? row[idx] : '';
            });

            const errors = {};
            try {
              await branchBulkValidationSchema.validate(rowObj, { abortEarly: false });
            } catch (err) {
              hasError = true;
              if (err.inner) {
                err.inner.forEach((e) => {
                  errors[e.path] = e.message;
                });
              }
              failedRows.push({
                rowNumber: rowIndex + 2,
                data: rowObj,
                errors,
              });
            }

            return [...row, errors];
          })
        );

        const previewWithErrors = [headers, ...validatedRows];

        if (failedRows.length > 0) {
          console.error('Validation failed for rows:', failedRows);
        }

        setPreviewData(previewWithErrors);
        setTableData([headers, ...dataRows]);
        setUploading(false);

        if (hasError) {
          setUploadStatus('error');
          setUploadMessage(
            `Some rows have validation errors. Please review. (Rows: ${failedRows
              .map((r) => r.rowNumber)
              .join(', ')})`
          );
        } else {
          setUploadStatus('success');
          setUploadMessage('Bulk upload successful! All fields are correct.');
          
          // Store validated data for backend submission
          const validatedData = dataRows.map(row => {
            const rowObj = {};
            headers.forEach((header, idx) => {
              const normalizedHeader = header.toLowerCase().replace(/\s+/g, '');
              switch (normalizedHeader) {
                case 'branchname':
                  rowObj.branchName = row[idx];
                  break;
                case 'geofenceid':
                  rowObj.geofenceId = parseInt(row[idx]);
                  break;
                case 'phonenumber':
                  rowObj.phoneNumber = row[idx];
                  break;
                case 'altphonenumber':
                  rowObj.altPhoneNumber = row[idx] || '';
                  break;
              }
            });
            
            return {
              branchName: rowObj.branchName,
              geofenceId: rowObj.geofenceId,
              primaryContactDTO: {
                phoneNumber: rowObj.phoneNumber,
                altPhoneNumber: rowObj.altPhoneNumber
              }
            };
          });
          
          setValidatedBranchData(validatedData);
        }
        
      } catch (error) {
        console.error('Error processing file:', error);
        setUploading(false);
        setUploadStatus('error');
        setUploadMessage('Bulk upload failed. Please check your file and required fields.');
        setPreviewData(null);
        setTableData(null);
      }
    };
    
    // Use readAsText for CSV files, readAsArrayBuffer for Excel files
    if (file.name.endsWith('.csv')) {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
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
    const headers = previewData[0];
    const rowObj = {};
    headers.forEach((header, idx) => {
      rowObj[header] = editRowData[idx];
    });

    const errors = {};
    try {
      await branchBulkValidationSchema.validate(rowObj, { abortEarly: false });
    } catch (err) {
      if (err.inner) {
        err.inner.forEach((e) => {
          errors[e.path] = e.message;
        });
      }
    }

    const updatedPreviewData = [...previewData];
    updatedPreviewData[rowIdx + 1] = [...editRowData, errors];
    setPreviewData(updatedPreviewData);
    setEditRowIdx(null);
    setEditRowData([]);
  };

  const handleCancelEdit = () => {
    setEditRowIdx(null);
    setEditRowData([]);
  };

  const handleDeleteRow = (rowIdx) => {
    const updatedPreviewData = [...previewData];
    updatedPreviewData.splice(rowIdx + 1, 1);
    setPreviewData(updatedPreviewData);
  };

  const handleSendToBackend = async () => {
    try {
      setUploading(true);
      
      // TODO: Replace with actual API call
      // await createBulkBranches(selectedCustomerId, validatedBranchData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setUploadStatus('success');
      setUploadMessage(`Successfully saved ${validatedBranchData.length} branches!`);
      
      // Refresh the branches list
      fetchBranches(selectedCustomerId);
      
      // Close modal after short delay
      setTimeout(() => {
        setModalOpen(false);
        setSnackbar({
          open: true,
          message: `${validatedBranchData.length} branches added successfully`,
          severity: 'success',
        });
      }, 1500);
      
    } catch (error) {
      setUploadStatus('error');
      setUploadMessage('Error saving branches: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  // If showing branch form, render it instead of the main content
  if (showBranchForm) {
    console.log(
      'Rendering SingleBranchAddForm with customerId:',
      selectedCustomerId
    );

    // Find the selected customer to get the name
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
          // Refresh branches for the current customer
          fetchBranches(selectedCustomerId);
        }}
      />
    );
  }

  if (showEntitiesPage) {
    return <EntityPage />;
  }

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
    setCurrentPage(1); // Reset to first page when status changes
  };

  const handleCustomerChange = (event, newValue) => {
    const newCustomerId = newValue?.customerId || newValue?.id || newValue;
    setSelectedCustomerId(newCustomerId);

    // Reset pagination when customer changes
    setCurrentPage(1);
    setSearchQuery('');
    setSelectedStatus('All');

    // Call the prop callback if provided
    if (onCustomerChange) {
      onCustomerChange(newCustomerId);
    }
  };

  const handleSearchResults = (searchTerm) => {
    setSearchQuery(searchTerm || '');
    setCurrentPage(1); // Reset to first page when search changes
  };

  const handleBackToEntities = () => {
    // Use global function if available
    if (window.setActiveTab) {
      window.setActiveTab('Customers');
    }

    setShowEntitiesPage(true);
  };

  if (loading) {
    return (
      <Box
        sx={{
          height: '82vh',
          backgroundColor: '#F7F7F7',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography variant="h6" color="textSecondary">
          Loading Branches...
        </Typography>
      </Box>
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
      {/* Combined Header, Controls, and Status Section */}
      <Box
        sx={{
          backgroundColor: '#fff',
          padding: '16px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        {/* Left Section: Back Button and Customer Select */}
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

          <Box
            sx={{
              minWidth: 200,
              width: 200,
            }}
          >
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
              disabled={
                loading || customers.length === 0 || customers.length === 1
              }
            />
          </Box>
        </Box>

        {/* Center Section: Status and Search */}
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

          <Box
            sx={{
              minWidth: 120,
              maxWidth: 250,
            }}
          >
            <GenericSearch
              onSearch={handleSearchResults}
              placeholder="Search branches..."
              value={searchQuery}
            />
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
              // textTransform: 'none',
              padding: '0 16px',
              // boxShadow: '0 2px 8px rgba(34, 197, 94, 0.25)',
              // '&:hover': {
              //     backgroundColor: '#15803d',
              //     boxShadow: '0 4px 16px rgba(34, 197, 94, 0.35)',
              //     transform: 'translateY(-2px)'
              // },
              // '&:disabled': {
              //     backgroundColor: '#9CA3AF',
              //     color: '#FFFFFF',
              //     boxShadow: 'none'
              // },
              // transition: 'all 0.2s ease-in-out'
            }}
            endIcon={<SyncIcon />}
            onClick={handleSyncToggle}
            disabled={isSyncing || !selectedCustomerId}
          >
            {isSyncing ? 'Syncing...' : 'Sync Wialon'}
          </Button>

          <SplitButton
            label={t('addNewOutlet')}
            onLabelClick={() => {
              setSelectedBranch(null);
              setShowBranchForm(true);
            }}
            onArrowClick={() => setModalOpen(true)}
          />
        </Box>
      </Box>

      {/* Content Section */}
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
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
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
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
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

      {/* Pagination Component */}
      {selectedCustomerId && (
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
      )}

      {/* Snackbar for notifications */}
      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />

      {/* Confirmation Dialog */}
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

      {/* Excel Upload Modal */}
      <ModalView
        open={modalOpen}
        onClose={handleModalClose}
        maxWidth={previewData ? 'md' : 'sm'}
      >
        <ExcelUpload
          handleDownloadTemplate={handleDownloadTemplate}
          handleFileUpload={handleFileUpload}
          uploadStatus={uploadStatus}
          uploadMessage={uploadMessage}
          uploading={uploading}
        />
        {/* Editable Preview Table - Show when there are errors */}
        {previewData && previewData.length > 0 && uploadStatus === 'error' && (
          <BranchExcelTable
            previewData={previewData}
            editRowIdx={editRowIdx}
            setEditRowData={setEditRowData}
            editRowData={editRowData}
            onCancelEdit={handleCancelEdit}
            onDeleteRow={handleDeleteRow}
            onEditRow={handleEditRow}
            onSaveRow={handleSaveRow}
            onSendToBackend={handleSendToBackend}
          />
        )}
        {/* Save All Button - Show when all data is valid */}
        {validatedBranchData.length > 0 && uploadStatus === 'success' && (
          <Box display="flex" justifyContent="flex-end" mt={2}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSaveBranchData}
              disabled={uploading}
              sx={{ minWidth: 120 }}
            >
              {uploading ? 'Saving...' : `Save All (${validatedBranchData.length})`}
            </Button>
          </Box>
        )}
      </ModalView>
    </Box>
  );
};

export default Branches;
