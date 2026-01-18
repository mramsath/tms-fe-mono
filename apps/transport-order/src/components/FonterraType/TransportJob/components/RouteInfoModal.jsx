import React from 'react';
import {
    Drawer,
    Box,
    Typography,
    IconButton,
    Chip,
    Paper,
    Avatar,
    Stack,
} from '@mui/material';
import { Close, Person, Business, LocationOn, LocalShipping } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

export default function RouteInfoModal({ open, onClose, route }) {
    const { t } = useTranslation('transportOrder');

    if (!route) return null;

    // Helper functions to handle new data structure
    const getTransportOrders = () => {
        // Handle new data structure where orders are in transportJobDTO.transportOrders
        return route?.transportJobDTO?.transportOrders || route?.transportOrders || [];
    };

    const getVehicleNo = () => {
        // From getAllRouteSchedules API response: transportJobDTO.vehicleRegistration
        return route?.transportJobDTO?.vehicleRegistration || 
               route?.vehicleNumber || 
               route?.vehicle?.registrationPlate || 
               route?.vehicle?.name || 
               'N/A';
    };

    const getVehicleType = () => {
        // Use transportJobDTO fields for vehicle type, fallback to vehicleName or default  
        return route?.transportJobDTO?.vehicleName || 
               route?.vehicleType || 
               route?.vehicle?.vehicleType || 
               'Heavy Truck';
    };

    const getDriverName = () => {
        // From getAllRouteSchedules API response: transportJobDTO.driverName
        return route?.transportJobDTO?.driverName || 
               route?.driverName || 
               route?.driver?.name || 
               'Unassigned';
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
                {/* Header with route information */}
                <Box sx={{ 
                    p: 2, 
                    bgcolor: 'white',
                    borderBottom: '1px solid #e0e0e0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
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

                {/* Driver and delivery info */}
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

                {/* Branch and Order Details */}
                <Typography variant="subtitle2" fontWeight="bold" sx={{ p: 2, color: '#333' }}>
                    Branch and Order Details
                </Typography>

                {/* Transport Orders List */}
                <Box sx={{ flex: 1, overflow: 'auto', px: 2, pb: 2 }}>
                    {transportOrders.length === 0 ? (
                        <Box sx={{ 
                            textAlign: 'center', 
                            py: 4, 
                            bgcolor: 'white', 
                            borderRadius: 2,
                            border: '1px dashed #ccc'
                        }}>
                            <Business sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                {t('jobPlanner.noBranchesAssigned') || 'No branches assigned to this route'}
                            </Typography>
                        </Box>
                    ) : (
                        <Stack spacing={2}>
                            {transportOrders.map((transportOrder, index) => (
                                <Paper
                                    key={transportOrder.id}
                                    elevation={2}
                                    sx={{
                                        borderRadius: 2,
                                        overflow: 'hidden',
                                        border: '1px solid #e0e0e0'
                                    }}
                                >
                                    {/* Branch Header */}
                                    <Box sx={{ 
                                        bgcolor: '#1976d2', 
                                        color: 'white', 
                                        p: 1.5,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between'
                                    }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Business sx={{ fontSize: 18 }} />
                                            <Typography variant="body2" fontWeight="medium">
                                                {transportOrder.branchName || transportOrder.deliveryLocationName || 'Unknown Branch'}
                                            </Typography>
                                        </Box>
                                        <Chip
                                            label={`Delivery: ${String(index + 1).padStart(2, '0')}`}
                                            size="small"
                                            sx={{
                                                bgcolor: 'rgba(255,255,255,0.2)',
                                                color: 'white',
                                                fontWeight: 'medium',
                                                fontSize: '0.7rem'
                                            }}
                                        />
                                    </Box>

                                    {/* Order Details */}
                                    <Box sx={{ p: 2, bgcolor: 'white' }}>
                                        <Typography variant="body2" fontWeight="medium" sx={{ mb: 2, color: '#1976d2' }}>
                                            Order ID ({transportOrder.orderNo || `MC ${transportOrder.id || '123301978872991'}`})
                                        </Typography>

                                        {/* Order Items */}
                                        {transportOrder.packageDTOS?.length > 0 && (
                                            <Box sx={{ mb: 2 }}>
                                                {transportOrder.packageDTOS.map((pkg, pkgIdx) => (
                                                    <Box key={pkgIdx} sx={{ mb: 1 }}>
                                                        {pkg.transportItemDTOS?.map((item, itemIdx) => (
                                                            <Box key={`${pkgIdx}-${itemIdx}`} sx={{ 
                                                                display: 'flex', 
                                                                justifyContent: 'space-between',
                                                                alignItems: 'center',
                                                                py: 0.5,
                                                                borderBottom: itemIdx < pkg.transportItemDTOS.length - 1 ? '1px solid #f0f0f0' : 'none'
                                                            }}>
                                                                <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                                                                    {item.product?.name || pkg.description || 'Product'}
                                                                </Typography>
                                                                <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 'medium' }}>
                                                                    {pkg.packageQty || item.totalItemQty || 10} 📦 {pkg.type || 'Crate'} ({item.totalItemQty || 200} {item.product?.baseUom || 'pieces'})
                                                                </Typography>
                                                            </Box>
                                                        )) || (
                                                            <Box sx={{ 
                                                                display: 'flex', 
                                                                justifyContent: 'space-between',
                                                                alignItems: 'center',
                                                                py: 0.5
                                                            }}>
                                                                <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                                                                    {pkg.description || 'Product'}
                                                                </Typography>
                                                                <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 'medium' }}>
                                                                    {pkg.packageQty || 10} 📦 {pkg.type || 'Crate'} (200 pieces)
                                                                </Typography>
                                                            </Box>
                                                        )}
                                                    </Box>
                                                ))}
                                            </Box>
                                        )}

                                        {/* Address */}
                                        <Box sx={{ 
                                            bgcolor: '#1b5e20', 
                                            color: 'white', 
                                            p: 1.5, 
                                            borderRadius: 1,
                                            fontSize: '0.8rem',
                                            position: 'relative'
                                        }}>
                                            <Box sx={{ pr: 4 }}>
                                                <Typography variant="body2" sx={{ fontSize: '0.8rem', lineHeight: 1.3, mb: 0.5 }}>
                                                    {transportOrder.branchAddress 
                                                        ? `${transportOrder.branchAddress.street || 'No. 320, cross mount road'}, ${transportOrder.branchAddress.area || 'Colombo 05'}`
                                                        : transportOrder.address || 'No. 320, cross mount road, Colombo 05'
                                                    }
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontSize: '0.8rem', lineHeight: 1.3 }}>
                                                    {transportOrder.branchAddress 
                                                        ? `${transportOrder.branchAddress.city || 'Western Province'} ${transportOrder.branchAddress.postalCode || '(zip code - 1234)'}`
                                                        : `${transportOrder.province || 'Western Province'} ${transportOrder.zipCode ? `(${transportOrder.zipCode})` : '(zip code - 1234)'}`
                                                    }
                                                </Typography>
                                            </Box>
                                            <LocationOn sx={{ 
                                                position: 'absolute', 
                                                top: 8, 
                                                right: 8, 
                                                fontSize: 20,
                                                color: 'rgba(255, 255, 255, 0.8)'
                                            }} />
                                        </Box>
                                    </Box>
                                </Paper>
                            ))}
                        </Stack>
                    )}
                </Box>
            </Box>
        </Drawer>
    );
}