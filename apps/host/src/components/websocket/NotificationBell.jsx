import React, { useEffect, useState } from 'react';
import {
  Badge,
  IconButton,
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

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const wsUrl = 'https://api.core.dev.tms.kainglobe.com/ws';
  useEffect(() => {
    try {
      websocketService.connect(wsUrl, () => {
        setLoading(false);

        websocketService.subscribe(
          '/topic/admin/factory-entered',
          (notification) => {
            setNotifications((prev) => [
              {
                id: `${notification.jobId}_${notification.orderId}`,
                title: `Job ${notification.jobId}, Order ${notification.orderId}`,
                message: notification.message,
                distance: notification.distanceInKm,
                createdAt: new Date(),
                isRead: false,
              },
              ...prev,
            ]);

            setNotificationCount((prev) => prev + 1);
          }
        );
      });
    } catch (e) {
      console.error(e);
      setError('Failed to connect to WebSocket');
      setLoading(false);
    }

    return () => {
      websocketService.unsubscribe('/topic/admin/factory-entered');
      // Do NOT disconnect globally unless this is the only WS user
      // websocketService.disconnect();
    };
  }, [wsUrl]);

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);

    // Mark all as read
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setNotificationCount(0);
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
        <Box sx={{ p: 2, borderBottom: '1px solid #ddd' }}>
          <Typography variant="subtitle1" fontWeight="bold">
            Notifications
          </Typography>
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
                sx={{
                  borderBottom: '1px solid #eee',
                  backgroundColor: n.isRead ? 'inherit' : '#f0f8ff',
                }}
              >
                <ListItemText
                  primary={`${n.title} — ${n.distance} km away`}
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
              </ListItem>
            ))
          )}
        </List>
      </Menu>
    </>
  );
};

export default NotificationBell;
