import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  Alert,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import NotificationsIcon from '@mui/icons-material/Notifications';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import LastPageIcon from '@mui/icons-material/LastPage';
import MainContent from '../main_content/MainContent';
import {
  bulkDeleteNotifications,
  deleteNotification,
  getAllNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../../services/NotificationService';
import { getTenantColors, PageLoader } from '@tms/shared';
import {
  dedupeFactoryExitNotifications,
  formatPersistentNotification,
} from '../../utils/notificationWebSocketUtils';
import {
  formatNotificationSummaryLine,
  getNotificationLabel,
  getNotificationTypeChipSx,
} from '../notifications/notificationTheme';

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

const NotificationsPage = ({ userInfo }) => {
  const tenantColors = getTenantColors(userInfo?.tenantId);
  const [notifications, setNotifications] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const fetchPage = useCallback(async (pageNumber = 0, size = pageSize) => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAllNotifications({
        page: pageNumber,
        size,
        sort: 'createdAt,desc',
      });
      const data = res?.content || [];
      setNotifications(dedupeFactoryExitNotifications(data.map(formatPersistentNotification)));
      setTotalPages(res?.totalPages ?? 1);
      setTotalElements(res?.totalElements ?? data.length);
      setPage(pageNumber);
      setSelectedIds(new Set());
    } catch (err) {
      console.error(err);
      setError('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, [pageSize]);

  useEffect(() => {
    fetchPage(0, pageSize);
  }, [pageSize, fetchPage]);

  const allSelected =
    notifications.length > 0 && notifications.every((n) => selectedIds.has(n.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(notifications.map((n) => n.id)));
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleDeleteSelected = async () => {
    const ids = [...selectedIds].filter((id) => typeof id === 'number' || /^\d+$/.test(String(id)));
    if (!ids.length) return;

    if (!window.confirm(`Delete ${ids.length} notification(s)?`)) {
      return;
    }

    setBusy(true);
    try {
      await bulkDeleteNotifications(ids);
      window.dispatchEvent(new Event('notifications:refresh'));
      await fetchPage(page, pageSize);
    } catch (err) {
      console.error(err);
      setError('Failed to delete selected notifications');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteOne = async (id) => {
    if (!window.confirm('Delete this notification?')) {
      return;
    }
    setBusy(true);
    try {
      await deleteNotification(id);
      window.dispatchEvent(new Event('notifications:refresh'));
      await fetchPage(page, pageSize);
    } catch (err) {
      console.error(err);
      setError('Failed to delete notification');
    } finally {
      setBusy(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      window.dispatchEvent(new Event('notifications:refresh'));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    setBusy(true);
    try {
      await markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      window.dispatchEvent(new Event('notifications:refresh'));
    } catch (err) {
      console.error(err);
      setError('Failed to mark all as read');
    } finally {
      setBusy(false);
    }
  };

  const handlePageSizeChange = (event) => {
    setPageSize(Number(event.target.value));
    setPage(0);
  };

  const goToPage = (nextPage) => {
    const clamped = Math.max(0, Math.min(nextPage, Math.max(totalPages, 1) - 1));
    fetchPage(clamped, pageSize);
  };

  const formatDateTime = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleString();
  };

  const selectedCount = useMemo(() => selectedIds.size, [selectedIds]);
  const pageCount = Math.max(totalPages, 1);
  const rangeStart = totalElements === 0 ? 0 : page * pageSize + 1;
  const rangeEnd = Math.min((page + 1) * pageSize, totalElements);

  if (loading && notifications.length === 0) {
    return (
      <MainContent scrollable={false}>
        <PageLoader
          message="Loading notifications..."
          height="100%"
          variant="dotted-circle"
          size={56}
          color={tenantColors.primary}
          backgroundColor="transparent"
        />
      </MainContent>
    );
  }

  return (
    <MainContent scrollable={false}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          minHeight: 0,
          p: { xs: 1.5, sm: 2 },
          boxSizing: 'border-box',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
            mb: 1.5,
            flexShrink: 0,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <NotificationsIcon sx={{ color: tenantColors.primary }} />
            <Typography variant="h6" fontWeight={800}>
              All Notifications
            </Typography>
            <Chip size="small" label={`${totalElements} total`} />
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              size="small"
              variant="outlined"
              startIcon={loading ? <CircularProgress size={14} /> : <RefreshIcon />}
              onClick={() => fetchPage(page, pageSize)}
              disabled={loading || busy}
            >
              Refresh
            </Button>
            <Button size="small" variant="outlined" onClick={handleMarkAllRead} disabled={busy}>
              Mark all read
            </Button>
            <Button
              size="small"
              variant="contained"
              color="error"
              startIcon={<DeleteOutlineIcon />}
              onClick={handleDeleteSelected}
              disabled={busy || selectedCount === 0}
            >
              Delete selected ({selectedCount})
            </Button>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 1.5, flexShrink: 0 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Paper
          elevation={0}
          sx={{
            flex: 1,
            minHeight: 0,
            border: `1px solid ${tenantColors.borderLight || '#e0e0e0'}`,
            borderRadius: 2,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <TableContainer sx={{ flex: 1, minHeight: 0 }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={allSelected}
                      indeterminate={selectedCount > 0 && !allSelected}
                      onChange={toggleSelectAll}
                    />
                  </TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Summary</TableCell>
                  <TableCell>When</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {notifications.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">No notifications</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  notifications.map((n) => (
                    <TableRow
                      key={n.id}
                      hover
                      selected={selectedIds.has(n.id)}
                      sx={{
                        backgroundColor: n.isRead ? 'inherit' : '#f8fbff',
                      }}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selectedIds.has(n.id)}
                          onChange={() => toggleSelect(n.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getNotificationLabel(n)}
                          size="small"
                          sx={getNotificationTypeChipSx(n, tenantColors)}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={n.isRead ? 500 : 700}>
                          {formatNotificationSummaryLine(n)}
                        </Typography>
                      </TableCell>
                      <TableCell>{formatDateTime(n.createdAt)}</TableCell>
                      <TableCell align="right">
                        {!n.isRead && (
                          <Button size="small" onClick={() => handleMarkRead(n.id)}>
                            Read
                          </Button>
                        )}
                        <Tooltip title="Delete">
                          <IconButton size="small" color="error" onClick={() => handleDeleteOne(n.id)}>
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Box
            sx={{
              p: 1,
              borderTop: '1px solid #eee',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1,
              flexShrink: 0,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="caption" color="text.secondary">
                {totalElements === 0
                  ? 'No rows'
                  : `Showing ${rangeStart}–${rangeEnd} of ${totalElements}`}
              </Typography>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel id="notifications-page-size-label">Per page</InputLabel>
                <Select
                  labelId="notifications-page-size-label"
                  value={pageSize}
                  label="Per page"
                  onChange={handlePageSizeChange}
                  disabled={loading || busy}
                >
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <MenuItem key={size} value={size}>
                      {size}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Tooltip title="First page">
                <span>
                  <IconButton
                    size="small"
                    disabled={page <= 0 || loading || busy}
                    onClick={() => goToPage(0)}
                  >
                    <FirstPageIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
              <Button
                size="small"
                disabled={page <= 0 || loading || busy}
                onClick={() => goToPage(page - 1)}
              >
                Previous
              </Button>
              <Typography variant="caption" sx={{ px: 0.5, minWidth: 72, textAlign: 'center' }}>
                Page {page + 1} / {pageCount}
              </Typography>
              <Button
                size="small"
                disabled={page + 1 >= pageCount || loading || busy}
                onClick={() => goToPage(page + 1)}
              >
                Next
              </Button>
              <Tooltip title="Last page">
                <span>
                  <IconButton
                    size="small"
                    disabled={page + 1 >= pageCount || loading || busy}
                    onClick={() => goToPage(pageCount - 1)}
                  >
                    <LastPageIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Box>
          </Box>
        </Paper>
      </Box>
    </MainContent>
  );
};

export default NotificationsPage;
