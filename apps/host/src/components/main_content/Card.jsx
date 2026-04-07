import React from 'react';
import {
  Card as MuiCard,
  CardContent,
  Typography,
  Box,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { getTenantColors } from '@tms/shared';

const Card = ({ title, content, icon, trend, trendValue, userEmail, onClick }) => {
  const tenantColors = getTenantColors(userEmail);
  const labelColor = tenantColors.primaryDark || tenantColors.primary || tenantColors.textPrimary;
  const isClickable = typeof onClick === 'function';
  return (
    <MuiCard
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onClick(event);
              }
            }
          : undefined
      }
      sx={{
        minWidth: 0,
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        mb: 0.5,
        height: '100%',
        backgroundColor: tenantColors.cardBackground,
        boxShadow: `0 1px 4px ${tenantColors.shadow}`,
        borderRadius: '6px',
        border: `1px solid ${tenantColors.borderLight}`,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: isClickable ? 'pointer' : 'default',
        overflow: 'hidden',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 2px 8px ${tenantColors.shadow}`,
          borderColor: tenantColors.primary,
          cursor: isClickable ? 'pointer' : 'default',
        },
        '&:focus-visible': {
          outline: `2px solid ${tenantColors.primary}`,
          outlineOffset: 2,
        },
      }}
    >
      <CardContent sx={{ 
        p: { xs: 0.75, sm: 1, md: 1 },
        width: '100%',
        boxSizing: 'border-box'
      }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 0.5,
          }}
        >
          <Typography
            variant="caption"
            sx={{ 
              fontWeight: 700,
              color: labelColor,
              transition: 'color 0.3s ease',
              fontSize: '0.65rem'
            }}
          >
            {title}
          </Typography>
          {icon && (
            <Box
              sx={{
                backgroundColor: tenantColors.hover,
                borderRadius: '50%',
                p: 0.5,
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
          variant="h6"
          component="div"
          sx={{ 
            fontWeight: 600, 
            mb: 0.5,
            color: tenantColors.textPrimary,
            transition: 'color 0.3s ease',
            fontSize: { xs: '1rem', sm: '1.25rem' }
          }}
        >
          {content}
        </Typography>

        {trend && trendValue && (
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
            {trend === 'up' ? (
              <TrendingUpIcon sx={{ 
                color: tenantColors.success, 
                mr: 0.25,
                fontSize: 14,
                transition: 'color 0.3s ease'
              }} />
            ) : (
              <TrendingDownIcon sx={{ 
                color: tenantColors.error, 
                mr: 0.25,
                fontSize: 14,
                transition: 'color 0.3s ease'
              }} />
            )}
            <Typography
              variant="caption"
              sx={{ 
                fontWeight: 500,
                color: trend === 'up' ? tenantColors.success : tenantColors.error,
                transition: 'color 0.3s ease',
                fontSize: '0.65rem'
              }}
            >
              {trendValue} {trend === 'up' ? '↑' : '↓'}
            </Typography>
          </Box>
        )}
      </CardContent>
    </MuiCard>
  );
};

export default Card;
