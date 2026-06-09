import React, { useState } from 'react';
import {
  Button,
  ButtonGroup,
  useMediaQuery,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Tooltip,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import AddIcon from '@mui/icons-material/Add';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import TableChartIcon from '@mui/icons-material/TableChart';
import DescriptionIcon from '@mui/icons-material/Description';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import BeenhereIcon from '@mui/icons-material/Beenhere';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';

import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import ScheduleIcon from '@mui/icons-material/Schedule';
import SyncIcon from '@mui/icons-material/Sync';
import CircularProgress from '@mui/material/CircularProgress';
import { getTenantColors } from '../../utils/tenantTheme';

const SplitButton = ({
  label,
  onLabelClick,
  onArrowClick,
  labelIcon = <AddIcon />,
  disabled = false,
  sx = {},
  // New props for dropdown functionality
  showDropdown = false,
  onExport,
  onImport,
  onImportERP,
  onExecute,
  exportLabel = 'Export',
  importLabel = 'Import',
  importERPLabel = 'Import ERP',
  executeLabel = 'Execute',
  executeIcon = <PlayArrowIcon />,
  // Props for controlling menu item states
  importDisabled = false,
  executeDisabled = false,
  deleteAllDisabled = false,
  importERPDisabled = false,
  // Props for tooltip messages
  importDisabledTooltip = 'Select items to enable this option',
  importERPDisabledTooltip = 'Select items to enable this option',
  executeDisabledTooltip = 'Select items to enable this option',
  deleteAllDisabledTooltip = 'Select items to enable this option',
  // new prop for delete all action
  onDeleteAll,
  deleteAllLabel = 'Delete All',
  onDeleteToday,
  deleteTodayLabel = "Delete today's orders",
  deleteTodayDisabled = false,
  deleteTodayDisabledTooltip = '',
  // new prop for run scheduler action
  onRunScheduler,
  runSchedulerLabel = 'Run Scheduler',
  runSchedulerDisabled = false,
  runSchedulerDisabledTooltip = 'Unable to run scheduler',

  onExecuteRoutes,
  executeRoutesLabel,
  executeRoutesDisabled,
  executeRoutesTooltip,
  onUpdateAllRoutes,
  updateRoutesDisabled,
  updateAllRouteLabel,
  onUpdateAllRoutesTooltip,
  // new props for Wialon sync inside dropdown
  onSync,
  isSyncing = false,
  isSynced = false,
  lastSyncTime = null,
  syncLabel = 'Wialon',
  syncDisabledTooltip = 'Sync in progress',
  // Tenant theme prop
  tenantId = null,
}) => {
  const isXs = useMediaQuery('(max-width:900px)');
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  // Tenant-aware color variables
  const themeColors = getTenantColors(tenantId);
  const mainBg = themeColors.primary;
  const hoverBg = themeColors.primaryDark || themeColors.primary;
  const borderColor = '#fff';
  const textColor = '#fff';
  const disabledBg = '#d3d3d3';
  const disabledText = '#fff';

  // Handle dropdown menu
  const handleDropdownClick = (event) => {
    if (showDropdown) {
      setAnchorEl(event.currentTarget);
    } else if (onArrowClick) {
      onArrowClick(event);
    }
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleExportClick = (format) => {
    handleMenuClose();
    if (onExport) {
      onExport(format);
    }
  };

  const handleImportClick = () => {
    handleMenuClose();
    if (onImport) {
      onImport();
    }
  };

  const handleImportERPClick = () => {
    handleMenuClose();
    if (onImportERP) {
      onImportERP();
    }
  };

  const handleExecuteClick = () => {
    handleMenuClose();
    if (onExecute) {
      onExecute();
    }
  };

  const handleRunSchedulerClick = () => {
    handleMenuClose();
    if (onRunScheduler) {
      onRunScheduler();
    }
  };

  return (
    <ButtonGroup
      variant="contained"
      sx={{
        borderRadius: 2,
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        '& .MuiButtonGroup-grouped:not(:last-of-type)': {
          borderRight: 'none !important',
        },
        '& .MuiButtonGroup-grouped:first-of-type': {
          borderTopRightRadius: '0 !important',
          borderBottomRightRadius: '0 !important',
        },
        '& .MuiButtonGroup-grouped:last-of-type': {
          borderTopLeftRadius: '0 !important',
          borderBottomLeftRadius: '0 !important',
        },
        ...sx,
      }}
      disableElevation
    >
      <Button
        onClick={onLabelClick}
        disabled={disabled}
        startIcon={!isXs && labelIcon}
        sx={{
          backgroundColor: disabled ? disabledBg : mainBg,
          color: disabled ? disabledText : textColor,
          fontWeight: 600,
          fontSize: '15px',
          borderRadius: '6px 0 0 6px !important',
          px: 2.5,
          height: 38,
          border: 'none !important',
          borderColor: 'transparent !important',
          borderRight: 'none !important',
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: disabled ? disabledBg : hoverBg,
            border: 'none !important',
            borderColor: 'transparent !important',
            borderRight: 'none !important',
          },
        }}
      >
        {isXs ? labelIcon : label}
      </Button>
      <Button
        onClick={handleDropdownClick}
        disabled={disabled}
        sx={{
          backgroundColor: disabled ? disabledBg : mainBg,
          color: disabled ? disabledText : textColor,
          minWidth: 40,
          borderLeft: `1px solid ${borderColor} !important`,
          borderRadius: '0 6px 6px 0 !important',
          height: 38,
          borderRight: 'none !important',
          '&:hover': {
            backgroundColor: disabled ? disabledBg : hoverBg,
            borderLeft: `1px solid ${borderColor} !important`,
            borderRight: 'none !important',
          },
        }}
      >
        <KeyboardArrowDownIcon />
      </Button>

      {/* Dropdown Menu */}
      {showDropdown && (
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleMenuClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          PaperProps={{
            sx: {
              borderRadius: 2,
              minWidth: 180,
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
              border: '1px solid rgba(0,0,0,0.05)',
            },
          }}
        >
          {onExport && (
            <MenuItem
              onClick={() => handleExportClick('excel')}
              sx={{ py: 1.5 }}
            >
              <ListItemIcon>
                <TableChartIcon sx={{ color: '#217346' }} />
              </ListItemIcon>
              <ListItemText
                primary="Export to Excel"
                primaryTypographyProps={{
                  fontSize: 14,
                  fontWeight: 500,
                }}
              />
            </MenuItem>
          )}

          {onExport && (
            <MenuItem onClick={() => handleExportClick('csv')} sx={{ py: 1.5 }}>
              <ListItemIcon>
                <DescriptionIcon sx={{ color: '#FF6B35' }} />
              </ListItemIcon>
              <ListItemText
                primary="Export to CSV"
                primaryTypographyProps={{
                  fontSize: 14,
                  fontWeight: 500,
                }}
              />
            </MenuItem>
          )}

          {onExport && onImport && <Divider />}

          {onImport && (
            <Tooltip
              title={importDisabled ? importDisabledTooltip : ''}
              placement="left"
              arrow
              disableHoverListener={!importDisabled}
            >
              <MenuItem
                onClick={importDisabled ? undefined : handleImportClick}
                sx={{
                  py: 1.5,
                  opacity: importDisabled ? 0.5 : 1,
                  cursor: importDisabled ? 'not-allowed' : 'pointer',
                  '&:hover': {
                    backgroundColor: importDisabled
                      ? 'transparent'
                      : 'rgba(0, 0, 0, 0.04)',
                  },
                }}
              >
                <ListItemIcon>
                  <FileUploadIcon
                    sx={{ color: importDisabled ? '#999' : '#2196F3' }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={importLabel}
                  primaryTypographyProps={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: importDisabled ? '#999' : 'inherit',
                  }}
                />
              </MenuItem>
            </Tooltip>
          )}

          {onImportERP && (
            <Tooltip
              title={importERPDisabled ? importERPDisabledTooltip : ''}
              placement="left"
              arrow
              disableHoverListener={!importERPDisabled}
            >
              <MenuItem
                onClick={importERPDisabled ? undefined : handleImportERPClick}
                sx={{
                  py: 1.5,
                  opacity: importERPDisabled ? 0.5 : 1,
                  cursor: importERPDisabled ? 'not-allowed' : 'pointer',
                  '&:hover': {
                    backgroundColor: importERPDisabled
                      ? 'transparent'
                      : 'rgba(0, 0, 0, 0.04)',
                  },
                }}
              >
                <ListItemIcon>
                  <FileUploadIcon
                    sx={{ color: importERPDisabled ? '#999' : '#2196F3' }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={importERPLabel}
                  primaryTypographyProps={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: importERPDisabled ? '#999' : 'inherit',
                  }}
                />
              </MenuItem>
            </Tooltip>
          )}

          {onDeleteToday && (
            <Tooltip
              title={deleteTodayDisabled ? deleteTodayDisabledTooltip : ''}
              placement="left"
              arrow
              disableHoverListener={!deleteTodayDisabled}
            >
              <MenuItem
                onClick={
                  deleteTodayDisabled
                    ? undefined
                    : () => {
                        handleMenuClose();
                        onDeleteToday();
                      }
                }
                sx={{
                  py: 1.5,
                  opacity: deleteTodayDisabled ? 0.5 : 1,
                  cursor: deleteTodayDisabled ? 'not-allowed' : 'pointer',
                  '&:hover': {
                    backgroundColor: deleteTodayDisabled
                      ? 'transparent'
                      : 'rgba(0, 0, 0, 0.04)',
                  },
                }}
              >
                <ListItemIcon>
                  <DeleteForeverIcon
                    sx={{ color: deleteTodayDisabled ? '#999' : '#d32f2f' }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={deleteTodayLabel}
                  primaryTypographyProps={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: deleteTodayDisabled ? '#999' : 'inherit',
                  }}
                />
              </MenuItem>
            </Tooltip>
          )}

          {/* Delete All option (appears under import) */}
          {onDeleteAll && (
            <Tooltip
              title={deleteAllDisabled ? deleteAllDisabledTooltip : ''}
              placement="left"
              arrow
              disableHoverListener={!deleteAllDisabled}
            >
              <MenuItem
                onClick={
                  deleteAllDisabled
                    ? undefined
                    : () => {
                      handleMenuClose();
                      onDeleteAll();
                    }
                }
                sx={{
                  py: 1.5,
                  opacity: deleteAllDisabled ? 0.5 : 1,
                  cursor: deleteAllDisabled ? 'not-allowed' : 'pointer',
                  '&:hover': {
                    backgroundColor: deleteAllDisabled
                      ? 'transparent'
                      : 'rgba(0, 0, 0, 0.04)',
                  },
                }}
              >
                <ListItemIcon>
                  <DeleteForeverIcon
                    sx={{ color: deleteAllDisabled ? '#999' : '#d32f2f' }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={deleteAllLabel}
                  primaryTypographyProps={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: deleteAllDisabled ? '#999' : 'inherit',
                  }}
                />
              </MenuItem>
            </Tooltip>
          )}

          {/* Run Scheduler option (appears after Delete) */}
          {/* {onRunScheduler && (
            <Tooltip
              title={runSchedulerDisabled ? runSchedulerDisabledTooltip : ''}
              placement="left"
              arrow
              disableHoverListener={!runSchedulerDisabled}
            >
              <MenuItem
                onClick={
                  runSchedulerDisabled ? undefined : handleRunSchedulerClick
                }
                sx={{
                  py: 1.5,
                  opacity: runSchedulerDisabled ? 0.5 : 1,
                  cursor: runSchedulerDisabled ? 'not-allowed' : 'pointer',
                  '&:hover': {
                    backgroundColor: runSchedulerDisabled
                      ? 'transparent'
                      : 'rgba(0, 0, 0, 0.04)',
                  },
                }}
              >
                <ListItemIcon>
                  <ScheduleIcon
                    sx={{ color: runSchedulerDisabled ? '#999' : '#1976d2' }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={runSchedulerLabel}
                  primaryTypographyProps={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: runSchedulerDisabled ? '#999' : 'inherit',
                  }}
                />
              </MenuItem>
            </Tooltip>
          )} */}
          {onUpdateAllRoutes && onExecuteRoutes && <Divider />}
          {onUpdateAllRoutes && (
            <Tooltip
              title={updateRoutesDisabled ? onUpdateAllRoutesTooltip : ''}
            >
              <MenuItem
                onClick={updateRoutesDisabled ? undefined : onUpdateAllRoutes}
                sx={{
                  py: 1.5,
                  opacity: updateRoutesDisabled ? 0.5 : 1,
                  cursor: updateRoutesDisabled ? 'not-allowed' : 'pointer',
                  '&:hover': {
                    backgroundColor: updateRoutesDisabled
                      ? 'transparent'
                      : 'rgba(0, 0, 0, 0.04)',
                  },
                }}
              >
                <ListItemIcon>
                  <BeenhereIcon
                    sx={{ color: updateRoutesDisabled ? '#999' : '#1976d2' }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={updateAllRouteLabel}
                  primaryTypographyProps={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: updateRoutesDisabled ? '#999' : 'inherit',
                  }}
                />
              </MenuItem>
            </Tooltip>
          )}
          {onExecuteRoutes && (
            <Tooltip title={executeRoutesDisabled ? executeRoutesTooltip : ''}>
              <MenuItem
                onClick={executeRoutesDisabled ? undefined : onExecuteRoutes}
                sx={{
                  py: 1.5,
                  opacity: executeRoutesDisabled ? 0.5 : 1,
                  cursor: executeRoutesDisabled ? 'not-allowed' : 'pointer',
                  '&:hover': {
                    backgroundColor: executeRoutesDisabled
                      ? 'transparent'
                      : 'rgba(0, 0, 0, 0.04)',
                  },
                }}
              >
                <ListItemIcon>
                  <PlayCircleOutlineIcon
                    sx={{ color: executeRoutesDisabled ? '#999' : '#2E7D32' }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={executeRoutesLabel}
                  primaryTypographyProps={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: executeRoutesDisabled ? '#999' : 'inherit',
                  }}
                />
              </MenuItem>
            </Tooltip>
          )}

          {/* Sync Wialon option */}
          {onSync && (
            <Tooltip
              title={isSyncing ? syncDisabledTooltip : ''}
              placement="left"
              arrow
              disableHoverListener={!isSyncing}
            >
              <MenuItem
                onClick={
                  isSyncing
                    ? undefined
                    : () => {
                      handleMenuClose();
                      onSync();
                    }
                }
                sx={{
                  py: 1.5,
                  opacity: isSyncing ? 0.5 : 1,
                  cursor: isSyncing ? 'not-allowed' : 'pointer',
                  '&:hover': {
                    backgroundColor: isSyncing
                      ? 'transparent'
                      : 'rgba(0, 0, 0, 0.04)',
                  },
                }}
              >
                <ListItemIcon>
                  {isSyncing ? (
                    <CircularProgress size={18} />
                  ) : (
                    <SyncIcon sx={{ color: '#1976d2' }} />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={
                    isSynced ? `Unsync ${syncLabel}` : `Sync ${syncLabel}`
                  }
                  secondary={
                    lastSyncTime ? new Date(lastSyncTime).toLocaleString() : ''
                  }
                  primaryTypographyProps={{
                    fontSize: 14,
                    fontWeight: 500,
                  }}
                  secondaryTypographyProps={{ fontSize: 12 }}
                />
              </MenuItem>
            </Tooltip>
          )}

          {onExecute && (
            <Tooltip
              title={executeDisabled ? executeDisabledTooltip : ''}
              placement="left"
              arrow
              disableHoverListener={!executeDisabled}
            >
              <MenuItem
                onClick={executeDisabled ? undefined : handleExecuteClick}
                sx={{
                  py: 1.5,
                  opacity: executeDisabled ? 0.5 : 1,
                  cursor: executeDisabled ? 'not-allowed' : 'pointer',
                  '&:hover': {
                    backgroundColor: executeDisabled
                      ? 'transparent'
                      : 'rgba(0, 0, 0, 0.04)',
                  },
                }}
              >
                <ListItemIcon
                  sx={{ color: executeDisabled ? '#999' : '#ea2525ff' }}
                >
                  {executeIcon}
                </ListItemIcon>
                <ListItemText
                  primary={executeLabel}
                  primaryTypographyProps={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: executeDisabled ? '#999' : 'inherit',
                  }}
                />
              </MenuItem>
            </Tooltip>
          )}
        </Menu>
      )}
    </ButtonGroup>
  );
};

export default SplitButton;
