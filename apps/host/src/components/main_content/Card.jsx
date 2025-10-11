import React from 'react';
import {
  Card as MuiCard,
  CardContent,
  Typography,
  Box,
  Divider,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { getTenantColors } from '@tms/shared';

const Card = ({ title, content, icon, trend, trendValue, userEmail }) => {
  const tenantColors = getTenantColors(userEmail);
  return (
    <MuiCard
      sx={{
        minWidth: 275,
        mb: 2,
        height: '100%',
        backgroundColor: tenantColors.cardBackground,
        boxShadow: `0 2px 8px ${tenantColors.shadow}`,
        borderRadius: '12px',
        border: `1px solid ${tenantColors.borderLight}`,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-6px)',
          boxShadow: `0 8px 24px ${tenantColors.shadow}`,
          borderColor: tenantColors.primary,
          cursor: 'pointer',
        },
      }}
    >
      <CardContent sx={{ p: 2 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 1,
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{ 
              fontWeight: 500,
              color: tenantColors.textMuted,
              transition: 'color 0.3s ease'
            }}
          >
            {title}
          </Typography>
          {icon && (
            <Box
              sx={{
                backgroundColor: tenantColors.hover,
                borderRadius: '50%',
                p: 1.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: tenantColors.primary,
                  transform: 'scale(1.1)',
                },
                '& svg': {
                  color: tenantColors.primary,
                  transition: 'color 0.3s ease',
                }
              }}
            >
              {icon}
            </Box>
          )}
        </Box>

        <Typography
          variant="h4"
          component="div"
          sx={{ 
            fontWeight: 600, 
            mb: 1,
            color: tenantColors.textPrimary,
            transition: 'color 0.3s ease'
          }}
        >
          {content}
        </Typography>

        {trend && trendValue && (
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
            {trend === 'up' ? (
              <TrendingUpIcon sx={{ 
                color: tenantColors.success, 
                mr: 0.5,
                transition: 'color 0.3s ease'
              }} />
            ) : (
              <TrendingDownIcon sx={{ 
                color: tenantColors.error, 
                mr: 0.5,
                transition: 'color 0.3s ease'
              }} />
            )}
            <Typography
              variant="body2"
              sx={{ 
                fontWeight: 500,
                color: trend === 'up' ? tenantColors.success : tenantColors.error,
                transition: 'color 0.3s ease'
              }}
            >
              {trendValue} {trend === 'up' ? 'increase' : 'decrease'}
            </Typography>
          </Box>
        )}
      </CardContent>
    </MuiCard>
  );
};

export default Card;
