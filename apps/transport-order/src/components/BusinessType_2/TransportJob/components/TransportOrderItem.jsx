// src/components/BranchItem.jsx
import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Paper, Typography, Box, Chip, Tooltip } from '@mui/material';
import { Business, DragIndicator } from '@mui/icons-material';
import { getPackageQty } from '../../../../utils/transportOrderUtils';

export default function TransportOrderItem({ transportOrder }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `transportOrder-${transportOrder.id}`,
    data: { type: 'transportOrder', transportOrder },
  });

  // Format delivery date for tooltip
const formatDeliveryDate = (dateString) => {
  if (!dateString) return "No delivery date available";
  const date = new Date(dateString);
  return `Delivery Date: ${date.toLocaleDateString('en-US', { 
    year: 'numeric',
    month: 'long', 
    day: 'numeric'
  })}`;
};


  const deliveryDateTooltip = formatDeliveryDate(transportOrder.deliveryDateFrom);

  return (
    <Tooltip 
      title={deliveryDateTooltip} 
      placement="right"
      arrow
      enterDelay={500}
    >
      <Paper
        ref={setNodeRef}
        {...attributes}
        {...listeners}
        elevation={0} // Remove default elevation
        sx={{
          width: 180, // Fixed width
          height: 32, // Fixed height
          bgcolor: '#488DDA',
          color: 'primary.contrastText',
          px: 1, // Reduced horizontal padding
          py: 0.25, // Reduced vertical padding
          my: 0.5,
          borderRadius: '6px',
          cursor: 'grab',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: isDragging ? 0.5 : 1,
          transform: isDragging ? 'scale(1.05)' : 'scale(1)',
          transition: 'all 0.2s ease',
          border: '1px solid rgb(255, 255, 255)',
          boxShadow: (theme) => `1px 1px 1.8px 0px ${theme.palette.primary.main}`,
          // Prevent text selection
          userSelect: 'none',
          WebkitUserSelect: 'none',
          MozUserSelect: 'none',
          msUserSelect: 'none',
          '&:hover': {
            borderColor: 'secondary.main',
            boxShadow: (theme) => `2px 2px 3px 0px ${theme.palette.primary.main}`, // Enhanced shadow on hover
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0, flex: 1 }}>
          <Business sx={{ fontSize: 16 }} />
          <Typography 
            variant="body2" 
            fontWeight="medium"
            sx={{ 
              fontSize: '0.75rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              lineHeight: 1
            }}
          >
            {transportOrder.name || transportOrder.branchName}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Chip
            label={getPackageQty(transportOrder) || "N/A"}
            size="small"
            sx={{
              bgcolor: 'background.paper',
              color: 'primary.main',
              fontWeight: 'bold',
              fontSize: '0.65rem',
              height: 20,
              minHeight: 20,
              '& .MuiChip-label': {
                px: 0.5,
                py: 0
              }
            }}
          />
          <DragIndicator sx={{ fontSize: 14, opacity: 0.8 }} />
        </Box>
      </Paper>
    </Tooltip>
  );
}
