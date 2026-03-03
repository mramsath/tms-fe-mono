import React, { useState } from 'react';
import {
  Box,
  IconButton,
  Tooltip,
  Typography,
  Popover,
  Button,
} from '@mui/material';
import { ChevronLeft, ChevronRight, CalendarToday } from '@mui/icons-material';
import { Calendar } from 'primereact/calendar';

export default function DatePickerSection({
  selectedDate,
  formatDate,
  onDateChange,
  isToday,
}) {
  const [anchorEl, setAnchorEl] = useState(null);

  const handleCalendarClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCalendarClose = () => {
    setAnchorEl(null);
  };

  // Function to navigate dates (prev/next day)
  const navigateDate = (direction) => {
    const newDate = new Date(selectedDate);

    if (direction === 'left') {
      newDate.setDate(newDate.getDate() - 1);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }

    onDateChange(newDate);
  };

  // Calendar date selection
  const handleDateSelect = (date) => {
    onDateChange(date);
    handleCalendarClose();
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 1, sm: 0.75, md: 1 },
      }}
    >
      {/* Quick Today Button - Only show when not on today's page */}
      {!isToday(selectedDate) && (
        <Tooltip title="Go to Today">
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              const today = new Date();
              onDateChange(today);
            }}
            sx={{
              minWidth: { xs: '60px', sm: '55px', md: '50px' },
              height: { xs: '32px', sm: '36px', md: '36px' },
              fontSize: { xs: '0.75rem', sm: '0.7rem', md: '0.75rem' },
              textTransform: 'none',
              color: 'primary.main',
              borderColor: 'primary.main',
              px: { xs: 1, sm: 0.75, md: 0.5 },
              '&:hover': {
                bgcolor: 'primary.50',
                borderColor: 'primary.main',
              },
            }}
          >
            Today
          </Button>
        </Tooltip>
      )}

      {/* Date Picker Component */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          bgcolor: 'white',
          borderRadius: { xs: 1, sm: 1, md: 0.75 },
          border: '1px solid',
          borderColor: 'primary.main',
          overflow: 'hidden',
          height: { xs: '40px', sm: '38px', md: '36px' },
          '&:hover': { borderColor: 'primary.main' },
        }}
      >
        <Tooltip title="Previous Day">
          <IconButton
            onClick={() => navigateDate('left')}
            size="small"
            sx={{
              color: 'primary.main',
              p: { xs: 0.5, sm: 0.375, md: 0.25 },
            }}
          >
            <ChevronLeft sx={{ fontSize: { xs: 20, sm: 18, md: 16 } }} />
          </IconButton>
        </Tooltip>

        <Tooltip title="Select Date">
          <Box
            onClick={handleCalendarClick}
            sx={{
              display: 'flex',
              alignItems: 'center',
              px: { xs: 1, sm: 1, md: 0.75 },
              py: { xs: 0.25, sm: 0.375, md: 0.25 },
              height: { xs: '40px', sm: '40px', md: '36px' },
              cursor: 'pointer',
              '&:hover': { bgcolor: 'grey.100' },
            }}
          >
            <CalendarToday
              sx={{
                color: 'primary.main',
                fontSize: { xs: 18, sm: 14, md: 12 },
                mr: { xs: 0.5, sm: 0.375, md: 0.25 },
              }}
            />
            <Typography
              variant="body2"
              color="primary"
              sx={{
                fontSize: {
                  xs: '0.875rem',
                  sm: '0.7rem',
                  md: '0.75rem',
                },
              }}
            >
              {formatDate(selectedDate)}
            </Typography>
          </Box>
        </Tooltip>

        <Tooltip title="Next Day">
          <IconButton
            onClick={() => navigateDate('right')}
            size="small"
            sx={{
              color: 'primary.main',
              p: { xs: 0.5, sm: 0.375, md: 0.25 },
            }}
          >
            <ChevronRight sx={{ fontSize: { xs: 20, sm: 18, md: 16 } }} />
          </IconButton>
        </Tooltip>

        {/* Calendar Popover */}
        <Popover
          open={Boolean(anchorEl)}
          anchorEl={anchorEl}
          onClose={handleCalendarClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'center',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'center',
          }}
        >
          <Box sx={{ p: 2 }}>
            <Calendar
              value={selectedDate}
              onChange={(e) => handleDateSelect(e.value)}
              inline
              showButtonBar
            />
          </Box>
        </Popover>
      </Box>
    </Box>
  );
}
