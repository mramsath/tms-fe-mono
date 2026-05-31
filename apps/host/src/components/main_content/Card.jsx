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

const Card = ({ title, content, subtitle, icon, trend, trendValue, userEmail, onClick, variant = 'default' }) => {
  const tenantColors = getTenantColors(userEmail);
  const labelColor = tenantColors.primaryDark || tenantColors.primary || tenantColors.textPrimary;
  const isClickable = typeof onClick === 'function';
  const isHero = variant === 'hero';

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
        mb: isHero ? 0 : 0.5,
        height: '100%',
        backgroundColor: tenantColors.cardBackground,
        boxShadow: isHero ? `0 2px 8px ${tenantColors.shadow}` : `0 1px 4px ${tenantColors.shadow}`,
        borderRadius: isHero ? '10px' : '6px',
        border: `1px solid ${isHero ? tenantColors.primary + '25' : tenantColors.borderLight}`,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: isClickable ? 'pointer' : 'default',
        overflow: 'hidden',
        '&:hover': {
          transform: isClickable ? 'translateY(-2px)' : 'none',
          boxShadow: isHero ? `0 4px 16px ${tenantColors.shadow}` : `0 2px 8px ${tenantColors.shadow}`,
          borderColor: isClickable ? tenantColors.primary : undefined,
          cursor: isClickable ? 'pointer' : 'default',
        },
        '&:focus-visible': {
          outline: `2px solid ${tenantColors.primary}`,
          outlineOffset: 2,
        },
      }}
    >
      <CardContent sx={{ 
        p: isHero ? { xs: 1.5, sm: 2 } : { xs: 0.75, sm: 1, md: 1 },
        width: '100%',
        boxSizing: 'border-box'
      }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: isHero ? 1 : 0.5,
          }}
        >
          <Typography
            variant="caption"
            sx={{ 
              fontWeight: 700,
              color: labelColor,
              transition: 'color 0.3s ease',
              fontSize: isHero ? '0.8rem' : '0.75rem',
              textTransform: isHero ? 'none' : undefined,
              letterSpacing: isHero ? '0.01em' : undefined,
            }}
          >
            {title}
          </Typography>
          {icon && (
            <Box
              sx={{
                backgroundColor: isHero ? `${tenantColors.primary}15` : tenantColors.hover,
                borderRadius: '50%',
                p: isHero ? 0.75 : 0.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
                flexShrink: 0,
                '& svg': {
                  color: tenantColors.primary,
                  transition: 'color 0.3s ease',
                  fontSize: isHero ? 22 : undefined,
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
            fontWeight: 700, 
            mb: subtitle ? 0.25 : 0.5,
            color: tenantColors.textPrimary,
            transition: 'color 0.3s ease',
            fontSize: isHero
              ? { xs: '1.75rem', sm: '2rem' }
              : { xs: '1rem', sm: '1.25rem' },
            lineHeight: 1.2,
          }}
        >
          {content}
        </Typography>

        {subtitle && (
          <Typography
            variant="caption"
            sx={{
              display: 'block',
              color: tenantColors.textMuted || 'text.secondary',
              fontSize: isHero ? '0.8rem' : '0.7rem',
              fontWeight: 500,
              mt: 0.25,
            }}
          >
            {subtitle}
          </Typography>
        )}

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
