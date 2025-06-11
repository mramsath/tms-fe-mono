import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar } from 'primereact/calendar';
import TransportOrderTabsPage from './TransportOrderTabsPage';
import TransportOrderPage from './TransportOrder/TransportOrderPageV2';
import TransportJobPage from './TransportJob/TransportJobPage';
import OrderForm from './TransportOrder/OrderForm';
import JobForm from './TransportJob/JobForm';
import { deleteTransportOrder, getAllCustomers, getAllDrivers, getAllTransportOrders, getAllVehicles } from '../services/TransportOrderService';
import { deleteTransportJob, getAllTransportJobs } from '../services/TransportJobService';
import { Box, Button, useMediaQuery } from '@mui/material';
import { ConfirmationDialog, GenericSearch, PaginationComponent, SnackbarComponent } from '@tms/shared';

const TransportOrderAllTabs = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedOrders, setSelectedOrders] = useState([]);
  
  const [customers, setCustomers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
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

  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0];
  };

  const fetchTransportOrders = async () => {
    try {
      const params = {
        page: currentPage - 1,
        size: pageSize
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

      const response = await getAllTransportOrders(params);
      setTransportOrders(response.content || []);
      setTotalItems(response.totalElements || 0);
      
      if (response.statusCounts) {
        const statusesWithCounts = response.statusCounts.map(status => ({
          status: status.status,
          count: status.count
        }));
        
        const totalCount = statusesWithCounts.reduce((sum, status) => sum + status.count, 0);
        setOrderStatuses([
          { status: 'All', count: totalCount },
          ...statusesWithCounts
        ]);
      }
    } catch (error) {
      console.error('Error fetching transport orders:', error);
      setSnackbar({
        open: true,
        message: 'Error fetching transport orders',
        severity: 'error',
      });
    }
  };

  const fetchTransportJobs = async () => {
    try {
      const params = {
        page: jobCurrentPage - 1,
        size: jobPageSize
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
        const statusesWithCounts = response.statusCounts.map(status => ({
          status: status.status,
          count: status.count
        }));
        
        const totalCount = statusesWithCounts.reduce((sum, status) => sum + status.count, 0);
        setJobStatuses([
          { status: 'All', count: totalCount },
          ...statusesWithCounts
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
    if (selectedTab === 0) {
      fetchTransportOrders();
    }
  }, [currentPage, pageSize]);

  useEffect(() => {
    if (selectedTab === 1) {
      fetchTransportJobs();
    }
  }, [jobCurrentPage, jobPageSize]);

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (selectedTab === 0) {
        if (currentPage !== 1) {
          setCurrentPage(1);
        } else {
          fetchTransportOrders();
        }
      } else {
        if (jobCurrentPage !== 1) {
          setJobCurrentPage(1);
        } else {
          fetchTransportJobs();
        }
      }
    }, 500);

    return () => clearTimeout(delayedSearch);
  }, [searchQuery]);

  useEffect(() => {
    if (selectedTab === 0) {
      if (currentPage !== 1) {
        setCurrentPage(1);
      } else {
        fetchTransportOrders();
      }
    } else {
      if (jobCurrentPage !== 1) {
        setJobCurrentPage(1);
      } else {
        fetchTransportJobs();
      }
    }
  }, [dateRange, selectedStatus]);

  useEffect(() => {
    if (selectedTab === 0) {
      fetchTransportOrders();
    } else {
      fetchTransportJobs();
    }
  }, [selectedTab]);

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
      selectedTab == 0 ? await deleteTransportOrder(id) : await deleteTransportJob(id);
      setSnackbar({
        open: true,
        message: `${selectedTab == 0 ? 'Order' : 'Job'} deleted successfully`,
        severity: 'success',
      });
      selectedTab == 0 ? await fetchTransportOrders() : await fetchTransportJobs();
    } catch (error) {
      console.error(`Error deleting ${selectedTab == 0 ? 'Order' : 'Job'}:`, error);
      setSnackbar({
        open: true,
        message: `Error deleting ${selectedTab == 0 ? 'Order' : 'Job'} : ${error.response.data.message}`,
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

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleDateRangeChange = (e) => {
    setDateRange(e.value);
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

  const tabs = [
    {
      label: t('orders.transportOrders'),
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
      label: t('jobs.transportJobs'),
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

  if (showForm) {
    return formType === 'order' ? (
      <OrderForm customers={customers} order={selectedItem} />
    ) : (
      <JobForm selectedOrders={selectedOrders} vehicles={vehicles} drivers={drivers} />
    );
  }

  return (
    <div style={{ height: '85vh', position: 'relative', padding: '0px', backgroundColor: '#F7F7F7', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={'8px'} alignItems="center" style={{ height: 'auto', position: 'sticky', top: 0, zIndex: 10, backgroundColor: '#F7F7F7' }}>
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
                borderRadius: index === 0 ? '4px 0 0 4px' : index === tabs.length - 1 ? '0 4px 4px 0' : '0',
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

        <Box
          display="flex"
          justifyContent={{ xs: 'space-between', md: 'flex-end' }}
          alignItems="center"
          width="100%"
          gap={{ xs: 1, md: '16px' }}
        >
          <Box sx={{ width: { xs: '30%', md: 'auto' } }}>
            <Calendar
              value={dateRange}
              onChange={handleDateRangeChange}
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

          <Box sx={{ width: { xs: '30%', md: 'auto' } }}>
            <GenericSearch
              placeholder={`Search ${selectedTab === 0 ? 'Orders' : 'Jobs'}`}
              onSearch={handleSearch}
              value={searchQuery}
              isMobile={isMobile}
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

      <Box flex={1} overflow="auto">
        {tabs[selectedTab]?.component}
      </Box>

      <PaginationComponent
        totalItems={selectedTab === 0 ? totalItems : totalJobItems}
        pageSize={selectedTab === 0 ? pageSize : jobPageSize}
        currentPage={selectedTab === 0 ? currentPage : jobCurrentPage}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        first={(selectedTab === 0 ? currentPage : jobCurrentPage) === 1}
        last={(selectedTab === 0 ? currentPage : jobCurrentPage) >= Math.ceil((selectedTab === 0 ? totalItems : totalJobItems) / (selectedTab === 0 ? pageSize : jobPageSize))}
        empty={(selectedTab === 0 ? totalItems : totalJobItems) === 0}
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
        message="Do you really want to delete this item?"
        header="Delete Confirmation"
      />
    </div>
  );
};

export default TransportOrderAllTabs;