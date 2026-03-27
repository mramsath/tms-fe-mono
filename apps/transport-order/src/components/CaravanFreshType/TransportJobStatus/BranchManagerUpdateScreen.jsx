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
    ChevronLeft as ChevronLeftIcon,
    ChevronRight as ChevronRightIcon,
    CalendarToday as CalendarTodayIcon,
    AccessTime as AccessTimeIcon,
    LocalShipping as LocalShippingIcon,
    LocationOn as LocationOnIcon,
} from '@mui/icons-material';
import { Popover } from '@mui/material';
import {
    getOrderItemQty,
} from '../../../utils/transportOrderUtils';
import { Calendar } from 'primereact/calendar';
import { SnackbarComponentMUI, LoadingSpinner, getTenantColors } from '@tms/shared';
// Services
import { searchBranchManagerJobs, confirmTransportJob } from '../../../services/TransportJobServicesV2';
import { confirmOrders } from '../../../services/TransportOrderService';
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
    const [anchorEl, setAnchorEl] = useState(null);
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
    const handleDateChange = (newDate) => {
        const dateStr = newDate instanceof Date ? newDate.toISOString().split('T')[0] : newDate;
        setSelectedDate(dateStr);
        setSelectedJob(null);
        setSelectedOrder(null);
        handleCalendarClose();
    };

    const navigateDate = (direction) => {
        const date = new Date(selectedDate);
        if (direction === 'left') {
            date.setDate(date.getDate() - 1);
        } else {
            date.setDate(date.getDate() + 1);
        }
        handleDateChange(date);
    };

    const handleCalendarClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleCalendarClose = () => {
        setAnchorEl(null);
    };

    const handleJobSelect = (job) => {
        setSelectedJob(job);
        setSelectedOrder(null);
    };

    const handleOrderSelect = (order) => {
        setSelectedOrder(order);
    };

    const handleConfirmOrder = async () => {
        if (!selectedOrder) return;

        setSending(true);
        try {
            // Call confirmation API
            await confirmOrders([selectedOrder.id]);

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
                p: { xs: 2, sm: 3 },
                backgroundColor: 'white',
                borderBottom: '1px solid #E6EEF6',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        {onBack && (
                            <IconButton onClick={onBack} size="small" sx={{
                                backgroundColor: themeColors?.backgroundSecondary || '#f5f5f5',
                                '&:hover': { backgroundColor: themeColors?.backgroundPrimary || '#e0e0e0' }
                            }}>
                                <ArrowBackIcon fontSize="small" />
                            </IconButton>
                        )}
                        <Box>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
                                Branch Manager Update
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                                Manage and confirm orders for your branch
                            </Typography>
                        </Box>
                    </Box>

                    {/* Date Navigation */}
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        backgroundColor: '#F3F4F6',
                        borderRadius: '8px',
                        p: 0.5,
                        border: '1px solid #E5E7EB'
                    }}>
                        <IconButton
                            size="small"
                            onClick={() => navigateDate('left')}
                            sx={{ color: '#4B5563' }}
                        >
                            <ChevronLeftIcon fontSize="small" />
                        </IconButton>

                        <Box
                            onClick={handleCalendarClick}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                px: 1.5,
                                py: 0.5,
                                cursor: 'pointer',
                                borderRadius: '4px',
                                '&:hover': { backgroundColor: '#E5E7EB' }
                            }}
                        >
                            <CalendarTodayIcon sx={{ fontSize: 16, color: themeColors?.primary || '#2563EB' }} />
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#1F2937' }}>
                                {new Date(selectedDate).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                })}
                            </Typography>
                        </Box>

                        <IconButton
                            size="small"
                            onClick={() => navigateDate('right')}
                            sx={{ color: '#4B5563' }}
                        >
                            <ChevronRightIcon fontSize="small" />
                        </IconButton>
                    </Box>
                </Box>

                <Popover
                    open={Boolean(anchorEl)}
                    anchorEl={anchorEl}
                    onClose={handleCalendarClose}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'center' }}
                >
                    <Box sx={{ p: 1 }}>
                        <Calendar
                            value={new Date(selectedDate)}
                            onChange={(e) => handleDateChange(e.value)}
                            inline
                            showButtonBar
                        />
                    </Box>
                </Popover>

                {/* Job Cards Section */}
                <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.025em', fontSize: '0.75rem' }}>
                        Select Transport Job ({jobs.length})
                    </Typography>
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                            <LoadingSpinner size={30} message="Loading jobs..." />
                        </Box>
                    ) : jobs.length === 0 ? (
                        <Paper variant="outlined" sx={{ p: 3, textAlign: 'center', backgroundColor: '#F9FAFB', borderStyle: 'dashed' }}>
                            <Typography variant="body2" color="text.secondary">
                                No transport jobs scheduled for this date.
                            </Typography>
                        </Paper>
                    ) : (
                        <Box sx={{
                            display: 'flex',
                            gap: 2,
                            overflowX: 'auto',
                            pb: 1,
                            '&::-webkit-scrollbar': { height: '6px' },
                            '&::-webkit-scrollbar-thumb': { backgroundColor: '#E5E7EB', borderRadius: '10px' }
                        }}>
                            {jobs.map((job) => (
                                <Box
                                    key={job.id}
                                    onClick={() => handleJobSelect(job)}
                                    sx={{
                                        minWidth: { xs: '240px', sm: '280px' },
                                        p: 2,
                                        borderRadius: '12px',
                                        border: '1px solid',
                                        borderColor: selectedJob?.id === job.id ? (themeColors?.primary || '#2563EB') : '#E5E7EB',
                                        backgroundColor: selectedJob?.id === job.id ? '#EFF6FF' : 'white',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        '&:hover': {
                                            borderColor: themeColors?.primary || '#2563EB',
                                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                        },
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 1.5
                                    }}
                                >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <Chip
                                            label={`JOB-${job.id}`}
                                            size="small"
                                            sx={{
                                                backgroundColor: '#E5E7EB',
                                                color: '#1F2937',
                                                fontWeight: 700,
                                                fontSize: '10px',
                                                height: '20px'
                                            }}
                                        />
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <LocalShippingIcon sx={{ fontSize: 14, color: '#6B7280' }} />
                                            <Typography variant="caption" sx={{ fontWeight: 600, color: '#374151' }}>
                                                {job.vehicle}
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#111827' }}>
                                        {job.routeName || `Route #${job.id}`}
                                    </Typography>

                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <StoreIcon sx={{ fontSize: 14, color: '#6B7280' }} />
                                            <Typography variant="caption" sx={{ color: '#6B7280' }}>
                                                {job.transportOrders?.length || 0} Orders
                                            </Typography>
                                        </Box>
                                        {job.status && (
                                            <Chip
                                                label={job.status}
                                                size="small"
                                                color={job.status === 'COMPLETED' ? 'success' : 'primary'}
                                                variant="outlined"
                                                sx={{ height: '20px', fontSize: '10px' }}
                                            />
                                        )}
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    )}
                </Box>
            </Box>

            {/* Main Content */}
            <Box sx={{
                flex: 1,
                overflow: 'auto',
                p: { xs: 2, sm: 3 },
                backgroundColor: '#F9FAFB'
            }}>
                {!selectedJob ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', opacity: 0.6 }}>
                        <LocalShippingIcon sx={{ fontSize: 64, color: '#D1D5DB', mb: 2 }} />
                        <Typography variant="h6" color="text.secondary">
                            Select a job to view orders
                        </Typography>
                    </Box>
                ) : (
                    <Box sx={{ width: '100%' }}>
                        <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <StoreIcon sx={{ color: '#374151' }} />
                            <Typography variant="h6" sx={{ fontWeight: 700, color: '#111827' }}>
                                Orders for Job #{selectedJob.id}
                            </Typography>
                        </Box>

                        <Grid container spacing={2}>
                            {selectedJob.transportOrders?.map((order) => (
                                <Grid item xs={12} sm={6} md={4} key={order.id}>
                                    <Box
                                        onClick={() => handleOrderSelect(order)}
                                        sx={{
                                            p: 2,
                                            borderRadius: '12px',
                                            border: '1px solid',
                                            borderColor: selectedOrder?.id === order.id ? (themeColors?.primary || '#2563EB') : '#E5E7EB',
                                            backgroundColor: selectedOrder?.id === order.id ? '#FFF' : 'white',
                                            boxShadow: selectedOrder?.id === order.id ? '0 10px 15px -3px rgba(0, 0, 0, 0.1)' : '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s',
                                            '&:hover': {
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                                            }
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, gap: 1, flexWrap: 'wrap' }}>
                                            <Typography variant="caption" sx={{ fontWeight: 700, color: '#6B7280', whiteSpace: 'nowrap' }}>
                                                ORD-{order.id}
                                            </Typography>
                                            <Box sx={{ flexShrink: 0 }}>
                                                {getStatusChip(order.orderStatus)}
                                            </Box>
                                        </Box>

                                        <Typography variant="body1" sx={{ fontWeight: 700, color: '#111827', mb: 1 }}>
                                            {order.branchName || 'Unknown Branch'}
                                        </Typography>

                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <AccessTimeIcon sx={{ fontSize: 14, color: '#9CA3AF' }} />
                                                <Typography variant="caption" sx={{ color: '#6B7280' }}>
                                                    {selectedJob.routeScheduleTime || 'TBA'}
                                                </Typography>
                                            </Box>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                <LocationOnIcon sx={{ fontSize: 14, color: '#9CA3AF' }} />
                                                <Typography variant="caption" sx={{ color: '#6B7280' }}>
                                                    {order.packageQty || 0} PKG
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>

                        {/* Order Detail Panel (Sidebar or Drawer style might be better, but staying with Bottom sheet/Inline for now) */}
                        {selectedOrder && (
                            <Box sx={{
                                mt: 3,
                                p: 3,
                                borderRadius: '16px',
                                backgroundColor: 'white',
                                border: '1px solid #E5E7EB',
                                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
                            }}>
                                <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Update Status: {selectedOrder.branchName}</Typography>
                                <Divider sx={{ mb: 3 }} />

                                <Grid container spacing={4}>
                                    <Grid item xs={12} md={8}>
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}>
                                                <Box sx={{ p: 2, backgroundColor: '#F9FAFB', borderRadius: '8px' }}>
                                                    <Typography variant="caption" color="text.secondary">Order Name/Number</Typography>
                                                    <Typography variant="body1" fontWeight="700">{selectedOrder.orderName || `ORD-${selectedOrder.id}`}</Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Box sx={{ p: 2, backgroundColor: '#F9FAFB', borderRadius: '8px' }}>
                                                    <Typography variant="caption" color="text.secondary">Total Items</Typography>
                                                    <Typography variant="body1" fontWeight="700">{getOrderItemQty(selectedOrder)} Items</Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12}>
                                                <Box sx={{ p: 2, backgroundColor: '#F9FAFB', borderRadius: '8px' }}>
                                                    <Typography variant="caption" color="text.secondary">Status History</Typography>
                                                    <Box sx={{ mt: 1 }}>{getStatusChip(selectedOrder.orderStatus)}</Box>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Grid>

                                    <Grid item xs={12} md={4}>
                                        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 2, borderLeft: { md: '1px solid #E5E7EB' }, pl: { md: 4 } }}>
                                            <Button
                                                fullWidth
                                                variant="contained"
                                                size="large"
                                                startIcon={sending ? <LoadingSpinner size={24} color="white" showMessage={false} /> : <CheckCircleIcon />}
                                                onClick={handleConfirmOrder}
                                                disabled={sending || selectedOrder.orderStatus?.toUpperCase() !== 'DELIVERED'}
                                                sx={{
                                                    py: 1.5,
                                                    borderRadius: '12px',
                                                    backgroundColor: themeColors?.primary || '#2563EB',
                                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                                    textTransform: 'none',
                                                    fontWeight: 700,
                                                    fontSize: '1rem'
                                                }}
                                            >
                                                {sending ? 'Processing...' : 'Confirm Delivery'}
                                            </Button>

                                            <Typography variant="caption" align="center" color="text.secondary">
                                                By clicking confirm, you acknowledge that all items for this order have been received at your branch.
                                            </Typography>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Box>
                        )}
                    </Box>
                )}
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
