import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { getTenantColors } from '@tms/shared';
import { getRecentTransportOrders } from '../../services/TransportOrderService';

const RecentOrdersTable = ({ userEmail, title = "Recent Orders", hideTitle = false }) => {
  const tenantColors = getTenantColors(userEmail);
  const labelColor = tenantColors.primaryDark || tenantColors.primary || tenantColors.textPrimary;
  
  // Responsive breakpoints
  
  // State management
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  
  // Ref for table container
  const tableContainerRef = useRef(null);

  // Fetch orders data
  const fetchOrders = async (page = 0, size = 5, showRefreshIndicator = false, loadMore = false) => {
    try {
      if (showRefreshIndicator) {
        setRefreshing(true);
      } else if (loadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const response = await getRecentTransportOrders({
        page,
        size,
        sort: 'createdAt,desc'
      });


      if (loadMore) {
        // Append new orders to existing ones
        setOrders(prevOrders => [...prevOrders, ...(response.content || [])]);
      } else {
        // Replace orders (initial load or refresh)
        setOrders(response.content || []);
      }

      setCurrentPage(response.number || 0);
      setTotalElements(response.totalElements || 0);
      setHasMore(!response.last && (response.content?.length || 0) > 0 && (response.content?.length || 0) === size);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError(err.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  // Initial load - load more items to ensure scrolling is needed
  useEffect(() => {
    fetchOrders(0, 10);
  }, []);

  // Infinite scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (!tableContainerRef.current) return;

      const { scrollTop, scrollHeight, clientHeight } = tableContainerRef.current;
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 50; // 50px threshold

      if (isNearBottom && hasMore && !loadingMore && !loading) {
        handleLoadMore();
      }
    };

    const tableContainer = tableContainerRef.current;
    if (tableContainer) {
      tableContainer.addEventListener('scroll', handleScroll);
      return () => {
        tableContainer.removeEventListener('scroll', handleScroll);
      };
    }
  }, [hasMore, loadingMore, loading, orders.length]);

  // Handle load more (for infinite scroll)
  const handleLoadMore = () => {
    if (hasMore && !loadingMore) {
      fetchOrders(currentPage + 1, 10, false, true);
    }
  };

  // Handle refresh
  const handleRefresh = () => {
    setCurrentPage(0);
    setHasMore(true);
    setOrders([]); // Clear existing orders
    fetchOrders(0, 10, true);
    
    // Scroll to top of table
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollTop = 0;
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString || dateString === '-' || dateString === 'Not specified') return '-';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      
      const hasTime = dateString.includes('T') || date.getHours() !== 0 || date.getMinutes() !== 0;
      
      if (hasTime) {
        return date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
      } else {
        return date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
      }
    } catch {
      return dateString;
    }
  };

  // Get status chip color
  const getStatusChipProps = (status) => {
    const statusMap = {
      'PENDING': { color: tenantColors.warning, bgColor: tenantColors.warning + '20' },
      'IN_PROGRESS': { color: tenantColors.info, bgColor: tenantColors.info + '20' },
      'COMPLETED': { color: tenantColors.success, bgColor: tenantColors.success + '20' },
      'CANCELLED': { color: tenantColors.error, bgColor: tenantColors.error + '20' },
      'DELIVERED': { color: tenantColors.success, bgColor: tenantColors.success + '20' }
    };
    
    return statusMap[status] || { 
      color: tenantColors.textMuted, 
      bgColor: tenantColors.surface 
    };
  };

  // Get priority chip color
  const getPriorityChipProps = (priority) => {
    const priorityMap = {
      'HIGH': { color: tenantColors.error, bgColor: tenantColors.error + '20' },
      'MEDIUM': { color: tenantColors.warning, bgColor: tenantColors.warning + '20' },
      'LOW': { color: tenantColors.success, bgColor: tenantColors.success + '20' }
    };
    
    return priorityMap[priority] || { 
      color: tenantColors.textMuted, 
      bgColor: tenantColors.surface 
    };
  };

  // Table columns configuration
  const columns = [
    { field: 'id', headerName: 'Order ID', width: '15%' },
    { field: 'branchName', headerName: 'Outlet', width: '25%' },
    { field: 'orderStatus', headerName: 'Status', width: '15%' },
    { field: 'priority', headerName: 'Priority', width: '12%' },
    { field: 'createdAt', headerName: 'Created', width: '18%' }
  ];

  // Render cell content
  const renderCellContent = (row, column) => {
    const value = row[column.field];

    if (column.field === 'orderStatus') {
      const chipProps = getStatusChipProps(value);
      return (
        <Chip
          label={value}
          size="small"
          sx={{ 
            fontWeight: 500,
            fontSize: '0.65rem',
            height: 22,
            color: chipProps.color,
            backgroundColor: chipProps.bgColor,
            border: `1px solid ${chipProps.color}30`,
            transition: 'all 0.3s ease'
          }}
        />
      );
    }

    if (column.field === 'priority') {
      const chipProps = getPriorityChipProps(value);
      return (
        <Chip
          label={value}
          size="small"
          sx={{ 
            fontWeight: 500,
            fontSize: '0.65rem',
            height: 22,
            color: chipProps.color,
            backgroundColor: chipProps.bgColor,
            border: `1px solid ${chipProps.color}30`,
            transition: 'all 0.3s ease'
          }}
        />
      );
    }

    if (column.field === 'createdAt') {
      return (
        <Typography
          variant="caption"
          sx={{
            color: tenantColors.textPrimary,
            fontSize: '0.7rem',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          {formatDate(value)}
        </Typography>
      );
    }

    // Apply black color for Order ID and Outlet fields
    const isBlackField = column.field === 'id' || column.field === 'branchName';
    
    return (
      <Typography
        variant="caption"
        sx={{
          color: isBlackField ? '#000000' : tenantColors.textPrimary,
          fontSize: '0.7rem',
          fontWeight: 500,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}
      >
        {value || '-'}
      </Typography>
    );
  };

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '200px',
        backgroundColor: tenantColors.cardBackground,
        borderRadius: '12px',
        border: `1px solid ${tenantColors.borderLight}`
      }}>
        <CircularProgress sx={{ color: tenantColors.primary }} />
      </Box>
    );
  }

  // if (error) {
  //   return (
  //     <Alert 
  //       severity="error" 
  //       sx={{ 
  //         backgroundColor: tenantColors.cardBackground,
  //         borderRadius: '12px',
  //         border: `1px solid ${tenantColors.borderLight}`
  //       }}
  //     >
  //       {error}
  //     </Alert>
  //   );
  // }

  return (
    <Paper
      elevation={1}
      sx={{
        borderRadius: '8px',
        boxShadow: `0 1px 4px ${tenantColors.shadow}`,
        border: `1px solid ${tenantColors.borderLight}`,
        overflow: 'hidden',
        backgroundColor: tenantColors.cardBackground,
        transition: 'all 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        height: '100%'
      }}
    >
      {/* Header */}
      {!hideTitle && (
      <Box sx={{
        p: 1,
        borderBottom: `1px solid ${tenantColors.borderLight}`,
        backgroundColor: tenantColors.backgroundTertiary,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Typography
          variant="subtitle2"
          sx={{ 
            fontWeight: 600,
            color: labelColor,
            transition: 'color 0.3s ease'
          }}
        >
          {title}
        </Typography>
        <Tooltip title="Refresh">
          <IconButton
            onClick={handleRefresh}
            disabled={refreshing}
            sx={{
              color: tenantColors.textMuted,
              '&:hover': {
                color: tenantColors.primary,
                backgroundColor: tenantColors.primary + '10'
              }
            }}
          >
            {refreshing ? (
              <CircularProgress size={20} sx={{ color: tenantColors.primary }} />
            ) : (
              <RefreshIcon />
            )}
          </IconButton>
        </Tooltip>
      </Box>
      )}
      {hideTitle && (
        <Box sx={{
          p: 0.5,
          borderBottom: `1px solid ${tenantColors.borderLight}`,
          backgroundColor: tenantColors.backgroundTertiary,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center'
        }}>
          <Tooltip title="Refresh">
            <IconButton
              onClick={handleRefresh}
              disabled={refreshing}
              size="small"
              sx={{
                color: tenantColors.textMuted,
                '&:hover': {
                  color: tenantColors.primary,
                  backgroundColor: tenantColors.primary + '10'
                }
              }}
            >
              {refreshing ? (
                <CircularProgress size={18} sx={{ color: tenantColors.primary }} />
              ) : (
                <RefreshIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>
        </Box>
      )}

      {/* Table */}
      <Box
        sx={{
          flex: '1 1 0',
          minHeight: 0,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative'
        }}
      >
        <TableContainer 
          ref={tableContainerRef}
          className="recent-orders-table-container"
          sx={{ 
            flex: '1 1 auto',
            overflowY: 'scroll',
            overflowX: 'hidden',
            minHeight: 0,
            WebkitOverflowScrolling: 'touch',
            '&::-webkit-scrollbar': {
              width: '6px'
            },
            '&::-webkit-scrollbar-track': {
              background: 'transparent'
            },
            '&::-webkit-scrollbar-thumb': {
              background: 'rgba(0, 0, 0, 0.3)',
              borderRadius: '3px',
              '&:hover': {
                background: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }}
        >
        <Table sx={{ width: '100%', tableLayout: 'fixed' }}>
          <TableHead sx={{ 
            position: 'sticky', 
            top: 0, 
            zIndex: 1,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <TableRow sx={{ backgroundColor: tenantColors.backgroundTertiary }}>
              {columns.map((column) => (
                <TableCell
                  key={column.field}
                  sx={{
                    fontWeight: 700,
                    color: labelColor,
                    fontSize: '0.7rem',
                    borderBottom: `2px solid ${tenantColors.borderLight}`,
                    transition: 'color 0.3s ease',
                    backgroundColor: tenantColors.backgroundTertiary,
                    py: 0.5,
                    width: column.width,
                    position: 'sticky',
                    top: 0,
                    zIndex: 1
                  }}
                >
                  {column.headerName}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((row, index) => (
              <TableRow
                key={row.id || index}
                sx={{
                  '&:last-child td, &:last-child th': { border: 0 },
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    backgroundColor: 'rgba(33, 150, 243, 0.08)',
                    cursor: 'pointer'
                  },
                }}
              >
                {columns.map((column) => (
                  <TableCell
                    key={`${row.id || index}-${column.field}`}
                    sx={{ 
                      py: 0.5,
                      width: column.width
                    }}
                  >
                    {renderCellContent(row, column)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      </Box>

      {/* Loading and Status Indicators */}
      {orders.length > 0 && (
        <Box sx={{
          p: 1,
          borderTop: `1px solid ${tenantColors.borderLight}`,
          backgroundColor: tenantColors.backgroundTertiary,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 0.5
        }}>
          {loadingMore ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={16} sx={{ color: tenantColors.primary }} />
              <Typography
                variant="body2"
                sx={{
                  color: tenantColors.textMuted,
                  fontSize: '0.75rem'
                }}
              >
                Loading more orders...
              </Typography>
            </Box>
          ) : !hasMore ? (
            <Typography
              variant="body2"
              sx={{
                color: tenantColors.textMuted,
                fontSize: '0.75rem',
                fontStyle: 'italic'
              }}
            >
              End of results - {totalElements} orders loaded
            </Typography>
          ) : (
            <Typography
              variant="body2"
              sx={{
                color: tenantColors.textMuted,
                fontSize: '0.75rem'
              }}
            >
              Scroll down to load more orders
            </Typography>
          )}
        </Box>
      )}
    </Paper>
  );
};

export default RecentOrdersTable;
