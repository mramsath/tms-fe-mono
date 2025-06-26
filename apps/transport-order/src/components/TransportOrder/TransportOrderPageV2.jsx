import React, { useState } from 'react';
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
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                      Order No: <span style={{ color: '#276CB9' }}>{orderToView.orderNo}</span>
                    </Typography>
                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Customer
                        </Typography>
                        <Typography variant="body1">{orderToView.customerName}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Branch
                        </Typography>
                        <Typography variant="body1">{orderToView.branchName}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Status
                        </Typography>
                        <Chip
                          label={orderToView.orderStatus}
                          color={
                            orderToView.orderStatus === 'COMPLETED'
                              ? 'success'
                              : orderToView.orderStatus === 'PENDING'
                              ? 'warning'
                              : orderToView.orderStatus === 'CANCELLED'
                              ? 'error'
                              : 'default'
                          }
                          sx={{ fontWeight: 600 }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Priority
                        </Typography>
                        <Chip
                          label={orderToView.priority}
                          color={
                            orderToView.priority === 'HIGH'
                              ? 'error'
                              : orderToView.priority === 'MEDIUM'
                              ? 'warning'
                              : 'default'
                          }
                          sx={{ fontWeight: 600 }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Created At
                        </Typography>
                        <Typography variant="body1">
                          {orderToView.createdAt
                            ? new Date(orderToView.createdAt).toLocaleString()
                            : 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Delivery Window
                        </Typography>
                        <Typography variant="body1">
                          {orderToView.deliveryDateFrom} - {orderToView.deliveryDateTo}
                        </Typography>
                      </Grid>
                    </Grid>

                    <Divider sx={{ my: 2 }} />

                    <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                      Products
                    </Typography>
                    <Box sx={{ pl: 1 }}>
                      {orderToView.transportItems && orderToView.transportItems.length > 0 ? (
                        orderToView.transportItems.map((item) => (
                          <Box
                            key={item.id}
                            sx={{
                              mb: 1,
                              p: 1,
                              bgcolor: '#f5f7fa',
                              borderRadius: 1,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 2,
                            }}
                          >
                            <Typography variant="body2" sx={{ flex: 1 }}>
                              <b>{item.product?.name}</b>
                              {item.product?.itemCode && (
                                <span style={{ color: '#888', marginLeft: 8 }}>
                                  ({item.product.itemCode})
                                </span>
                              )}
                            </Typography>
                            <Typography variant="body2" sx={{ minWidth: 100 }}>
                              Qty: <b>{item.quantity}</b>
                            </Typography>
                            <Typography variant="body2" sx={{ minWidth: 80 }}>
                              UOM:{' '}
                              <b>
                                {item.product?.uomData
                                  ? (
                                      item.product.uomData.find(
                                        (u) => u.id === item.uomId
                                      )?.uomName || ''
                                    )
                                  : item.product?.uom || ''}
                              </b>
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