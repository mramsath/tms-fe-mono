import React from 'react';
import { Button, ButtonGroup, useMediaQuery } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import AddIcon from '@mui/icons-material/Add';

const SplitButton = ({
  label,
  onLabelClick,
  onArrowClick,
  labelIcon = <AddIcon />,
  disabled = false,
  sx = {},
}) => {
  const isXs = useMediaQuery('(max-width:900px)');

  // Main color variables
  const mainBg = '#313131';
  const hoverBg = '#222';
  const borderColor = '#fff';
  const textColor = '#fff';
  const disabledBg = '#d3d3d3';
  const disabledText = '#fff';

  return (
    <ButtonGroup
      variant="contained"
      sx={{
        borderRadius: 2,
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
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
          borderRadius: '6px 0 0 6px',
          px: 2.5,
          height: 38,
          border: 'none !important',
          borderColor: 'transparent !important',
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: disabled ? disabledBg : hoverBg,
            border: 'none !important',
            borderColor: 'transparent !important',
          },
        }}
      >
        {isXs ? labelIcon : label}
      </Button>
      <Button
        onClick={onArrowClick}
        disabled={disabled}
        sx={{
          backgroundColor: disabled ? disabledBg : mainBg,
          color: disabled ? disabledText : textColor,
          minWidth: 40,
          borderLeft: `1px solid ${borderColor}`,
          borderRadius: '0 6px 6px 0',
          height: 38,
          '&:hover': {
            backgroundColor: disabled ? disabledBg : hoverBg,
          },
        }}
      >
        <KeyboardArrowDownIcon />
      </Button>
    </ButtonGroup>
  );
};

export default SplitButton;
