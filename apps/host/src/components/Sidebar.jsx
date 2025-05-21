import React, { useState } from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Box, IconButton } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const Sidebar = ({ menuItems, activeMenuItem, sidebarOpen, setSidebarOpen, collapsed, setCollapsed }) => {
  // const [collapsed, setCollapsed] = useState(false);

  const toggleSidebar = () => {
    setCollapsed((prev) => !prev);
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        top: '64px',
        left: 0,
        width: collapsed ? '64px' : '168px', // Adjust width based on collapsed state
        height: 'calc(100vh - 64px)',
        padding: collapsed ? '8px' : '12px',
        backgroundColor: '#ffffff', // Set background to white
        color: '#1e3a8a', // Primary-Blue-700
        boxShadow: '2px 0 5px rgba(0, 0, 0, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s ease',
      }}
    >
      {/* Toggle Button */}
      {!sidebarOpen && <IconButton
        onClick={toggleSidebar}
        sx={{
          position: 'absolute',
          top: '50%',
          right: '-16px',
          transform: 'translateY(-50%)',
          backgroundColor: '#ffffff',
          boxShadow: '0 0 5px rgba(0, 0, 0, 0.2)',
          zIndex: 1,
        }}
      >
        {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
      </IconButton>}

      {/* Menu Items */}
      <List sx={{ flexGrow: 1 }}>
        {menuItems.map((item) => (
          <ListItem
            button
            key={item.text}
            onClick={() => {
              item.onClick(); // Trigger the menu item's onClick handler
              setSidebarOpen(false); // Close the drawer
            }}
            sx={{
              backgroundColor: activeMenuItem === item.text ? '#e0f2ff' : 'transparent', // Color/Primary/Blue-50
              color: activeMenuItem === item.text ? '#1e3a8a' : '#1e3a8a', // Primary-Blue-700
              cursor: 'pointer',
              '&:hover': {
                backgroundColor: '#e0f2ff', // Color/Primary/Blue-50
              },
              borderRadius: '6px',
              margin: '0.25rem 0',
              padding: collapsed ? '6px' : '6px 8px',
              transition: 'background-color 0.3s ease, color 0.3s ease',
            }}
          >
            <ListItemIcon
              sx={{
                color: activeMenuItem === item.text ? '#1e3a8a' : '#1e3a8a', // Primary-Blue-700
                minWidth: '32px',
                justifyContent: 'center', // Center icon when collapsed
              }}
            >
              {item.icon}
            </ListItemIcon>
            {!collapsed && (
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{
                  fontSize: '0.875rem',
                }}
              />
            )}
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

export default Sidebar;