import React, { useState, useEffect } from 'react';
import { Box, Alert, IconButton, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

// ... (keep your initialOrders array the same) ...

const initialOrders = [
    {
        id: '01',
        orderNo: 'MC 123301978872991',
        address: {
            road: 'No: 320, cross mount road',
            area: 'Colombo 05',
            province: 'Western Province (zip code - 1232)',
        },
    },
    {
        id: '02',
        orderNo: 'MC 123301978872992',
        address: {
            road: 'No: 45, lake view road',
            area: 'Kandy',
            province: 'Central Province (zip code - 20000)',
        },
    },
    {
        id: '03',
        orderId: 'MC 123301978872993',
        address: {
            road: 'No: 12, beach road',
            area: 'Galle',
            province: 'Southern Province (zip code - 80000)',
        },
    },
];

const DeliveryOrderListComponent = ({ selectedOrders, formik }) => {
    const [orders, setOrders] = useState(selectedOrders || initialOrders);
    const [isFormikUpdated, setIsFormikUpdated] = useState(false);

    const handleDragEnd = (result) => {
        if (!result.destination) return;

        const reorderedOrders = Array.from(orders);
        const [movedOrder] = reorderedOrders.splice(result.source.index, 1);
        reorderedOrders.splice(result.destination.index, 0, movedOrder);

        setOrders(reorderedOrders);
        setIsFormikUpdated(false)

    };

    // Update formik field whenever orders change
    useEffect(() => {
        const orderIds = orders.map(order => order.id);
        if (formik && formik.setFieldValue) {
            // Only update formik if the order IDs have actually changed
            if (JSON.stringify(formik.values.selectedDeliveryOrders) !== JSON.stringify(orderIds)) {
                formik.setFieldValue('selectedDeliveryOrders', orderIds);
            }
        }

    }, [orders]);

    useEffect(() => {
        const orderIds = orders.map(order => order.id);
        console.log('Updated order IDs:', orderIds);
        console.log('Formik values:', formik.values.selectedDeliveryOrders);
        setIsFormikUpdated(true)

    }, [formik.values.selectedDeliveryOrders])

    return (
        <DragDropContext onDragEnd={handleDragEnd}>
            <Box
                display={'flex'}
                gap={1.5}
                flexDirection="column"
                boxShadow={2}
                bgcolor={'#ffffff'}
                p={1.5}
                maxHeight={'100%'}
            >
                <Typography variant="subtitle1" fontWeight="bold">
                    Delivery Orders List
                </Typography>
                <Alert
                    severity="info"
                    sx={{
                        backgroundColor: '#e6f7ff',
                        color: '#00529b',
                        alignItems: 'center',
                    }}
                    action={
                        <IconButton
                            aria-label="close"
                            color="inherit"
                            size="small"
                            onClick={() => {
                                // Add close functionality here if needed
                            }}
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    }
                >
                    <Typography fontWeight="bold" variant="caption">
                        Information
                    </Typography>
                    <br />
                    <Typography variant="caption">
                        You can drag and drop orders for route optimisation
                    </Typography>
                </Alert>
                <Droppable droppableId="orders">
                    {(provided) => (
                        <Box
                            {...provided.droppableProps}
                            ref={provided.innerRef}
                            display="flex"
                            flexDirection="column"
                            gap={1}
                            minHeight="100px"
                            justifyContent={'space-around'}
                            overflow={'auto'}
                        >
                            {orders.map((order, index) => (
                                <Draggable key={String(order.id)} draggableId={String(order.id)} index={index}>
                                    {(provided) => (
                                        <Box
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            display="flex"
                                            justifyContent="space-between"
                                            alignItems="center"
                                            gap={1}

                                        >
                                            <Box sx={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: 0.5, // Reduced gap
                                                padding: 1.5, // Reduced padding
                                                border: '1px solid #CACACA',
                                                borderRadius: '6px', // Reduced border radius
                                                position: 'relative',
                                                flex: 1,
                                            }}>
                                                <Box
                                                    display="flex"
                                                    justifyContent="space-between"
                                                    alignItems="center"
                                                >
                                                    <Typography
                                                        variant="caption" // Reduced font size
                                                        fontWeight="bold"
                                                        sx={{
                                                            backgroundColor: '#e6f7ff',
                                                            color: '#00529b',
                                                            padding: '2px 6px', // Reduced padding
                                                            borderRadius: '4px',
                                                        }}
                                                    >
                                                        Delivery: {String(index + 1).padStart(2, '0')}
                                                    </Typography>
                                                    <Box display="flex" gap={0.5}> {/* Reduced gap */}
                                                        <IconButton size="small" color="error">
                                                            {/* <i className='pi pi-trash' style={{ fontSize: '1rem' }} /> */}
                                                            <svg width="13" height="15" viewBox="0 0 13 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                <path d="M4.71973 2.17188L4.2002 2.9375H8.16504L7.64551 2.17188C7.61816 2.11719 7.53613 2.0625 7.4541 2.0625H4.91113C4.8291 2.0625 4.74707 2.11719 4.71973 2.17188ZM8.73926 1.43359L9.75098 2.9375H10.1338H11.4463H11.665C12.0205 2.9375 12.3213 3.23828 12.3213 3.59375C12.3213 3.97656 12.0205 4.25 11.665 4.25H11.4463V12.5625C11.4463 13.793 10.4619 14.75 9.25879 14.75H3.13379C1.90332 14.75 0.946289 13.793 0.946289 12.5625V4.25H0.727539C0.344727 4.25 0.0712891 3.97656 0.0712891 3.59375C0.0712891 3.23828 0.344727 2.9375 0.727539 2.9375H0.946289H2.25879H2.61426L3.62598 1.43359C3.89941 1.02344 4.3916 0.75 4.91113 0.75H7.4541C7.97363 0.75 8.46582 1.02344 8.73926 1.43359ZM2.25879 4.25V12.5625C2.25879 13.0547 2.6416 13.4375 3.13379 13.4375H9.25879C9.72363 13.4375 10.1338 13.0547 10.1338 12.5625V4.25H2.25879ZM4.44629 6V11.6875C4.44629 11.9336 4.22754 12.125 4.00879 12.125C3.7627 12.125 3.57129 11.9336 3.57129 11.6875V6C3.57129 5.78125 3.7627 5.5625 4.00879 5.5625C4.22754 5.5625 4.44629 5.78125 4.44629 6ZM6.63379 6V11.6875C6.63379 11.9336 6.41504 12.125 6.19629 12.125C5.9502 12.125 5.75879 11.9336 5.75879 11.6875V6C5.75879 5.78125 5.9502 5.5625 6.19629 5.5625C6.41504 5.5625 6.63379 5.78125 6.63379 6ZM8.82129 6V11.6875C8.82129 11.9336 8.60254 12.125 8.38379 12.125C8.1377 12.125 7.94629 11.9336 7.94629 11.6875V6C7.94629 5.78125 8.1377 5.5625 8.38379 5.5625C8.60254 5.5625 8.82129 5.78125 8.82129 6Z" fill="#313131" />
                                                            </svg>

                                                        </IconButton>
                                                        <IconButton size="small" color="primary">
                                                            {/* <i className='pi pi-eye' style={{ fontSize: '1rem' }} /> */}
                                                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                <path d="M6.82129 2.375C5.27441 2.375 4.03223 3.07812 3.07129 3.96875C2.15723 4.8125 1.54785 5.79688 1.21973 6.5C1.54785 7.20312 2.15723 8.21094 3.07129 9.05469C4.03223 9.94531 5.27441 10.625 6.82129 10.625C8.34473 10.625 9.58691 9.94531 10.5479 9.05469C11.4619 8.21094 12.0947 7.20312 12.3994 6.5C12.0947 5.79688 11.4619 4.8125 10.5713 3.96875C9.58691 3.07812 8.34473 2.375 6.82129 2.375ZM2.29785 3.14844C3.39941 2.11719 4.92285 1.25 6.82129 1.25C8.69629 1.25 10.2197 2.11719 11.3213 3.14844C12.4229 4.17969 13.1494 5.375 13.501 6.21875C13.5713 6.40625 13.5713 6.61719 13.501 6.80469C13.1494 7.625 12.4229 8.84375 11.3213 9.875C10.2197 10.9062 8.69629 11.75 6.82129 11.75C4.92285 11.75 3.39941 10.9062 2.29785 9.875C1.19629 8.84375 0.469727 7.625 0.118164 6.80469C0.0478516 6.61719 0.0478516 6.40625 0.118164 6.21875C0.469727 5.375 1.19629 4.15625 2.29785 3.14844ZM6.82129 8.375C7.85254 8.375 8.69629 7.55469 8.69629 6.5C8.69629 5.46875 7.85254 4.625 6.82129 4.625C6.79785 4.625 6.77441 4.625 6.77441 4.625C6.79785 4.76562 6.82129 4.88281 6.82129 5C6.82129 5.84375 6.1416 6.5 5.32129 6.5C5.18066 6.5 5.06348 6.5 4.94629 6.45312C4.94629 6.47656 4.94629 6.5 4.94629 6.5C4.94629 7.55469 5.7666 8.375 6.82129 8.375ZM6.82129 3.5C7.87598 3.5 8.86035 4.08594 9.39941 5C9.93848 5.9375 9.93848 7.08594 9.39941 8C8.86035 8.9375 7.87598 9.5 6.82129 9.5C5.74316 9.5 4.75879 8.9375 4.21973 8C3.68066 7.08594 3.68066 5.9375 4.21973 5C4.75879 4.08594 5.74316 3.5 6.82129 3.5Z" fill="#313131" />
                                                            </svg>

                                                        </IconButton>
                                                    </Box>
                                                </Box>
                                                <Box display="flex" flexDirection={'column'}>
                                                    <Typography color='#4A4A4A' variant="caption"> {/* Reduced font size */}
                                                        Order ID
                                                    </Typography>
                                                    <Typography color='#276CB9' variant="caption"> {/* Reduced font size */}
                                                        {order.orderNo}
                                                    </Typography>
                                                </Box>

                                                <Box display="flex" flexDirection={'column'} bgcolor={'#006355'} color={'#EBFFF8'} padding={1.5} borderRadius={1}> {/* Reduced padding */}
                                                    <Typography variant="caption">{order.address?.road || 'not found'}</Typography> {/* Reduced font size */}
                                                    <Typography variant="caption">{order.address?.area || 'not found'}</Typography> {/* Reduced font size */}
                                                    <Typography variant="caption">{order.address?.province || 'not found'}</Typography> {/* Reduced font size */}
                                                </Box>
                                            </Box>
                                            <IconButton
                                                size="small"
                                                sx={{
                                                    color: '#A30000',
                                                    backgroundColor: 'transparent',
                                                    '&:hover': {
                                                        backgroundColor: '#ffe6e6',
                                                    },
                                                }}
                                                {...provided.dragHandleProps}  // Only apply dragHandleProps to the IconButton
                                            >
                                                <svg
                                                    width="29"
                                                    height="30"
                                                    viewBox="0 0 29 30"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                >
                                                    <path
                                                        d="M0.5 4C0.5 2.067 2.067 0.5 4 0.5H25C26.933 0.5 28.5 2.067 28.5 4V26C28.5 27.933 26.933 29.5 25 29.5H4C2.067 29.5 0.5 27.933 0.5 26V4Z"
                                                        stroke="#276CB9"
                                                    />
                                                    <path
                                                        d="M8.02686 10.375C8.02686 9.91016 8.40967 9.5 8.90186 9.5H19.4019C19.8667 9.5 20.2769 9.91016 20.2769 10.375C20.2769 10.8672 19.8667 11.25 19.4019 11.25H8.90186C8.40967 11.25 8.02686 10.8672 8.02686 10.375ZM8.02686 14.75C8.02686 14.2852 8.40967 13.875 8.90186 13.875H19.4019C19.8667 13.875 20.2769 14.2852 20.2769 14.75C20.2769 15.2422 19.8667 15.625 19.4019 15.625H8.90186C8.40967 15.625 8.02686 15.2422 8.02686 14.75ZM20.2769 19.125C20.2769 19.6172 19.8667 20 19.4019 20H8.90186C8.40967 20 8.02686 19.6172 8.02686 19.125C8.02686 18.6602 8.40967 18.25 8.90186 18.25H19.4019C19.8667 18.25 20.2769 18.6602 20.2769 19.125Z"
                                                        fill="#276CB9"
                                                    />
                                                </svg>
                                            </IconButton>
                                        </Box>
                                    )}
                                </Draggable>
                            ))}
                            {provided.placeholder}
                        </Box>
                    )}
                </Droppable>
            </Box>
        </DragDropContext>
    );
};

export default DeliveryOrderListComponent;