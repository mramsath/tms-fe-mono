import React from 'react';
import {
    Box,
    ListItem,
    Paper,
    Typography,
    Chip,
    IconButton,
} from '@mui/material';
import { Business, Delete } from '@mui/icons-material';

export default function RouteInfoModaltransportOrderItem({ transportOrder, index, onRemove }) {
    return (
        <ListItem
            sx={{
                // border: 1,
                // borderColor: 'grey.200',
                // borderRadius: 1,
                mb: 1,
                bgcolor: 'grey.50',
            }}
        >
            <Box sx={{ display: 'flex', width: '100%', minHeight: 80, alignItems: 'stretch' }}>
                <Box sx={{ 
                    border: '1px solid #ccc', 
                    borderRadius: 1, 
                    width: '50%', 
                    minHeight: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-start',
                    p: 1.5,
                    bgcolor: 'background.paper'
                }}>
                    <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
                        Order ID
                    </Typography>
                    <Typography variant="body2" color="primary" sx={{ fontWeight: 'medium', mb: 1 }}>
                        {transportOrder.orderId || 'MC 123301978872991'}
                    </Typography>
                    
                    <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
                        Order Items
                    </Typography>
                    <Box sx={{ mb: 1, flex: 1 }}>
                        {transportOrder.packageDTOS?.length > 0 ? (
                            transportOrder.packageDTOS.map((pkg, pkgIdx) => 
                                pkg.transportItemDTOS?.map((item, itemIdx) => (
                                    <Typography key={`${pkgIdx}-${itemIdx}`} variant="body2" sx={{ fontSize: '0.75rem', lineHeight: 1.3, mb: 0.25 }}>
                                        {item.product?.name || pkg.description || 'Unknown Item'} - {pkg.packageQty?.parsedValue || 0} 📦 ({item.totalItemQty?.parsedValue || 0} pieces)
                                    </Typography>
                                )) || (
                                    <Typography key={pkgIdx} variant="body2" sx={{ fontSize: '0.75rem', lineHeight: 1.3, mb: 0.25 }}>
                                        {pkg.description || 'Unknown Package'} - {pkg.packageQty?.parsedValue || 0} 📦 (0 pieces)
                                    </Typography>
                                )
                            )
                        ) : (
                            <Typography variant="body2" sx={{ fontSize: '0.75rem', lineHeight: 1.3, mb: 0.25, color: 'text.secondary' }}>
                                No items found
                            </Typography>
                        )}
                    </Box>
                    
                    <Box sx={{ 
                        bgcolor: 'success.main', 
                        color: 'white', 
                        p: 1, 
                        borderRadius: 1,
                        fontSize: '0.75rem',
                        mt: 'auto'
                    }}>
                        <Typography variant="body2" sx={{ fontSize: '0.75rem', lineHeight: 1.2 }}>
                            {transportOrder.branchAddress 
                                ? `${transportOrder.branchAddress.street || 'Unknown Street'}, ${transportOrder.branchAddress.area || 'Unknown Area'}`
                                : transportOrder.address || 'Unknown address'
                            }
                        </Typography>
                        <Typography variant="body2" sx={{ fontSize: '0.75rem', lineHeight: 1.2 }}>
                            {transportOrder.branchAddress 
                                ? `${transportOrder.branchAddress.city || 'Unknown City'}, ${transportOrder.branchAddress.state || 'Unknown State'}${transportOrder.branchAddress.postalCode ? ` (${transportOrder.branchAddress.postalCode})` : ''}`
                                : `${transportOrder.province || 'Unknown Province'} ${transportOrder.zipCode ? `(${transportOrder.zipCode})` : '(00000)'}`
                            }
                        </Typography>
                    </Box>
                </Box>
                <Box sx={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: 1, 
                    width: '50%',
                    minHeight: '100%',
                    justifyContent: 'center',
                    pl: 2
                }}>
                    <Box
                        sx={{
                            minWidth: 80,
                            width: 'fit-content',
                            height: 24,
                            borderRadius: 3,
                            bgcolor: 'primary.main',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            px: 1.5,
                        }}
                    >
                        Delivery: {String(index + 1).padStart(2, '0')}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                        <Paper
                            elevation={0}
                            sx={{
                                width: 180,
                                height: 32,
                                bgcolor: '#488DDA',
                                color: 'primary.contrastText',
                                px: 1,
                                py: 0.25,
                                my: 0.5,
                                borderRadius: '6px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                border: '1px solid rgb(255, 255, 255)',
                                boxShadow: (theme) => `1px 1px 1.8px 0px ${theme.palette.primary.main}`,
                                userSelect: 'none',
                                WebkitUserSelect: 'none',
                                MozUserSelect: 'none',
                                msUserSelect: 'none',
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0, flex: 1 }}>
                                <Business sx={{ fontSize: 16 }} />
                                <Typography
                                    variant="body2"
                                    fontWeight="medium"
                                    sx={{
                                        fontSize: '0.75rem',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                        lineHeight: 1
                                    }}
                                >
                                    {transportOrder.branchName || 'No branch name'}
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <Chip
                                    label={transportOrder.itemCount ? `${transportOrder.itemCount}` : '0'}
                                    size="small"
                                    sx={{
                                        bgcolor: 'background.paper',
                                        color: 'primary.main',
                                        fontWeight: 'bold',
                                        fontSize: '0.65rem',
                                        height: 20,
                                        minHeight: 20,
                                        '& .MuiChip-label': {
                                            px: 0.5,
                                            py: 0
                                        }
                                    }}
                                />
                            </Box>
                        </Paper>
                        <IconButton
                            size="small"
                            color="error"
                            onClick={() => onRemove && onRemove(transportOrder.id)}
                        >
                            <Delete fontSize="small" />
                        </IconButton>
                    </Box>
                </Box>
            </Box>
        </ListItem>
    );
}