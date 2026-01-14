import React, { useState, useEffect } from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Box, IconButton, useTheme } from '@mui/material';
import { getTenantColors } from '@tms/shared';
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
  userEmail,
}) => {
  const theme = useTheme();
  const tenantColors = getTenantColors(userEmail);
  const toggleSidebar = () => {
    setCollapsed((prev) => !prev);
  };

  // Track which parent is expanded (for children)
  const [expandedParent, setExpandedParent] = useState(null);

  // Auto-expand parent if any child is active
  useEffect(() => {
    const activeParent = menuItems.find(item => 
      item.children && item.children.some(child => activeMenuItem === child.text)
    );
    if (activeParent) {
      setExpandedParent(activeParent.text);
    }
  }, [activeMenuItem, menuItems]);

  const handleParentClick = (item) => {
    // If item has children, drill down (expand/collapse) instead of navigating
    if (item.children && item.children.length > 0) {
      setExpandedParent((prev) => (prev === item.text ? null : item.text));
      return;
    }
    // Leaf items navigate as before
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
        backgroundColor: tenantColors.cardsContainerBackground || theme.palette.background.paper,
        color: tenantColors.textPrimary || theme.palette.text.primary,
        boxShadow: theme.shadows[1],
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s ease',
        borderRight: `1px solid ${tenantColors.borderColor || theme.palette.divider}`,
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
              right: '-20px',
              transform: 'translateY(-50%)',
              backgroundColor: tenantColors.cardBackground || theme.palette.background.paper,
              color: tenantColors.primary || theme.palette.primary.main,
              boxShadow: theme.shadows[2],
              zIndex: 1,
              transition: 'all 0.3s ease',
              '&:hover': {
              backgroundColor: tenantColors.primary || theme.palette.primary.main,
              color: tenantColors.cardBackground || theme.palette.background.paper,
                border: `1px solid ${tenantColors.primary || theme.palette.primary.main}`,
              },
            }}
          >
            {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        )}

      {/* Menu Items */}
      <List sx={{ 
        flexGrow: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        scrollBehavior: 'smooth',
        '&::-webkit-scrollbar': {
          width: '6px',
        },
        '&::-webkit-scrollbar-track': {
          backgroundColor: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: theme.palette.action.disabled,
          borderRadius: '3px',
          '&:hover': {
            backgroundColor: theme.palette.action.disabledBackground,
          },
        },
      }}>
        {menuItems.map((item) => {
          // Check if any child is active
          const hasActiveChild = item.children && item.children.some(child => activeMenuItem === child.text);
          const isParentActive = activeMenuItem === item.text;
          const shouldHighlightParent = isParentActive || hasActiveChild;
          
          return (
          <React.Fragment key={item.text}>
            <ListItem
              button
              onClick={() => handleParentClick(item)}
              sx={{
                backgroundColor: shouldHighlightParent 
                  ? (hasActiveChild && !isParentActive 
                      ? (tenantColors.primary + '20' || theme.palette.primary.main + '20') // Lighter highlight for parent when child is active
                      : (tenantColors.hover || theme.palette.action.hover)) // Normal highlight for direct parent selection
                  : 'transparent',
                color: tenantColors.textPrimary,
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                },
                borderRadius: '6px',
                margin: '0.25rem 0',
                padding: collapsed ? '6px' : '6px 8px',
                transition: 'background-color 0.3s ease, color 0.3s ease',
                borderLeft: hasActiveChild && !isParentActive 
                  ? `3px solid ${tenantColors.primary || theme.palette.primary.main}` 
                  : '3px solid transparent',
              }}
            >
              <ListItemIcon
                sx={{
                  color: tenantColors.primary,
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
                        color: tenantColors.primary,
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
              <List sx={{ pl: 3, mt: -1, mb: -1 }}>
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
                          ? (tenantColors.hover || theme.palette.action.hover)
                          : 'transparent',
                      color: tenantColors.textPrimary,
                      borderRadius: '6px',
                      margin: '0px 0px',
                      padding: '4px 8px',
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: theme.palette.action.hover,
                      },
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {/* Show icon for child */}
                    <ListItemIcon
                      sx={{
                        color: tenantColors.primary,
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
          );
        })}
      </List>
    </Box>
  );
};

export default Sidebar;
