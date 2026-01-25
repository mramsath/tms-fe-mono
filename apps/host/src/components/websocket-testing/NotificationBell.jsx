import React, { useState, useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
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

const NotificationBell = ({ wsUrl }) => {
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);

  const stompClientRef = useRef(null);

  // Connect to WebSocket
  const connect = () => {
    setLoading(true);

    if (stompClientRef.current && stompClientRef.current.connected) {
      stompClientRef.current.disconnect();
    }

    const socket = new SockJS(wsUrl);
    const stompClient = Stomp.over(socket);
    stompClientRef.current = stompClient;

    stompClient.connect(
      {},
      () => {
        console.log('✅ Connected to WebSocket');
        setLoading(false);

        stompClient.subscribe('/topic/arrival', (message) => {
          const notification = JSON.parse(message.body);

          setNotifications((prev) => [
            {
              id: notification.jobId + '_' + notification.orderId,
              title: `Job ${notification.jobId}, Order ${notification.orderId}`,
              message: notification.message,
              distance: notification.distanceInKm,
              createdAt: new Date(),
              isRead: false,
            },
            ...prev,
          ]);

          setNotificationCount((prev) => prev + 1);
        });
      },
      (err) => {
        console.error('❌ WebSocket connection error:', err);
        setError('Failed to connect to WebSocket');
        setLoading(false);
      }
    );
  };

  useEffect(() => {
    connect();

    return () => {
      if (stompClientRef.current && stompClientRef.current.connected) {
        stompClientRef.current.disconnect();
      }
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
            backgroundColor: 'background.paper',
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
