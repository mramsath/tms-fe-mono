import React, { useState, useEffect } from 'react';
import { getTenantColors } from '@tms/shared';
import TransportOrderCard from './TransportOrderCard';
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
  ToggleButton,
  ToggleButtonGroup,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  Tooltip,
  Stack,
  Button,
} from '@mui/material';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import GridViewIcon from '@mui/icons-material/GridView';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { PageLoader, GenericSearch, LoadingSpinner } from '@tms/shared';
import {
  STATUS_COLORS,
  ORDER_STATUS_DISPLAY_NAMES,
  PRIORITY_COLORS,
  ORDER_PRIORITY_DISPLAY_NAMES,
} from '../../../constants/transportOrderConstants';
import { formatDateTime } from '../../../utils/transportOrderUtils';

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
}) => {
  const [selectedOrders, setSelectedOrders] = useState(selectedOrdersProp); // Track selected orders
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [orderToView, setOrderToView] = useState(null);
  const [viewMode, setViewMode] = useState('grid');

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

      onSelectedOrdersChange(updatedSelectedOrders); // Pass the updated list of selected orders
      return updatedSelectedOrders;
    });
  };

  const handleViewModeChange = (_event, nextMode) => {
    if (nextMode) {
      setViewMode(nextMode);
    }
  };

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

  const getTotalPackages = (order) => {
    if (order?.packageDTOS) {
      return order.packageDTOS.reduce(
        (total, pkg) => total + (pkg.packageQty || 0),
        0
      );
    }
    return 0;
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
        bgcolor: themeColors.backgroundTertiary || '#F7F7F7',
        // overflowY: 'auto',
        height: { xs: '65vh', md: '75vh' },
      }}
    >
      {loading && (
        <PageLoader
          message="Loading transport orders..."
          height="75vh"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 10,
            backgroundColor: themeColors.backgroundTertiary || '#F7F7F7',
          }}
        />
      )}

      {!loading && (
        <Box sx={{ width: '100%' }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: 2,
              mb: 2,
              pr: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {selectedOrders.length > 0 && onBulkDelete && (
                <Tooltip
                  title={`Delete ${selectedOrders.length} selected order${
                    selectedOrders.length > 1 ? 's' : ''
                  }`}
                >
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={onBulkDelete}
                    sx={{
                      minWidth: { xs: '120px', sm: '140px' },
                      height: { xs: '36px', sm: '38px' },
                      fontSize: { xs: '12px', sm: '13px' },
                      px: { xs: 1.5, sm: 2 },
                    }}
                  >
                    Delete Order ({selectedOrders.length})
                  </Button>
                </Tooltip>
              )}
              <ToggleButtonGroup
                value={viewMode}
                exclusive
                onChange={handleViewModeChange}
                size="small"
              >
                <ToggleButton value="list" sx={{ px: 2 }}>
                  <FormatListBulletedIcon sx={{ mr: 1 }} />
                  List
                </ToggleButton>
                <ToggleButton value="grid" sx={{ px: 2 }}>
                  <GridViewIcon sx={{ mr: 1 }} />
                  Grid
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Box>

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
                  isChecked={selectedOrders.some(
                    (order) => order.id === item.id
                  )}
                  onCheckboxToggle={handleCheckboxToggle}
                  onDelete={handleDelete}
                  onUpdate={handleUpdate}
                  onView={handleView}
                />
              ))}
            </Box>
          ) : (
            <Box
              sx={{
                width: '100%',
                overflowX: 'auto',
                pr: { xs: 1, sm: 2 },
                // iPad Air responsive styling (820px - 1180px width range)
                '@media (min-width: 820px) and (max-width: 1180px)': {
                  pr: 3,
                  overflowX: 'auto',
                  '&::-webkit-scrollbar': {
                    height: '8px',
                  },
                  '&::-webkit-scrollbar-track': {
                    background: '#f1f1f1',
                    borderRadius: '4px',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    background: '#888',
                    borderRadius: '4px',
                    '&:hover': {
                      background: '#555',
                    },
                  },
                },
              }}
            >
              <TableContainer
                component={Paper}
                sx={{
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                  borderRadius: 2,
                  overflow: 'hidden',
                  width: '100%',
                  minWidth: {
                    xs: '100%',
                    '@media (min-width: 820px) and (max-width: 1180px)':
                      '800px',
                  },
                }}
              >
                <Table size="small">
                  <TableHead sx={{ backgroundColor: '#f7f9fb' }}>
                    <TableRow>
                      <TableCell padding="checkbox">
                        <Checkbox
                          sx={{
                            color: '#0E4E97',
                          }}
                          checked={allSelected}
                          indeterminate={someSelected}
                          onChange={(e) => handleSelectAll(e.target.checked)}
                        />
                      </TableCell>
                      <TableCell>Order No</TableCell>
                      <TableCell>Customer</TableCell>
                      <TableCell>Branch</TableCell>
                      <TableCell align="center">Items</TableCell>
                      <TableCell align="center">Packages</TableCell>
                      <TableCell>Target Delivery Date</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Priority</TableCell>
                      <TableCell>Order Date & Time</TableCell>
                      <TableCell
                        align="right"
                        sx={{
                          pr: { xs: 2, sm: 2 },
                          '@media (min-width: 820px) and (max-width: 1180px)': {
                            pr: 4,
                          },
                        }}
                      >
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders.map((order) => {
                      const isChecked = selectedOrders.some(
                        (item) => item.id === order.id
                      );
                      const statusColors = getStatusColors(order.orderStatus);
                      const priorityColors = getPriorityColors(order.priority);
                      return (
                        <TableRow
                          key={order.id}
                          hover
                          onClick={() => handleView(order)}
                          sx={{ cursor: 'pointer' }}
                        >
                          <TableCell padding="checkbox">
                            <Checkbox
                              sx={{
                                color: '#0E4E97',
                              }}
                              checked={isChecked}
                              onClick={(e) => e.stopPropagation()}
                              onChange={() => handleCheckboxToggle(order.id)}
                            />
                          </TableCell>
                          <TableCell>{order.orderNo || order.id}</TableCell>
                          <TableCell>
                            {order.customerName || 'Unknown'}
                          </TableCell>
                          <TableCell>{order.branchName || 'Unknown'}</TableCell>
                          <TableCell align="center">
                            <Box
                              sx={{
                                backgroundColor: '#DDEDFF',
                                color: '#053E7F',
                                px: 1,
                                py: 0.5,
                                borderRadius: '4px',
                                display: 'inline-flex',
                                minWidth: 60,
                                justifyContent: 'center',
                                fontWeight: 600,
                                fontSize: '12px',
                              }}
                            >
                              {getTotalItems(order)}
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <Box
                              sx={{
                                backgroundColor: '#EAF7EE',
                                color: '#0B6B2D',
                                px: 1,
                                py: 0.5,
                                borderRadius: '4px',
                                display: 'inline-flex',
                                minWidth: 60,
                                justifyContent: 'center',
                                fontWeight: 600,
                                fontSize: '12px',
                              }}
                            >
                              {getTotalPackages(order)}
                            </Box>
                          </TableCell>
                          <TableCell>
                            {formatDateTime(order.earliestDeliveryDate)}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={formatStatusLabel(order.orderStatus)}
                              size="small"
                              sx={{
                                fontWeight: 600,
                                minWidth: 90,
                                backgroundColor: statusColors.backgroundColor,
                                color: statusColors.color,
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={formatPriorityLabel(order.priority)}
                              size="small"
                              sx={{
                                fontWeight: 600,
                                minWidth: 90,
                                backgroundColor: priorityColors.backgroundColor,
                                color: priorityColors.color,
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            {formatDateTime(order?.orderDateTime)}
                          </TableCell>
                          <TableCell
                            align="right"
                            sx={{
                              pr: { xs: 2, sm: 2 },
                              '@media (min-width: 820px) and (max-width: 1180px)':
                                {
                                  pr: 4,
                                },
                            }}
                          >
                            <Stack
                              direction="row"
                              spacing={1}
                              justifyContent="flex-end"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Tooltip title="View">
                                <IconButton
                                  size="small"
                                  onClick={() => handleView(order)}
                                >
                                  <VisibilityIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit">
                                <IconButton
                                  size="small"
                                  onClick={() => handleUpdate(order)}
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton
                                  size="small"
                                  onClick={() => handleDelete(order.id)}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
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
    </Box>
  );
};

export default TransportOrderPage;
