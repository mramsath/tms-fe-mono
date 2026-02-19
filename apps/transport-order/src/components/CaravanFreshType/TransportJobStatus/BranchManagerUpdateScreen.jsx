import React, { useState, useEffect, useCallback } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    Button,
    Chip,
    IconButton,
    Divider,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Grid,
    Paper,
    TextField,
} from '@mui/material';
import {
    ArrowBack as ArrowBackIcon,
    CheckCircle as CheckCircleIcon,
    Store as StoreIcon,
} from '@mui/icons-material';
import { SnackbarComponentMUI, LoadingSpinner, getTenantColors } from '@tms/shared';
// Services
import { searchBranchManagerJobs, confirmTransportJob } from '../../../services/TransportJobService';
// Constants
import {
    ORDER_STATUSES,
    ORDER_STATUS_DISPLAY_NAMES,
    STATUS_COLORS,
} from '../../../constants/transportOrderConstants';

const BranchManagerUpdateScreen = ({ onBack, userEmail, branchName }) => {
    // State
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [jobs, setJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [notification, setNotification] = useState({
        open: false,
        message: '',
        severity: 'success',
    });

    const themeColors = getTenantColors(userEmail);

    // Fetch Jobs (for the logged in user's branch)
    const fetchJobs = useCallback(async () => {
        if (!branchName) return;
        setLoading(true);
        try {
            const body = {
                allSearchValue: '',
                filterFields: [
                    { key: 'branchName', keyValue: branchName }
                ],
                page: 0,
                size: 100,
                sort: 'id,desc',
            };

            if (selectedDate) {
                body.filterFields.push({ key: 'jobDate', keyValue: selectedDate });
            }

            const content = await searchBranchManagerJobs(body);

            // The API returns jobs relevant to the branch manager (based on token)
            const mappedJobs = (content?.content || []).map(job => ({
                ...job,
                id: job.id,
                vehicle: job.vehicleRegistration || job.vehicleName || '-',
                driver: { name: job.driverName || '-', avatar: null },
                status: job.transportJobStatus || 'PENDING',
                // Use the orders returned by the API
                transportOrders: job.transportOrders || []
            }));

            setJobs(mappedJobs);

            // Reset selections if they are no longer valid
            if (selectedJob && !mappedJobs.find(j => j.id === selectedJob.id)) {
                setSelectedJob(null);
                setSelectedOrder(null);
            }

        } catch (error) {
            console.error('Error fetching jobs:', error);
            showNotification('Failed to fetch transport jobs', 'error');
        } finally {
            setLoading(false);
        }
    }, [selectedJob, branchName, selectedDate]);

    useEffect(() => {
        if (branchName) {
            fetchJobs();
        }
    }, [fetchJobs, branchName, selectedDate]);

    // Handlers
    const handleDateChange = (event) => {
        setSelectedDate(event.target.value);
        setSelectedJob(null);
        setSelectedOrder(null);
    };

    const handleJobChange = (event) => {
        const jobId = event.target.value;
        const job = jobs.find(j => j.id === jobId);
        setSelectedJob(job);
        setSelectedOrder(null);
    };

    const handleOrderChange = (event) => {
        const orderId = event.target.value;
        const order = selectedJob?.transportOrders?.find(o => o.id === orderId);
        setSelectedOrder(order);
    };

    const handleConfirmOrder = async () => {
        if (!selectedOrder) return;

        setSending(true);
        try {
            // Call confirmation API
            await confirmTransportJob([selectedOrder.id]);

            // Update local state to reflect change - assuming status becomes CONFIRMED
            const updatedOrder = { ...selectedOrder, orderStatus: ORDER_STATUSES.CONFIRMED };

            // Update jobs list
            setJobs(prevJobs => prevJobs.map(j => {
                if (j.id === selectedJob.id) {
                    return {
                        ...j,
                        transportOrders: j.transportOrders.map(o => o.id === selectedOrder.id ? updatedOrder : o)
                    };
                }
                return j;
            }));

            // Update selected objects
            setSelectedOrder(updatedOrder);
            setSelectedJob(prev => ({
                ...prev,
                transportOrders: prev.transportOrders.map(o => o.id === selectedOrder.id ? updatedOrder : o)
            }));

            showNotification(`Order #${selectedOrder.id} confirmed successfully`, 'success');

            // Refresh jobs to get latest state from server
            await fetchJobs();

        } catch (error) {
            console.error('Error confirming order:', error);
            showNotification('Failed to confirm order', 'error');
        } finally {
            setSending(false);
        }
    };

    const showNotification = (message, severity = 'success') => {
        setNotification({ open: true, message, severity });
    };

    // Render Helpers
    const getStatusChip = (status) => {
        const statusKey = Object.values(ORDER_STATUSES).find(key => key === status) || ORDER_STATUSES.PENDING;
        const colors = STATUS_COLORS[statusKey] || STATUS_COLORS[ORDER_STATUSES.PENDING];
        const displayName = ORDER_STATUS_DISPLAY_NAMES[statusKey] || status;

        return (
            <Chip
                label={displayName}
                size="small"
                sx={{
                    backgroundColor: colors.backgroundColor,
                    color: colors.color,
                    fontWeight: 600,
                    fontSize: '0.7rem',
                    height: 24,
                }}
            />
        );
    };

    return (
        <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            backgroundColor: themeColors?.backgroundTertiary || '#f7f7f7',
            overflow: 'hidden'
        }}>
            {/* Header */}
            <Box sx={{
                p: 3,
                backgroundColor: 'white',
                borderBottom: '1px solid #E6EEF6',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    {onBack && (
                        <IconButton onClick={onBack} sx={{
                            backgroundColor: themeColors?.backgroundSecondary || '#f5f5f5',
                            '&:hover': { backgroundColor: themeColors?.backgroundPrimary || '#e0e0e0' }
                        }}>
                            <ArrowBackIcon />
                        </IconButton>
                    )}
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary' }}>
                            Branch Manager Update
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            View and confirm orders for your branch
                        </Typography>
                    </Box>
                </Box>

                {/* Selection Card */}
                <Card sx={{
                    backgroundColor: themeColors?.backgroundSecondary || '#f8f9fa',
                    boxShadow: 'none',
                    border: '1px solid #E6EEF6'
                }}>
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Grid container spacing={3} alignItems="center">
                            {/* Date Filter */}
                            <Grid item xs={12} md={4}>
                                <TextField
                                    label="Select Date"
                                    type="date"
                                    fullWidth
                                    size="small"
                                    value={selectedDate}
                                    onChange={handleDateChange}
                                    InputLabelProps={{ shrink: true }}
                                    sx={{ backgroundColor: 'white' }}
                                />
                            </Grid>

                            {/* Job Selection (Auto-filtered by token) */}
                            <Grid item xs={12} md={5}>
                                <FormControl fullWidth size="small" sx={{ backgroundColor: 'white' }} disabled={loading || jobs.length === 0}>
                                    <InputLabel>Select Transport Job</InputLabel>
                                    <Select
                                        value={selectedJob?.id || ''}
                                        label="Select Transport Job"
                                        onChange={handleJobChange}
                                    >
                                        <MenuItem value="">
                                            <em>-- Select a Job --</em>
                                        </MenuItem>
                                        {jobs.map((job) => (
                                            <MenuItem key={job.id} value={job.id}>
                                                Job #{job.id} - {job.vehicle}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Summary Info */}
                            <Grid item xs={12} md={3}>
                                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', height: '100%' }}>
                                    <Typography variant="body2" color="text.secondary">
                                        {loading ? 'Searching...' : `${jobs.length} jobs`}
                                    </Typography>
                                </Box>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Box>

            {/* Main Content */}
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
                p: 3,
                flex: 1,
                overflow: 'auto'
            }}>
                <Card sx={{
                    width: '100%',
                    maxWidth: 800,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                    <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 36,
                                height: 36,
                                borderRadius: '50%',
                                backgroundColor: '#E3F2FD'
                            }}>
                                <StoreIcon sx={{ color: '#1976D2', fontSize: 20 }} />
                            </Box>
                            <Typography variant="h5" fontWeight="600">
                                Order Management
                            </Typography>
                        </Box>

                        <Divider />

                        {/* Order Selection */}
                        {!selectedJob ? (
                            <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 4 }}>
                                Please select a Transport Job to manage orders.
                            </Typography>
                        ) : (
                            <>
                                <FormControl fullWidth>
                                    <InputLabel>Select Order to Manage</InputLabel>
                                    <Select
                                        value={selectedOrder?.id || ''}
                                        label="Select Order to Manage"
                                        onChange={handleOrderChange}
                                    >
                                        <MenuItem value="">
                                            <em>-- Select an Order --</em>
                                        </MenuItem>
                                        {selectedJob.transportOrders?.map((order) => (
                                            <MenuItem key={order.id} value={order.id}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                                    <Typography variant="body2">
                                                        {order.orderName || `Order #${order.id}`}
                                                    </Typography>
                                                    {getStatusChip(order.orderStatus)}
                                                </Box>
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>

                                {/* Selected Order Details */}
                                {selectedOrder && (
                                    <Paper sx={{
                                        p: 2,
                                        backgroundColor: themeColors?.backgroundSecondary || '#f8f9fa',
                                        border: '1px solid #E6EEF6'
                                    }}>
                                        <Typography variant="subtitle2" fontWeight="600" sx={{ mb: 1.5 }}>
                                            Order Details
                                        </Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}>
                                                <Typography variant="caption" color="text.secondary">Order ID</Typography>
                                                <Typography variant="body2" fontWeight="medium">{selectedOrder.id}</Typography>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Typography variant="caption" color="text.secondary">Status</Typography>
                                                <Box sx={{ mt: 0.5 }}>
                                                    {getStatusChip(selectedOrder.orderStatus)}
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Typography variant="caption" color="text.secondary">Delivery Location</Typography>
                                                <Typography variant="body2" fontWeight="medium">
                                                    {selectedOrder.deliveryLocationName || selectedOrder.branchName || 'N/A'}
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Typography variant="caption" color="text.secondary">Items</Typography>
                                                <Typography variant="body2" fontWeight="medium">
                                                    {selectedOrder.transportOrderItems?.length || 0} items
                                                </Typography>
                                            </Grid>
                                        </Grid>

                                        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                                            {/* Action Buttons */}
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                startIcon={sending ? <LoadingSpinner size={20} color="white" showMessage={false} /> : <CheckCircleIcon />}
                                                onClick={handleConfirmOrder}
                                                disabled={sending || ['CONFIRMED', 'DELIVERED', 'COMPLETED', 'CANCELLED'].includes(selectedOrder.orderStatus?.toUpperCase())}
                                            >
                                                {sending ? 'Confirming...' : 'Confirm Order'}
                                            </Button>
                                        </Box>
                                    </Paper>
                                )}
                            </>
                        )}

                    </CardContent>
                </Card>
            </Box>

            <SnackbarComponentMUI
                open={notification.open}
                handleClose={() => setNotification({ ...notification, open: false })}
                message={notification.message}
                severity={notification.severity}
            />
        </Box>
    );
};

export default BranchManagerUpdateScreen;
