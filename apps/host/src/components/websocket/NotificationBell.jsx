import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Chip,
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
import { getTenantColors } from '@tms/shared';
import {
  getNotificationLabel,
  getNotificationColors,
  getNotificationTypeChipSx,
} from '../notifications/notificationTheme';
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
  isAdminUser,
  isFactoryExitPayload,
  isPersistentNotificationPayload,
  mergeNotificationLists,
  normalizeCoreNotification,
  notificationBelongsToUser,
  notificationEventKey,
} from '../../utils/notificationWebSocketUtils';

const NotificationBell = ({ userInfo }) => {
  const tenantColors = getTenantColors(userInfo?.tenantId);
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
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
          append ? mergeNotificationLists(prev, formatted) : formatted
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
      let added = false;

      setNotifications((prev) => {
        if (prev.some((n) => n.id === formatted.id)) {
          return prev;
        }
        added = true;
        return [formatted, ...prev];
      });

      if (added && !formatted.isRead) {
        setNotificationCount((prev) => prev + 1);
        fetchUnreadCount();
      }
    },
    [fetchUnreadCount, userInfo]
  );

  const handleCoreArrivalNotification = useCallback(
    (payload) => {
      if (isAdminUser(userInfo) && isFactoryExitPayload(payload)) {
        setNotificationCount((prev) => prev + 1);
        fetchUnreadCount();
        return;
      }

      const normalized = normalizeCoreNotification(payload);
      if (!normalized) {
        return;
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
            ephemeral: true,
          },
          ...prev,
        ];
      });

      setNotificationCount((prev) => prev + 1);
      fetchUnreadCount();
    },
    [fetchUnreadCount, userInfo]
  );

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

  // Fallback when WebSocket is down or misses a message — keeps badge in sync.
  useEffect(() => {
    if (!userInfo?.email) return undefined;

    const poll = () => {
      fetchUnreadCount();
      if (anchorEl) {
        fetchNotifications(0, false);
      }
    };

    const intervalId = window.setInterval(poll, 30000);
    return () => window.clearInterval(intervalId);
  }, [userInfo?.email, anchorEl, fetchUnreadCount, fetchNotifications]);

  useEffect(() => {
    if (!userInfo?.email) return;

    const adminTopics = buildAdminNotificationTopics(userInfo);
    const coreTopics = buildCoreArrivalTopics(userInfo);

    const onNotification = (payload) => {
      handleIncomingNotificationRef.current?.(payload);
    };

    const connectAdmin = () => {
      adminWebsocketService.connect(adminWsUrl, () => {
        console.log('Admin WS connected, subscribing:', adminTopics);
        adminTopics.forEach((topic) => {
          adminWebsocketService.subscribe(topic, onNotification);
        });
      });
    };

    const connectCore = () => {
      websocketService.connect(coreWsUrl, () => {
        console.log('Core WS connected, subscribing:', coreTopics);
        coreTopics.forEach((topic) => {
          websocketService.subscribe(topic, onNotification);
        });
        setLoading(false);
      });
    };

    try {
      connectAdmin();
      connectCore();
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

  const isEphemeralNotificationId = (id) =>
    typeof id === 'string' &&
    (id.startsWith('arrival_') ||
      id.startsWith('branch_reached_') ||
      id.startsWith('factory_exit_'));

  const handleNotificationSelect = async (notificationId) => {
    const target = notifications.find((n) => n.id === notificationId);
    if (!target || target.isRead) {
      return;
    }

    if (isEphemeralNotificationId(notificationId)) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      );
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
      await fetchUnreadCount();
      await fetchNotifications(0, false);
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

  const handleViewAll = () => {
    handleClose();
    window.setActiveTab?.('Notifications');
  };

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

                  {items.map((n) => {
                    const { main } = getNotificationColors(n, tenantColors);
                    const displayTitle = n.title || getNotificationLabel(n);
                    return (
                    <ListItem key={n.id} disablePadding>
                      <ListItemButton
                        onClick={() => handleNotificationSelect(n.id)}
                        sx={{
                          backgroundColor: n.isRead ? 'inherit' : '#f0f8ff',
                          borderLeft: `3px solid ${main}`,
                          alignItems: 'flex-start',
                          py: 1,
                        }}
                      >
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                              <Chip
                                label={getNotificationLabel(n)}
                                size="small"
                                sx={getNotificationTypeChipSx(n, tenantColors)}
                              />
                              <Typography
                                variant="body2"
                                fontWeight={n.isRead ? 500 : 700}
                                fontSize="13px"
                              >
                                {displayTitle}
                              </Typography>
                              {n.message && n.message !== displayTitle && (
                                <Typography variant="caption" color="text.secondary">
                                  {n.message}
                                </Typography>
                              )}
                            </Box>
                          }
                          primaryTypographyProps={{ component: 'div' }}
                        />
                        <Typography variant="caption" sx={{ ml: 1, flexShrink: 0 }}>
                          {formatTime(n.createdAt)}
                        </Typography>
                      </ListItemButton>
                    </ListItem>
                    );
                  })}
                </Box>
              ))
            )}
          </List>
        </Box>

        <Box
          sx={{
            p: 1,
            borderTop: '1px solid #ddd',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          <Button size="small" onClick={handleViewAll}>
            View all
          </Button>
          {hasMore && (
            <Button size="small" onClick={handleLoadMore} disabled={loading}>
              Load More
            </Button>
          )}
        </Box>
      </Menu>
    </>
  );
};

export default NotificationBell;
