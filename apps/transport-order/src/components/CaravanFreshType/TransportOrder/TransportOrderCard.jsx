import React from 'react';
import { Box, Typography, useMediaQuery, Checkbox, Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ThreeDotMenu } from '@tms/shared';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import {
  PRIORITY_COLORS,
  STATUS_COLORS,
  ORDER_PRIORITY_DISPLAY_NAMES,
  ORDER_STATUS_DISPLAY_NAMES,
  getScheduleLabel,
  getScheduleColor,
} from '../../../constants/transportOrderConstants';
import {
  formatDateTime,
  getTransportOrderItemCount,
  getTransportOrderCrateCount,
  formatDateOnly,
  getTransportOrderPackageQty,
  formatBranchNameForDisplay,
} from '../../../utils/transportOrderUtils';
import { getManualStatusUpdateOptions } from '../../../utils/orderStatusUpdateUtils';

const TransportOrderCard = ({
  orderId,
  customerName,
  productCount,
  createdDateTime,
  status,
  isChecked,
  onCheckboxToggle,
  order,
  onDelete,
  onUpdate,
  onView,
  branchName,
  deliveryDateFrom,
  manualStatusUpdateEnabled = false,
  onRequestStatusUpdate,
}) => {
  const { t } = useTranslation('transportOrder');
  const isSmallScreen = useMediaQuery('(max-width: 616px)');
  const isMediumScreen = useMediaQuery('(max-width: 1050px)');
  const isLargeScreen = useMediaQuery('(max-width: 1320px)');
  const isExtraLargeScreen = useMediaQuery('(max-width: 1580px)');

  const actualProductCount =
    getTransportOrderItemCount(order) || productCount || 0;

  const totalPackageQty = getTransportOrderPackageQty(order);

  const getWidth = () => {
    if (isSmallScreen) return '100%';
    if (isMediumScreen) return '48.5%';
    if (isLargeScreen) return '31.8%';
    if (isExtraLargeScreen) return '23.8%';
    return '19%';
  };

  const menuOptions = [
    {
      label: t('orders.view'),
      action: () => onView(order),
      icon: <VisibilityIcon fontSize="small" />,
    },
    {
      label: t('products.update'),
      action: () => onUpdate(order),
      icon: <EditIcon fontSize="small" />,
    },
    ...(manualStatusUpdateEnabled
      ? getManualStatusUpdateOptions(status).map(({ nextStatus }) => ({
          label: `Mark as ${
            ORDER_STATUS_DISPLAY_NAMES[nextStatus] || nextStatus
          }`,
          action: () => onRequestStatusUpdate?.(order, nextStatus),
          icon: <LocalShippingIcon fontSize="small" />,
        }))
      : []),
    {
      label: t('products.delete'),
      action: () => onDelete(orderId),
      icon: <DeleteIcon fontSize="small" />,
    },
  ];

  // Resolve colors for status and priority from centralized constants
  const resolvedStatus = (status || 'UNKNOWN').toUpperCase();
  const statusDisplay = STATUS_COLORS[resolvedStatus] || {
    backgroundColor: '#E3F2FD',
    color: '#1976D2',
  };
  const resolvedPriority = (order?.priority || 'LOW').toUpperCase();
  const priorityDisplay = PRIORITY_COLORS[resolvedPriority] || {
    backgroundColor: '#E3F2FD',
    color: '#1976D2',
  };

  const formatPriorityLabel = (value) => {
    const key = (value || '').toString().toUpperCase();
    return ORDER_PRIORITY_DISPLAY_NAMES[key] || value || 'Unknown';
  };

  const formatStatusLabel = (value) => {
    if (!value) return 'Unknown';
    const key = value.toString().toUpperCase();

    // Attempt exact match using normalized key, fall back to raw value for cases like 'All'
    return (
      ORDER_STATUS_DISPLAY_NAMES[key] ||
      ORDER_STATUS_DISPLAY_NAMES[value] ||
      value ||
      'Unknown'
    );
  };

  return (
    <Box
      sx={{
        width: getWidth(),
        height: 'fit-content',
        minHeight: '280px',
        borderRadius: '8px',
        backgroundColor: '#FFFFFF',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        padding: '14px',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        fontFamily: 'Lato, sans-serif',
        gap: '10px',
      }}
    >
      {/* Top Section: Drop Location (left) + Checkbox (right) */}
      <Box
        display={'flex'}
        justifyContent={'space-between'}
        alignItems={'start'}
        height={'fit-content'}
      >
        {/* Drop Location */}
        <Box
          sx={{
            width: 'fit-content',
            height: 'fit-content',
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontWeight: '400',
              color: '#4A4A4A',
              fontSize: '12px',
              marginBottom: '4px',
            }}
          >
            {t('orders.dropLocation')}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: '600',
              color: '#1F1E1E',
              fontSize: '12px',
            }}
          >
            {formatBranchNameForDisplay(branchName)}
          </Typography>
        </Box>

        {/* Checkbox - only show when onCheckboxToggle is provided */}
        {onCheckboxToggle && (
          <Checkbox
            checked={isChecked || false}
            onChange={() => onCheckboxToggle(orderId)}
            onClick={(e) => e.stopPropagation()}
            sx={{
              color: '#0E4E97',
              '&.Mui-checked': {
                color: '#0E4E97',
              },
              padding: 0,
              margin: 0,
            }}
          />
        )}
      </Box>

      {/* Middle Section: Two Columns */}
      <Box display={'flex'} gap={2} justifyContent={'space-between'}>
        {/* Left Column: Delivery Date + Package Qty */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            width: '50%',
          }}
        >
          {/* Delivery Date */}
          <Box
            sx={{
              width: 'fit-content',
              height: 'fit-content',
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: '400',
                color: '#4A4A4A',
                fontSize: '12px',
                marginBottom: '4px',
              }}
            >
              {t('orders.deliveryDate')}
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontWeight: '600',
                color: '#1F1E1E',
                fontSize: '12px',
              }}
            >
              {formatDateOnly(deliveryDateFrom)}
            </Typography>
          </Box>

          {/* Package Quantity */}
          <Box
            sx={{
              width: 'fit-content',
              height: 'fit-content',
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: '400',
                color: '#4A4A4A',
                fontSize: '12px',
                marginBottom: '4px',
              }}
            >
              {t('orders.crates')}
            </Typography>
            <Box
              sx={{
                backgroundColor: '#EAF7EE',
                color: '#0B6B2D',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: '600',
                textAlign: 'center',
                width: 'fit-content',
                height: '27px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {totalPackageQty}
            </Box>
          </Box>
        </Box>

        {/* Right Column: Customer + Product Qty */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            width: '50%',
            alignItems: 'flex-end',
          }}
        >
          {/* Customer */}
          <Box
            sx={{
              width: 'fit-content',
              height: 'fit-content',
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: '400',
                color: '#4A4A4A',
                fontSize: '12px',
                marginBottom: '4px',
              }}
            >
              {t('orders.client')}
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontWeight: '600',
                color: '#1F1E1E',
                fontSize: '12px',
                whiteSpace: 'nowrap',
              }}
            >
              {customerName}
            </Typography>
          </Box>

          {/* Product Quantity */}
          <Box
            sx={{
              width: 'fit-content',
              height: 'fit-content',
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: '400',
                color: '#4A4A4A',
                fontSize: '12px',
                marginBottom: '4px',
              }}
            >
              {t('orders.productQuantity')}
            </Typography>
            <Box
              sx={{
                backgroundColor: '#DDEDFF',
                color: '#053E7F',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: '600',
                textAlign: 'center',
                width: 'fit-content',
                height: '27px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {actualProductCount}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Lower Middle Section: Order ID (left) + Priority + Status tags (right) */}
      <Box display={'flex'} gap={2} justifyContent={'space-between'}>
        {/* Left Column: Order ID */}
        <Box
          sx={{
            width: '50%',
            height: 'fit-content',
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontWeight: '400',
              color: '#4A4A4A',
              fontSize: '12px',
              marginBottom: '4px',
            }}
          >
            {t('orders.orderId')}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: '600',
              color: '#276CB9',
              fontSize: '12px',
            }}
          >
            {orderId}
          </Typography>
        </Box>

        {/* Right Column: Priority and Status Tags */}
        <Box
          sx={{
            width: '50%',
            display: 'flex',
            gap: 1.5,
            justifyContent: 'flex-end',
            alignItems: 'flex-start',
          }}
        >
          {/* Priority */}
          <Typography
            sx={{
              backgroundColor: priorityDisplay.backgroundColor,
              color: priorityDisplay.color,
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: 'bold',
              textAlign: 'center',
              width: 'fit-content',
              height: 'fit-content',
            }}
          >
            {formatPriorityLabel(resolvedPriority)}
          </Typography>
          {/* Status */}
          <Typography
            sx={{
              backgroundColor: statusDisplay.backgroundColor,
              color: statusDisplay.color,
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: 'bold',
              textAlign: 'center',
              width: 'fit-content',
              height: 'fit-content',
            }}
          >
            {formatStatusLabel(status)}
          </Typography>
        </Box>
      </Box>

      {/* Bottom Section: Order Date (left) + Three Dots Menu (right) */}
      <Box
        display={'flex'}
        justifyContent={'space-between'}
        alignItems={'flex-end'}
      >
        {/* Order Date */}
        <Box
          sx={{
            width: 'fit-content',
            height: 'fit-content',
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontWeight: '400',
              color: '#4A4A4A',
              fontSize: '12px',
              marginBottom: '4px',
            }}
          >
            {t('orders.shift')}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: '600',
              color: '#1F1E1E',
              fontSize: '12px',
            }}
          >
            <Chip
              label={getScheduleLabel(order.routeScheduleTime)}
              size="small"
              sx={{
                backgroundColor: getScheduleColor(order.routeScheduleTime),
                color: '#fff',
                fontWeight: 500,
              }}
            />
          </Typography>
        </Box>

        {/* Three Dots Menu */}
        <ThreeDotMenu options={menuOptions} />
      </Box>
    </Box>
  );
};

export default TransportOrderCard;
