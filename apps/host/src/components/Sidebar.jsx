import React, { useState } from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Box, IconButton } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const Sidebar = ({
  menuItems,
  activeMenuItem,
  sidebarOpen,
  setSidebarOpen,
  collapsed,
  setCollapsed,
}) => {
  const toggleSidebar = () => {
    setCollapsed((prev) => !prev);
  };

  // Track which parent is expanded (for children)
  const [expandedParent, setExpandedParent] = useState(null);

  const handleParentClick = (item) => {
    // Only set active menu or call onClick, do not expand/collapse here
    if (typeof item.onClick === 'function') {
      item.onClick();
      if (typeof setSidebarOpen === 'function') setSidebarOpen(false);
    }
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        top: '64px',
        left: 0,
        width: collapsed ? '64px' : '168px',
        height: 'calc(100vh - 64px)',
        padding: collapsed ? '8px' : '12px',
        backgroundColor: '#ffffff',
        color: '#1e3a8a',
        boxShadow: '2px 0 5px rgba(0, 0, 0, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s ease',
      }}
    >
      {/* Toggle Button */}
      {typeof collapsed !== 'undefined' &&
        typeof setCollapsed === 'function' && (
          <IconButton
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
          </IconButton>
        )}

      {/* Menu Items */}
      <List sx={{ flexGrow: 1 }}>
        {menuItems.map((item) => (
          <React.Fragment key={item.text}>
            <ListItem
              button
              onClick={() => handleParentClick(item)}
              sx={{
                backgroundColor:
                  activeMenuItem === item.text ? '#e0f2ff' : 'transparent',
                color: activeMenuItem === item.text ? '#1e3a8a' : '#1e3a8a',
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: '#e0f2ff',
                },
                borderRadius: '6px',
                margin: '0.25rem 0',
                padding: collapsed ? '6px' : '6px 8px',
                transition: 'background-color 0.3s ease, color 0.3s ease',
              }}
            >
              <ListItemIcon
                sx={{
                  color: activeMenuItem === item.text ? '#1e3a8a' : '#1e3a8a',
                  minWidth: '32px',
                  justifyContent: 'center',
                }}
              >
                {item.icon}
              </ListItemIcon>
              {!collapsed && (
                <>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                    }}
                  />
                  {item.children && (
                    <IconButton
                      size="small"
                      edge="end"
                      sx={{
                        ml: 1,
                        transition: 'transform 0.2s',
                        transform:
                          expandedParent === item.text
                            ? 'rotate(0deg)'
                            : 'rotate(-90deg)',
                      }}
                      disableRipple
                      disableFocusRipple
                      tabIndex={-1}
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedParent(
                          expandedParent === item.text ? null : item.text
                        );
                      }}
                    >
                      <ExpandMoreIcon />
                    </IconButton>
                  )}
                </>
              )}
            </ListItem>
            {item.children && !collapsed && expandedParent === item.text && (
              <List sx={{ pl: 3, mt: 0.1, mb: 0.1 }}>
                {item.children.map((child) => (
                  <ListItem
                    key={child.text}
                    button
                    onClick={() => {
                      child.onClick();
                      if (typeof setSidebarOpen === 'function')
                        setSidebarOpen(false);
                    }}
                    sx={{
                      backgroundColor:
                        activeMenuItem === child.text
                          ? '#e0f2ff'
                          : 'transparent',
                      color:
                        activeMenuItem === child.text ? '#1e3a8a' : '#1e3a8a',
                      borderRadius: '6px',
                      margin: '0.1px 0.1px',
                      padding: '4px 8px',
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: '#e0f2ff',
                      },
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {/* Show icon for child */}
                    <ListItemIcon
                      sx={{
                        color:
                          activeMenuItem === child.text ? '#1e3a8a' : '#1e3a8a',
                        minWidth: '32px',
                        justifyContent: 'center',
                      }}
                    >
                      {child.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={child.text}
                      primaryTypographyProps={{
                        fontSize: '0.875rem',
                      }}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </React.Fragment>
        ))}
      </List>
    </Box>
  );
};

export default Sidebar;
