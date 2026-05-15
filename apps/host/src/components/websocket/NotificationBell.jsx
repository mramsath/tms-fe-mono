import React, { useCallback, useEffect, useState } from 'react';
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
  buildPreArrivalTitle,
  getAdminWsUrl,
  getCoreWsUrl,
  isPersistentNotificationPayload,
  isPreArrivalPayload,
} from '../../utils/notificationWebSocketUtils';

const formatPersistentNotification = (n) => ({
  id: n.id,
  title: n.title,
  message: n.message,
  createdAt: n.createdAt ? new Date(n.createdAt) : new Date(),
  isRead: n.read ?? n.isRead ?? false,
});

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
        const formatted = data.map(formatPersistentNotification);

        setNotifications((prev) =>
          append ? [...prev, ...formatted] : formatted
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
      const formatted = formatPersistentNotification(payload);

      setNotifications((prev) => {
        if (prev.some((n) => n.id === formatted.id)) {
          return prev;
        }
        return [formatted, ...prev];
      });

      fetchUnreadCount();
    },
    [fetchUnreadCount]
  );

  const handleCoreArrivalNotification = useCallback(
    (notification) => {
      let title = '';
      let message = '';

      if (isPreArrivalPayload(notification)) {
        if (notification.status === 'IN_PROGRESS') {
          title = buildPreArrivalTitle(notification.etaMinutes);
          message =
            notification.message ||
            `Arriving in ${notification.etaMinutes} minutes`;

          if (typeof notification.etaMinutes === 'number') {
            setEtaInfo({
              jobId: notification.jobId,
              routeName: notification.routeName || '',
              etaMinutes: notification.etaMinutes,
              message,
            });
            setEtaDialogOpen(true);
          }
        } else if (notification.status === 'COMPLETED') {
          title = `Job ${notification.jobId}`;
          message = 'Vehicle has arrived at branch';
        }
      } else {
        title = `Job ${notification.jobId}, Order ${notification.orderId}`;
        message = notification.message;
        if (notification.distanceInKm) {
          message = `${message} (${notification.distanceInKm} km)`;
        }
      }

      const ephemeralId = isPreArrivalPayload(notification)
        ? `pre_arrival_${notification.jobId}_${notification.etaMinutes}`
        : `arrival_${notification.jobId}_${notification.orderId ?? 'na'}`;

      setNotifications((prev) => {
        if (prev.some((n) => n.id === ephemeralId)) {
          return prev;
        }
        return [
          {
            id: ephemeralId,
            title,
            message,
            createdAt: new Date(),
            isRead: false,
          },
          ...prev,
        ];
      });

      // Core WS fires before admin feign persists PRE_ARRIVAL — bump immediately, then reconcile
      setNotificationCount((prev) => prev + 1);
      getUnreadNotificationCount()
        .then((count) =>
          setNotificationCount((prev) => Math.max(prev, count))
        )
        .catch(() => {});
    },
    []
  );

  const handleIncomingNotification = useCallback(
    (payload) => {
      if (isPersistentNotificationPayload(payload)) {
        handlePersistentNotification(payload);
        return;
      }
      if (
        isPreArrivalPayload(payload) ||
        payload?.jobId != null ||
        payload?.orderId != null
      ) {
        handleCoreArrivalNotification(payload);
      }
    },
    [handlePersistentNotification, handleCoreArrivalNotification]
  );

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

    try {
      adminWebsocketService.connect(adminWsUrl, () => {
        console.log('Admin WS connected, subscribing:', adminTopics);
        adminTopics.forEach((topic) => {
          adminWebsocketService.subscribe(topic, handleIncomingNotification);
        });
      });

      websocketService.connect(coreWsUrl, () => {
        console.log('Core WS connected, subscribing:', coreTopics);
        coreTopics.forEach((topic) => {
          websocketService.subscribe(topic, handleIncomingNotification);
        });
        setLoading(false);
      });
    } catch (e) {
      console.error(e);
      setError('Failed to connect to WebSocket');
      setLoading(false);
    }

    return () => {
      adminTopics.forEach((topic) =>
        adminWebsocketService.unsubscribe(topic)
      );
      coreTopics.forEach((topic) => websocketService.unsubscribe(topic));
    };
  }, [
    adminWsUrl,
    coreWsUrl,
    userInfo?.email,
    userInfo?.branchId,
    userInfo?.branchName,
    userInfo?.tenantId,
    handleIncomingNotification,
  ]);

  const handleNotificationSelect = async (notificationId) => {
    if (typeof notificationId === 'string' && notificationId.startsWith('arrival_')) {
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
                          primary={n.title}
                          secondary={n.message}
                          primaryTypographyProps={{
                            fontWeight: n.isRead ? 'normal' : 'bold',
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
