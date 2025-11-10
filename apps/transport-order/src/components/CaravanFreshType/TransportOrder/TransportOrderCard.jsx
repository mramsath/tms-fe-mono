import React from 'react';
import {
  Box,
  Typography,
  useMediaQuery,
  Checkbox,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ThreeDotMenu } from '@tms/shared';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { PRIORITY_COLORS, STATUS_COLORS } from '../../../constants/transportOrderConstants';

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
          return total + pkg.transportItemDTOS.reduce((pkgTotal, item) => {
            return pkgTotal + (item.totalItemQty || item.qtyPerPack || 0);
          }, 0);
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

  // const formatDateTime = (dateTime) => {
  //   if (!dateTime) return 'N/A';
    
  //   try {
  //     const fixedDate = dateTime.endsWith('Z') ? dateTime : `${dateTime}Z`;
  //     const date = new Date(fixedDate);
      
  //     // Check if the date is valid
  //     if (isNaN(date.getTime())) {
  //       return 'Invalid Date';
  //     }

  //     const options = {
  //       year: 'numeric',
  //       month: '2-digit',
  //       day: '2-digit',
  //       hour: '2-digit',
  //       minute: '2-digit',
  //       hour12: true,
  //     };
  //     const formatted = new Intl.DateTimeFormat('en-US', options).format(date);
  //     return formatted.replace(',', ' |');
  //   } catch (error) {
  //     console.error('Error formatting date:', error, 'Input:', dateTime);
  //     return 'Invalid Date';
  //   }
  // };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return 'N/A';
  
    try {
      // Use the datetime string directly — no timezone conversion
      const date = new Date(dateTime);
  
      if (isNaN(date.getTime())) {
        return 'Invalid Date';
      }
  
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const year = date.getFullYear();
  
      let hours = date.getHours();
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12; // Convert to 12-hour format
      const formattedTime = `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
  
      return `${month}/${day}/${year} | ${formattedTime}`;
    } catch (error) {
      console.error('Error formatting date:', error, 'Input:', dateTime);
      return 'Invalid Date';
    }
  };
  
  const formatDeliveryDate = (dateString) => {
    if (!dateString) return 'N/A';
    
    const options = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    };
    return new Intl.DateTimeFormat('en-US', options).format(new Date(dateString));
  };

  const menuOptions = [
    { label: t('orders.view'), action: () => onView(order), icon: <VisibilityIcon fontSize="small" /> },
    { label: t('products.update'), action: () => onUpdate(order), icon: <EditIcon fontSize="small" /> },
    { label: t('products.delete'), action: () => onDelete(orderId), icon: <DeleteIcon fontSize="small" /> },
  ];

  // Resolve colors for status and priority from centralized constants
  const resolvedStatus = (status || 'UNKNOWN').toUpperCase();
  const statusDisplay = STATUS_COLORS[resolvedStatus] || { backgroundColor: '#E3F2FD', color: '#1976D2' };
  const resolvedPriority = (order?.priority || 'LOW').toUpperCase();
  const priorityDisplay = PRIORITY_COLORS[resolvedPriority] || { backgroundColor: '#E3F2FD', color: '#1976D2' };

  const formatStatusLabel = (value) => {
    const v = (value || '').toString().toUpperCase();
    switch (v) {
      case 'PENDING':
        return 'Pending';
      case 'IN_PROGRESS':
        return 'In Progress';
      case 'COMPLETED':
        return 'Completed';
      case 'CANCELLED':
        return 'Cancelled';
      case 'DISPATCHED':
        return 'Dispatched';
      case 'ON_ROUTE':
        return 'On Route';
      case 'DELAYED':
        return 'Delayed';
      case 'CRITICAL':
        return 'Critical';
      default:
        return value || 'Unknown';
    }
  };

  return (
    <Box
      sx={{
        width: getWidth(),
        height: '340px',
        borderRadius: '8px',
        backgroundColor: '#FFFFFF',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        fontFamily: 'Lato, sans-serif',
        gap: '10px',
      }}
    >
      <Box
        display={'flex'}
        justifyContent={'space-between'}
        alignItems={'start'}
        height={'fit-conent'}
      >
        {/* Order ID */}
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

        {/* checkbox */}
        <Checkbox
          checked={isChecked}
          onChange={() => onCheckboxToggle(orderId)}
          sx={{
            color: '#D9D9D9',
            '&.Mui-checked': {
              color: '#0E4E97',
            },
            padding: 0,
            margin: 0,
          }}
        />
      </Box>

      {/* Client */}
      <Box
        sx={{
          width: '138px',
          height: '32px',
        }}
      >
        <Typography
          variant="body2"
          sx={{
            fontWeight: '400',
            color: '#4A4A4A',
            fontSize: '12px',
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

      {/* Package Qty (left) and Product Qty (right) */}
      <Box display={'flex'} gap={2} justifyContent={'space-between'}>
        {/* Package Quantity - Left */}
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
            }}
          >
            Package Quantity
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

        {/* Product Quantity - Right */}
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

      <Box
        display={'flex'}
        height={'fit-content'}
        justifyContent={'space-between'}
      >
        {/* Product Count */}
        {/* <Box
                    sx={{
                        width: '138px',
                        height: 'fit-content',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: '400',
                            color: '#4A4A4A',
                            fontSize: '12px',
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
                            fontWeight: '500',
                            textAlign: 'center',
                            width: '36px',
                            height: '27px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        {productCount}
                    </Box>
                </Box> */}

        <Box display={'flex'} gap={2} justifyContent={'flex-end'}>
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
            {resolvedPriority}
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
            {formatStatusLabel(resolvedStatus)}
          </Typography>
        </Box>
      </Box>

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
          }}
        >
          Target Delivery Date & Time
        </Typography>
        <Typography
          variant="body1"
          sx={{
            fontWeight: '600',
            color: '#1F1E1E',
            fontSize: '12px',
          }}
        >
          {/* {formatDeliveryDate(deliveryDateFrom)} */}
          {formatDateTime(deliveryDateFrom)}
        </Typography>
      </Box>

      <Box
        display={'flex'}
        justifyContent={'space-between'}
        alignItems={'flex-end'}
      >
        {/* Order Date & Time */}
        <Box
          sx={{
            width: 'fit-content',
            height: '32px',
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontWeight: '400',
              color: '#4A4A4A',
              fontSize: '12px',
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
