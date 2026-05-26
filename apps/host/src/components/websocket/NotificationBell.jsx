import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  ListItemButton,
  Menu,
  List,
  ListItem,
  ListItemText,
  Typography,
  CircularProgress,
  Box,
  Tooltip,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import {
  websocketService,
  adminWebsocketService,
} from '../../services/websocketService';
import {
  getAllNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '../../services/NotificationService';
import {
  buildAdminNotificationTopics,
  buildCoreArrivalTopics,
  dedupeFactoryExitNotifications,
  formatPersistentNotification,
  getAdminWsUrl,
  getCoreWsUrl,
  isPersistentNotificationPayload,
  normalizeCoreNotification,
  notificationBelongsToUser,
  notificationEventKey,
} from '../../utils/notificationWebSocketUtils';

const NotificationBell = ({ userInfo }) => {
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [etaDialogOpen, setEtaDialogOpen] = useState(false);
  const [etaInfo, setEtaInfo] = useState({
    jobId: '',
    routeName: '',
    etaMinutes: null,
    message: '',
  });
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [hasMore, setHasMore] = useState(true);
  const seenEventKeysRef = useRef(new Set());
  const handleIncomingNotificationRef = useRef(null);

  const adminWsUrl = getAdminWsUrl();
  const coreWsUrl = getCoreWsUrl();

  const fetchUnreadCount = useCallback(async () => {
    try {
      const count = await getUnreadNotificationCount();
      setNotificationCount(count);
    } catch (err) {
      console.error('Failed to fetch unread notification count:', err);
    }
  }, []);

  const fetchNotifications = useCallback(
    async (pageNumber = 0, append = false) => {
      try {
        setLoading(true);
        setError(null);

        const res = await getAllNotifications({
          page: pageNumber,
          size: pageSize,
          sort: 'createdAt,desc',
        });

        const data = res?.content || res?.data || [];
        const formatted = dedupeFactoryExitNotifications(
          data.map(formatPersistentNotification)
        );

        setNotifications((prev) =>
          append ? [...prev, ...dedupeFactoryExitNotifications([...prev, ...formatted])] : formatted
        );
        setHasMore(data.length === pageSize);
      } catch (err) {
        console.error(err);
        setError('Failed to load notifications');
      } finally {
        setLoading(false);
      }
    },
    [pageSize]
  );

  const handlePersistentNotification = useCallback(
    (payload) => {
      if (!notificationBelongsToUser(payload, userInfo)) {
        return;
      }
      const formatted = formatPersistentNotification(payload);

      setNotifications((prev) => {
        if (prev.some((n) => n.id === formatted.id)) {
          return prev;
        }
        return [formatted, ...prev];
      });

      fetchUnreadCount();
    },
    [fetchUnreadCount, userInfo]
  );

  const handleCoreArrivalNotification = useCallback((payload) => {
    const normalized = normalizeCoreNotification(payload);
    if (!normalized) {
      return;
    }

    if (normalized.showEtaDialog) {
      setEtaInfo({
        jobId: normalized.jobId,
        routeName: normalized.routeName || '',
        etaMinutes: normalized.etaMinutes,
        message: normalized.message,
      });
      setEtaDialogOpen(true);
    }

    setNotifications((prev) => {
      if (prev.some((n) => n.id === normalized.ephemeralId)) {
        return prev;
      }
      return [
        {
          id: normalized.ephemeralId,
          type: normalized.kind,
          title: normalized.title,
          message: normalized.message,
          createdAt: new Date(),
          isRead: false,
        },
        ...prev,
      ];
    });

    setNotificationCount((prev) => prev + 1);
    getUnreadNotificationCount()
      .then((count) => setNotificationCount((prev) => Math.max(prev, count)))
      .catch(() => {});
  }, []);

  const handleIncomingNotification = useCallback(
    (payload) => {
      const eventKey = notificationEventKey(payload);
      if (eventKey) {
        if (seenEventKeysRef.current.has(eventKey)) {
          return;
        }
        seenEventKeysRef.current.add(eventKey);
        if (seenEventKeysRef.current.size > 500) {
          seenEventKeysRef.current.clear();
          seenEventKeysRef.current.add(eventKey);
        }
      }

      if (isPersistentNotificationPayload(payload)) {
        handlePersistentNotification(payload);
        return;
      }
      handleCoreArrivalNotification(payload);
    },
    [handlePersistentNotification, handleCoreArrivalNotification]
  );

  handleIncomingNotificationRef.current = handleIncomingNotification;

  const rolesKey = userInfo?.roles?.join('|') ?? '';

  useEffect(() => {
    if (!userInfo?.email) return;

    setPage(0);
    fetchNotifications(0, false);
    fetchUnreadCount();
  }, [userInfo?.email, fetchNotifications, fetchUnreadCount]);

  useEffect(() => {
    const onRefresh = () => {
      fetchUnreadCount();
      fetchNotifications(0, false);
    };
    window.addEventListener('notifications:refresh', onRefresh);
    return () => window.removeEventListener('notifications:refresh', onRefresh);
  }, [fetchUnreadCount, fetchNotifications]);

  useEffect(() => {
    if (!userInfo?.email) return;

    const adminTopics = buildAdminNotificationTopics(userInfo);
    const coreTopics = buildCoreArrivalTopics(userInfo);

    const onNotification = (payload) => {
      handleIncomingNotificationRef.current?.(payload);
    };

    try {
      adminWebsocketService.connect(adminWsUrl, () => {
        console.log('Admin WS connected, subscribing:', adminTopics);
        adminTopics.forEach((topic) => {
          adminWebsocketService.subscribe(topic, onNotification);
        });
      });

      websocketService.connect(coreWsUrl, () => {
        console.log('Core WS connected, subscribing:', coreTopics);
        coreTopics.forEach((topic) => {
          websocketService.subscribe(topic, onNotification);
        });
        setLoading(false);
      });
    } catch (e) {
      console.error(e);
      setError('Failed to connect to WebSocket');
      setLoading(false);
    }

    return () => {
      adminTopics.forEach((topic) => adminWebsocketService.unsubscribe(topic));
      coreTopics.forEach((topic) => websocketService.unsubscribe(topic));
    };
  }, [
    adminWsUrl,
    coreWsUrl,
    userInfo?.email,
    rolesKey,
    userInfo?.branchId,
    userInfo?.branchName,
    userInfo?.tenantId,
  ]);

  const handleNotificationSelect = async (notificationId) => {
    if (
      typeof notificationId === 'string' &&
      (notificationId.startsWith('arrival_') ||
        notificationId.startsWith('pre_arrival_') ||
        notificationId.startsWith('branch_reached_') ||
        notificationId.startsWith('factory_exit_'))
    ) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      );
      setNotificationCount((prev) => Math.max(0, prev - 1));
      return;
    }

    try {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      );
      setNotificationCount((prev) => Math.max(0, prev - 1));
      await markNotificationAsRead(notificationId);
      await fetchUnreadCount();
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    setLoading(true);
    try {
      await markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setNotificationCount(0);
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      setError('Failed to mark all notifications as read');
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
    setPage(0);
    fetchNotifications(0, false);
    fetchUnreadCount();
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchNotifications(nextPage, true);
  };

  const handleClose = () => setAnchorEl(null);

  const formatDateLabel = (date) => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const isSameDay = (d1, d2) => d1.toDateString() === d2.toDateString();

    if (isSameDay(date, today)) return 'Today';
    if (isSameDay(date, yesterday)) return 'Yesterday';

    return date.toLocaleDateString();
  };

  const formatTime = (date) =>
    date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

  const groupedNotifications = notifications.reduce((acc, n) => {
    const key = formatDateLabel(n.createdAt);
    if (!acc[key]) acc[key] = [];
    acc[key].push(n);
    return acc;
  }, {});

  return (
    <>
      <Tooltip title="Notifications">
        <IconButton onClick={handleOpen} color="inherit">
          <Badge badgeContent={notificationCount} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          elevation: 4,
          sx: {
            width: 350,
            height: 400,
            mt: 1.5,
            borderRadius: 2,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          },
        }}
        MenuListProps={{
          disablePadding: true,
          sx: {
            p: 0,
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
          },
        }}
      >
        <Box
          sx={{
            p: 2,
            borderBottom: '1px solid #ddd',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <Typography variant="subtitle1" fontWeight="bold">
            Notifications
          </Typography>
          <Button
            size="small"
            onClick={handleMarkAllAsRead}
            disabled={notificationCount === 0 || loading}
          >
            Mark all as read
          </Button>
        </Box>

        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            minHeight: 0,
          }}
        >
          <List sx={{ p: 0 }}>
            {loading && notifications.length === 0 ? (
              <ListItem sx={{ justifyContent: 'center', py: 3 }}>
                <CircularProgress size={24} />
              </ListItem>
            ) : error ? (
              <ListItem sx={{ justifyContent: 'center', py: 3 }}>
                <Typography color="error">{error}</Typography>
              </ListItem>
            ) : notifications.length === 0 ? (
              <ListItem sx={{ justifyContent: 'center', py: 3 }}>
                <Typography color="text.secondary">No notifications</Typography>
              </ListItem>
            ) : (
              Object.entries(groupedNotifications).map(([date, items]) => (
                <Box key={date}>
                  <Typography
                    variant="caption"
                    sx={{
                      px: 2,
                      py: 1,
                      display: 'block',
                      background: '#f5f5f5',
                      fontWeight: 600,
                    }}
                  >
                    {date}
                  </Typography>

                  {items.map((n) => (
                    <ListItem key={n.id} disablePadding>
                      <ListItemButton
                        onClick={() => handleNotificationSelect(n.id)}
                        sx={{
                          backgroundColor: n.isRead ? 'inherit' : '#f0f8ff',
                        }}
                      >
                        <ListItemText
                          primary={n.message}
                          // secondary={n.message}
                          primaryTypographyProps={{
                            fontWeight: n.isRead ? 'normal' : 'bold',
                            fontSize: '13px',
                          }}
                        />
                        <Typography variant="caption" sx={{ ml: 1 }}>
                          {formatTime(n.createdAt)}
                        </Typography>
                      </ListItemButton>
                    </ListItem>
                  ))}
                </Box>
              ))
            )}
          </List>
        </Box>

        {hasMore && (
          <Box
            sx={{
              p: 1,
              borderTop: '1px solid #ddd',
              textAlign: 'center',
              flexShrink: 0,
            }}
          >
            <Button size="small" onClick={handleLoadMore} disabled={loading}>
              Load More
            </Button>
          </Box>
        )}
      </Menu>

      <Dialog
        open={etaDialogOpen}
        onClose={() => setEtaDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Vehicle arrival update</DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            {etaInfo.routeName
              ? `${etaInfo.routeName} route vehicle is arriving in ${etaInfo.etaMinutes} minutes.`
              : `Vehicle is arriving in ${etaInfo.etaMinutes} minutes.`}
          </Typography>
          {etaInfo.message ? (
            <Typography variant="body2" color="text.secondary">
              {etaInfo.message}
            </Typography>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEtaDialogOpen(false)} variant="contained">
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default NotificationBell;
