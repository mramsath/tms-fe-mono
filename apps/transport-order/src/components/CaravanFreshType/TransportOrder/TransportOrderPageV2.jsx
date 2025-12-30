import React, { useState, useEffect } from 'react';
import { getTenantColors } from '@tms/shared';
import TransportOrderCard from './TransportOrderCard';
import TransportOrderTable from './TransportOrderTable';
import { Box } from '@mui/material';
import { PageLoader, BulkSelectionBar } from '@tms/shared';
import { useTranslation } from 'react-i18next';
import TransportOrderViewDialog from './TransportOrderViewDialog';
const TransportOrderPage = ({
  onSelectedOrdersChange,
  orders,
  handleDelete,
  handleUpdate,
  loading = false, // Accept loading as a prop (default false)
  userEmail,
  searchQuery = '',
  onSearch = () => undefined,
  searchLoading = false,
  isMobile = false,
  onFilterClick = () => undefined,
  searchPlaceholder = 'Search Orders',
  selectedOrders: selectedOrdersProp = [],
  onBulkDelete,
  viewMode = 'grid',
  onViewModeChange,
  isSelectionMode = false,
  onExitSelectionMode,
}) => {
  const [selectedOrders, setSelectedOrders] = useState(selectedOrdersProp); // Track selected orders
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [orderToView, setOrderToView] = useState(null);
  const { t } = useTranslation('transportOrder');
  // Sync local state with prop when prop changes
  useEffect(() => {
    setSelectedOrders(selectedOrdersProp);
  }, [selectedOrdersProp]);

  const handleCheckboxToggle = (id) => {
    setSelectedOrders((prevSelectedOrders) => {
      let updatedSelectedOrders = [...prevSelectedOrders];
      const selectedOrder = orders.find((order) => order.id === id); // Find the full order object

      if (updatedSelectedOrders.some((order) => order.id === id)) {
        // Remove the order if it is already selected
        updatedSelectedOrders = updatedSelectedOrders.filter(
          (order) => order.id !== id
        );
      } else if (selectedOrder) {
        // Add the full order object if it is not already selected
        updatedSelectedOrders.push(selectedOrder);
      }

      // If nothing is selected anymore, exit selection mode
      if (updatedSelectedOrders.length === 0 && onExitSelectionMode) {
        onExitSelectionMode();
      }

      onSelectedOrdersChange(updatedSelectedOrders); // Pass the updated list of selected orders
      return updatedSelectedOrders;
    });
  };

  // Clear selection when exiting selection mode
  // Note: we intentionally do NOT depend on onSelectedOrdersChange here
  // to avoid re-running this effect on every render due to changing
  // function identity in the parent, which can cause an update loop.
  useEffect(() => {
    if (!isSelectionMode) {
      setSelectedOrders([]);
      onSelectedOrdersChange([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSelectionMode]);

  const getTotalItems = (order) => {
    if (order?.packageDTOS) {
      return order.packageDTOS.reduce((total, pkg) => {
        if (pkg.transportItemDTOS) {
          return (
            total +
            pkg.transportItemDTOS.reduce((pkgTotal, item) => {
              return pkgTotal + (item.totalItemQty || item.qtyPerPack || 0);
            }, 0)
          );
        }
        return total;
      }, 0);
    }
    return order?.productCount || 0;
  };

  const handleView = (order) => {
    setOrderToView(order);
    setViewModalOpen(true);
  };

  const allSelected =
    orders.length > 0 && selectedOrders.length === orders.length;
  const someSelected =
    selectedOrders.length > 0 && selectedOrders.length < orders.length;

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedOrders(orders);
      onSelectedOrdersChange(orders);
    } else {
      setSelectedOrders([]);
      onSelectedOrdersChange([]);
    }
  };

  const handleCloseViewModal = () => {
    setViewModalOpen(false);
    setOrderToView(null);
  };

  const themeColors = getTenantColors(userEmail);
  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        gap: '16.5px',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
        padding: { xs: 2, md: 0 },
        // bgcolor: themeColors.backgroundTertiary || '#F7F7F7',
        overflowY: 'auto',
        height: { xs: '65vh', md: '75vh' },
      }}
    >
      {loading && (
        <PageLoader
          message={`${t('loading')}...`}
          height="400px"
          backgroundColor={themeColors.cardBackground || '#fff'}
          sx={{
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            marginRight: '10px',
            width: '100%',
          }}
        />
      )}

      {!loading && (
        <Box sx={{ width: '100%' }}>
          {orders.length === 0 ? (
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
              No orders found
            </Box>
          ) : viewMode === 'grid' ? (
            <Box
              sx={{
                display: 'flex',
                gap: '16.5px',
                flexWrap: 'wrap',
                justifyContent: 'flex-start',
              }}
            >
              {orders.map((item, index) => (
                <TransportOrderCard
                  key={index}
                  orderId={item.id}
                  order={item}
                  customerName={item?.customerName || 'Unknown'}
                  // branchName={item?.branchAddress?.street || 'Unknown'}
                  branchName={item?.branchName || 'Unknown'}
                  productCount={getTotalItems(item)}
                  createdDateTime={
                    item.orderDate ? item.orderDate : 'Invalid Date'
                  }
                  deliveryDateFrom={
                    item.earliestDeliveryDate || item.deliveryDateFrom
                  }
                  status={item.orderStatus}
                  isChecked={
                    isSelectionMode &&
                    selectedOrders.some((order) => order.id === item.id)
                  }
                  onCheckboxToggle={
                    isSelectionMode ? handleCheckboxToggle : undefined
                  }
                  onDelete={handleDelete}
                  onUpdate={handleUpdate}
                  onView={handleView}
                />
              ))}
            </Box>
          ) : (
            <TransportOrderTable
              orders={orders}
              selectedOrders={selectedOrders}
              isSelectionMode={isSelectionMode}
              allSelected={allSelected}
              someSelected={someSelected}
              handleSelectAll={handleSelectAll}
              handleCheckboxToggle={handleCheckboxToggle}
              handleView={handleView}
              handleUpdate={handleUpdate}
              handleDelete={handleDelete}
            />
          )}
        </Box>
      )}

      <TransportOrderViewDialog
        open={viewModalOpen}
        order={orderToView}
        onClose={handleCloseViewModal}
      />

      {/* Bulk selection actions - only visible in selection mode */}
      {isSelectionMode && (
        <BulkSelectionBar
          selectedCount={selectedOrders.length}
          totalCount={orders.length}
          allSelected={allSelected}
          someSelected={someSelected}
          onToggleAll={handleSelectAll}
          itemLabel="order"
          onPrimaryAction={onBulkDelete}
          primaryActionLabel="Delete selected"
        />
      )}
    </Box>
  );
};

export default TransportOrderPage;
