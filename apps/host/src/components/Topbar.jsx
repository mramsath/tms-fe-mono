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

const Topbar = ({ activeTab, user, logoutItem, isMobile }) => {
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
        backgroundColor: '#ffffff',
        color: '#1e3a8a',
        height: '64px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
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
                <IconButton color="inherit" onClick={handleMessageOpen}>
                  <Badge badgeContent={messageCount} color="error">
                    <ChatIcon />
                  </Badge>
                </IconButton>
              </Tooltip>

              {/* Notifications Icon with Badge */}
              <Tooltip title={t('notifications')}>
                <IconButton color="inherit" onClick={handleNotificationOpen}>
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
            <IconButton color="inherit" onClick={handleMenuOpen}>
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
              sx: { minWidth: 200 },
            }}
          >
            <MenuItem onClick={handleMenuClose}>
              <ListItemIcon>
                <PersonIcon fontSize="small" />
              </ListItemIcon>
              {t('profile')}
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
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
        </Box>

        {/* Notifications Menu */}
        <Menu
          anchorEl={notificationAnchorEl}
          open={Boolean(notificationAnchorEl)}
          onClose={handleNotificationClose}
          PaperProps={{
            sx: {
              mt: 1.5,
              width: 350,
              maxHeight: 400,
              borderRadius: '8px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
            },
          }}
        >
          <Box sx={{ p: 2 }}>
            <Notifications
              title={t('notifications')}
              notifications={notifications}
            />
          </Box>
        </Menu>

        {/* Messages Menu */}
        <Menu
          anchorEl={messageAnchorEl}
          open={Boolean(messageAnchorEl)}
          onClose={handleMessageClose}
          PaperProps={{
            sx: {
              mt: 1.5,
              width: 350,
              maxHeight: 400,
              borderRadius: '8px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
            },
          }}
        >
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              {t('messages')}
            </Typography>
            <List>
              {messages.map((msg, index) => (
                <ListItem
                  key={index}
                  sx={{
                    borderBottom:
                      index < messages.length - 1 ? '1px solid #eee' : 'none',
                    py: 1.5,
                  }}
                >
                  <ListItemText
                    primary={msg.sender}
                    secondary={
                      <React.Fragment>
                        <Typography
                          component="span"
                          variant="body2"
                          color="text.primary"
                        >
                          {msg.message}
                        </Typography>
                        <Typography
                          variant="caption"
                          display="block"
                          color="text.secondary"
                        >
                          {msg.time}
                        </Typography>
                      </React.Fragment>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Topbar;
