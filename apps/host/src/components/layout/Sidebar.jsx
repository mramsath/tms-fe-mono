import React, { useState, useEffect, useCallback, useRef } from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Box, IconButton, Tooltip, Typography, useTheme } from '@mui/material';
import { getTenantColors } from '@tms/shared';
import { resolveMenuRouteKey } from '@tms/shared';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  SIDEBAR_COLLAPSED_WIDTH,
  SIDEBAR_MIN_WIDTH,
  SIDEBAR_MAX_WIDTH,
  clampSidebarWidth,
} from './sidebarLayoutConstants';

const Sidebar = ({
  menuItems,
  activeMenuItem,
  sidebarOpen,
  setSidebarOpen,
  collapsed,
  setCollapsed,
  userEmail,
  expandedWidth,
  onWidthChange,
}) => {
  const theme = useTheme();
  const tenantColors = getTenantColors(userEmail);
  const toggleSidebar = () => {
    setCollapsed((prev) => !prev);
  };

  // Track which parent is expanded (for children)
  const [expandedParent, setExpandedParent] = useState(null);
  const [isResizing, setIsResizing] = useState(false);

  const canResize =
    !collapsed &&
    typeof expandedWidth === 'number' &&
    typeof onWidthChange === 'function';

  const handleResizeStart = (event) => {
    if (!canResize) return;
    event.preventDefault();
    event.stopPropagation();
    setIsResizing(true);
  };

  useEffect(() => {
    if (!isResizing || !canResize) return undefined;

    const handleMouseMove = (event) => {
      onWidthChange(clampSidebarWidth(event.clientX));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, canResize, onWidthChange]);

  const sidebarWidthPx = collapsed
    ? SIDEBAR_COLLAPSED_WIDTH
    : expandedWidth || SIDEBAR_MIN_WIDTH;

  const prevActiveMenuItemRef = useRef(null);

  const isChildActive = useCallback(
    (child) =>
      activeMenuItem === child.text ||
      activeMenuItem === child.route ||
      resolveMenuRouteKey(activeMenuItem) === child.route,
    [activeMenuItem]
  );

  // Auto-expand parent only when navigating — not on resize/collapse (menuItems re-created each render)
  useEffect(() => {
    if (prevActiveMenuItemRef.current === activeMenuItem) {
      return;
    }
    prevActiveMenuItemRef.current = activeMenuItem;

    const activeParent = menuItems.find(
      (item) =>
        item.children && item.children.some((child) => isChildActive(child))
    );
    if (activeParent) {
      setExpandedParent(activeParent.text);
    }
  }, [activeMenuItem, isChildActive, menuItems]);

  // Hide open submenus while sidebar is collapsed; do not re-open on expand
  useEffect(() => {
    if (collapsed) {
      setExpandedParent(null);
    }
  }, [collapsed]);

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
        width: `${sidebarWidthPx}px`,
        height: 'calc(100vh - 64px)',
        padding: collapsed ? '4px 4px 0' : '8px 6px 0',
        backgroundColor:
          tenantColors.cardsContainerBackground ||
          theme.palette.background.paper,
        color: tenantColors.textPrimary || theme.palette.text.primary,
        boxShadow: theme.shadows[1],
        display: 'flex',
        flexDirection: 'column',
        transition: isResizing ? 'none' : 'width 0.3s ease',
        borderRight: `1px solid ${tenantColors.borderColor || theme.palette.divider
          }`,
      }}
    >
      {canResize && (
        <Box
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sidebar"
          onMouseDown={handleResizeStart}
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '6px',
            height: '100%',
            cursor: 'col-resize',
            zIndex: 2,
            transform: 'translateX(50%)',
            '&:hover': {
              backgroundColor: 'rgba(25, 118, 210, 0.15)',
            },
            ...(isResizing && {
              backgroundColor: 'rgba(25, 118, 210, 0.25)',
            }),
          }}
        />
      )}

      {/* Menu Items — scrollable; toggle lives in footer so it never blocks clicks */}
      <List
        sx={{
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
        }}
      >
        {menuItems.map((item) => {
          // Check if any child is active
          const hasActiveChild =
            item.children && item.children.some((child) => isChildActive(child));
          const isParentActive = activeMenuItem === item.text;
          const shouldHighlightParent = isParentActive || hasActiveChild;

          return (
            <React.Fragment key={item.text}>
              <ListItem
                button
                onClick={() => handleParentClick(item)}
                sx={{
                  backgroundColor:
                    isParentActive || hasActiveChild
                      ? tenantColors.primary + '25' ||
                      theme.palette.primary.main + '25'
                      : 'transparent',
                  color:
                    isParentActive || hasActiveChild
                      ? tenantColors.primary || theme.palette.primary.main
                      : tenantColors.textPrimary || theme.palette.text.primary,
                  cursor: 'pointer',
                  '&:hover': {
                    backgroundColor:
                      isParentActive || hasActiveChild
                        ? tenantColors.primary + '35' ||
                        theme.palette.primary.main + '35'
                        : tenantColors.hover || theme.palette.action.hover,
                    transform: !collapsed ? 'translateX(4px)' : 'none',
                  },
                  borderRadius: '6px',
                  margin: '2px 4px',
                  padding: collapsed ? '6px' : '6px 10px',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: 'none',
                  borderLeft:
                    isParentActive || hasActiveChild
                      ? `3px solid ${tenantColors.primary || theme.palette.primary.main
                      }`
                      : '3px solid transparent',
                }}
              >
                <ListItemIcon
                  sx={{
                    color: 'inherit',
                    minWidth: collapsed ? '0' : '28px',
                    justifyContent: 'center',
                    transition: 'color 0.2s ease',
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
                        fontWeight: isParentActive ? 600 : 500,
                        color: 'inherit',
                      }}
                    />
                    {item.children && (
                      <IconButton
                        size="small"
                        edge="end"
                        sx={{
                          color:
                            isParentActive || hasActiveChild
                              ? tenantColors.primary ||
                              theme.palette.primary.main
                              : tenantColors.textMuted ||
                              theme.palette.text.secondary,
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
                <List sx={{ pl: 2, mt: -0.5, mb: -0.5 }}>
                  {item.children.map((child) => {
                    const childActive = isChildActive(child);
                    return (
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
                          childActive
                            ? tenantColors.primary + '25' ||
                            theme.palette.primary.main + '25'
                            : 'transparent',
                        color:
                          childActive
                            ? tenantColors.primary || theme.palette.primary.main
                            : tenantColors.textPrimary ||
                            theme.palette.text.primary,
                        borderRadius: '6px',
                        margin: '1px 4px',
                        padding: '4px 10px',
                        cursor: 'pointer',
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        boxShadow: 'none',
                        borderLeft:
                          childActive
                            ? `2px solid ${tenantColors.primary ||
                            theme.palette.primary.main
                            }`
                            : '2px solid transparent',
                        '&:hover': {
                          backgroundColor:
                            childActive
                              ? tenantColors.primary + '35' ||
                              theme.palette.primary.main + '35'
                              : tenantColors.hover ||
                              theme.palette.action.hover,
                          transform: 'translateX(4px)',
                        },
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      {/* Show icon for child */}
                      <ListItemIcon
                        sx={{
                          color: 'inherit',
                          minWidth: '28px',
                          justifyContent: 'center',
                          transition: 'color 0.2s ease',
                        }}
                      >
                        {child.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={child.text}
                        primaryTypographyProps={{
                          fontSize: '0.8125rem',
                          fontWeight: childActive ? 600 : 400,
                          color: 'inherit',
                        }}
                      />
                    </ListItem>
                    );
                  })}
                </List>
              )}
            </React.Fragment>
          );
        })}
      </List>

      {typeof collapsed !== 'undefined' &&
        typeof setCollapsed === 'function' && (
          <Box
            sx={{
              flexShrink: 0,
              borderTop: `1px solid ${
                tenantColors.borderColor || theme.palette.divider
              }`,
              py: 0.75,
              px: collapsed ? 0.5 : 0.75,
            }}
          >
            <Tooltip
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              placement="right"
            >
              <Box
                component="button"
                type="button"
                onClick={toggleSidebar}
                aria-label={
                  collapsed ? 'Expand sidebar' : 'Collapse sidebar'
                }
                sx={{
                  all: 'unset',
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  gap: 0.75,
                  width: '100%',
                  minHeight: 32,
                  px: collapsed ? 0 : 1,
                  borderRadius: '6px',
                  color:
                    tenantColors.textMuted || theme.palette.text.disabled,
                  cursor: 'pointer',
                  transition:
                    'background-color 0.2s ease, color 0.2s ease',
                  '&:hover': {
                    backgroundColor:
                      tenantColors.hover || theme.palette.action.hover,
                    color:
                      tenantColors.textSecondary ||
                      theme.palette.text.secondary,
                  },
                  '&:focus-visible': {
                    outline: `2px solid ${
                      tenantColors.primary || theme.palette.primary.main
                    }`,
                    outlineOffset: 2,
                  },
                }}
              >
                {collapsed ? (
                  <KeyboardDoubleArrowRightIcon sx={{ fontSize: 20 }} />
                ) : (
                  <>
                    <KeyboardDoubleArrowLeftIcon sx={{ fontSize: 20 }} />
                    <Typography
                      component="span"
                      sx={{ fontSize: '0.75rem', fontWeight: 500 }}
                    >
                      Collapse
                    </Typography>
                  </>
                )}
              </Box>
            </Tooltip>
          </Box>
        )}
    </Box>
  );
};

export default Sidebar;
