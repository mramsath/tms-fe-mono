import React from 'react';
import { Box, Typography } from '@mui/material';
import {
  getTransportOrderItemCount,
  getTransportOrderPackageQty,
} from '../../../utils/transportOrderUtils';

const OrderItemsCratesCell = ({ order }) => {
  const itemCount = getTransportOrderItemCount(order);
  const crateCount = getTransportOrderPackageQty(order);

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0.75,
        px: 1,
        py: 0.5,
        borderRadius: 1,
        bgcolor: '#F5FAFF',
        border: '1px solid #BBDEFB',
        minWidth: 88,
      }}
    >
      <Typography
        variant="caption"
        sx={{ fontWeight: 700, color: '#0B6B2D', fontSize: '0.75rem', lineHeight: 1.2 }}
      >
        {crateCount}
      </Typography>
      <Typography
        variant="caption"
        sx={{ color: '#6B7280', fontSize: '0.7rem', fontWeight: 600, lineHeight: 1.2 }}
      >
        crates
      </Typography>
      <Typography variant="caption" sx={{ color: '#CBD5E1', lineHeight: 1.2 }}>
        ·
      </Typography>
      <Typography
        variant="caption"
        sx={{ fontWeight: 700, color: '#053E7F', fontSize: '0.75rem', lineHeight: 1.2 }}
      >
        {itemCount}
      </Typography>
      <Typography
        variant="caption"
        sx={{ color: '#6B7280', fontSize: '0.7rem', fontWeight: 600, lineHeight: 1.2 }}
      >
        items
      </Typography>
    </Box>
  );
};

export default OrderItemsCratesCell;
