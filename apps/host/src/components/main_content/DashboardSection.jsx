import React, { useState } from 'react';
import { Box, Typography, IconButton, Collapse } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { getTenantColors } from '@tms/shared';

const DashboardSection = ({
  title,
  subtitle,
  children,
  userEmail,
  action,
  fillHeight = false,
  collapsible = false,
  defaultExpanded = true,
  compact = false,
}) => {
  const tenantColors = getTenantColors(userEmail);
  const labelColor = tenantColors.primaryDark || tenantColors.primary || tenantColors.textPrimary;
  const [expanded, setExpanded] = useState(defaultExpanded);
  const showHeader = Boolean(title || subtitle || action || collapsible);

  const toggleExpanded = () => {
    if (collapsible) setExpanded((prev) => !prev);
  };

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        ...(fillHeight && {
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minHeight: 0,
        }),
      }}
    >
      {showHeader && (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          mb: expanded ? (compact ? 1 : 1.5) : 0,
          gap: 1,
          flexWrap: 'wrap',
          flexShrink: 0,
        }}
      >
        <Box
          onClick={collapsible ? toggleExpanded : undefined}
          role={collapsible ? 'button' : undefined}
          tabIndex={collapsible ? 0 : undefined}
          onKeyDown={
            collapsible
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleExpanded();
                  }
                }
              : undefined
          }
          sx={{
            cursor: collapsible ? 'pointer' : 'default',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 0.5,
            flex: 1,
          }}
        >
          <Box>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 600,
                color: labelColor,
                fontSize: { xs: '0.9rem', sm: '1rem' },
                pb: 0.5,
                borderBottom: `2px solid ${tenantColors.primary}30`,
                display: 'inline-block',
              }}
            >
              {title}
            </Typography>
            {subtitle && (
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  mt: 0.5,
                  color: tenantColors.textMuted || 'text.secondary',
                  fontSize: '0.75rem',
                }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
          {collapsible && (
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                toggleExpanded();
              }}
              aria-expanded={expanded}
              aria-label={expanded ? 'Collapse section' : 'Expand section'}
              sx={{
                color: labelColor,
                transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease',
                mt: 0.25,
              }}
            >
              <ExpandMoreIcon fontSize="small" />
            </IconButton>
          )}
        </Box>
        {action}
      </Box>
      )}
      {collapsible ? (
        <Collapse in={expanded}>
          <Box sx={fillHeight ? { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' } : undefined}>
            {children}
          </Box>
        </Collapse>
      ) : (
        <Box sx={fillHeight ? { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' } : undefined}>
          {children}
        </Box>
      )}
    </Box>
  );
};

export default DashboardSection;
