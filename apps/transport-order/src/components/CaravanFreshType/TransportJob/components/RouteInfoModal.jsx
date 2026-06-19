import React, { useCallback, useEffect, useState } from 'react';
import {
    Drawer,
    Box,
    Typography,
    IconButton,
    Chip,
    Paper,
    Avatar,
    Stack,
    Collapse,
    CircularProgress,
} from '@mui/material';
import {
    Close,
    Person,
    Business,
    LocationOn,
    LocalShipping,
    ExpandMore,
    ExpandLess,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { getPackagesByOrderId } from '../../../../services/packageService';
import { flattenPackageItemsForDisplay } from '../../../../utils/transportOrderUtils';

function RouteOrderItemsSection({
    orderId,
    expanded,
    onToggle,
    packages,
    loading,
    error,
    onRetry,
}) {
    const displayRows = flattenPackageItemsForDisplay(packages || []);
    return (
        <Box sx={{ mb: 2 }}>
            <Box
                role="button"
                tabIndex={0}
                onClick={onToggle}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onToggle();
                    }
                }}
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    py: 0.5,
                    borderRadius: 1,
                    '&:hover': { bgcolor: 'action.hover' },
                }}
            >
                <Typography variant="body2" fontWeight="medium" sx={{ color: '#1976d2' }}>
                    Order items
                </Typography>
                <IconButton size="small" aria-label={expanded ? 'Collapse items' : 'Expand items'}>
                    {expanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
                </IconButton>
            </Box>

            <Collapse in={expanded} timeout="auto" unmountOnExit>
                <Box sx={{ pt: 0.5 }}>
                    {loading && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                            <CircularProgress size={22} />
                        </Box>
                    )}

                    {!loading && error && (
                        <Box sx={{ py: 1 }}>
                            <Typography variant="body2" color="error" sx={{ mb: 1 }}>
                                {error}
                            </Typography>
                            <Typography
                                variant="body2"
                                color="primary"
                                sx={{ cursor: 'pointer', fontWeight: 500 }}
                                onClick={onRetry}
                            >
                                Retry
                            </Typography>
                        </Box>
                    )}

                    {!loading && !error && displayRows.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                            No items found for this order.
                        </Typography>
                    )}

                    {!loading &&
                        !error &&
                        displayRows.map((row, rowIdx) => (
                            <Box
                                key={row.key ?? rowIdx}
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    py: 0.5,
                                    borderBottom:
                                        rowIdx < displayRows.length - 1
                                            ? '1px solid #f0f0f0'
                                            : 'none',
                                }}
                            >
                                <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                                    {row.name}
                                </Typography>
                                <Typography
                                    variant="body2"
                                    sx={{ fontSize: '0.8rem', fontWeight: 'medium' }}
                                >
                                    {row.packageQty} 📦 {row.packageType} ({row.itemQty}{' '}
                                    {row.unit})
                                </Typography>
                            </Box>
                        ))}
                </Box>
            </Collapse>
        </Box>
    );
}

export default function RouteInfoModal({ open, onClose, route }) {
    const { t } = useTranslation('transportOrder');
    const [expandedOrderIds, setExpandedOrderIds] = useState({});
    const [packagesByOrderId, setPackagesByOrderId] = useState({});
    const [loadingOrderIds, setLoadingOrderIds] = useState({});
    const [errorByOrderId, setErrorByOrderId] = useState({});

    useEffect(() => {
        if (!open) {
            setExpandedOrderIds({});
            setPackagesByOrderId({});
            setLoadingOrderIds({});
            setErrorByOrderId({});
        }
    }, [open]);

    const fetchOrderPackages = useCallback(async (orderId) => {
        if (!orderId) return;

        setLoadingOrderIds((prev) => ({ ...prev, [orderId]: true }));
        setErrorByOrderId((prev) => ({ ...prev, [orderId]: null }));

        try {
            const packages = await getPackagesByOrderId(orderId);
            setPackagesByOrderId((prev) => ({ ...prev, [orderId]: packages }));
        } catch {
            setErrorByOrderId((prev) => ({
                ...prev,
                [orderId]:
                    t('jobPlanner.failedToLoadOrderItems') ||
                    'Failed to load order items. Please try again.',
            }));
        } finally {
            setLoadingOrderIds((prev) => ({ ...prev, [orderId]: false }));
        }
    }, [t]);

    const handleToggleOrderItems = (orderId) => {
        const willExpand = !expandedOrderIds[orderId];
        setExpandedOrderIds((prev) => ({ ...prev, [orderId]: willExpand }));

        if (willExpand && packagesByOrderId[orderId] === undefined) {
            fetchOrderPackages(orderId);
        }
    };

    if (!route) return null;

    const getTransportOrders = () => {
        return (
            route?.transportJobDTO?.transportOrders ||
            route?.transportOrderDTOS ||
            route?.transportOrders ||
            []
        );
    };

    const getVehicleNo = () => {
        return (
            route?.transportJobDTO?.vehicleRegistration ||
            route?.vehicleNumber ||
            route?.vehicle?.registrationPlate ||
            route?.vehicle?.name ||
            'N/A'
        );
    };

    const getVehicleType = () => {
        return (
            route?.transportJobDTO?.vehicleName ||
            route?.vehicleType ||
            route?.vehicle?.vehicleType ||
            'Heavy Truck'
        );
    };

    const getDriverName = () => {
        return (
            route?.transportJobDTO?.driverName ||
            route?.driverName ||
            route?.driver?.name ||
            'Unassigned'
        );
    };

    const transportOrders = getTransportOrders();

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            sx={{
                '& .MuiDrawer-paper': {
                    width: 520,
                    maxWidth: '90vw',
                },
            }}
        >
            <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#f5f5f5' }}>
                <Box
                    sx={{
                        p: 2,
                        bgcolor: 'white',
                        borderBottom: '1px solid #e0e0e0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ bgcolor: '#1976d2', width: 32, height: 32 }}>
                            <LocalShipping sx={{ fontSize: 18 }} />
                        </Avatar>
                        <Box>
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#333' }}>
                                {getVehicleNo()}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {getVehicleType()}
                            </Typography>
                        </Box>
                    </Box>
                    <IconButton onClick={onClose} size="small">
                        <Close />
                    </IconButton>
                </Box>

                <Box sx={{ p: 2, bgcolor: 'white', borderBottom: '1px solid #e0e0e0' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                        <Avatar sx={{ bgcolor: '#424242', width: 40, height: 40 }}>
                            <Person sx={{ fontSize: 20, color: 'white' }} />
                        </Avatar>
                        <Typography variant="body1" fontWeight="medium" sx={{ color: '#333' }}>
                            {getDriverName()}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2" color="primary" fontWeight="medium">
                            Delivery points: {transportOrders.length}
                        </Typography>
                    </Box>
                </Box>

                <Typography variant="subtitle2" fontWeight="bold" sx={{ p: 2, color: '#333' }}>
                    Branch and Order Details
                </Typography>

                <Box sx={{ flex: 1, overflow: 'auto', px: 2, pb: 2 }}>
                    {transportOrders.length === 0 ? (
                        <Box
                            sx={{
                                textAlign: 'center',
                                py: 4,
                                bgcolor: 'white',
                                borderRadius: 2,
                                border: '1px dashed #ccc',
                            }}
                        >
                            <Business sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                {t('jobPlanner.noBranchesAssigned') ||
                                    'No branches assigned to this route'}
                            </Typography>
                        </Box>
                    ) : (
                        <Stack spacing={2}>
                            {transportOrders.map((transportOrder, index) => {
                                const orderId = transportOrder.id;

                                return (
                                    <Paper
                                        key={orderId ?? index}
                                        elevation={2}
                                        sx={{
                                            borderRadius: 2,
                                            overflow: 'hidden',
                                            border: '1px solid #e0e0e0',
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                bgcolor: '#1976d2',
                                                color: 'white',
                                                p: 1.5,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                            }}
                                        >
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Business sx={{ fontSize: 18 }} />
                                                <Typography variant="body2" fontWeight="medium">
                                                    {transportOrder.branchName ||
                                                        transportOrder.deliveryLocationName ||
                                                        'Unknown Branch'}
                                                </Typography>
                                            </Box>
                                            <Chip
                                                label={`Delivery: ${String(index + 1).padStart(2, '0')}`}
                                                size="small"
                                                sx={{
                                                    bgcolor: 'rgba(255,255,255,0.2)',
                                                    color: 'white',
                                                    fontWeight: 'medium',
                                                    fontSize: '0.7rem',
                                                }}
                                            />
                                        </Box>

                                        <Box sx={{ p: 2, bgcolor: 'white' }}>
                                            <Typography
                                                variant="body2"
                                                fontWeight="medium"
                                                sx={{ mb: 1, color: '#1976d2' }}
                                            >
                                                Order ID (
                                                {transportOrder.orderNo ||
                                                    `MC ${orderId || '—'}`}
                                                )
                                            </Typography>

                                            {orderId ? (
                                                <RouteOrderItemsSection
                                                    orderId={orderId}
                                                    expanded={Boolean(expandedOrderIds[orderId])}
                                                    onToggle={() => handleToggleOrderItems(orderId)}
                                                    packages={packagesByOrderId[orderId]}
                                                    loading={Boolean(loadingOrderIds[orderId])}
                                                    error={errorByOrderId[orderId]}
                                                    onRetry={() => fetchOrderPackages(orderId)}
                                                />
                                            ) : (
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                    sx={{ mb: 2 }}
                                                >
                                                    Order items unavailable (missing order ID).
                                                </Typography>
                                            )}

                                            <Box
                                                sx={{
                                                    bgcolor: '#1b5e20',
                                                    color: 'white',
                                                    p: 1.5,
                                                    borderRadius: 1,
                                                    fontSize: '0.8rem',
                                                    position: 'relative',
                                                }}
                                            >
                                                <Box sx={{ pr: 4 }}>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{ fontSize: '0.8rem', lineHeight: 1.3, mb: 0.5 }}
                                                    >
                                                        {transportOrder.branchAddress
                                                            ? `${transportOrder.branchAddress.street || 'No. 320, cross mount road'}, ${transportOrder.branchAddress.area || 'Colombo 05'}`
                                                            : transportOrder.address ||
                                                              'No. 320, cross mount road, Colombo 05'}
                                                    </Typography>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{ fontSize: '0.8rem', lineHeight: 1.3 }}
                                                    >
                                                        {transportOrder.branchAddress
                                                            ? `${transportOrder.branchAddress.city || 'Western Province'} ${transportOrder.branchAddress.postalCode || '(zip code - 1234)'}`
                                                            : `${transportOrder.province || 'Western Province'} ${transportOrder.zipCode ? `(${transportOrder.zipCode})` : '(zip code - 1234)'}`}
                                                    </Typography>
                                                </Box>
                                                <LocationOn
                                                    sx={{
                                                        position: 'absolute',
                                                        top: 8,
                                                        right: 8,
                                                        fontSize: 20,
                                                        color: 'rgba(255, 255, 255, 0.8)',
                                                    }}
                                                />
                                            </Box>
                                        </Box>
                                    </Paper>
                                );
                            })}
                        </Stack>
                    )}
                </Box>
            </Box>
        </Drawer>
    );
}
