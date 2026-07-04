import React, { useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import { getOrderDeliveryConfirmation } from '../../../utils/deliveryConfirmationUtils';

const CONFIRMATION_STYLES = {
  driver: {
    color: '#0B6B2D',
    icon: CheckCircleIcon,
  },
  branch: {
    color: '#0E4E97',
    icon: CheckCircleIcon,
  },
  pending: {
    color: '#6B7280',
    icon: PendingIcon,
  },
};

const buildConfirmationLines = (order) => {
  const { driver, branchManager } = getOrderDeliveryConfirmation(order);
  const lines = [];

  if (driver.confirmed) {
    lines.push({
      key: 'driver',
      text: 'Driver confirmed',
      type: 'driver',
    });
  }

  if (branchManager.confirmed) {
    lines.push({
      key: 'branch',
      text: 'Branch confirmed',
      type: 'branch',
    });
  }

  if (lines.length === 0) {
    lines.push({ key: 'pending', text: 'Pending', type: 'pending' });
  }

  return lines;
};

const OrderDeliveryConfirmationCell = ({
  order,
  compact = false,
  centered = false,
}) => {
  const lines = useMemo(() => buildConfirmationLines(order), [order]);
  const isCentered = centered || !compact;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: compact ? 'row' : 'column',
        alignItems: isCentered ? 'center' : 'flex-start',
        justifyContent: 'center',
        gap: compact ? 1 : 0.35,
        flexWrap: 'wrap',
        width: '100%',
        py: 0.25,
      }}
    >
      {lines.map((line) => {
        const style = CONFIRMATION_STYLES[line.type] || CONFIRMATION_STYLES.pending;
        const Icon = style.icon;

        return (
        <Box
          key={line.key}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: isCentered ? 'center' : 'flex-start',
            gap: 0.5,
            lineHeight: 1.2,
          }}
        >
          <Icon
            sx={{ fontSize: 14, color: style.color, flexShrink: 0 }}
          />
          <Typography
            variant="caption"
            component="span"
            sx={{
              color: style.color,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              lineHeight: 1.2,
            }}
          >
            {line.text}
          </Typography>
        </Box>
        );
      })}
    </Box>
  );
};

export default OrderDeliveryConfirmationCell;
