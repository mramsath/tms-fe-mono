import React from 'react';
import { Box, Typography, useMediaQuery, Button, Checkbox } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ThreeDotMenu } from '@tms/shared';

const TransportOrderCard = ({ orderId, client, productCount, createdDateTime, status, isChecked, onCheckboxToggle, order, onDelete, onUpdate, onView }) => {
    const normalizedStatus = status.toLowerCase();

    const { t } = useTranslation('transportOrder');

    const isMobile = useMediaQuery('(max-width: 850px)');
    const isSmallScreen = useMediaQuery('(max-width: 616px)');
    const isMediumScreen = useMediaQuery('(max-width: 1050px)');
    const isLargeScreen = useMediaQuery('(max-width: 1320px)');
    const isExtraLargeScreen = useMediaQuery('(max-width: 1580px)');

    const getWidth = () => {
        if (isSmallScreen) return '100%';
        if (isMediumScreen) return '48.5%';
        if (isLargeScreen) return '31.8%';
        if (isExtraLargeScreen) return '23.8%';
        return '19%';
    };

    const formatDateTime = (dateTime) => {
        const options = {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        };
        const formatted = new Intl.DateTimeFormat('en-US', options).format(new Date(dateTime));
        return formatted.replace(',', ' |');
    };

    const menuOptions = [
        { label: t('orders.view'), action: () => onView(order) },
        { label: t('products.update'), action: () => onUpdate(order) },
        { label: t('products.delete'), action: () => onDelete(orderId) },
    ];

    return (
        <Box
            sx={{
                width: getWidth(),
                height: 'fit-content',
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


            <Box display={'flex'} justifyContent={'space-between'} alignItems={'start'} height={'fit-conent'} >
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
                            fontWeight: '500',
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
                        fontWeight: '500',
                        color: '#1F1E1E',
                        fontSize: '12px',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {client}
                </Typography>
            </Box>

            <Box display={'flex'} height={'fit-content'} justifyContent={'space-between'} >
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


                <Box display={'flex'} gap={2} justifyContent={'flex-end'} >
                    {/* Priority */}
                    <Typography
                        sx={{
                            // position: 'absolute',
                            // top: '108px',
                            // left: '100px',
                            backgroundColor:
                                normalizedStatus === 'pending' ? '#8B322C' :
                                    normalizedStatus === 'completed' ? '#8B322C' :
                                        normalizedStatus === 'cancelled' ? '#8B322C' :
                                            '#E3F2FD',
                            color:
                                normalizedStatus === 'pending' ? '#FFEBEA' :
                                    normalizedStatus === 'completed' ? '#FFEBEA' :
                                        normalizedStatus === 'cancelled' ? '#FFEBEA' :
                                            '#1976D2',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            textAlign: 'center',
                            width: 'fit-content',
                            height: 'fit-content',
                        }}
                    >
                        Urgent
                    </Typography>
                    {/* Status */}
                    <Typography
                        sx={{
                            // position: 'absolute',
                            // top: '108px',
                            // left: '164px',
                            backgroundColor:
                                normalizedStatus === 'pending' ? '#FFD041' :
                                    normalizedStatus === 'completed' ? '#006355' :
                                        normalizedStatus === 'cancelled' ? '#8B322C' :
                                            '#E3F2FD',
                            color:
                                normalizedStatus === 'pending' ? '#573300' :
                                    normalizedStatus === 'completed' ? '#EBFFF8' :
                                        normalizedStatus === 'cancelled' ? '#FFEBEA' :
                                            '#1976D2',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            textAlign: 'center',
                            width: 'fit-content',
                            height: 'fit-content',
                        }}
                    >
                        {status}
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
                        fontWeight: '500',
                        color: '#1F1E1E',
                        fontSize: '12px',
                    }}
                >
                    Mayamgara Road, Colombo 03
                </Typography>
            </Box>

            <Box display={'flex'} justifyContent={'space-between'} alignItems={'flex-end'} >
                {/* Created Date & Time */}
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
                        {t('orders.createdAt')}
                    </Typography>
                    <Typography
                        variant="body1"
                        sx={{
                            fontWeight: '500',
                            color: '#1F1E1E',
                            fontSize: '12px',
                        }}
                    >
                        {formatDateTime(createdDateTime)}
                    </Typography>
                </Box>

                {/* Three Dots Menu */}
                <ThreeDotMenu options={menuOptions} />
            </Box>
        </Box>
    );
};

export default TransportOrderCard;