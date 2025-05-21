import React from 'react';
import { Box, Typography, Paper, List, ListItem, ListItemText, ListItemIcon, Divider } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PersonIcon from '@mui/icons-material/Person';
import RouteIcon from '@mui/icons-material/Route';

const Notifications = ({ title = 'Notifications', notifications }) => {
  // Function to determine the appropriate icon based on notification content
  const getNotificationIcon = (notification) => {
    if (notification.toLowerCase().includes('order')) {
      return <LocalShippingIcon fontSize="small" />;
    } else if (notification.toLowerCase().includes('vehicle')) {
      return <DirectionsCarIcon fontSize="small" />;
    } else if (notification.toLowerCase().includes('driver')) {
      return <PersonIcon fontSize="small" />;
    } else if (notification.toLowerCase().includes('route')) {
      return <RouteIcon fontSize="small" />;
    } else {
      return <NotificationsIcon fontSize="small" />;
    }
  };

  return (
    <Paper 
      elevation={1} 
      sx={{ 
        p: 2, 
        height: '100%',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <NotificationsIcon sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h6" sx={{ fontWeight: 500 }}>
          {title}
        </Typography>
      </Box>
      
      <Divider sx={{ mb: 2 }} />
      
      <List sx={{ p: 0 }}>
        {notifications.map((notification, index) => (
          <React.Fragment key={index}>
            <ListItem 
              sx={{ 
                py: 1.5, 
                px: 0,
                '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                borderRadius: '4px',
                mb: 1
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'primary.main' }}>
                {getNotificationIcon(notification)}
              </ListItemIcon>
              <ListItemText 
                primary={notification} 
                primaryTypographyProps={{ 
                  variant: 'body2',
                  sx: { fontWeight: 500 }
                }}
              />
            </ListItem>
            {index < notifications.length - 1 && <Divider variant="inset" component="li" />}
          </React.Fragment>
        ))}
      </List>
    </Paper>
  );
};

export default Notifications;