import React from 'react';
import {
  Box,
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
  IconButton,
  Chip,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import { ThreeDotMenu } from '@tms/shared';
import {
  STATUS_COLORS,
  ORDER_STATUS_DISPLAY_NAMES,
  PRIORITY_COLORS,
  ORDER_PRIORITY_DISPLAY_NAMES,
  getScheduleLabel,
  getScheduleColor,
} from '../../../constants/transportOrderConstants';
import { getManualStatusUpdateOptions } from '../../../utils/orderStatusUpdateUtils';
import {
  formatDateTime,
  getTransportOrderItemCount,
  getTransportOrderCrateCount,
  formatDateOnly,
  getTransportOrderPackageQty,
  formatBranchNameForDisplay,
} from '../../../utils/transportOrderUtils';
import { useTranslation } from 'react-i18next';

/**
 * Helper function to calculate total packages in an order
 */
/**
 * Helper function to format status label
 */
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

/**
 * Helper function to get status colors
 */
const getStatusColors = (status) => {
  const resolvedStatus = (status || 'UNKNOWN').toUpperCase();
  return (
    STATUS_COLORS[resolvedStatus] || {
      backgroundColor: '#E3F2FD',
      color: '#1976D2',
    }
  );
};

/**
 * Helper function to format priority label
 */
const formatPriorityLabel = (value) => {
  const key = (value || '').toString().toUpperCase();
  return ORDER_PRIORITY_DISPLAY_NAMES[key] || value || 'Unknown';
};

/**
 * Helper function to get priority colors
 */
const getPriorityColors = (priority) => {
  const resolvedPriority = (priority || 'LOW').toUpperCase();
  return (
    PRIORITY_COLORS[resolvedPriority] || {
      backgroundColor: '#E8F1FC',
      color: '#1565C0',
    }
  );
};

/**
 * TransportOrderTable Component
 * Displays transport orders in a table format with selection, actions, and responsive design
 *
 * @param {Object} props - Component props
 * @param {Array} props.orders - Array of order objects to display
 * @param {Array} props.selectedOrders - Array of selected order objects
 * @param {boolean} props.isSelectionMode - Whether selection mode is active
 * @param {boolean} props.allSelected - Whether all orders are selected
 * @param {boolean} props.someSelected - Whether some orders are selected
 * @param {Function} props.handleSelectAll - Handler for select all checkbox
 * @param {Function} props.handleCheckboxToggle - Handler for individual checkbox toggle
 * @param {Function} props.handleView - Handler for view action
 * @param {Function} props.handleUpdate - Handler for edit action
 * @param {Function} props.handleDelete - Handler for delete action
 */
const TransportOrderTable = ({
  orders,
  selectedOrders,
  isSelectionMode,
  allSelected,
  someSelected,
  handleSelectAll,
  handleCheckboxToggle,
  handleView,
  handleUpdate,
  handleDelete,
  manualStatusUpdateEnabled = false,
  onRequestStatusUpdate,
}) => {
  const { t } = useTranslation('transportOrder');
  return (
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
          overflow: 'auto',
          width: '100%',
          maxHeight: 'calc(75vh - 100px)',
          minWidth: {
            xs: '100%',
            '@media (min-width: 820px) and (max-width: 1180px)': '800px',
          },
        }}
      >
        <Table size="small" stickyHeader>
          <TableHead
            sx={{
              backgroundColor: '#f7f9fb',
              '& .MuiTableCell-root': {
                backgroundColor: '#f7f9fb',
              },
            }}
          >
            <TableRow>
              {isSelectionMode && (
                <TableCell
                  padding="checkbox"
                  sx={{ backgroundColor: '#f7f9fb' }}
                >
                  <Checkbox
                    sx={{
                      color: '#0E4E97',
                    }}
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                </TableCell>
              )}
              <TableCell sx={{ fontWeight: 600 }}>
                {' '}
                {t('orders.orderNo')}
              </TableCell>
              <TableCell sx={{ fontWeight: 600 }}>
                {t('orders.client')}
              </TableCell>
              <TableCell sx={{ fontWeight: 600 }}>
                {t('orders.route')}
              </TableCell>
              <TableCell sx={{ fontWeight: 600 }}>
                {t('orders.branch')}
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 600 }}>
                {t('orders.productQuantity')}
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 600 }}>
                {t('orders.crates')}
              </TableCell>
              <TableCell sx={{ fontWeight: 600 }}>
                {' '}
                {t('orders.deliveryDate')}
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 600 }}>
                {t('orders.shift')}
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 600 }}>
                {t('orders.statusLabel')}
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 600 }}>
                {t('orders.priorityLabel')}
              </TableCell>
              {/* <TableCell align="center" sx={{ fontWeight: 600 }}>
                Order Date
              </TableCell> */}
              <TableCell
                align="center"
                sx={{
                  pr: { xs: 2, sm: 2 },
                  '@media (min-width: 820px) and (max-width: 1180px)': {
                    pr: 4,
                  },
                  fontWeight: 600,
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
                  {isSelectionMode && (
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
                  )}
                  <TableCell>{order.orderNo || order.id}</TableCell>
                  <TableCell>{order.customerName || 'Unknown'}</TableCell>
                  <TableCell>
                    {order.routeNames && order.routeNames.length > 0
                      ? order.routeNames.join(', ')
                      : order.routeName || '-'}
                  </TableCell>
                  <TableCell>
                    {formatBranchNameForDisplay(order.branchName)}
                  </TableCell>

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
                      {getTransportOrderItemCount(order)}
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
                      {getTransportOrderPackageQty(order)}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {formatDateOnly(order.earliestDeliveryDate)}
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={getScheduleLabel(order.routeScheduleTime)}
                      size="small"
                      sx={{
                        backgroundColor: getScheduleColor(
                          order.routeScheduleTime
                        ),
                        color: '#fff',
                        fontWeight: 500,
                      }}
                    />
                  </TableCell>
                  <TableCell align="center">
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
                  <TableCell align="center">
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
                  {/* <TableCell>{formatDateTime(order?.orderDateTime)}</TableCell> */}
                  <TableCell
                    align="right"
                    sx={{
                      pr: { xs: 2, sm: 2 },
                      '@media (min-width: 820px) and (max-width: 1180px)': {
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
                      {manualStatusUpdateEnabled && (
                        <Box onClick={(e) => e.stopPropagation()}>
                          <ThreeDotMenu
                            options={(() => {
                              const statusOptions = getManualStatusUpdateOptions(
                                order.orderStatus
                              );

                              if (statusOptions.length === 0) {
                                return [
                                  {
                                    label: 'No status update available',
                                    disabled: true,
                                    action: () => undefined,
                                  },
                                ];
                              }

                              return statusOptions.map(({ nextStatus }) => ({
                                label: `Mark as ${
                                  ORDER_STATUS_DISPLAY_NAMES[nextStatus] ||
                                  nextStatus
                                }`,
                                action: () =>
                                  onRequestStatusUpdate?.(order, nextStatus),
                                icon: (
                                  <LocalShippingIcon fontSize="small" />
                                ),
                              }));
                            })()}
                          />
                        </Box>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default TransportOrderTable;
