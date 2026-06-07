import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Badge,
  Button,
  IconButton,
  ListItemButton,
  Menu,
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

const DATE_HEADER_HEIGHT = 33;
const NOTIFICATION_ROW_HEIGHT = 62;
const VIRTUAL_OVERSCAN = 4;
const INFINITE_SCROLL_THRESHOLD = 120;

const NotificationBell = ({ userInfo }) => {
  const tenantColors = getTenantColors(userInfo?.tenantId);
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [hasMore, setHasMore] = useState(true);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const seenEventKeysRef = useRef(new Set());
  const handleIncomingNotificationRef = useRef(null);
  const lastUnreadCountRef = useRef(0);
  const scrollContainerRef = useRef(null);
  const loadingMoreRef = useRef(false);
  const pageRef = useRef(0);
  const shouldResetScrollRef = useRef(false);
  const scrollTopRef = useRef(0);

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
        if (append) {
          if (loadingMoreRef.current) {
            return;
          }
          loadingMoreRef.current = true;
          setLoadingMore(true);
        } else {
          setLoading(true);
        }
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
        setPage(pageNumber);
        pageRef.current = pageNumber;
      } catch (err) {
        console.error(err);
        setError('Failed to load notifications');
      } finally {
        if (append) {
          loadingMoreRef.current = false;
          setLoadingMore(false);
          setScrollTop(scrollTopRef.current);
        } else {
          setLoading(false);
        }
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

        if (anchorEl && pageRef.current === 0 && !loadingMoreRef.current) {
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
    pageRef.current = 0;
    shouldResetScrollRef.current = true;
    fetchNotifications(0, false);
    fetchUnreadCount();
  };

  const loadNextPage = useCallback(() => {
    if (loading || loadingMore || !hasMore) {
      return;
    }
    fetchNotifications(page + 1, true);
  }, [fetchNotifications, hasMore, loading, loadingMore, page]);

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

  const groupedNotifications = useMemo(
    () =>
      notifications.reduce((acc, n) => {
        const key = formatDateLabel(n.createdAt);
        if (!acc[key]) acc[key] = [];
        acc[key].push(n);
        return acc;
      }, {}),
    [notifications]
  );

  const virtualRows = useMemo(() => {
    const rows = [];
    Object.entries(groupedNotifications).forEach(([date, items]) => {
      rows.push({ type: 'header', id: `header-${date}`, date });
      items.forEach((notification) => {
        rows.push({ type: 'item', id: notification.id, notification });
      });
    });
    return rows;
  }, [groupedNotifications]);

  const rowMetrics = useMemo(() => {
    let offset = 0;
    return virtualRows.map((row) => {
      const height = row.type === 'header' ? DATE_HEADER_HEIGHT : NOTIFICATION_ROW_HEIGHT;
      const metric = { offset, height };
      offset += height;
      return metric;
    });
  }, [virtualRows]);

  const totalListHeight = rowMetrics.length
    ? rowMetrics[rowMetrics.length - 1].offset + rowMetrics[rowMetrics.length - 1].height
    : 0;

  const visibleRowRange = useMemo(() => {
    if (!virtualRows.length || viewportHeight === 0) {
      return { start: 0, end: virtualRows.length };
    }

    const currentScrollTop = scrollTopRef.current;
    const overscanPx = VIRTUAL_OVERSCAN * NOTIFICATION_ROW_HEIGHT;
    const visibleTop = Math.max(0, currentScrollTop - overscanPx);
    const visibleBottom = currentScrollTop + viewportHeight + overscanPx;

    let start = 0;
    for (let i = 0; i < rowMetrics.length; i += 1) {
      const { offset, height } = rowMetrics[i];
      if (offset + height > visibleTop) {
        start = i;
        break;
      }
    }

    let end = virtualRows.length;
    for (let i = start; i < rowMetrics.length; i += 1) {
      if (rowMetrics[i].offset >= visibleBottom) {
        end = i;
        break;
      }
    }

    return { start, end };
  }, [rowMetrics, scrollTop, viewportHeight, virtualRows.length]);

  useEffect(() => {
    if (!anchorEl) {
      return undefined;
    }

    if (shouldResetScrollRef.current && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
      scrollTopRef.current = 0;
      setScrollTop(0);
      shouldResetScrollRef.current = false;
    }

    const updateViewportHeight = () => {
      if (scrollContainerRef.current) {
        setViewportHeight(scrollContainerRef.current.clientHeight);
      }
    };

    updateViewportHeight();
    window.addEventListener('resize', updateViewportHeight);
    return () => window.removeEventListener('resize', updateViewportHeight);
  }, [anchorEl]);

  const handleScroll = (event) => {
    const target = event.currentTarget;
    const nextScrollTop = target.scrollTop;
    scrollTopRef.current = nextScrollTop;

    if (Math.abs(nextScrollTop - scrollTop) > 8) {
      setScrollTop(nextScrollTop);
    }

    const distanceFromBottom =
      target.scrollHeight - nextScrollTop - target.clientHeight;
    if (distanceFromBottom <= INFINITE_SCROLL_THRESHOLD) {
      loadNextPage();
    }
  };

  const renderNotificationItem = (n) => {
    const titleText = getNotificationTitlePreview(n);
    const messageParts = parseNotificationMessagePreviewParts(n);
    const messageColors = getNotificationMessageHighlightColors(n.isRead);
    const itemSx = getNotificationBellItemSx(n, tenantColors, n.isRead);

    return (
      <ListItem disablePadding sx={{ display: 'block', height: NOTIFICATION_ROW_HEIGHT }}>
        <ListItemButton
          onClick={() => handleNotificationSelect(n.id)}
          sx={{ ...itemSx, height: '100%', alignItems: 'flex-start' }}
        >
          <Box sx={{ flex: 1, minWidth: 0, pr: 1 }}>
            <Typography
              variant="body2"
              sx={{
                fontSize: '14px',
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
                  fontSize: '13px',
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
            sx={{
              flexShrink: 0,
              color: 'text.secondary',
              alignSelf: 'flex-start',
              pt: 0.25,
            }}
          >
            {formatTime(n.createdAt)}
          </Typography>
        </ListItemButton>
      </ListItem>
    );
  };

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
            gap: 1,
            flexShrink: 0,
          }}
        >
          
          <Typography variant="subtitle1" fontWeight="bold" noWrap>
            Notifications
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            <Button size="small" onClick={handleViewAll} sx={{ flexShrink: 0 }}>
                View all
              </Button>
            <Button
              size="small"
              onClick={handleMarkAllAsRead}
              disabled={notificationCount === 0 || loading}
              sx={{ flexShrink: 0 }}
            >
              Mark all as read
            </Button>
          </Box>
        </Box>

        <Box
          ref={scrollContainerRef}
          onScroll={handleScroll}
          sx={{
            flex: 1,
            overflowY: 'auto',
            minHeight: 0,
          }}
        >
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
            <Box
              sx={{
                height: totalListHeight + (loadingMore ? 40 : 0),
                position: 'relative',
              }}
            >
              {virtualRows.slice(visibleRowRange.start, visibleRowRange.end).map((row, index) => {
                const rowIndex = visibleRowRange.start + index;
                const { offset, height } = rowMetrics[rowIndex];

                return (
                  <Box
                    key={row.id}
                    sx={{
                      position: 'absolute',
                      top: offset,
                      left: 0,
                      right: 0,
                      height,
                    }}
                  >
                    {row.type === 'header' ? (
                      <Typography
                        variant="caption"
                        sx={{
                          px: 2,
                          py: 1,
                          display: 'block',
                          background: '#f5f5f5',
                          fontWeight: 600,
                          height: DATE_HEADER_HEIGHT,
                          boxSizing: 'border-box',
                        }}
                      >
                        {row.date}
                      </Typography>
                    ) : (
                      renderNotificationItem(row.notification)
                    )}
                  </Box>
                );
              })}
              {loadingMore && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: totalListHeight,
                    left: 0,
                    right: 0,
                    display: 'flex',
                    justifyContent: 'center',
                    py: 1.5,
                  }}
                >
                  <CircularProgress size={20} />
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Menu>
    </>
  );
};

export default NotificationBell;
