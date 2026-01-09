import React, { useState, useEffect } from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/MoreVert';
import NotificationsIcon from '@mui/icons-material/Notifications';
import ChatIcon from '@mui/icons-material/Chat';
import Badge from '@mui/material/Badge';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import UserProfile from '../main_content/UserProfile';
import HomeIcon from '@mui/icons-material/Home';
import LanguageSwitcher from '../LanguageSwitcher';
import { useTranslation } from 'react-i18next';
import Tooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import Notifications from '../main_content/Notifications';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import CircularProgress from '@mui/material/CircularProgress';
import { getTenantLogo } from '@tms/shared';
import { useTheme } from '@mui/material/styles';
import {
  getAllNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
} from '../../services/NotificationService';
import {
  getAllMessages,
  getUnreadMessageCount,
  markMessageAsRead,
} from '../../services/MessageService';
import { getTenantColors } from '@tms/shared';
import useFakeNotifications from '../../hooks/useFakeNotifications';
import useTopicSubscription from '../../hooks/useTopicSubscription';

const Topbar = ({ activeTab, user, logoutItem, isMobile }) => {
  const theme = useTheme();
  // const tempNotifications = useFakeNotifications(3000); // generate every 3 sec
  const temp_messages = useTopicSubscription(
    'https://api.core.dev.tms.kainglobe.com/ws'
  );
  console.log({ temp_messages });

  const tenantColors = getTenantColors(user?.tenantId);
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationAnchorEl, setNotificationAnchorEl] = useState(null);
  const [messageAnchorEl, setMessageAnchorEl] = useState(null);

  // State for notifications
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState(null);

  // State for messages
  const [messages, setMessages] = useState([]);
  const [messageCount, setMessageCount] = useState(0);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState(null);

  const { t } = useTranslation();

  // Fetch notifications and messages on component mount
  useEffect(() => {
    // Temporarily disabled API calls for debugging
    // fetchNotifications();
    // fetchMessages();
    // fetchNotificationCount();
    // fetchMessageCount();
  }, []);

  // Fetch notifications data
  const fetchNotifications = async () => {
    setNotificationsLoading(true);
    setNotificationsError(null);
    try {
      const response = await getAllNotifications({ limit: 5 });
      setNotifications(response.data || []);
    } catch (error) {
      setNotificationsError(error.message || 'Failed to fetch notifications');
      console.error('Error fetching notifications:', error);
    } finally {
      setNotificationsLoading(false);
    }
  };

  // Fetch messages data
  const fetchMessages = async () => {
    setMessagesLoading(true);
    setMessagesError(null);
    try {
      const response = await getAllMessages({ limit: 5 });
      setMessages(response.data || []);
    } catch (error) {
      setMessagesError(error.message || 'Failed to fetch messages');
      console.error('Error fetching messages:', error);
    } finally {
      setMessagesLoading(false);
    }
  };

  // Fetch notification count
  const fetchNotificationCount = async () => {
    try {
      const count = await getUnreadNotificationCount();
      setNotificationCount(count);
    } catch (error) {
      console.error('Error fetching notification count:', error);
      setNotificationCount(0);
    }
  };

  // Fetch message count
  const fetchMessageCount = async () => {
    try {
      const count = await getUnreadMessageCount();
      setMessageCount(count);
    } catch (error) {
      console.error('Error fetching message count:', error);
      setMessageCount(0);
    }
  };

  // Handle notification click
  const handleNotificationClick = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId);
      // Refresh notifications and count
      fetchNotifications();
      fetchNotificationCount();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Handle message click
  const handleMessageClick = async (messageId) => {
    try {
      await markMessageAsRead(messageId);
      // Refresh messages and count
      fetchMessages();
      fetchMessageCount();
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationOpen = (event) => {
    setNotificationAnchorEl(event.currentTarget);
    // Refresh notifications when menu opens
    // fetchNotifications();
    // fetchNotificationCount();
  };

  const handleNotificationClose = () => {
    setNotificationAnchorEl(null);
  };

  const handleMessageOpen = (event) => {
    setMessageAnchorEl(event.currentTarget);
    // Refresh messages when menu opens
    // fetchMessages();
    // fetchMessageCount();
  };

  const handleMessageClose = () => {
    setMessageAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logoutItem.onClick();
  };

  const handleSettings = () => {
    handleMenuClose();
    // Set the active tab to Settings
    if (window.setActiveTab) {
      window.setActiveTab('Settings');
    }
  };

  const handleProfile = () => {
    handleMenuClose();
    if (window.setActiveTab) {
      window.setActiveTab('Profile');
    }
  };

  // All users of same tenant get same logo regardless of role
  const selectedLogo = getTenantLogo(user?.tenantId);

  return (
    <AppBar
      position="fixed"
      sx={{
        backgroundColor:
          tenantColors.headerBackground || theme.palette.background.paper,
        color: tenantColors.textPrimary || theme.palette.text.primary,
        height: '64px',
        boxShadow: theme.shadows[1],
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Toolbar>
        {/* Logo */}
        <Box
          component="img"
          src={selectedLogo}
          alt="Logo"
          sx={{ height: '38px', width: '120px', marginRight: 2 }}
        />

        {/* Active Tab Name */}
        <Typography
          variant="h6"
          noWrap
          component="div"
          sx={{
            flexGrow: 1,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: tenantColors.textPrimary,
          }}
        >
          <HomeIcon sx={{ fontSize: '24px', color: tenantColors.primary }} />
          {activeTab}
        </Typography>

        {/* Icons */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            ml: 'auto',
          }}
        >
          {!isMobile && (
            <>
              {/* Hidden: Messages and Notifications Icons */}
              <Box>
                {/* <Tooltip title={t('messages')}>
                  <IconButton
                    sx={{ color: tenantColors.primary }}
                    onClick={handleMessageOpen}
                  >
                    <Badge badgeContent={messageCount} color="error">
                      <ChatIcon />
                    </Badge>
                  </IconButton>
                </Tooltip> */}
                {/* <Tooltip title={t('notifications')}>
                  <IconButton
                    sx={{ color: tenantColors.primary }}
                    onClick={handleNotificationOpen}
                  >
                    <Badge
                      badgeContent={tempNotifications.length}
                      color="error"
                    >
                      <NotificationsIcon />
                    </Badge>
                  </IconButton>
                </Tooltip> */}
              </Box>

              {/* User Profile */}
              <UserProfile user={user} />
            </>
          )}

          {/* Three Dots Menu */}
          <Tooltip title={t('menu')}>
            <IconButton
              sx={{ color: tenantColors.primary }}
              onClick={handleMenuOpen}
            >
              <MenuIcon />
            </IconButton>
          </Tooltip>

          {/* Dropdown Menu */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            PaperProps={{
              elevation: 3,
              sx: {
                minWidth: 200,
                backgroundColor:
                  tenantColors.headerBackground ||
                  theme.palette.background.paper,
                color: tenantColors.textPrimary || theme.palette.text.primary,
              },
            }}
          >
            <MenuItem onClick={handleProfile}>
              <ListItemIcon>
                <PersonIcon fontSize="small" />
              </ListItemIcon>
              {t('profile')}
            </MenuItem>
            <MenuItem onClick={handleSettings}>
              <ListItemIcon>
                <SettingsIcon fontSize="small" />
              </ListItemIcon>
              {t('settings')}
            </MenuItem>
            <Divider />
            <Box sx={{ p: 1 }}>
              <LanguageSwitcher />
            </Box>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              {t('logout')}
            </MenuItem>
          </Menu>

          {/* Notifications Menu */}
          <Menu
            anchorEl={notificationAnchorEl}
            open={Boolean(notificationAnchorEl)}
            onClose={handleNotificationClose}
            PaperProps={{
              elevation: 3,
              sx: {
                width: 350,
                maxHeight: 400,
                backgroundColor:
                  tenantColors.headerBackground ||
                  theme.palette.background.paper,
                color: tenantColors.textPrimary || theme.palette.text.primary,
              },
            }}
          >
            <Box
              sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}
            >
              <Typography variant="h6">{t('notifications')}</Typography>
            </Box>
            <List sx={{ p: 0 }}>
              {notificationsLoading ? (
                <ListItem sx={{ justifyContent: 'center', py: 3 }}>
                  <CircularProgress size={24} />
                </ListItem>
              ) : notificationsError ? (
                <ListItem sx={{ justifyContent: 'center', py: 3 }}>
                  <Typography variant="body2" color="error">
                    {notificationsError}
                  </Typography>
                </ListItem>
              ) : notifications.length === 0 ? (
                <ListItem sx={{ justifyContent: 'center', py: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    {t('no_notifications')}
                  </Typography>
                </ListItem>
              ) : (
                notifications.map((notification, index) => (
                  <ListItem
                    key={notification.id || index}
                    sx={{
                      borderBottom: `1px solid ${theme.palette.divider}`,
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: theme.palette.action.hover,
                      },
                    }}
                    onClick={() => handleNotificationClick(notification.id)}
                  >
                    <ListItemText
                      primary={notification.title || notification.message}
                      secondary={
                        notification.createdAt
                          ? new Date(notification.createdAt).toLocaleString()
                          : ''
                      }
                      primaryTypographyProps={{
                        fontSize: '0.875rem',
                        color: theme.palette.text.primary,
                        fontWeight: notification.isRead ? 'normal' : 'bold',
                      }}
                      secondaryTypographyProps={{
                        fontSize: '0.75rem',
                        color: theme.palette.text.secondary,
                      }}
                    />
                  </ListItem>
                ))
              )}
            </List>
          </Menu>

          {/* Messages Menu */}
          <Menu
            anchorEl={messageAnchorEl}
            open={Boolean(messageAnchorEl)}
            onClose={handleMessageClose}
            PaperProps={{
              elevation: 3,
              sx: {
                width: 350,
                maxHeight: 400,
                backgroundColor:
                  tenantColors.headerBackground ||
                  theme.palette.background.paper,
                color: tenantColors.textPrimary || theme.palette.text.primary,
              },
            }}
          >
            <Box
              sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}
            >
              <Typography variant="h6">{t('messages')}</Typography>
            </Box>
            <List sx={{ p: 0 }}>
              {messagesLoading ? (
                <ListItem sx={{ justifyContent: 'center', py: 3 }}>
                  <CircularProgress size={24} />
                </ListItem>
              ) : messagesError ? (
                <ListItem sx={{ justifyContent: 'center', py: 3 }}>
                  <Typography variant="body2" color="error">
                    {messagesError}
                  </Typography>
                </ListItem>
              ) : messages.length === 0 ? (
                <ListItem sx={{ justifyContent: 'center', py: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    {t('no_messages')}
                  </Typography>
                </ListItem>
              ) : (
                messages.map((message, index) => (
                  <ListItem
                    key={message.id || index}
                    sx={{
                      borderBottom: `1px solid ${theme.palette.divider}`,
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: theme.palette.action.hover,
                      },
                    }}
                    onClick={() => handleMessageClick(message.id)}
                  >
                    <ListItemText
                      primary={message.sender || message.from}
                      secondary={
                        <Box>
                          <Typography
                            variant="body2"
                            color={theme.palette.text.secondary}
                            sx={{
                              fontWeight: message.isRead ? 'normal' : 'bold',
                            }}
                          >
                            {message.content || message.message}
                          </Typography>
                          <Typography
                            variant="caption"
                            color={theme.palette.text.secondary}
                          >
                            {message.createdAt
                              ? new Date(message.createdAt).toLocaleString()
                              : message.time}
                          </Typography>
                        </Box>
                      }
                      primaryTypographyProps={{
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: theme.palette.text.primary,
                      }}
                    />
                  </ListItem>
                ))
              )}
            </List>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Topbar;
