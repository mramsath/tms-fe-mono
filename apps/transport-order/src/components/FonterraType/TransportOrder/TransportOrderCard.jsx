import React from 'react';
import { Box, Typography, useMediaQuery, Checkbox } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ThreeDotMenu } from '@tms/shared';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import {
  PRIORITY_COLORS,
  STATUS_COLORS,
  ORDER_PRIORITY_DISPLAY_NAMES,
  ORDER_STATUS_DISPLAY_NAMES,
} from '../../../constants/transportOrderConstants';
import { formatDateTime } from '../../../utils/transportOrderUtils';
import { canModifyTransportOrder } from '../../../utils/orderStatusUpdateUtils';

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
}) => {
  const { t } = useTranslation('transportOrder');
  const isSmallScreen = useMediaQuery('(max-width: 616px)');
  const isMediumScreen = useMediaQuery('(max-width: 1050px)');
  const isLargeScreen = useMediaQuery('(max-width: 1320px)');
  const isExtraLargeScreen = useMediaQuery('(max-width: 1580px)');

  // Calculate actual product count from the order data
  const calculateProductCount = () => {
    if (order && order.packageDTOS) {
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
    return productCount || 0;
  };

  const actualProductCount = calculateProductCount();

  // Calculate total package quantity from the order data
  const calculateTotalPackageQty = () => {
    if (order && order.packageDTOS) {
      return order.packageDTOS.reduce((total, pkg) => {
        return total + (pkg.packageQty || 0);
      }, 0);
    }
    return 0;
  };

  const totalPackageQty = calculateTotalPackageQty();

  const getWidth = () => {
    if (isSmallScreen) return '100%';
    if (isMediumScreen) return '48.5%';
    if (isLargeScreen) return '31.8%';
    if (isExtraLargeScreen) return '23.8%';
    return '19%';
  };

  const isModifiable = canModifyTransportOrder(order ?? status);
  const lockedLabel = t('orders.confirmedOrderLocked');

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
      disabled: !isModifiable,
    },
    {
      label: t('products.delete'),
      action: () => onDelete(orderId),
      icon: <DeleteIcon fontSize="small" />,
      disabled: !isModifiable,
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
            {branchName}
          </Typography>
        </Box>

        {/* Checkbox - only show when onCheckboxToggle is provided */}
        {onCheckboxToggle && (
          <Checkbox
            checked={isChecked || false}
            disabled={!isModifiable}
            onChange={() => onCheckboxToggle(orderId)}
            onClick={(e) => e.stopPropagation()}
            title={!isModifiable ? lockedLabel : undefined}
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
        {/* Left Column: Target Delivery Date + Package Qty */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            width: '50%',
          }}
        >
          {/* Target Delivery Date */}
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
              Target Delivery Date
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontWeight: '600',
                color: '#1F1E1E',
                fontSize: '12px',
              }}
            >
              {formatDateTime(deliveryDateFrom)}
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
              Crate Qty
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

      {/* Bottom Section: Order Date & Time (left) + Three Dots Menu (right) */}
      <Box
        display={'flex'}
        justifyContent={'space-between'}
        alignItems={'flex-end'}
      >
        {/* Order Date & Time */}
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
            {t('orders.orderDateTime') || 'Order Date & Time'}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: '600',
              color: '#1F1E1E',
              fontSize: '12px',
            }}
          >
            {formatDateTime(order?.orderDateTime)}
          </Typography>
        </Box>

        {/* Three Dots Menu */}
        <ThreeDotMenu options={menuOptions} />
      </Box>
    </Box>
  );
};

export default TransportOrderCard;
