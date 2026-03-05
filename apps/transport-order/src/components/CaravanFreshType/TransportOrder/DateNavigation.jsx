import React from 'react';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import { ChevronLeft, ChevronRight, CalendarToday } from '@mui/icons-material';

const DateNavigation = ({
  label,
  onPrev,
  onNext,
  onLabelClick,
  sx,
  labelSx,
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        bgcolor: 'white',
        borderRadius: { xs: 1, sm: 1, md: 0.75 },
        border: '1px solid',
        borderColor: 'grey.300',
        overflow: 'hidden',
        height: '40px',
        '&:hover': { borderColor: 'primary.main' },
        ...sx,
      }}
    >
      <Tooltip title="Previous Day">
        <IconButton
          onClick={onPrev}
          size="small"
          sx={{
            color: 'primary.main',
            p: { xs: 0.5, sm: 0.375, md: 0.25 },
            ...labelSx,
          }}
        >
          <ChevronLeft sx={{ fontSize: { xs: 20, sm: 18, md: 16 } }} />
        </IconButton>
      </Tooltip>

      <Tooltip title="Select Date">
        <Box
          onClick={onLabelClick}
          sx={{
            display: 'flex',
            alignItems: 'center',
            px: { xs: 1, sm: 0.75, md: 0.5 },
            cursor: 'pointer',
            '&:hover': { bgcolor: 'grey.100' },
          }}
        >
          <CalendarToday
            sx={{
              color: 'primary.main',
              fontSize: { xs: 18, sm: 16, md: 14 },
              mr: { xs: 0.5, sm: 0.375, md: 0.25 },
              ...labelSx,
            }}
          />
          <Typography
            variant="body2"
            color="primary"
            sx={{
              fontSize: {
                xs: '0.875rem',
                sm: '0.8rem',
                md: '0.75rem',
              },
              ...labelSx,
            }}
          >
            {label}
          </Typography>
        </Box>
      </Tooltip>

      <Tooltip title="Next Day">
        <IconButton
          onClick={onNext}
          size="small"
          sx={{
            color: 'primary.main',
            p: { xs: 0.5, sm: 0.375, md: 0.25 },
            ...labelSx,
          }}
        >
          <ChevronRight sx={{ fontSize: { xs: 20, sm: 18, md: 16 } }} />
        </IconButton>
      </Tooltip>
    </Box>
  );
};

export default DateNavigation;
