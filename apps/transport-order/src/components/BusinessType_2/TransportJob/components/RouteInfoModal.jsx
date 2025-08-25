import React from 'react';
import {
    Drawer,
    Box,
    Typography,
    IconButton,
    Divider,
    List,
    Chip,
    Paper,
} from '@mui/material';
import { Close, DirectionsCar, Person } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import RouteInfoModaltransportOrderItem from './RouteInfoModalTransportOrderItem';

export default function RouteInfoModal({ open, onClose, route }) {
    const { t } = useTranslation('transportOrder');

    if (!route) return null;

    // Helper functions to handle both data structures
    const getBranches = () => {
        return route.branches || route.branchLocations || [];
    };

    const getCapacity = () => {
        return route.capacity || 0;
    };

    const branches = getBranches();
    const totalItems = branches.reduce(
        (sum, branch) => sum + (branch.itemCount || 0),
        0
    );
    const capacity = getCapacity();
    const filledPercentage = capacity > 0 ? (totalItems / capacity) * 100 : 0;

    const handleRemoveBranch = (branchId) => {
        // Remove logic will be added here
        console.log('Remove branch:', branchId);
    };

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            sx={{
                '& .MuiDrawer-paper': {
                    width: 600,
                    maxWidth: '90vw',
                },
            }}
        >
            <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                {/* Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="h6" fontWeight="bold">
                        {t('jobPlanner.routeInfo')}
                    </Typography>
                    <IconButton onClick={onClose} size="small">
                        <Close />
                    </IconButton>
                </Box>

                <Divider sx={{ mb: 3 }} />

                {/* Branches List */}
                <Box sx={{ flex: 1, overflow: 'hidden' }}>
                    <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
                        {t('jobPlanner.assignedBranches')} ({branches.length})
                    </Typography>

                    {branches.length === 0 ? (
                        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                            {t('jobPlanner.noBranchesAssigned')}
                        </Typography>
                    ) : (
                        <List sx={{ overflow: 'auto', maxHeight: '100%' }}>
                            {branches.map((branch, index) => (
                                <RouteInfoModaltransportOrderItem
                                    key={branch.id}
                                    branch={branch}
                                    index={index}
                                    onRemove={handleRemoveBranch}
                                />
                            ))}
                        </List>
                    )}
                </Box>
            </Box>
        </Drawer>
    );
}