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
import { confirmOrders, updateTransportOrderItemQuantities } from '../../../services/TransportOrderService';
import {
    ORDER_STATUSES,
    ORDER_STATUS_DISPLAY_NAMES,
    STATUS_COLORS,
} from '../../../constants/transportOrderConstants';
import {
    Edit as EditIcon,
    Save as SaveIcon,
    Close as CloseIcon,
    Add as AddIcon,
    Remove as RemoveIcon,
} from '@mui/icons-material';

const BranchManagerUpdateScreen = ({ onBack, userEmail, branchName }) => {
    // State
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [jobs, setJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [anchorEl, setAnchorEl] = useState(null);
    const [editingOrderId, setEditingOrderId] = useState(null);
    const [editQuantities, setEditQuantities] = useState({});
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

    // --- Item Quantity Handlers ---
    const getOrderItems = useCallback((order) => {
        if (!order) return { flattenedItems: [], itemsCount: 0, itemsTotal: 0 };
        const packageList = order.packageDTOS || [];

        const items = packageList.flatMap((pkg) => {
            const transportItems = pkg.transportItemDTOS || [];

            return transportItems.map((it) => {
                const name = it.product?.name || it.product?.itemCode || 'Unnamed Product';
                const itemQty = Number(it.totalItemQty) || 0;
                const crateCount = Number(it.crateCount) || 1;
                const unitRaw = it.product?.baseUom || it.product?.uom || '';
                const unit = typeof unitRaw === 'string' && unitRaw.toLowerCase() === 'piece' ? 'pieces' : unitRaw;

                return {
                    name,
                    itemQty,
                    crateCount,
                    unit,
                    transportItemId: it.id,
                    originalItem: it,
                };
            });
        });

        // Group items by product name and unit
        const groupedMap = new Map();
        items.forEach((item) => {
            const key = `${item.name}-${item.unit}`;
            if (!groupedMap.has(key)) {
                groupedMap.set(key, {
                    name: item.name,
                    unit: item.unit,
                    packageQty: item.crateCount,
                    itemQty: item.itemQty,
                    transportItemId: item.transportItemId,
                    items: [item],
                });
            } else {
                const group = groupedMap.get(key);
                group.packageQty += item.crateCount;
                group.itemQty += item.itemQty;
                group.items.push(item);
            }
        });

        const flattenedItems = Array.from(groupedMap.values());
        const itemsCount = flattenedItems.length;
        const itemsTotal = flattenedItems.reduce((sum, it) => sum + (it.itemQty || 0), 0);

        return { flattenedItems, itemsCount, itemsTotal };
    }, []);

    const startEditQuantities = (orderId) => {
        setEditingOrderId(orderId);
    };

    const cancelEditQuantities = () => {
        setEditingOrderId(null);
        setEditQuantities({});
    };

    const updateItemQuantity = (orderId, itemIndex, newQuantity) => {
        const key = `${orderId}-${itemIndex}`;
        if (newQuantity === '' || newQuantity === null) {
            setEditQuantities((prev) => ({ ...prev, [key]: '' }));
        } else {
            const qty = Math.max(0, parseInt(newQuantity) || 0);
            setEditQuantities((prev) => ({ ...prev, [key]: qty }));
        }
    };

    const incrementQuantity = (orderId, itemIndex, originalQty = 0) => {
        const key = `${orderId}-${itemIndex}`;
        const current = editQuantities[key] !== undefined ? editQuantities[key] : originalQty;
        setEditQuantities((prev) => ({ ...prev, [key]: current + 1 }));
    };

    const decrementQuantity = (orderId, itemIndex, originalQty = 0) => {
        const key = `${orderId}-${itemIndex}`;
        const current = editQuantities[key] !== undefined ? editQuantities[key] : originalQty;
        setEditQuantities((prev) => ({ ...prev, [key]: Math.max(0, current - 1) }));
    };

    const saveQuantityChanges = async () => {
        const finalChanges = Object.entries(editQuantities).reduce((acc, [key, value]) => {
            acc[key] = value === '' ? 0 : Math.max(0, parseInt(value) || 0);
            return acc;
        }, {});

        if (Object.keys(finalChanges).length === 0) {
            setEditingOrderId(null);
            return;
        }

        setSending(true);
        try {
            if (selectedOrder) {
                const { flattenedItems } = getOrderItems(selectedOrder);
                const payload = [];

                Object.entries(finalChanges).forEach(([key, value]) => {
                    const [oIdStr, idxStr] = key.split('-');
                    if (parseInt(oIdStr) === selectedOrder.id) {
                        const itemIdx = parseInt(idxStr);
                        const groupedItem = flattenedItems[itemIdx];
                        if (groupedItem && groupedItem.items?.length > 0) {
                            const newTotal = value;
                            const oldTotal = groupedItem.itemQty;
                            const diff = newTotal - oldTotal;

                            // Adjust the first item in the group
                            const firstItem = groupedItem.items[0];
                            const newItemQty = Math.max(0, firstItem.itemQty + diff);

                            if (firstItem.transportItemId) {
                                payload.push({
                                    transportItemId: firstItem.transportItemId,
                                    totalItemQty: newItemQty,
                                });

                                // Optimistic local update
                                if (firstItem.originalItem) {
                                    firstItem.originalItem.totalItemQty = newItemQty;
                                }
                            }
                        }
                    }
                });

                if (payload.length > 0) {
                    await updateTransportOrderItemQuantities(selectedOrder.id, payload);
                    showNotification('Quantities updated successfully', 'success');
                }
            }
        } catch (error) {
            console.error('Error saving quantities:', error);
            showNotification('Failed to update quantities', 'error');
        } finally {
            setSending(false);
            setEditingOrderId(null);
            setEditQuantities({});
        }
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
                                p: { xs: 2, sm: 3 },
                                borderRadius: '16px',
                                backgroundColor: 'white',
                                border: '1px solid #E5E7EB',
                                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
                            }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                    <Typography variant="h6" sx={{ fontWeight: 700 }}>Order Details: {selectedOrder.branchName}</Typography>
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        {editingOrderId !== selectedOrder.id && selectedOrder.orderStatus?.toUpperCase() !== 'CONFIRMED' && (
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                startIcon={<EditIcon fontSize="small" />}
                                                onClick={() => startEditQuantities(selectedOrder.id)}
                                                sx={{ borderRadius: '8px', textTransform: 'none' }}
                                            >
                                                Edit Items
                                            </Button>
                                        )}
                                    </Box>
                                </Box>

                                <Grid container spacing={4}>
                                    {/* Left Column: Order Info & Actions */}
                                    <Grid item xs={12} md={4}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                            <Paper variant="outlined" sx={{ p: 2, backgroundColor: '#F9FAFB', borderRadius: '12px', border: '1px solid #E5E7EB' }}>
                                                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>Order Details</Typography>
                                                <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <Typography variant="body2" color="text.secondary">Order #:</Typography>
                                                        <Typography variant="body2" fontWeight="700">ORD-{selectedOrder.id}</Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <Typography variant="body2" color="text.secondary">Items:</Typography>
                                                        <Typography variant="body2" fontWeight="700">{getOrderItemQty(selectedOrder)} Total</Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <Typography variant="body2" color="text.secondary">Status:</Typography>
                                                        {getStatusChip(selectedOrder.orderStatus)}
                                                    </Box>
                                                </Box>
                                            </Paper>

                                            <Box sx={{ mt: 'auto', pt: 2 }}>
                                                <Button
                                                    fullWidth
                                                    variant="contained"
                                                    size="large"
                                                    startIcon={sending ? <LoadingSpinner size= {24} color="white" showMessage={false} /> : <CheckCircleIcon />}
                                                    onClick={handleConfirmOrder}
                                                    disabled={sending || editingOrderId === selectedOrder.id || selectedOrder.orderStatus?.toUpperCase() !== 'DELIVERED'}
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
                                                <Typography variant="caption" display="block" align="center" color="text.secondary" sx={{ mt: 1.5 }}>
                                                    Confirming acknowledges receipt of all items.
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Grid>

                                    {/* Right Column: Items List & Quantity Updates */}
                                    <Grid item xs={12} md={8}>
                                        <Paper variant="outlined" sx={{ 
                                            borderRadius: '12px', 
                                            overflow: 'hidden',
                                            border: '1px solid #E5E7EB',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            maxHeight: '400px'
                                        }}>
                                            <Box sx={{ p: 2, backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#374151' }}>
                                                    Items in Order
                                                </Typography>
                                                <Typography variant="caption" sx={{ fontWeight: 600, color: '#6B7280' }}>
                                                    Product & Quantity
                                                </Typography>
                                            </Box>

                                            <Box sx={{ overflowY: 'auto', p: 1, backgroundColor: 'white' }}>
                                                {(() => {
                                                    const { flattenedItems } = getOrderItems(selectedOrder);
                                                    return flattenedItems.length > 0 ? (
                                                        flattenedItems.map((it, i) => (
                                                            <Box
                                                                key={i}
                                                                sx={{
                                                                    display: 'flex',
                                                                    justifyContent: 'space-between',
                                                                    alignItems: 'center',
                                                                    p: 1.5,
                                                                    borderBottom: i === flattenedItems.length - 1 ? 'none' : '1px solid #F3F4F6',
                                                                    '&:hover': { backgroundColor: '#F9FAFB' }
                                                                }}
                                                            >
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#4B5563', minWidth: '24px' }}>
                                                                        {i + 1}.
                                                                    </Typography>
                                                                    <Box>
                                                                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#111827' }}>
                                                                            {it.name}
                                                                        </Typography>
                                                                        <Typography variant="caption" color="text.secondary">
                                                                            {it.unit}
                                                                        </Typography>
                                                                    </Box>
                                                                </Box>

                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                    {editingOrderId === selectedOrder.id ? (
                                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, backgroundColor: '#EFF6FF', p: 0.5, borderRadius: '8px', border: '1px solid #DBEAFE' }}>
                                                                            <IconButton 
                                                                                size="small" 
                                                                                onClick={() => decrementQuantity(selectedOrder.id, i, it.itemQty)}
                                                                                sx={{ color: themeColors?.primary || '#2563EB', p: 0.5 }}
                                                                            >
                                                                                <RemoveIcon fontSize="small" />
                                                                            </IconButton>
                                                                            
                                                                            <TextField
                                                                                type="number"
                                                                                value={editQuantities[`${selectedOrder.id}-${i}`] !== undefined ? editQuantities[`${selectedOrder.id}-${i}`] : it.itemQty}
                                                                                onChange={(e) => updateItemQuantity(selectedOrder.id, i, e.target.value)}
                                                                                onBlur={(e) => {
                                                                                    if (e.target.value === '' || e.target.value === null) {
                                                                                        updateItemQuantity(selectedOrder.id, i, it.itemQty);
                                                                                    }
                                                                                }}
                                                                                variant="standard"
                                                                                InputProps={{ disableUnderline: true }}
                                                                                inputProps={{ 
                                                                                    style: { textAlign: 'center', padding: '0', fontWeight: 700, width: '40px', fontSize: '0.9rem' },
                                                                                    min: 0
                                                                                }}
                                                                            />

                                                                            <IconButton 
                                                                                size="small" 
                                                                                onClick={() => incrementQuantity(selectedOrder.id, i, it.itemQty)}
                                                                                sx={{ color: themeColors?.primary || '#2563EB', p: 0.5 }}
                                                                            >
                                                                                <AddIcon fontSize="small" />
                                                                            </IconButton>
                                                                        </Box>
                                                                    ) : (
                                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 0.5, backgroundColor: '#F3F4F6', borderRadius: '20px' }}>
                                                                            <Typography variant="body2" sx={{ fontWeight: 700, color: '#1F2937' }}>
                                                                                {it.itemQty}
                                                                            </Typography>
                                                                            <Typography variant="caption" sx={{ fontWeight: 600, color: '#6B7280' }}>
                                                                                QTY
                                                                            </Typography>
                                                                        </Box>
                                                                    )}
                                                                </Box>
                                                            </Box>
                                                        ))
                                                    ) : (
                                                        <Box sx={{ p: 4, textAlign: 'center' }}>
                                                            <Typography variant="body2" color="text.secondary">No items found for this order.</Typography>
                                                        </Box>
                                                    );
                                                })()}
                                            </Box>
                                            
                                            {editingOrderId === selectedOrder.id && (
                                                <Box sx={{ p: 2, borderTop: '1px solid #E5E7EB', backgroundColor: '#F9FAFB', display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
                                                    <Button
                                                        size="small"
                                                        onClick={cancelEditQuantities}
                                                        startIcon={<CloseIcon fontSize="small" />}
                                                        sx={{ textTransform: 'none', color: '#6B7280', fontWeight: 600 }}
                                                    >
                                                        Cancel
                                                    </Button>
                                                    <Button
                                                        variant="contained"
                                                        size="small"
                                                        onClick={saveQuantityChanges}
                                                        disabled={sending}
                                                        startIcon={sending ? <LoadingSpinner size={16} color="white" showMessage={false} /> : <SaveIcon fontSize="small" />}
                                                        sx={{ 
                                                            textTransform: 'none', 
                                                            borderRadius: '8px',
                                                            backgroundColor: themeColors?.primary || '#2563EB',
                                                            fontWeight: 600,
                                                            px: 3
                                                        }}
                                                    >
                                                        Save Changes
                                                    </Button>
                                                </Box>
                                            )}
                                        </Paper>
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
