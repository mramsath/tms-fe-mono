import React, { useRef, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar } from 'primereact/calendar';
import TransportOrderPage from './TransportOrderPageV2';
// import TransportJobPage from '../TransportJob/TransportJobPage';
import OrderForm from './OrderForm';
// import JobForm from '../TransportJob/JobForm';
import {
  deleteTransportOrder,
  getAllCustomers,
  getAllDrivers,
  getAllTransportOrders,
  getAllVehicles,
  getAllTransportOrderData, // <-- Import the new API
  getOrderStatusCount,
  searchTransportOrder,
} from '../../../services/TransportOrderService';
import {
  deleteTransportJob,
  getAllTransportJobs,
} from '../../../services/TransportJobService';
import { Box, Button, useMediaQuery } from '@mui/material';
import {
  ConfirmationDialog,
  GenericSearch,
  ModalView,
  PaginationComponent,
  SnackbarComponentMUI,
  SplitButton,
  StatusDropdown,
  StatusIndicators,
} from '@tms/shared';
import dayjs from 'dayjs';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Stack,
  Switch,
  FormControlLabel,
} from '@mui/material';

const SEARCH_FIELDS = [
  { label: 'Order ID', value: 'id' },
  { label: 'Customer Name', value: 'customerName' },
  { label: 'Branch Name', value: 'branchName' },
  // Add more fields as needed
];

const TransportOrderAllTabs = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedOrders, setSelectedOrders] = useState([]);

  const [transportOrders, setTransportOrders] = useState([]);
  const [transportJobs, setTransportJobs] = useState([]);
  const [orderStatuses, setOrderStatuses] = useState([]);
  const [jobStatuses, setJobStatuses] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const [dateRange, setDateRange] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [totalJobItems, setTotalJobItems] = useState(0);
  const [jobCurrentPage, setJobCurrentPage] = useState(1);
  const [jobPageSize, setJobPageSize] = useState(10);

  const { t } = useTranslation('transportOrder');
  const isMobile = useMediaQuery('(max-width: 885px)');
  const isStatusDropdown = useMediaQuery('(max-width: 1550px)');
  const [dropdownValue, setDropdownValue] = useState(selectedStatus);
  const [loading, setLoading] = useState(false); // Add loading state
  const [showFieldDialog, setShowFieldDialog] = useState(false);
  const [enabledFields, setEnabledFields] = useState(
    SEARCH_FIELDS.map((f) => f.value)
  ); // All enabled by default
  const [groupBy, setGroupBy] = useState(''); // State for group by option
  const [modalOpen, setModalOpen] = useState(false);
  const dummyStatuses = [
    { status: 'All', count: 5 },
    { status: 'Completed', count: 8 },
    { status: 'Pending', count: 8 },
  ];
  const calendarRef = useRef(null);
  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0];
  };

  // const fetchTransportOrders = async () => {
  //   try {
  //     setLoading(true); // Start loader

  //     const params = {
  //       page: currentPage - 1,
  //       size: pageSize,
  //       sort: 'orderDate,desc',
  //       search: searchQuery.trim() || undefined,
  //     };

  //     // Only add date range if both dates are valid
  //     if (
  //       Array.isArray(dateRange) &&
  //       dateRange.length === 2 &&
  //       dateRange[0] &&
  //       dateRange[1]
  //     ) {
  //       params.fromDate = formatDate(dateRange[0]);
  //       params.toDate = formatDate(dateRange[1]);
  //     }

  //     // Status
  //     if (selectedStatus && selectedStatus !== 'All') {
  //       params.status = selectedStatus;
  //     }

  //     // Use the new API for all cases
  //     const response = await getAllTransportOrderData(params);
  //     // console.log({ response });

  //     setTransportOrders(response.content || []);
  //     setTotalItems(response.totalElements || 0);
  //     // const status = response.statusCounts;
  //     // const pendingCount = status.PENDING || 0;
  //     // const completedCount = status.COMPLETED || 0;
  //     // const totalCount = pendingCount + completedCount;
  //     // setOrderStatuses([
  //     //   { status: 'All', count: totalCount },
  //     //   { status: 'Pending', count: pendingCount },
  //     //   { status: 'Completed', count: completedCount },
  //     // ]);
  //     // Optionally handle statusCounts if needed
  //     // setOrderStatuses(response.statusCounts || []);
  //   } catch (error) {
  //     console.error('Error fetching transport orders:', error);
  //     setSnackbar({
  //       open: true,
  //       message: 'Error fetching transport orders',
  //       severity: 'error',
  //     });
  //   } finally {
  //     setLoading(false); // Stop loader
  //   }
  // };

  const handleModalClose = () => {
    setModalOpen(false);
  };
  const buildSearchPayload = (searchTerm) => {
    const payload = { allTrue: false };

    // ✅ Handle search term
    if (searchTerm) {
      if (enabledFields.length === SEARCH_FIELDS.length) {
        payload.value = searchTerm;
        payload.allTrue = true;
      } else {
        SEARCH_FIELDS.forEach((field) => {
          if (enabledFields.includes(field.value)) {
            payload[field.value] = searchTerm;
          }
        });
      }
    }

    // ✅ Handle date range
    if (dateRange && dateRange[0] && dateRange[1]) {
      payload.deliveryDateFrom = dayjs(dateRange[0]).format('YYYY-MM-DD');
      payload.deliveryDateTo = dayjs(dateRange[1]).format('YYYY-MM-DD');
    }

    // ✅ Handle status (only if not "All")
    if (selectedStatus && selectedStatus !== 'All') {
      if (selectedStatus === 'Pending') {
        payload.orderStatus = 'PENDING';
      } else {
        payload.orderStatus = 'COMPLETED';
      }
    }
    return payload;
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    // fetchTransportOrders(query); // explicitly pass query
  };

  const fetchTransportOrders = async (searchTerm) => {
    try {
      const params = {
        page: currentPage - 1,
        size: pageSize,
        sort: 'orderDate,desc',
        search: searchTerm?.trim() || undefined,
      };

      const payload = buildSearchPayload(searchTerm);
      const response = await searchTransportOrder(params, payload);
      console.log('response', response);

      setTransportOrders(response.content || []);
      setTotalItems(response.totalElements || 0);
    } catch (error) {
      console.error('Error fetching transport orders:', error);
    }
  };

  useEffect(() => {
    // If dateRange exists but only has start date → don't fetch yet
    if (dateRange && dateRange[0] && !dateRange[1]) {
      return;
    }

    fetchTransportOrders(searchQuery);
  }, [searchQuery, currentPage, pageSize, selectedStatus, dateRange]);

  const fetchTransportJobs = async () => {
    try {
      const params = {
        page: jobCurrentPage - 1,
        size: jobPageSize,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      if (dateRange && dateRange.length === 2) {
        params.startDate = formatDate(dateRange[0]);
        params.endDate = formatDate(dateRange[1]);
      }

      if (selectedStatus && selectedStatus !== 'All') {
        params.status = selectedStatus;
      }

      const response = await getAllTransportJobs(params);
      setTransportJobs(response.content || []);
      setTotalJobItems(response.totalElements || 0);

      if (response.statusCounts) {
        const statusesWithCounts = response.statusCounts.map((status) => ({
          status: status.status,
          count: status.count,
        }));

        const totalCount = statusesWithCounts.reduce(
          (sum, status) => sum + status.count,
          0
        );
        setJobStatuses([
          { status: 'All', count: totalCount },
          ...statusesWithCounts,
        ]);
      }
    } catch (error) {
      console.error('Error fetching transport jobs:', error);
      setSnackbar({
        open: true,
        message: 'Error fetching transport jobs',
        severity: 'error',
      });
    }
  };

  // useEffect(() => {
  //   const fetchStatusCounts = async () => {
  //     try {
  //       const params = {};
  //       // Only add date range if both dates are valid
  //       if (
  //         Array.isArray(dateRange) &&
  //         dateRange.length === 2 &&
  //         dateRange[0] &&
  //         dateRange[1]
  //       ) {
  //         params.fromDate = formatDate(dateRange[0]);
  //         params.toDate = formatDate(dateRange[1]);
  //       }

  //       const res = await getOrderStatusCount(params);
  //       // Always show All, Pending, Completed
  //       const pendingCount = res.PENDING || 0;
  //       const completedCount = res.COMPLETED || 0;
  //       const totalCount = pendingCount + completedCount;
  //       setOrderStatuses([
  //         { status: 'All', count: totalCount },
  //         { status: 'Pending', count: pendingCount },
  //         { status: 'Completed', count: completedCount },
  //       ]);
  //     } catch (e) {
  //       setOrderStatuses([
  //         { status: 'All', count: 0 },
  //         { status: 'Pending', count: 0 },
  //         { status: 'Completed', count: 0 },
  //       ]);
  //     }
  //   };
  //   if (
  //     selectedTab === 0 &&
  //     (dateRange === null ||
  //       (Array.isArray(dateRange) &&
  //         dateRange.length === 2 &&
  //         dateRange[0] &&
  //         dateRange[1]))
  //   ) {
  //     fetchStatusCounts();
  //   }
  // }, [dateRange, selectedTab]);

  useEffect(() => {
    // When filters change, always reset to page 1 (but don't fetch here)
    if (selectedTab === 0) setCurrentPage(1);
    if (selectedTab === 1) setJobCurrentPage(1);
    // eslint-disable-next-line
  }, [searchQuery, dateRange, selectedStatus, selectedTab]);

  useEffect(() => {
    // Only fetch when currentPage, pageSize, or selectedTab changes for Orders
    if (
      selectedTab === 0 &&
      (dateRange === null ||
        (Array.isArray(dateRange) &&
          dateRange.length === 2 &&
          dateRange[0] &&
          dateRange[1]))
    ) {
      // fetchTransportOrders();
    }
    // eslint-disable-next-line
  }, [selectedTab, currentPage, pageSize, selectedStatus, dateRange]);

  // useEffect(() => {
  //   if (
  //     selectedTab === 0 &&
  //     Array.isArray(dateRange) &&
  //     dateRange.length === 2 &&
  //     dateRange[0] &&
  //     dateRange[1]
  //   ) {
  //     const fromDate = dayjs(dateRange[0]).format('YYYY-MM-DD');
  //     const toDate = dayjs(dateRange[1]).format('YYYY-MM-DD');

  //     const params = {
  //       page: currentPage - 1,
  //       size: pageSize,
  //       sort: 'orderDate,desc',
  //       fromDate,
  //       toDate,
  //     };

  //     fetchTransportOrders(params);
  //   }
  // }, [dateRange, selectedTab]);

  useEffect(() => {
    // Only fetch when jobCurrentPage, jobPageSize, or selectedTab changes for Jobs
    if (selectedTab === 1) {
      fetchTransportJobs();
    }
    // eslint-disable-next-line
  }, [selectedTab, jobCurrentPage, jobPageSize]);

  // Debounced search (optional, for better UX)
  useEffect(() => {
    const handler = setTimeout(() => {
      if (selectedTab === 0) setCurrentPage(1);
      if (selectedTab === 1) setJobCurrentPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const handleTabClick = (index) => {
    setSelectedTab(index);
    setSearchQuery('');
    setDateRange(null);
    setSelectedStatus('All');
  };

  const openConfirmation = (id) => {
    setSelectedId(id);
    setShowConfirm(true);
  };

  const handleDelete = async (id) => {
    try {
      selectedTab == 0
        ? await deleteTransportOrder(id)
        : await deleteTransportJob(id);
      setSnackbar({
        open: true,
        message: `${selectedTab == 0 ? 'Order' : 'Job'} deleted successfully`,
        severity: 'success',
      });
      selectedTab == 0
        ? await fetchTransportOrders()
        : await fetchTransportJobs();
    } catch (error) {
      console.error(
        `Error deleting ${selectedTab == 0 ? 'Order' : 'Job'}:`,
        error
      );
      setSnackbar({
        open: true,
        message: `Error deleting ${selectedTab == 0 ? 'Order' : 'Job'} : ${
          error.response.data.message
        }`,
        severity: 'error',
      });
    }
  };

  const handleUpdate = (item) => {
    setSelectedItem(item);
    if (selectedTab == 0) {
      setFormType('order');
      setShowForm(true);
    } else {
      setFormType('job');
      setShowForm(true);
    }
  };

  const handleDateRangeChange = (e) => {
    setDateRange(e.value);
    if (e.value && e.value[0] && e.value[1] && calendarRef.current) {
      calendarRef.current.hide();
    }
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setDateRange(null);
    setSelectedStatus('All');
    if (selectedTab === 0) {
      setCurrentPage(1);
    } else {
      setJobCurrentPage(1);
    }
  };

  const handleSelectedOrdersChange = (orders) => {
    setSelectedOrders(orders);
  };

  const handlePageChange = (newPage) => {
    if (selectedTab === 0) {
      setCurrentPage(newPage);
    } else {
      setJobCurrentPage(newPage);
    }
  };

  const handlePageSizeChange = (newSize) => {
    if (selectedTab === 0) {
      setPageSize(newSize);
      setCurrentPage(1);
    } else {
      setJobPageSize(newSize);
      setJobCurrentPage(1);
    }
  };

  const handleDropdownChange = (event) => {
    const newStatus = event.target.value;
    setDropdownValue(newStatus);
    handleStatusClick(newStatus);
  };

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
  };

  const handleNewOrderClick = () => {
    setFormType('order');
    setShowForm(true);
  };

  const handleNewJobClick = () => {
    setFormType('job');
    setShowForm(true);
  };

  // Handler for toggling fields
  const handleToggleField = (field) => {
    setEnabledFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    );
  };

  const getSearchPlaceholder = () => {
    if (enabledFields.length === 0) {
      return 'No fields selected';
    }
    if (enabledFields.length === 1) {
      const field = SEARCH_FIELDS.find((f) => f.value === enabledFields[0]);
      return field ? `Search by ${field.label}` : 'Search';
    }
    if (enabledFields.length === SEARCH_FIELDS.length) {
      return `Search all fields`;
    }
    // Multiple fields selected
    const labels = SEARCH_FIELDS.filter((f) => enabledFields.includes(f.value))
      .map((f) => f.label)
      .join(', ');
    return `Search by ${labels}`;
  };

  // const tabs = [
  //   {
  //     label: t('orders.transportOrders'),
  //     component: (
  //       <TransportOrderPage
  //         onSelectedOrdersChange={handleSelectedOrdersChange}
  //         orders={transportOrders}
  //         handleDelete={openConfirmation}
  //         handleUpdate={handleUpdate}
  //         loading={loading}
  //       />
  //     ),
  //   },
  //   {
  //     label: t('jobs.transportJobs'),
  //     component: <TransportJobPage jobs={transportJobs} />,
  //   },
  // ];

  const currentStatuses = selectedTab === 0 ? orderStatuses : jobStatuses;

  if (showForm) {
    return formType === 'order' ? (
      <OrderForm order={selectedItem} />
    ) : (
      <JobForm selectedOrders={selectedOrders} />
    );
  }

  return (
    <div
      style={{
        height: '85vh',
        position: 'relative',
        padding: '0px',
        backgroundColor: '#F7F7F7',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      {/* Tabs and StatusIndicators/Dropdown */}
      <Box
        display="flex"
        flexDirection={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        gap={'8px'}
        alignItems="center"
        style={{
          height: 'auto',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          backgroundColor: '#F7F7F7',
        }}
      >
        <Box display="flex" gap={2}>
          {/* Tabs */}
          {/* <Box display="flex" gap={0} width={{ xs: '100%', md: 'auto' }}>
            {tabs.map((tab, index) => (
              <Box
                key={index}
                onClick={() => handleTabClick(index)}
                sx={{
                  width: { xs: '50%', md: 'fit-content' },
                  whiteSpace: 'nowrap',
                  height: '38px',
                  padding: '12px',
                  borderRadius:
                    index === 0
                      ? '4px 0 0 4px'
                      : index === tabs.length - 1
                      ? '0 4px 4px 0'
                      : '0',
                  borderWidth: index === 0 ? '1px 0 1px 1px' : '1px 1px 1px 0',
                  borderStyle: 'solid',
                  borderColor: '#CACACA',
                  backgroundColor:
                    selectedTab === index ? '#003c8f' : '#ffffff',
                  color: selectedTab === index ? '#ffffff' : '#003c8f',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </Box>
            ))}
          </Box> */}

          {/* StatusIndicators/Dropdown on the right of tabs */}
          <Box
            display="flex"
            gap="16px"
            width={isMobile ? '50%' : isStatusDropdown ? 'auto' : 'auto'}
            justifyContent={{ xs: 'flex-start', md: 'flex-start' }}
          >
            {/* <StatusDropdown
              value={selectedStatus}
              onChange={handleDropdownChange}
              options={currentStatuses}
            /> */}
            <StatusIndicators
              statuses={dummyStatuses}
              selectedStatus={selectedStatus}
              handleStatusClick={handleStatusClick}
            />
            {/* {isStatusDropdown ? (
              <StatusDropdown
                value={dummyStatuses}
                onChange={handleDropdownChange}
                options={currentStatuses}
              />
            ) : (
              <StatusIndicators
                statuses={dummyStatuses}
                selectedStatus={selectedStatus}
                handleStatusClick={handleStatusClick}
              />
            )} */}
          </Box>
        </Box>
        <Box>
          <Box
            display="flex"
            justifyContent={{ xs: 'space-between', md: 'flex-end' }}
            alignItems="center"
            width="100%"
            gap={{ xs: 1, md: '16px' }}
          >
            <Box sx={{ width: { xs: '30%', md: 'auto' } }}>
              <Calendar
                ref={calendarRef}
                value={dateRange}
                onChange={handleDateRangeChange}
                selectionMode="range"
                placeholder="Select Date Range"
                showIcon
                dateFormat="yy-mm-dd"
                style={{
                  width: '100%',
                  borderColor: '#0056b3',
                  color: '#0056b3',
                  backgroundColor: 'transparent',
                }}
                inputStyle={{ backgroundColor: '#ffffff', color: '#276CB9' }}
              />
            </Box>

            <Box sx={{ width: { xs: '30%', md: 'auto' } }}>
              <GenericSearch
                placeholder={`${
                  selectedTab === 0 ? getSearchPlaceholder() : 'Search Jobs'
                }`}
                onSearch={handleSearch}
                value={searchQuery}
                isMobile={isMobile}
                onFilterClick={() => setShowFieldDialog(true)} // <-- Open dialog
              />
            </Box>

            {(searchQuery || dateRange || selectedStatus !== 'All') && (
              <Button
                variant="outlined"
                onClick={clearAllFilters}
                size="small"
                sx={{ whiteSpace: 'nowrap', width: { xs: '30%', md: 'auto' } }}
              >
                Clear Filters
              </Button>
            )}

            {/* New Job/New Order Buttons */}
            <Box
              display="flex"
              gap={1}
              width={isMobile ? '50%' : 'auto'}
              justifyContent={isMobile ? 'space-between' : 'flex-end'}
            >
              <Button
                variant="contained"
                sx={{
                  width: { xs: '50%', md: 'auto' },
                  height: '38px',
                  borderRadius: '4px',
                  gap: '8px',
                  padding: '12px',
                  backgroundColor:
                    selectedOrders.length > 0 ? '#313131' : '#d3d3d3',
                  color: '#ffffff',
                  fontSize: { xs: '9px', md: '12px' },
                }}
                endIcon={<i className="pi pi-truck" />}
                onClick={handleNewJobClick}
                disabled={selectedOrders.length === 0}
              >
                {isMobile ? 'New Job' : t('jobs.newTransportJob')}
              </Button>

              {/* <Button
                variant="contained"
                sx={{
                  width: { xs: '50%', md: 'auto' },
                  height: '38px',
                  borderRadius: '4px',
                  gap: '6px',
                  padding: '12px',
                  backgroundColor:
                    selectedOrders.length > 0 ? '#d3d3d3' : '#313131',
                  color: '#ffffff',
                  fontSize: { xs: '9px', md: '12px' },
                }}
                endIcon={
                  <i style={{ fontSize: '12px' }} className="pi pi-plus" />
                }
                onClick={handleNewOrderClick}
                disabled={selectedOrders.length > 0}
              >
                {t('orders.newOrder')}
              </Button> */}
              <SplitButton
                label={t('orders.newOrder')}
                onLabelClick={handleNewOrderClick}
                onArrowClick={() => setModalOpen(true)}
              />
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Filters, Search, and Action Buttons */}

      <Box flex={1} overflow="auto">
        <TransportOrderPage
          onSelectedOrdersChange={handleSelectedOrdersChange}
          orders={transportOrders}
          handleDelete={openConfirmation}
          handleUpdate={handleUpdate}
          loading={loading}
        />
      </Box>

      <PaginationComponent
        totalItems={selectedTab === 0 ? totalItems : totalJobItems}
        pageSize={selectedTab === 0 ? pageSize : jobPageSize}
        currentPage={selectedTab === 0 ? currentPage : jobCurrentPage}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        first={(selectedTab === 0 ? currentPage : jobCurrentPage) === 1}
        last={
          (selectedTab === 0 ? currentPage : jobCurrentPage) >=
          Math.ceil(
            (selectedTab === 0 ? totalItems : totalJobItems) /
              (selectedTab === 0 ? pageSize : jobPageSize)
          )
        }
        empty={(selectedTab === 0 ? totalItems : totalJobItems) === 0}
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
        message="Do you really want to delete this item?"
        header="Delete Confirmation"
      />

      {/* Field Selection Dialog */}
      <Dialog
        open={showFieldDialog}
        onClose={() => setShowFieldDialog(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3, p: 1.5 },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1.5 }}>
          Search Options
        </DialogTitle>
        <DialogContent>
          {/* --- Section 1: Customize Search Fields --- */}
          <Box sx={{ mb: 3 }}>
            <Box sx={{ fontWeight: 600, mb: 1, color: '#333', fontSize: 16 }}>
              Customize Search Fields
            </Box>
            <Stack spacing={1}>
              <FormControlLabel
                control={
                  <Switch
                    checked={enabledFields.length === SEARCH_FIELDS.length}
                    onChange={() => {
                      if (enabledFields.length === SEARCH_FIELDS.length) {
                        setEnabledFields([]);
                      } else {
                        setEnabledFields(SEARCH_FIELDS.map((f) => f.value));
                      }
                    }}
                    color="primary"
                  />
                }
                label="Select All"
                sx={{ fontWeight: 600, pl: 1 }}
              />
              {SEARCH_FIELDS.map((field) => (
                <FormControlLabel
                  key={field.value}
                  control={
                    <Switch
                      checked={enabledFields.includes(field.value)}
                      onChange={() => handleToggleField(field.value)}
                      color="primary"
                    />
                  }
                  label={field.label}
                  sx={{
                    pl: 1,
                    fontWeight: 500,
                    bgcolor: enabledFields.includes(field.value)
                      ? '#e3f2fd'
                      : undefined,
                    borderRadius: 2,
                    transition: 'all 0.2s',
                  }}
                />
              ))}
            </Stack>
            <Box sx={{ fontSize: 13, color: '#888', mt: 1 }}>
              Enable one or more fields to include in search.
            </Box>
          </Box>
          {/* --- Section 2: Group By --- */}
          <Box>
            <Box sx={{ fontWeight: 600, mb: 1, color: '#333', fontSize: 16 }}>
              Group By
            </Box>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: 6,
                border: '1px solid #ccc',
                fontSize: 15,
                background: '#f8f8f8',
              }}
            >
              <option value="">None</option>
              <option value="location">Location</option>
              {/* Add more group by options as needed */}
            </select>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setShowFieldDialog(false)}
            color="primary"
            variant="contained"
            sx={{ borderRadius: 2, minWidth: 100, fontWeight: 600 }}
          >
            Apply
          </Button>
        </DialogActions>
      </Dialog>
      <ModalView
        open={modalOpen}
        onClose={handleModalClose}
        maxWidth={'sm'}
      ></ModalView>
    </div>
  );
};

export default TransportOrderAllTabs;
