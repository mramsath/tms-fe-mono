import React, { useState } from 'react';
import TransportOrderCard from './TransportOrderCard';
import { Box } from '@mui/material';

const TransportOrderPage = ({ onSelectedOrdersChange, customers, orders, handleDelete, handleUpdate }) => {
    const [selectedOrders, setSelectedOrders] = useState([]); // Track selected orders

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
                        client={customers.find(c => c.customerId === item.customerId)?.customerName || 'Unknown'} // Use customers here
                        productCount={item.productCount || 0}
                        createdDateTime={item.orderDate ? new Date(item.orderDate).toISOString() : 'Invalid Date'}
                        status={item.orderStatus}
                        isChecked={selectedOrders.some(order => order.id === item.id)} // Pass checked state
                        onCheckboxToggle={handleCheckboxToggle} // Pass toggle handler
                        onDelete={handleDelete}
                        onUpdate={handleUpdate}
                    />
                ))
            )}
        </Box>
    );
};

export default TransportOrderPage;