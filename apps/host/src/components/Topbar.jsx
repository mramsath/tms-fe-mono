import React, { useState } from 'react';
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
import UserProfile from './main_content/UserProfile';
import HomeIcon from '@mui/icons-material/Home';
import LanguageSwitcher from './LanguageSwitcher';
import { useTranslation } from 'react-i18next';
import Tooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import Notifications from './main_content/Notifications';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import { logo } from '@tms/shared';
import { useTheme } from '@mui/material/styles';

const Topbar = ({ activeTab, user, logoutItem, isMobile }) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationAnchorEl, setNotificationAnchorEl] = useState(null);
  const [messageAnchorEl, setMessageAnchorEl] = useState(null);
  const [notificationCount, setNotificationCount] = useState(3);
  const [messageCount, setMessageCount] = useState(2);

  const { t } = useTranslation();

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationOpen = (event) => {
    setNotificationAnchorEl(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setNotificationAnchorEl(null);
  };

  const handleMessageOpen = (event) => {
    setMessageAnchorEl(event.currentTarget);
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

  // Sample notifications data
  const notifications = [
    'New transport order #TO-2023-042 created',
    'Vehicle VH-001 is due for maintenance',
    'Driver John Doe completed delivery #TO-2023-038',
    'Route optimization completed for 5 pending orders',
  ];

  // Sample messages data
  const messages = [
    {
      sender: 'John Doe',
      message: 'Order #TO-2023-042 has been assigned to you',
      time: '2 mins ago',
    },
    {
      sender: 'Sarah Smith',
      message: 'Please update the delivery status for order #TO-2023-041',
      time: '15 mins ago',
    },
    {
      sender: 'Mike Johnson',
      message: 'New route optimization available for your next delivery',
      time: '1 hour ago',
    },
  ];

  return (
    <AppBar
      position="fixed"
      sx={{
        backgroundColor: theme.palette.background.paper,
        color: theme.palette.text.primary,
        height: '64px',
        boxShadow: theme.shadows[1],
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Toolbar>
        {/* Logo */}
        <Box
          component="img"
          src={logo}
          alt="Logo"
          sx={{ height: '46px', width: '121.83px', marginRight: 2 }}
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
            color: '#1e3a8a',
          }}
        >
          <HomeIcon sx={{ fontSize: '24px' }} />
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
              {/* Messages Icon with Badge */}
              <Tooltip title={t('messages')}>
                <IconButton
                  sx={{ color: '#1e3a8a' }}
                  onClick={handleMessageOpen}
                >
                  <Badge badgeContent={messageCount} color="error">
                    <ChatIcon />
                  </Badge>
                </IconButton>
              </Tooltip>

              {/* Notifications Icon with Badge */}
              <Tooltip title={t('notifications')}>
                <IconButton
                  sx={{ color: '#1e3a8a' }}
                  onClick={handleNotificationOpen}
                >
                  <Badge badgeContent={notificationCount} color="error">
                    <NotificationsIcon />
                  </Badge>
                </IconButton>
              </Tooltip>

              {/* User Profile */}
              <UserProfile user={user} />
            </>
          )}

          {/* Three Dots Menu */}
          <Tooltip title={t('menu')}>
            <IconButton sx={{ color: '#1e3a8a' }} onClick={handleMenuOpen}>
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
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.primary,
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
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.primary,
              },
            }}
          >
            <Box
              sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}
            >
              <Typography variant="h6">{t('notifications')}</Typography>
            </Box>
            <List sx={{ p: 0 }}>
              {notifications.map((notification, index) => (
                <ListItem
                  key={index}
                  sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}
                >
                  <ListItemText
                    primary={notification}
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                      color: theme.palette.text.primary,
                    }}
                  />
                </ListItem>
              ))}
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
                backgroundColor: theme.palette.background.paper,
                color: theme.palette.text.primary,
              },
            }}
          >
            <Box
              sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}
            >
              <Typography variant="h6">{t('messages')}</Typography>
            </Box>
            <List sx={{ p: 0 }}>
              {messages.map((message, index) => (
                <ListItem
                  key={index}
                  sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}
                >
                  <ListItemText
                    primary={message.sender}
                    secondary={
                      <Box>
                        <Typography
                          variant="body2"
                          color={theme.palette.text.secondary}
                        >
                          {message.message}
                        </Typography>
                        <Typography
                          variant="caption"
                          color={theme.palette.text.secondary}
                        >
                          {message.time}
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
              ))}
            </List>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Topbar;
