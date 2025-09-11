import React, { useState } from 'react';
import { Button, ButtonGroup, useMediaQuery, Menu, MenuItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import AddIcon from '@mui/icons-material/Add';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import TableChartIcon from '@mui/icons-material/TableChart';
import DescriptionIcon from '@mui/icons-material/Description';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';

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
  onExecute,
  exportLabel = "Export",
  importLabel = "Import",
  executeLabel = "Execute",
}) => {
  const isXs = useMediaQuery('(max-width:900px)');
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  // Main color variables
  const mainBg = '#313131';
  const hoverBg = '#222';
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

  const handleExecuteClick = () => {
    handleMenuClose();
    if (onExecute) {
      onExecute();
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
            <MenuItem onClick={() => handleExportClick('excel')} sx={{ py: 1.5 }}>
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
            <MenuItem onClick={handleImportClick} sx={{ py: 1.5 }}>
              <ListItemIcon>
                <FileUploadIcon sx={{ color: '#2196F3' }} />
              </ListItemIcon>
              <ListItemText 
                primary={importLabel}
                primaryTypographyProps={{
                  fontSize: 14,
                  fontWeight: 500,
                }}
              />
            </MenuItem>
          )}
          
          {onExecute && (
            <MenuItem onClick={handleExecuteClick} sx={{ py: 1.5 }}>
              <ListItemIcon>
                <PlayArrowIcon sx={{ color: '#4CAF50' }} />
              </ListItemIcon>
              <ListItemText 
                primary={executeLabel}
                primaryTypographyProps={{
                  fontSize: 14,
                  fontWeight: 500,
                }}
              />
            </MenuItem>
          )}
        </Menu>
      )}
    </ButtonGroup>
  );
};

export default SplitButton;
