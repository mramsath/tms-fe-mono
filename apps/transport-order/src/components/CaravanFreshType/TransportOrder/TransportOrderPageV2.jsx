import React, { useState, useEffect } from 'react';
import { getTenantColors } from '@tms/shared';
import TransportOrderCard from './TransportOrderCard';
import TransportOrderTable from './TransportOrderTable';
import { Box } from '@mui/material';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import {
  PageLoader,
  BulkSelectionBar,
} from '@tms/shared';
import {
  STATUS_COLORS,
  ORDER_STATUS_DISPLAY_NAMES,
  PRIORITY_COLORS,
  ORDER_PRIORITY_DISPLAY_NAMES,
} from '../../../constants/transportOrderConstants';
import { formatDateTime } from '../../../utils/transportOrderUtils';
import { useTranslation } from 'react-i18next';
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
  useEffect(() => {
    if (!isSelectionMode) {
      setSelectedOrders([]);
      onSelectedOrdersChange([]);
    }
  }, [isSelectionMode, onSelectedOrdersChange]);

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

  const formatStatusLabel = (value) => {
    if (!value) return 'Unknown';
    const key = value.toString().toUpperCase();
    return (
      ORDER_STATUS_DISPLAY_NAMES[key] ||
      ORDER_STATUS_DISPLAY_NAMES[value] ||
      value ||
      'Unknown'
    );
  };

  const getStatusColors = (status) => {
    const resolvedStatus = (status || 'UNKNOWN').toUpperCase();
    return (
      STATUS_COLORS[resolvedStatus] || {
        backgroundColor: '#E3F2FD',
        color: '#1976D2',
      }
    );
  };

  const formatPriorityLabel = (value) => {
    const key = (value || '').toString().toUpperCase();
    return ORDER_PRIORITY_DISPLAY_NAMES[key] || value || 'Unknown';
  };

  const getPriorityColors = (priority) => {
    const resolvedPriority = (priority || 'LOW').toUpperCase();
    return (
      PRIORITY_COLORS[resolvedPriority] || {
        backgroundColor: '#E8F1FC',
        color: '#1565C0',
      }
    );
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
        // overflowY: 'auto',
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
          marginRight:"10px",
          width:"100%"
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

      {/* View Order Dialog */}
      <Dialog
        open={viewModalOpen}
        onClose={handleCloseViewModal}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            bgcolor: '#f5f7fa',
          }}
        >
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Order Details
          </Typography>
          <IconButton aria-label="close" onClick={handleCloseViewModal}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ bgcolor: '#f9fbfd' }}>
          {orderToView && (
            <Box>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Order No:{' '}
                <span style={{ color: '#276CB9' }}>
                  {orderToView.orderNo || orderToView.id}
                </span>
              </Typography>
              <Grid container spacing={3} sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    Customer
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 1 }}>
                    {orderToView.customerName}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    Branch
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 1 }}>
                    {orderToView.branchName}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    Status
                  </Typography>
                  <Chip
                    label={formatStatusLabel(orderToView.orderStatus)}
                    size="small"
                    sx={{
                      fontWeight: 600,
                      mb: 1,
                      minWidth: 100,
                      backgroundColor: getStatusColors(orderToView.orderStatus)
                        .backgroundColor,
                      color: getStatusColors(orderToView.orderStatus).color,
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    Priority
                  </Typography>
                  <Chip
                    label={formatPriorityLabel(orderToView.priority)}
                    size="small"
                    sx={{
                      fontWeight: 600,
                      mb: 1,
                      minWidth: 100,
                      backgroundColor: getPriorityColors(orderToView.priority)
                        .backgroundColor,
                      color: getPriorityColors(orderToView.priority).color,
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    Order Date
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 1 }}>
                    {formatDateTime(orderToView?.orderDateTime)}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    sx={{ mb: 0.5 }}
                  >
                    Target Delivery Date
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 1 }}>
                    {formatDateTime(orderToView.earliestDeliveryDate)}
                  </Typography>
                </Grid>
              </Grid>

              {/* Branch Address Details */}
              {orderToView.branchAddress && (
                <Box
                  sx={{
                    mb: 2,
                    p: 2,
                    bgcolor: '#E3F2FD',
                    borderRadius: 2,
                    border: '1px solid #90CAF9',
                  }}
                >
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    Branch Location Details
                  </Typography>
                  <Typography variant="body2">
                    <strong>Address:</strong>
                    <br />
                    {orderToView.branchAddress.street},{' '}
                    {orderToView.branchAddress.area},
                    <br />
                    {orderToView.branchAddress.city},{' '}
                    {orderToView.branchAddress.state},
                    <br />
                    {orderToView.branchAddress.postalCode},{' '}
                    {orderToView.branchAddress.country}
                  </Typography>
                </Box>
              )}

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                Products (
                {(() => {
                  if (orderToView.packageDTOS) {
                    return orderToView.packageDTOS.reduce((total, pkg) => {
                      if (pkg.transportItemDTOS) {
                        return (
                          total +
                          pkg.transportItemDTOS.reduce((pkgTotal, item) => {
                            return (
                              pkgTotal +
                              (item.totalItemQty || item.qtyPerPack || 0)
                            );
                          }, 0)
                        );
                      }
                      return total;
                    }, 0);
                  }
                  return 0;
                })()}{' '}
                total items in {orderToView.packageDTOS?.length || 0} packages)
              </Typography>
              <Box sx={{ pl: 1 }}>
                {orderToView.packageDTOS &&
                orderToView.packageDTOS.length > 0 ? (
                  orderToView.packageDTOS.map((pkg, pkgIdx) => (
                    <Box
                      key={pkg.id}
                      sx={{
                        mb:
                          pkgIdx === orderToView.packageDTOS.length - 1 ? 0 : 2,
                        p: 1.5,
                        bgcolor: '#f5f7fa',
                        borderRadius: 1,
                        border: '1px solid #e0e0e0',
                      }}
                    >
                      {/* Package Header */}
                      <Box
                        sx={{ mb: 1, pb: 1, borderBottom: '1px solid #e0e0e0' }}
                      >
                        <Typography
                          variant="subtitle2"
                          fontWeight={600}
                          color="primary"
                        >
                          Package {pkgIdx + 1}: {pkg.type} (Qty:{' '}
                          {pkg.packageQty})
                        </Typography>
                      </Box>

                      {/* Package Items */}
                      {pkg.transportItemDTOS &&
                      pkg.transportItemDTOS.length > 0 ? (
                        pkg.transportItemDTOS.map((item, itemIdx) => (
                          <Box
                            key={item.id}
                            sx={{
                              mb:
                                itemIdx === pkg.transportItemDTOS.length - 1
                                  ? 0
                                  : 1,
                              p: 1,
                              bgcolor: '#ffffff',
                              borderRadius: 1,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 2,
                              flexWrap: 'wrap',
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{ flex: '1 1 200px', minWidth: 0 }}
                            >
                              <b>{item.product?.name || 'Unknown Product'}</b>
                              {item.product?.itemCode && (
                                <span style={{ color: '#888', marginLeft: 8 }}>
                                  ({item.product.itemCode})
                                </span>
                              )}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ flex: '0 0 auto' }}
                            >
                              Qty:{' '}
                              <b>{item.totalItemQty || item.qtyPerPack || 0}</b>
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ flex: '0 0 auto' }}
                            >
                              UOM:{' '}
                              <b>
                                {item.product?.uomData
                                  ? item.product.uomData.find(
                                      (u) => u.id === item.uomId
                                    )?.uomName || 'Unknown'
                                  : item.product?.uom || 'Unknown'}
                              </b>
                            </Typography>
                          </Box>
                        ))
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          No items in this package
                        </Typography>
                      )}
                    </Box>
                  ))
                ) : (
                  <Typography variant="body2">No packages found</Typography>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>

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
