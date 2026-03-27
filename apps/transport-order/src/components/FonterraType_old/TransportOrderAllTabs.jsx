import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar } from 'primereact/calendar';
import TransportOrderTabsPage from './TransportOrderTabsPage';
import TransportOrderPage from './TransportOrder/TransportOrderPageV2';
import TransportJobPage from './TransportJob/TransportJobPage';
import OrderForm from './TransportOrder/OrderForm';
import JobForm from './TransportJob/JobForm';
import {
  deleteTransportOrder,
  getAllCustomers,
  getAllDrivers,
  getAllTransportOrders,
  getAllVehicles,
} from '../../services/TransportOrderService';
import {
  deleteTransportJob,
  getAllTransportJobs,
} from '../../services/TransportJobServicesV2';
import { Box, Tab, Tabs, useMediaQuery } from '@mui/material';
import { set } from 'date-fns';
import {
  ConfirmationDialog,
  GenericSearch,
  PaginationComponent,
  SnackbarComponentMUI,
} from '@tms/shared';

const statuses = [
  { status: 'All', count: 18 },
  { status: 'In Progress', count: 5 },
  { status: 'Completed', count: 3 },
  { status: 'Cancelled', count: 2 },
  { status: 'Pending', count: 5 },
  { status: 'planned', count: 3 },
];

const TransportOrderAllTabs = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [transportOrders, setTransportOrders] = useState([]);
  const [transportJobs, setTransportJobs] = useState([]);
  const [orderStatuses, setOrderStatuses] = useState(statuses);
  const [jobStatuses, setJobStatuses] = useState(statuses);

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

  const { t } = useTranslation('transportOrder');

  const isMobile = useMediaQuery('(max-width: 885px)');

  const handleTabClick = (index) => {
    setSelectedTab(index);
  };

  const fetchTransportOrders = async () => {
    try {
      const response = await getAllTransportOrders({
        page: currentPage - 1, // Convert to 0-based for API
        size: pageSize,
      });
      setTransportOrders(response.content || []);
      setTotalItems(response.totalElements || 0);
      setCurrentPage(response.currentPage + 1); // Convert back to 1-based for state
      // setSnackbar({
      //   open: true,
      //   message: 'Transport orders fetched successfully',
      //   severity: 'success',
      // });
    } catch (error) {
      // console.error('Error fetching transport orders:', error);
      // setSnackbar({
      //   open: true,
      //   message: 'Error fetching transport orders',
      //   severity: 'error',
      // });
    }
  };

  const fetchTransportJobs = async () => {
    try {
      const data = await getAllTransportJobs();
      setTransportJobs(data || []);
    } catch (error) {
      console.error('Error fetching transport jobs:', error);
    }
  };

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await getAllCustomers();
        setCustomers(res.content);
      } catch (error) {
        console.error('Error fetching customers:', error);
      }
    };

    const fetchDrivers = async () => {
      try {
        const res = await getAllDrivers();
        setDrivers(res.content);
      } catch (error) {
        console.error('Error fetching drivers:', error);
      }
    };

    const fetchVehicles = async () => {
      try {
        const res = await getAllVehicles();
        setVehicles(res.content);
      } catch (error) {
        console.error('Error fetching vehicles:', error);
      }
    };

    fetchCustomers();
    fetchDrivers();
    fetchVehicles();
  }, []);

  useEffect(() => {
    fetchTransportOrders();
    fetchTransportJobs();
  }, [currentPage, pageSize]);

  // useEffect(() => {
  //   const fetchStatuses = async () => {
  //     try {
  //       const orderStatuses = await getOrderStatuses();
  //       setOrderStatuses(orderStatuses || []);
  //       const jobStatuses = await getJobStatuses();
  //       setJobStatuses(jobStatuses || []);
  //     } catch (error) {
  //       console.error('Error fetching statuses:', error);
  //     }
  //   };
  //   fetchStatuses();
  // }, []);

  const openConfirmation = (id) => {
    setSelectedId(id);
    setShowConfirm(true);
  };

  const handleDelete = async (id) => {
    try {
      selectedTab == 0
        ? await deleteTransportOrder(id)
        : await deleteTransportJob(id); // Call the delete service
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
      setFormType('order'); // Set type to 'order'
      setShowForm(true); // Show the new page
      fetchTransportOrders();
    } else {
      setFormType('job'); // Set type to 'job'
      setShowForm(true); // Show the new page
      fetchTransportJobs();
    }
  };

  const handleSearch = (filteredData) => {};

  const handleSelectedOrdersChange = (orders) => {
    setSelectedOrders(orders);
  };

  const tabs = [
    {
      label: t('orders.transportOrders'), // Fetch label from translations
      component: (
        <TransportOrderPage
          onSelectedOrdersChange={handleSelectedOrdersChange}
          customers={customers}
          orders={transportOrders}
          handleDelete={openConfirmation}
          handleUpdate={handleUpdate}
        />
      ),
    },
    {
      label: t('jobs.transportJobs'), // Fetch label from translations
      component: (
        <TransportJobPage
          jobs={transportJobs}
          drivers={drivers}
          vehicles={vehicles}
        />
      ),
    },
  ];

  const currentStatuses = selectedTab === 0 ? orderStatuses : jobStatuses;

  // Conditionally render OrderForm or JobForm based on FormType
  if (showForm) {
    return formType === 'order' ? (
      <OrderForm customers={customers} order={selectedItem} />
    ) : (
      <JobForm
        selectedOrders={selectedOrders}
        vehicles={vehicles}
        drivers={drivers}
      /> // Pass selectedOrders to JobForm
    );
  }

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1); // Reset to first page (1-based) when changing page size
  };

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
      {/* Header Section with Tabs and Controls */}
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
        {/* Custom Tabs Section */}
        <Box display="flex" gap={0} width={{ xs: '100%', md: 'auto' }}>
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
                backgroundColor: selectedTab === index ? '#003c8f' : '#ffffff',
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
        </Box>

        {/* Controls Section */}
        <Box
          display="flex"
          justifyContent={{ xs: 'space-between', md: 'flex-end' }} // Space out items on mobile
          alignItems="center"
          width="100%"
          gap={{ xs: 1, md: '16px' }}
        >
          <Box sx={{ width: { xs: '48.5%', md: 'auto' } }}>
            <Calendar
              value={dateRange}
              onChange={(e) => setDateRange(e.value)}
              selectionMode="range"
              placeholder="Select Date Range"
              showIcon
              style={{
                width: '100%',
                borderColor: '#0056b3',
                color: '#0056b3',
                backgroundColor: 'transparent',
              }}
              inputStyle={{ backgroundColor: '#ffffff', color: '#276CB9' }}
            />
          </Box>

          <Box sx={{ width: { xs: '48.5%', md: 'auto' } }}>
            <GenericSearch placeholder="Search" onSearch={handleSearch} />
          </Box>
        </Box>
      </Box>

      <TransportOrderTabsPage
        currentStatuses={currentStatuses}
        selectedStatus={selectedStatus}
        setSelectedStatus={setSelectedStatus}
        selectedOrders={selectedOrders}
        setFormType={setFormType}
        setShowForm={setShowForm}
      />
      {/* Tab Content */}
      <Box flex={1} overflow="auto">
        {tabs[selectedTab]?.component}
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
        onAccept={() => handleDelete(selectedId)} // Pass id here
        onReject={() => setShowConfirm(false)}
        message="Do you really want to delete this item?"
        header="Delete Confirmation"
      />
    </div>
  );
};

export default TransportOrderAllTabs;
