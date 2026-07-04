import React, { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import HistoryIcon from '@mui/icons-material/History';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Tooltip from '@mui/material/Tooltip';
import {
  STATUS_COLORS,
  ORDER_STATUS_DISPLAY_NAMES,
  PRIORITY_COLORS,
  ORDER_PRIORITY_DISPLAY_NAMES,
} from '../../../constants/transportOrderConstants';
import {
  formatDateTime,
  formatBranchNameForDisplay,
  getTransportOrderPackageQty,
} from '../../../utils/transportOrderUtils';
import OrderDeliveryConfirmationCell from './OrderDeliveryConfirmationCell';
import OrderItemsCratesCell from './OrderItemsCratesCell';
import OrderAuditHistoryDialog from './OrderAuditHistoryDialog';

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
  const [auditOpen, setAuditOpen] = useState(false);

  if (!order) return null;

  const totalCrates = getTransportOrderPackageQty(order);

  return (
    <>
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
          <Tooltip title="Audit history">
            <IconButton
              aria-label="View audit history"
              onClick={() => setAuditOpen(true)}
              size="small"
              sx={{ color: '#0E4E97' }}
            >
              <HistoryIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <IconButton aria-label="close" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ bgcolor: '#f9fbfd' }}>
          <Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 2,
                mb: 2,
              }}
            >
              <Typography variant="h6" fontWeight={700}>
                Order No:{' '}
                <span style={{ color: '#276CB9' }}>
                  {order.orderNo || order.id}
                </span>
              </Typography>
              <Box
                sx={{
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  bgcolor: '#0E4E97',
                  color: '#fff',
                  display: 'inline-flex',
                  alignItems: 'baseline',
                  gap: 0.75,
                  boxShadow: '0 2px 8px rgba(14, 78, 151, 0.28)',
                }}
              >
                <Typography
                  component="span"
                  sx={{
                    fontWeight: 600,
                    fontSize: '1.25rem',
                    lineHeight: 1,
                  }}
                >
                  {totalCrates}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    opacity: 0.92,
                    fontSize: '11px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  total crates
                </Typography>
              </Box>
            </Box>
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
                  {formatBranchNameForDisplay(order.branchName)}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  sx={{ mb: 0.5 }}
                >
                  Route
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  {order.routeNames && order.routeNames.length > 0
                    ? order.routeNames.join(', ')
                    : order.routeName || '-'}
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
                  Delivery Confirmation
                </Typography>
                <OrderDeliveryConfirmationCell order={order} />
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
                  Delivery Date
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
              Products
            </Typography>
            <Box sx={{ pl: 1 }}>
              {order.packageDTOS && order.packageDTOS.length > 0 ? (
                <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                  <Table>
                    <TableHead sx={{ bgcolor: '#f5f7fa' }}>
                      <TableRow>
                        <TableCell>
                          <b>Product Name</b>
                        </TableCell>
                        <TableCell>
                          <b>Ordered Quantity</b>
                        </TableCell>
                        <TableCell>
                          <b>Crate</b>
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {(() => {
                        const grouped = {};

                        order.packageDTOS.forEach((pkg) => {
                          (pkg.transportItemDTOS || []).forEach((item) => {
                            const name = item.product?.name || 'Unknown Product';
                            const factor =
                              item.product?.uomData?.find(
                                (u) => u.uomCode === 'CRATE'
                              )?.factor || 1;

                            if (!grouped[name]) {
                              grouped[name] = {
                                totalQty: 0,
                                factor,
                              };
                            }

                            grouped[name].totalQty += Number(
                              item.totalItemQty || 0
                            );
                          });
                        });

                        return Object.entries(grouped).map(
                          ([name, data], index) => {
                            const packageCount = Math.ceil(
                              data.totalQty / data.factor
                            );

                            return (
                              <TableRow key={index}>
                                <TableCell>{name}</TableCell>
                                <TableCell>{data.totalQty}</TableCell>
                                <TableCell>{packageCount}</TableCell>
                              </TableRow>
                            );
                          }
                        );
                      })()}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography variant="body2">No packages found</Typography>
              )}
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      <OrderAuditHistoryDialog
        open={auditOpen}
        order={order}
        onClose={() => setAuditOpen(false)}
      />
    </>
  );
};

export default TransportOrderViewDialog;
