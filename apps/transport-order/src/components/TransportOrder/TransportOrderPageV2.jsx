import React, { useState } from 'react';
import TransportOrderCard from './TransportOrderCard';
import { Box } from '@mui/material';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import Typography from '@mui/material/Typography';

const TransportOrderPage = ({ onSelectedOrdersChange, customers, orders, handleDelete, handleUpdate }) => {
    const [selectedOrders, setSelectedOrders] = useState([]); // Track selected orders
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [orderToView, setOrderToView] = useState(null);

    const dummyorders = [
        {
            id: 'MC 1233019',
            client: 'Maliban Ceylon Pvt LTD',
            productCount: 3,
            createdDateTime: '2025-04-02 10:15',
            status: 'Completed',
        },
        {
            id: '12345',
            client: 'John Doe',
            productCount: 5,
            createdDateTime: '2025-04-03 14:30',
            status: 'Pending',
        },
        {
            id: '67890',
            client: 'Jane Smith',
            productCount: 3,
            createdDateTime: '2025-04-02 10:15',
            status: 'Completed',
        },
    ];

    const handleCheckboxToggle = (id) => {
        setSelectedOrders((prevSelectedOrders) => {
            let updatedSelectedOrders = [...prevSelectedOrders];
            const selectedOrder = orders.find(order => order.id === id); // Find the full order object

            if (updatedSelectedOrders.some(order => order.id === id)) {
                // Remove the order if it is already selected
                updatedSelectedOrders = updatedSelectedOrders.filter(order => order.id !== id);
            } else if (selectedOrder) {
                // Add the full order object if it is not already selected
                updatedSelectedOrders.push(selectedOrder);
            }

            onSelectedOrdersChange(updatedSelectedOrders); // Pass the updated list of selected orders
            return updatedSelectedOrders;
        });
    };

    const handleView = (order) => {
        setOrderToView(order);
        setViewModalOpen(true);
    };

    const handleCloseViewModal = () => {
        setViewModalOpen(false);
        setOrderToView(null);
    };

    return (
        <Box sx={{ display: 'flex', gap: '16.5px', flexWrap: 'wrap', justifyContent: 'flex-start', padding: { xs: 2, md: 0 }, bgcolor: '#F7F7F7', overflowY: 'auto', height: { xs: '60vh', md: '70vh' } }}>
            {orders.length === 0 ? (
                <Box sx={{ 
                    width: "100%", 
                    display: "flex", 
                    justifyContent: "center", 
                    alignItems: "center",
                    color: "#666",
                    fontSize: "1.1rem"
                }}>
                    No orders found
                </Box>
            ) : (
                orders.map((item, index) => (
                    <TransportOrderCard
                        key={index}
                        orderId={item.id}
                        order={item}
                        client={customers.find(c => c.customerId === item.customerId)?.customerName || 'Unknown'}
                        productCount={item.productCount || 0}
                        createdDateTime={item.orderDate ? new Date(item.orderDate).toISOString() : 'Invalid Date'}
                        status={item.orderStatus}
                        isChecked={selectedOrders.some(order => order.id === item.id)}
                        onCheckboxToggle={handleCheckboxToggle}
                        onDelete={handleDelete}
                        onUpdate={handleUpdate}
                        onView={handleView} // <-- Add this
                    />
                ))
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
                    <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                      Order No: {orderToView.orderNo}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      Customer: {orderToView.customerName}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      Branch: {orderToView.branchName}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      Status: {orderToView.orderStatus}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      Priority: {orderToView.priority}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      Created At: {orderToView.createdAt ? new Date(orderToView.createdAt).toLocaleString() : 'N/A'}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      Delivery Window: {orderToView.deliveryDateFrom} - {orderToView.deliveryDateTo}
                    </Typography>
                    <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
                      Products:
                    </Typography>
                    <Box sx={{ pl: 2 }}>
                      {orderToView.transportItems && orderToView.transportItems.length > 0 ? (
                        orderToView.transportItems.map((item) => (
                          <Box key={item.id} sx={{ mb: 1 }}>
                            <Typography variant="body2">
                              {item.product?.name} - Qty: {item.quantity} {item.product?.uom || ''}
                            </Typography>
                          </Box>
                        ))
                      ) : (
                        <Typography variant="body2">No products</Typography>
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