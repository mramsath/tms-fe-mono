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
import { getTenantLogo, getTenantColors, getMenuTabDisplayLabel } from '@tms/shared';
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
import MiscellaneousServicesOutlinedIcon from '@mui/icons-material/MiscellaneousServicesOutlined';
import PeopleIcon from '@mui/icons-material/Groups';
import SpaceDashboardOutlinedIcon from '@mui/icons-material/SpaceDashboardOutlined';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import SensorsIcon from '@mui/icons-material/Sensors';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import GpsFixedOutlinedIcon from '@mui/icons-material/GpsFixedOutlined';
import Groups3Icon from '@mui/icons-material/Groups3';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import CategoryIcon from '@mui/icons-material/Category';
import InventoryIcon from '@mui/icons-material/Inventory';
import AltRouteIcon from '@mui/icons-material/AltRoute';
import InsertInvitationOutlinedIcon from '@mui/icons-material/InsertInvitationOutlined';
import EditCalendarOutlined from '@mui/icons-material/EditCalendarOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import AirlineSeatReclineExtraOutlinedIcon from '@mui/icons-material/AirlineSeatReclineExtraOutlined';
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize';
import NotificationBell from '../websocket/NotificationBell';

const Topbar = ({ activeTab, user, logoutItem, isMobile, userInfo }) => {
  const theme = useTheme();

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

  const tabIcon = (() => {
    switch (activeTab) {
      case 'Settings':
        return (
          <SettingsIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Profile':
        return (
          <PersonIcon sx={{ fontSize: '24px', color: tenantColors.primary }} />
        );
      case 'Dashboard':
        return (
          <SpaceDashboardOutlinedIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Vehicle Tracking':
        return (
          <MyLocationIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Vehicle Monitoring':
        return (
          <SensorsIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Vehicles':
        return (
          <LocalShippingOutlinedIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Unassigned Branches':
      case 'Vehicle Allocations':
      case 'Driver Allocation':
      case 'unassigned-branches':
      case 'unassigned-vehicles':
      case 'unassigned-drivers':
        return (
          <WarningAmberRoundedIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Wialon Geofences':
      case 'Branch Geofences':
      case 'branch-geofences':
        return (
          <GpsFixedOutlinedIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Drivers':
        return (
          <AirlineSeatReclineExtraOutlinedIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Transport Orders':
        return (
          <InsertInvitationOutlinedIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Transport Jobs':
        return (
          <EditCalendarOutlined
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Job Tracking':
        return (
          <EventAvailableOutlinedIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Warehouses':
        return (
          <WarehouseIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Tenant':
        return (
          <Groups3Icon sx={{ fontSize: '24px', color: tenantColors.primary }} />
        );
      case 'Categories':
        return (
          <CategoryIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Items':
        return (
          <DashboardCustomizeIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Routes':
        return (
          <AltRouteIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );

      case 'Packages':
        return (
          <InventoryIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Users':
        return (
          <Groups3Icon sx={{ fontSize: '24px', color: tenantColors.primary }} />
        );
      case 'Business Types':
        return (
          <CategoryIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'UI Types':
        return (
          <CategoryIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'UI Components':
        return (
          <CategoryIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Customers':
        return (
          <AccountTreeOutlinedIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Customer Branches':
        return (
          <AccountTreeOutlinedIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Branches':
        return (
          <AccountTreeOutlinedIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Entities':
        return (
          <MiscellaneousServicesOutlinedIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      case 'Setup':
        return (
          <SettingsIcon
            sx={{ fontSize: '24px', color: tenantColors.primary }}
          />
        );
      default:
        return (
          <HomeIcon sx={{ fontSize: '24px', color: tenantColors.primary }} />
        );
    }
  })();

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
          sx={{
            height: '38px',
            width: '120px',
            marginRight: 5,
            borderRadius: '5px',
          }}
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
          {tabIcon}
          {getMenuTabDisplayLabel(activeTab)}
        </Typography>

        {/* Icons */}
        {/* Right Section: User Actions */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 1, md: 2 },
            ml: 'auto',
          }}
        >
          {/* Hidden: Messages and Notifications (Preserved hidden state) */}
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
            </Tooltip>
            <Tooltip title={t('notifications')}>
              <IconButton
                sx={{ color: tenantColors.primary }}
                onClick={handleNotificationOpen}
              >
                <Badge badgeContent={notificationCount} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
            </Tooltip> */}
            <NotificationBell userInfo={userInfo} />
          </Box>

          {/* User Menu Trigger Button */}
          <Tooltip title={t('Account Settings')}>
            <IconButton
              onClick={handleMenuOpen}
              disableRipple
              sx={{
                p: 0,
                width: isMobile ? 40 : 'auto',
                height: isMobile ? 40 : 'auto',
                borderRadius: isMobile ? '50%' : '24px',
                border: `1px solid ${theme.palette.divider}`,
                padding: isMobile ? 0 : '4px 12px 4px 4px',
                backgroundColor: 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                transition: 'all 0.2s ease',
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                  borderColor: tenantColors.primary,
                  boxShadow: `0 0 0 2px ${tenantColors.primary}20`,
                },
              }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: tenantColors.primary,
                  color: tenantColors.cardBackground || '#fff',
                  fontSize: '0.875rem',
                  fontWeight: 'bold',
                }}
                src={user?.profilePicture}
                alt={user?.firstName}
              >
                {user?.firstName ? (
                  user.firstName.charAt(0).toUpperCase()
                ) : (
                  <PersonIcon fontSize="small" />
                )}
              </Avatar>

              {/* Desktop: Show Name and Role */}
              {!isMobile && (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    ml: 0.5,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      color: tenantColors.textPrimary,
                      lineHeight: 1.2,
                    }}
                  >
                    {user?.firstName && user?.lastName ? (
                      `${user.firstName} ${user.lastName}`
                    ) : user?.name === 'Loading...' ? (
                      <CircularProgress size="small" />
                    ) : (
                      user?.name || t('user')
                    )}
                  </Typography>
                  {(user?.role?.name || user?.role) && (
                    <Typography
                      variant="caption"
                      sx={{
                        color: theme.palette.text.secondary,
                        lineHeight: 1,
                        mt: 0.3,
                      }}
                    >
                      {user?.role?.name || user?.role}
                    </Typography>
                  )}
                </Box>
              )}
            </IconButton>
          </Tooltip>

          {/* Main Dropdown Menu */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            onClick={handleMenuClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{
              elevation: 4,
              sx: {
                minWidth: 240,
                mt: 1.5,
                borderRadius: 2,
                overflow: 'visible',
                backgroundColor:
                  tenantColors.headerBackground ||
                  theme.palette.background.paper,
                color: tenantColors.textPrimary || theme.palette.text.primary,
                '&:before': {
                  content: '""',
                  display: 'block',
                  position: 'absolute',
                  top: 0,
                  right: 20,
                  width: 10,
                  height: 10,
                  bgcolor:
                    tenantColors.headerBackground ||
                    theme.palette.background.paper,
                  transform: 'translateY(-50%) rotate(45deg)',
                  zIndex: 0,
                },
              },
            }}
          >
            {/* Mobile: User Info Header */}
            {isMobile && (
              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <Avatar
                  sx={{
                    width: 40,
                    height: 40,
                    bgcolor: tenantColors.primary,
                    color: '#fff',
                  }}
                  src={user?.profilePicture}
                >
                  {user?.firstName ? (
                    user.firstName.charAt(0).toUpperCase()
                  ) : (
                    <PersonIcon />
                  )}
                </Avatar>
                <Box sx={{ overflow: 'hidden' }}>
                  <Typography
                    variant="subtitle2"
                    noWrap
                    sx={{ fontWeight: 600 }}
                  >
                    {user?.firstName} {user?.lastName}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    noWrap
                    display="block"
                  >
                    {user?.email}
                  </Typography>
                </Box>
              </Box>
            )}
            {isMobile && <Divider />}

            <MenuItem
              onClick={handleProfile}
              sx={{ py: 1.5, borderRadius: 1, mx: 1 }}
            >
              <ListItemIcon>
                <PersonIcon
                  fontSize="small"
                  sx={{ color: tenantColors.primary }}
                />
              </ListItemIcon>
              <ListItemText primary={t('profile')} />
            </MenuItem>

            <MenuItem
              onClick={handleSettings}
              sx={{ py: 1.5, borderRadius: 1, mx: 1 }}
            >
              <ListItemIcon>
                <SettingsIcon
                  fontSize="small"
                  sx={{ color: tenantColors.primary }}
                />
              </ListItemIcon>
              <ListItemText primary={t('settings')} />
            </MenuItem>

            <Divider sx={{ my: 1 }} />

            <Box sx={{ px: 2, py: 1 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mb: 1, display: 'block', fontWeight: 600 }}
              >
                {t('language')}
              </Typography>
              <LanguageSwitcher />
            </Box>

            <Divider sx={{ my: 1 }} />

            <MenuItem
              onClick={handleLogout}
              sx={{
                py: 1.5,
                borderRadius: 1,
                mx: 1,
                color: theme.palette.error.main,
                '&:hover': { backgroundColor: theme.palette.error.main + '10' },
              }}
            >
              <ListItemIcon>
                <LogoutIcon fontSize="small" color="error" />
              </ListItemIcon>
              <ListItemText primary={t('logout')} />
            </MenuItem>
          </Menu>

          {/* Notifications Menu */}
          <Menu
            anchorEl={notificationAnchorEl}
            open={Boolean(notificationAnchorEl)}
            onClose={handleNotificationClose}
            PaperProps={{
              elevation: 4,
              sx: {
                width: 350,
                maxHeight: 400,
                mt: 1.5,
                borderRadius: 2,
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
              <Typography variant="subtitle1" fontWeight="bold">
                {t('notifications')}
              </Typography>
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
                      transition: 'background-color 0.2s',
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
              elevation: 4,
              sx: {
                width: 350,
                maxHeight: 400,
                mt: 1.5,
                borderRadius: 2,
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
              <Typography variant="subtitle1" fontWeight="bold">
                {t('messages')}
              </Typography>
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
                      transition: 'background-color 0.2s',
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
