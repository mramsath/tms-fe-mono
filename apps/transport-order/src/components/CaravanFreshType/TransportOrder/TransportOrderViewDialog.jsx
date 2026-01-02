import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';
import {
  STATUS_COLORS,
  ORDER_STATUS_DISPLAY_NAMES,
  PRIORITY_COLORS,
  ORDER_PRIORITY_DISPLAY_NAMES,
} from '../../../constants/transportOrderConstants';
import { formatDateTime } from '../../../utils/transportOrderUtils';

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

const TransportOrderViewDialog = ({ open, order, onClose }) => {
  if (!order) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          bgcolor: '#f5f7fa',
        }}
      >
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Order Details
        </Typography>
        <IconButton aria-label="close" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ bgcolor: '#f9fbfd' }}>
        <Box>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
            Order No:{' '}
            <span style={{ color: '#276CB9' }}>
              {order.orderNo || order.id}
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
                {order.customerName}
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
                {order.branchName}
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
                label={formatStatusLabel(order.orderStatus)}
                size="small"
                sx={{
                  fontWeight: 600,
                  mb: 1,
                  minWidth: 100,
                  backgroundColor: getStatusColors(order.orderStatus)
                    .backgroundColor,
                  color: getStatusColors(order.orderStatus).color,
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
                label={formatPriorityLabel(order.priority)}
                size="small"
                sx={{
                  fontWeight: 600,
                  mb: 1,
                  minWidth: 100,
                  backgroundColor: getPriorityColors(order.priority)
                    .backgroundColor,
                  color: getPriorityColors(order.priority).color,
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
                {formatDateTime(order?.orderDateTime)}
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
                {formatDateTime(order.earliestDeliveryDate)}
              </Typography>
            </Grid>
          </Grid>

          {order.branchAddress && (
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
                {order.branchAddress.street}, {order.branchAddress.area},
                <br />
                {order.branchAddress.city}, {order.branchAddress.state},
                <br />
                {order.branchAddress.postalCode}, {order.branchAddress.country}
              </Typography>
            </Box>
          )}

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
            Products (
            {(() => {
              if (order.packageDTOS) {
                return order.packageDTOS.reduce((total, pkg) => {
                  if (pkg.transportItemDTOS) {
                    return (
                      total +
                      pkg.transportItemDTOS.reduce((pkgTotal, item) => {
                        return (
                          pkgTotal + (item.totalItemQty || item.qtyPerPack || 0)
                        );
                      }, 0)
                    );
                  }
                  return total;
                }, 0);
              }
              return 0;
            })()}{' '}
            total items in {order.packageDTOS?.length || 0} packages)
          </Typography>
          <Box sx={{ pl: 1 }}>
            {order.packageDTOS && order.packageDTOS.length > 0 ? (
              order.packageDTOS.map((pkg, pkgIdx) => (
                <Box
                  key={pkg.id}
                  sx={{
                    mb: pkgIdx === order.packageDTOS.length - 1 ? 0 : 2,
                    p: 1.5,
                    bgcolor: '#f5f7fa',
                    borderRadius: 1,
                    border: '1px solid #e0e0e0',
                  }}
                >
                  <Box sx={{ mb: 1, pb: 1, borderBottom: '1px solid #e0e0e0' }}>
                    <Typography
                      variant="subtitle2"
                      fontWeight={600}
                      color="primary"
                    >
                      Package {pkgIdx + 1}: {pkg.type} (Qty: {pkg.packageQty})
                    </Typography>
                  </Box>

                  {pkg.transportItemDTOS && pkg.transportItemDTOS.length > 0 ? (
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
                        <Typography variant="body2" sx={{ flex: '0 0 auto' }}>
                          Qty:{' '}
                          <b>{item.totalItemQty || item.qtyPerPack || 0}</b>
                        </Typography>
                        <Typography variant="body2" sx={{ flex: '0 0 auto' }}>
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
      </DialogContent>
    </Dialog>
  );
};

export default TransportOrderViewDialog;
