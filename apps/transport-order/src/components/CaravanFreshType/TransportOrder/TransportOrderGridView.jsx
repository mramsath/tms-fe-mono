import React from 'react';
import TransportOrderCard from './TransportOrderCard';
import { Box } from '@mui/material';

const TransportOrderGridView = ({
  orders,
  selectedOrders,
  isSelectionMode,
  handleCheckboxToggle,
  handleDelete,
  handleUpdate,
  handleView,
  getTotalItems,
  manualStatusUpdateEnabled = false,
  onRequestStatusUpdate,
}) => {
  return (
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
          createdDateTime={item.orderDate ? item.orderDate : 'Invalid Date'}
          deliveryDateFrom={item.earliestDeliveryDate || item.deliveryDateFrom}
          status={item.orderStatus}
          isChecked={
            isSelectionMode &&
            selectedOrders.some((order) => order.id === item.id)
          }
          onCheckboxToggle={isSelectionMode ? handleCheckboxToggle : undefined}
          onDelete={handleDelete}
          onUpdate={handleUpdate}
          onView={handleView}
          manualStatusUpdateEnabled={manualStatusUpdateEnabled}
          onRequestStatusUpdate={onRequestStatusUpdate}
        />
      ))}
    </Box>
  );
};

export default TransportOrderGridView;
