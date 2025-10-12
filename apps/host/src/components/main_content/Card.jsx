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
        minWidth: 0, // Let grid handle the sizing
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
      <CardContent sx={{ 
        p: { xs: 2, sm: 2, md: 1.5, lg: 2 } // Reduced padding on tablet
      }}>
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
                p: { xs: 1.5, sm: 1.5, md: 1, lg: 1.5 }, // Smaller padding on tablet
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
                  fontSize: { xs: '40px', sm: '40px', md: '32px', lg: '40px' } // Smaller icon on tablet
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
            transition: 'color 0.3s ease',
            fontSize: { xs: '2rem', sm: '2rem', md: '1.75rem', lg: '2rem' } // Smaller font on tablet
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
