import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Badge,
  Button,
  IconButton,
  ListItemButton,
  Menu,
  List,
  ListItem,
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
  formatNotificationSummaryLine,
  getNotificationBellItemSx,
  getNotificationMessageHighlightColors,
  getNotificationTitlePreview,
  parseNotificationMessagePreviewParts,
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
  const lastUnreadCountRef = useRef(0);

  const POLL_MS = 10000;

  const adminWsUrl = getAdminWsUrl();
  const coreWsUrl = getCoreWsUrl();

  const fetchUnreadCount = useCallback(async () => {
    try {
      const count = await getUnreadNotificationCount();
      setNotificationCount(count);
      return count;
    } catch (err) {
      console.error('Failed to fetch unread notification count:', err);
      return null;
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
      const normalized = normalizeCoreNotification(payload);
      if (!normalized) {
        if (isFactoryExitPayload(payload)) {
          setNotificationCount((prev) => prev + 1);
          fetchUnreadCount();
        }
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
            title: formatNotificationSummaryLine({
              type: normalized.kind,
              title: normalized.title,
              message: normalized.message,
            }),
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
    [fetchUnreadCount]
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
    fetchUnreadCount().then((count) => {
      if (typeof count === 'number') {
        lastUnreadCountRef.current = count;
      }
    });
  }, [userInfo?.email, fetchNotifications, fetchUnreadCount]);

  useEffect(() => {
    const onRefresh = () => {
      fetchUnreadCount();
      fetchNotifications(0, false);
    };
    window.addEventListener('notifications:refresh', onRefresh);
    return () => window.removeEventListener('notifications:refresh', onRefresh);
  }, [fetchUnreadCount, fetchNotifications]);

  // REST fallback when WebSocket is down or misses a message.
  useEffect(() => {
    if (!userInfo?.email) return undefined;

    const syncFromApi = async () => {
      try {
        const count = await getUnreadNotificationCount();
        setNotificationCount(count);

        if (count > lastUnreadCountRef.current) {
          const res = await getAllNotifications({
            page: 0,
            size: pageSize,
            sort: 'createdAt,desc',
          });
          const data = res?.content || res?.data || [];
          const formatted = dedupeFactoryExitNotifications(
            data.map(formatPersistentNotification)
          );
          setNotifications((prev) => mergeNotificationLists(prev, formatted));
        }

        lastUnreadCountRef.current = count;

        if (anchorEl) {
          await fetchNotifications(0, false);
        }
      } catch (err) {
        console.warn('[NotificationBell] poll failed', err);
      }
    };

    syncFromApi();
    const intervalId = window.setInterval(syncFromApi, POLL_MS);
    return () => window.clearInterval(intervalId);
  }, [userInfo?.email, anchorEl, fetchUnreadCount, fetchNotifications, pageSize]);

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
            width: 440,
            height: 750,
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
                    const titleText = getNotificationTitlePreview(n);
                    const messageParts = parseNotificationMessagePreviewParts(n);
                    const messageColors = getNotificationMessageHighlightColors(n.isRead);
                    const itemSx = getNotificationBellItemSx(n, tenantColors, n.isRead);
                    return (
                    <ListItem key={n.id} disablePadding sx={{ display: 'block' }}>
                      <ListItemButton
                        onClick={() => handleNotificationSelect(n.id)}
                        sx={itemSx}
                      >
                        <Box sx={{ flex: 1, minWidth: 0, pr: 1 }}>
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: '13px',
                              fontWeight: n.isRead ? 600 : 800,
                              lineHeight: 1.35,
                              color: tenantColors.dark,
                            }}
                            noWrap
                          >
                            {titleText}
                          </Typography>
                          {messageParts?.text && (
                            <Typography
                              variant="body2"
                              sx={{
                                fontSize: '12px',
                                lineHeight: 1.35,
                                mt: 0.25,
                                color: n.isRead ? 'text.secondary' : 'text.primary',
                              }}
                              noWrap
                            >
                              {messageParts.vehiclePart ? (
                                <>
                                  <Box
                                    component="span"
                                    sx={{
                                      fontWeight: 700,
                                      color: messageColors.vehicle,
                                    }}
                                  >
                                    {messageParts.vehiclePart}
                                  </Box>
                                  {messageParts.actionPart && (
                                    <Box component="span" sx={{ fontWeight: 400 }}>
                                      {' '}
                                      {messageParts.actionPart}
                                    </Box>
                                  )}
                                  {messageParts.locationPart && (
                                    <Box
                                      component="span"
                                      sx={{
                                        fontWeight: 700,
                                        color: messageColors.location,
                                      }}
                                    >
                                      {' '}
                                      {messageParts.locationPart}
                                    </Box>
                                  )}
                                </>
                              ) : (
                                messageParts.text
                              )}
                            </Typography>
                          )}
                        </Box>
                        <Typography
                          variant="caption"
                          sx={{ flexShrink: 0, color: 'text.secondary', alignSelf: 'flex-start', pt: 0.25 }}
                        >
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
