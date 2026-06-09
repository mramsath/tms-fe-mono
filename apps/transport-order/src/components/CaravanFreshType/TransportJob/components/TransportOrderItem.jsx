// src/components/BranchItem.jsx
import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Paper, Typography, Box, Chip, Tooltip } from '@mui/material';
import { Business, DragIndicator } from '@mui/icons-material';
import { CircularProgress } from '@mui/material';
import {
  getBranchCrateCounts,
  getCrateColorStyle,
  getTransportOrderCrateCounts,
} from '../../../../utils/transportOrderUtils';

export default function TransportOrderItem({
  transportOrder,
  selectedDate,
  isSavingRoute,
  packageSummaryByBranch,
}) {
  // Normalize date for comparison (date only, no time)
  const normalizeDate = (date) => {
    if (!date) return null;
    const d = new Date(date);
    if (isNaN(d.getTime())) return null;
    d.setHours(0, 0, 0, 0);
    return d;
  };

  // Get the best available delivery date field
  const getDeliveryDateValue = React.useCallback(() => {
    return (
      transportOrder.deliveryDateFrom ||
      transportOrder.earliestDeliveryDate ||
      transportOrder.deliveryDate ||
      transportOrder.orderDate ||
      null
    );
  }, [
    transportOrder.deliveryDateFrom,
    transportOrder.earliestDeliveryDate,
    transportOrder.deliveryDate,
    transportOrder.orderDate,
  ]);

  // Check if the order's delivery date is in the past (compared to today)
  const isPastDate = React.useMemo(() => {
    const deliveryValue = getDeliveryDateValue();
    if (!deliveryValue) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day for accurate comparison

    const deliveryDate = normalizeDate(deliveryValue);
    if (!deliveryDate) return false;

    return deliveryDate < today;
  }, [getDeliveryDateValue]);

  // Check if order date matches the selected date
  const orderDateMatchesSelectedDate = React.useMemo(() => {
    // If no selectedDate is provided, allow all non-past orders (backward compatibility)
    if (!selectedDate) return true;

    const deliveryValue = getDeliveryDateValue();
    if (!deliveryValue) return false;

    const orderDate = normalizeDate(deliveryValue);
    const selected = normalizeDate(selectedDate);

    if (!orderDate || !selected) return false;

    return orderDate.getTime() === selected.getTime();
  }, [getDeliveryDateValue, selectedDate]);

  // Disable dragging if:
  // 1. Order is from past (always disabled)
  // 2. Order date doesn't match selectedDate (when selectedDate is provided, only enable if dates match)
  const isDraggingDisabled = isPastDate || !orderDateMatchesSelectedDate;

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `transportOrder-${transportOrder.id}`,
    data: { type: 'transportOrder', transportOrder },
    disabled: isDraggingDisabled, // Disable dragging when dates don't match
  });

  const crateCounts = React.useMemo(() => {
    const branchId = transportOrder.branchId || transportOrder.deliveryLocationId;
    const fromSummary = getBranchCrateCounts(packageSummaryByBranch, branchId);
    if (fromSummary.length > 0) return fromSummary;
    return getTransportOrderCrateCounts(transportOrder);
  }, [packageSummaryByBranch, transportOrder]);

  // Format delivery date for tooltip
  const formatDeliveryDate = (dateString) => {
    if (!dateString) return 'No delivery date available';

    const date = new Date(dateString);

    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Determine tooltip message based on date status
  let deliveryDateTooltip;
  if (isPastDate) {
    deliveryDateTooltip = `${formatDeliveryDate(
      getDeliveryDateValue()
    )} - Past date (cannot be dragged)`;
  } else if (selectedDate && !orderDateMatchesSelectedDate) {
    const orderDate = normalizeDate(getDeliveryDateValue());
    const selected = normalizeDate(selectedDate);
    if (orderDate && selected && orderDate > selected) {
      deliveryDateTooltip = `${formatDeliveryDate(
        getDeliveryDateValue()
      )} - Can only be dragged to routes for the same date`;
    } else {
      deliveryDateTooltip = `${formatDeliveryDate(
        getDeliveryDateValue()
      )} - Date mismatch (cannot be dragged to this route date)`;
    }
  } else {
    deliveryDateTooltip = formatDeliveryDate(getDeliveryDateValue());
  }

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
        {...(!isDraggingDisabled ? listeners : {})}
        elevation={0}
        sx={{
          position: 'relative', // ✅ needed for overlay
          width: 'auto',
          height: 32,
          bgcolor: isDraggingDisabled ? '#9E9E9E' : '#488DDA',
          color: 'primary.contrastText',
          px: 1,
          py: 0.25,
          my: 0.5,
          borderRadius: '6px',
          cursor: isSavingRoute
            ? 'progress'
            : isDraggingDisabled
            ? 'not-allowed'
            : 'grab',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: isSavingRoute
            ? 0.7
            : isDragging
            ? 0.35
            : isDraggingDisabled
            ? 0.6
            : 1,
          transition: 'opacity 0.15s ease, box-shadow 0.15s ease',
          border: '1px solid rgb(255, 255, 255)',
          boxShadow: (theme) =>
            isDraggingDisabled
              ? `1px 1px 1.8px 0px ${theme.palette.grey[400]}`
              : `1px 1px 1.8px 0px ${theme.palette.primary.main}`,
          userSelect: 'none',
          '&:hover': {
            borderColor: isDraggingDisabled ? 'grey.400' : 'secondary.main',
            boxShadow: (theme) =>
              isDraggingDisabled
                ? `1px 1px 1.8px 0px ${theme.palette.grey[400]}`
                : `2px 2px 3px 0px ${theme.palette.primary.main}`,
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            minWidth: 0,
            flex: 1,
          }}
        >
          {/* <Business sx={{ fontSize: 16 }} /> */}
          <DragIndicator
            sx={{ fontSize: 14, opacity: isDraggingDisabled ? 0.3 : 0.8 }}
          />
          <Typography
            variant="body2"
            fontWeight="medium"
            sx={{
              fontSize: '0.75rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              lineHeight: 1,
            }}
          >
            {transportOrder.name || transportOrder.branchName}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {crateCounts.map((crate) => {
            const style = getCrateColorStyle(crate.name);

            return (
              <Chip
                key={crate.name}
                label={crate.count}
                size="small"
                sx={{
                  bgcolor: style.backgroundColor,
                  color: style.color,
                  fontWeight: 'bold',
                  fontSize: '0.65rem',
                  height: 20,
                  minHeight: 20,
                  '& .MuiChip-label': {
                    px: 0.6,
                    py: 0,
                  },
                }}
              />
            );
          })}
        </Box>
        {isSavingRoute && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255,255,255,0.35)',
              borderRadius: '6px',
              backdropFilter: 'blur(1px)',
            }}
          >
            <CircularProgress size={18} thickness={5} />
          </Box>
        )}
      </Paper>
    </Tooltip>
  );
}
