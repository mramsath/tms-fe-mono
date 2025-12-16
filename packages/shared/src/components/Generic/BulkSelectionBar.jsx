import React, { useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  Typography,
} from '@mui/material';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import ConfirmationDialog from './ConfirmationDialog';

const BulkSelectionBar = ({
  selectedCount,
  totalCount,
  allSelected,
  someSelected,
  onToggleAll,
  // Label for the items, e.g. "orders", "drivers"
  itemLabel = 'item',
  icon = <DeleteForeverIcon />,
  primaryActionLabel = 'Delete selected',
  onPrimaryAction,
  // Optional secondary action button, e.g. "Archive"
  secondaryActionLabel,
  onSecondaryAction,
  backgroundColor = '#FDE5E2',
  borderColor = '#F5C7BF',
  // Optional confirmation dialog props
  showConfirmation = true,
  confirmationMessage,
  confirmationHeader,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);

  if (!selectedCount) return null;

  const handlePrimaryActionClick = () => {
    if (showConfirmation && onPrimaryAction) {
      setShowConfirm(true);
    } else if (onPrimaryAction) {
      onPrimaryAction();
    }
  };

  const handleConfirmAccept = () => {
    setShowConfirm(false);
    if (onPrimaryAction) {
      onPrimaryAction();
    }
  };

  const handleConfirmReject = () => {
    setShowConfirm(false);
  };

  const defaultMessage = `Do you really want to ${primaryActionLabel.toLowerCase()} ${selectedCount} ${itemLabel}${
    selectedCount > 1 ? 's' : ''
  }?`;
  const defaultHeader = 'Confirm Action';

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: { xs: 12, sm: 110 },
        left: 0,
        width: '100%',
        zIndex: 100,
        px: { xs: 1, sm: 2 },
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 960,
          bgcolor: backgroundColor,
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          px: { xs: 2.5, sm: 3.5 },
          py: { xs: 1.8, sm: 2.1 },
          boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
          pointerEvents: 'auto',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <FormControlLabel
            control={
              <Checkbox
                checked={allSelected}
                indeterminate={someSelected}
                onChange={(e) => onToggleAll?.(e.target.checked)}
                sx={{
                  color: '#7B1E1E',
                  '&.Mui-checked': {
                    color: '#7B1E1E',
                  },
                }}
              />
            }
            label={
              <Typography
                variant="body2"
                sx={{ fontWeight: 500, color: '#6B1A16' }}
              >
                Select all {totalCount ?? ''} {itemLabel}
                {(totalCount || 0) > 1 ? 's' : ''}
              </Typography>
            }
          />

          <Divider
            orientation="vertical"
            flexItem
            sx={{
              borderColor: 'black',
              opacity: 0.5,
              height: '20px',
              marginTop: '15px',
              marginBottom: '10px',
            }}
          />

          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              px: 1.5,
              py: 0.5,
              borderRadius: '999px',
              color: '#7B1E1E',
            }}
          >
            <Checkbox
              checked={true}
              sx={{
                color: '#D9D9D9',
                '&.Mui-checked': {
                  color: '#7B1E1E',
                },
              }}
            />
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}
            >
              {selectedCount} {itemLabel}
              {selectedCount > 1 ? 's' : ''} selected
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {secondaryActionLabel && onSecondaryAction && (
            <Button
              variant="outlined"
              onClick={onSecondaryAction}
              startIcon={icon}
              sx={{
                minWidth: { xs: 120, sm: 130 },
                height: 36,
                fontWeight: 500,
                textTransform: 'none',
                bgcolor: '#FFFFFF',
                borderColor: '#7B1E1E',
                color: '#7B1E1E',
                '&:hover': {
                  bgcolor: '#FDF5F4',
                  borderColor: '#7B1E1E',
                },
              }}
            >
              {secondaryActionLabel}
            </Button>
          )}

          {onPrimaryAction && (
            <Button
              variant="contained"
              color="error"
              onClick={handlePrimaryActionClick}
              startIcon={icon}
              sx={{
                minWidth: { xs: 140, sm: 150 },
                height: 36,
                textTransform: 'none',
                bgcolor: '#7B1E1E',
                '&:hover': {
                  bgcolor: '#5B130F',
                },
              }}
            >
              {primaryActionLabel}
            </Button>
          )}
        </Box>
      </Box>

      {showConfirmation && (
        <ConfirmationDialog
          visible={showConfirm}
          onAccept={handleConfirmAccept}
          onReject={handleConfirmReject}
          message={confirmationMessage || defaultMessage}
          header={confirmationHeader || defaultHeader}
        />
      )}
    </Box>
  );
};

export default BulkSelectionBar;
