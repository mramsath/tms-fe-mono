import React from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

const PackageQtyControls = ({
  qty,
  originalQty,
  onChange,
  disabled = false,
  colorCode = '#1976D2',
  size = 'medium',
}) => {
  const fontSize = size === 'small' ? '15px' : '18px';
  const changed =
    originalQty != null && Number(qty) !== Number(originalQty);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
      {!disabled && (
        <IconButton
          size="small"
          onClick={() => onChange(Math.max(0, Number(qty) - 1))}
          disabled={Number(qty) <= 0}
          sx={{ color: colorCode, p: 0.25 }}
          aria-label="Decrease package quantity"
        >
          <RemoveIcon fontSize="small" />
        </IconButton>
      )}
      <Typography
        sx={{
          fontWeight: 700,
          color: colorCode,
          minWidth: 24,
          textAlign: 'center',
          fontSize,
          lineHeight: 1.2,
        }}
      >
        {qty}
      </Typography>
      {!disabled && (
        <IconButton
          size="small"
          onClick={() => onChange(Number(qty) + 1)}
          sx={{ color: colorCode, p: 0.25 }}
          aria-label="Increase package quantity"
        >
          <AddIcon fontSize="small" />
        </IconButton>
      )}
      {changed && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ ml: 0.5, whiteSpace: 'nowrap' }}
        >
          (planned {originalQty})
        </Typography>
      )}
    </Box>
  );
};

export default PackageQtyControls;
