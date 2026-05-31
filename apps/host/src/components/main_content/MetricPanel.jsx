import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { getTenantColors } from '@tms/shared';

const MetricPanel = ({ title, icon, items = [], userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  const labelColor = tenantColors.primaryDark || tenantColors.primary || tenantColors.textPrimary;

  if (!items.length) return null;

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 1.5, sm: 2 },
        backgroundColor: tenantColors.cardBackground,
        borderRadius: '10px',
        border: `1px solid ${tenantColors.borderLight}`,
        boxShadow: `0 1px 4px ${tenantColors.shadow}`,
        height: '100%',
        boxSizing: 'border-box',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
        {icon && (
          <Box
            sx={{
              backgroundColor: `${tenantColors.primary}12`,
              borderRadius: '50%',
              p: 0.75,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              '& svg': { color: tenantColors.primary, fontSize: 18 },
            }}
          >
            {icon}
          </Box>
        )}
        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: labelColor, fontSize: '0.85rem' }}>
          {title}
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: `repeat(${Math.min(items.length, 3)}, 1fr)` },
          gap: { xs: 1.25, sm: 1.5 },
        }}
      >
        {items.map(({ label, value }) => (
          <Box key={label}>
            <Typography
              variant="caption"
              sx={{ color: tenantColors.textMuted || 'text.secondary', fontSize: '0.75rem', fontWeight: 600 }}
            >
              {label}
            </Typography>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, color: tenantColors.textPrimary, fontSize: '1.25rem', lineHeight: 1.3 }}
            >
              {value}
            </Typography>
          </Box>
        ))}
      </Box>
    </Paper>
  );
};

export default MetricPanel;
