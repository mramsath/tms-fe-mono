import React, { useEffect, useState } from 'react';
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
import { websocketService } from '../../services/websocketService';
import {
  getAllNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '../../services/NotificationService';

const slugify = (text) => text?.toLowerCase().trim().replace(/\s+/g, '-');

const toProperCase = (text) =>
  text
    ?.toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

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
  const wsUrl = 'https://api.core.dev.tms.kainglobe.com/ws';

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await getAllNotifications({
        page: 0,
        size: 10,
        sort: 'createdAt,desc',
      });

      const data = res?.content || res?.data || [];

      const formatted = data.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        distance: '',
        createdAt: new Date(n.createdAt),
        isRead: n.read,
      }));

      setNotifications(formatted);
      setNotificationCount(formatted.filter((n) => !n.isRead).length);
    } catch (err) {
      console.error(err);
      setError('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const count = await getUnreadNotificationCount();
      setNotificationCount(count);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (userInfo?.email) {
      fetchNotifications();
      // fetchUnreadCount();
    }
  }, [userInfo?.email]);

  useEffect(() => {
    if (!userInfo.email) return;

    let topics = [];

    try {
      websocketService.connect(wsUrl, () => {
        setLoading(false);

        const branchNameRaw = userInfo?.branchName;

        if (branchNameRaw) {
          const arrivalBranchName = toProperCase(branchNameRaw); // 👈 Nugegoda
          const slug = slugify(branchNameRaw); // 👈 nugegoda

          topics = [
            `/topic/arrival/${arrivalBranchName}`,
            `/topic/${slug}/factory-entered`,
          ];
        } else {
          topics = ['/topic/admin/factory-entered'];
        }

        console.log('Subscribing to:', topics);

        topics.forEach((topic) => {
          websocketService.subscribe(topic, handleIncomingNotification);
        });
      });
    } catch (e) {
      console.error(e);
      setError('Failed to connect to WebSocket');
      setLoading(false);
    }

    return () => {
      topics.forEach((topic) => websocketService.unsubscribe(topic));
    };
  }, [wsUrl, userInfo?.branchName, userInfo?.email]);

  const handleIncomingNotification = (notification) => {
    let title = '';
    let message = '';
    let distance = '';

    if (notification.eventType === 'PRE_ARRIVAL') {
      if (notification.status === 'IN_PROGRESS') {
        title = `Job ${notification.jobId}`;
        message =
          notification.message ||
          `Arriving in ${notification.etaMinutes} minutes`;
        distance = notification.etaMinutes
          ? `${notification.etaMinutes} min`
          : '';

        if (typeof notification.etaMinutes === 'number') {
          setEtaInfo({
            jobId: notification.jobId,
            routeName: notification.routeName || '',
            etaMinutes: notification.etaMinutes,
            message: message,
          });
          setEtaDialogOpen(true);
        }
      } else if (notification.status === 'COMPLETED') {
        title = `Job ${notification.jobId}`;
        message = 'Vehicle has arrived at branch';
      }
    } else {
      // fallback (your old structure)
      title = `Job ${notification.jobId}, Order ${notification.orderId}`;
      message = notification.message;
      distance = notification.distanceInKm
        ? `${notification.distanceInKm} km`
        : '';
    }

    setNotifications((prev) => [
      {
        id: `${notification.jobId}_${Date.now()}`,
        title,
        message,
        distance,
        createdAt: new Date(),
        isRead: false,
      },
      ...prev,
    ]);

    setNotificationCount((prev) => prev + 1);
  };

  const handleNotificationSelect = async (notificationId) => {
    try {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      );
      setNotificationCount((prev) => Math.max(0, prev - 1));

      await markNotificationAsRead(notificationId);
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
    fetchNotifications();
  };

  const handleClose = () => setAnchorEl(null);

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
            maxHeight: 400,
            mt: 1.5,
            borderRadius: 2,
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
          }}
        >
          <Typography variant="subtitle1" fontWeight="bold">
            Notifications
          </Typography>
          <Button
            size="small"
            color="primary"
            onClick={handleMarkAllAsRead}
            disabled={notificationCount === 0 || loading}
          >
            Mark all as read
          </Button>
        </Box>

        <List sx={{ p: 0 }}>
          {loading ? (
            <ListItem sx={{ justifyContent: 'center', py: 3 }}>
              <CircularProgress size={24} />
            </ListItem>
          ) : error ? (
            <ListItem sx={{ justifyContent: 'center', py: 3 }}>
              <Typography variant="body2" color="error">
                {error}
              </Typography>
            </ListItem>
          ) : notifications.length === 0 ? (
            <ListItem sx={{ justifyContent: 'center', py: 3 }}>
              <Typography variant="body2" color="text.secondary">
                No notifications
              </Typography>
            </ListItem>
          ) : (
            notifications.map((n) => (
              <ListItem
                key={n.id}
                disablePadding
                sx={{ borderBottom: '1px solid #eee' }}
              >
                <ListItemButton
                  onClick={() => handleNotificationSelect(n.id)}
                  sx={{
                    width: '100%',
                    backgroundColor: n.isRead ? 'inherit' : '#f0f8ff',
                    textAlign: 'left',
                  }}
                >
                  <ListItemText
                    primary={`${n.title}${
                      n.distance ? ` — ${n.distance}` : ''
                    }`}
                    secondary={n.message}
                    primaryTypographyProps={{
                      fontWeight: n.isRead ? 'normal' : 'bold',
                    }}
                  />
                  <Typography
                    variant="caption"
                    sx={{ ml: 1, color: 'text.secondary' }}
                  >
                    {n.createdAt.toLocaleTimeString()}
                  </Typography>
                </ListItemButton>
              </ListItem>
            ))
          )}
        </List>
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
