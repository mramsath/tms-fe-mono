import React from 'react';
import { Box, Typography, Paper, Chip, LinearProgress, Button, IconButton } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

const LoadCard = ({ title, id, status, progress, itemsTotal, itemsCount }) => {
  const getStatusChip = () => {
    const base = { height: 22, borderRadius: 999, fontSize: '0.72rem', fontWeight: 600, px: 1.25 };
    if (status === 'Dispatched') return <Chip label="Dispatched" size="small" sx={{ ...base, backgroundColor: '#E8F5E9', color: '#2E7D32' }} />;
    if (status === 'In Progress') return <Chip label="In Progress" size="small" sx={{ ...base, backgroundColor: '#E3F2FD', color: '#1976D2' }} />;
    return <Chip label="Not Started" size="small" sx={{ ...base, backgroundColor: '#F5F5F5', color: '#666666' }} />;
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2, borderColor: '#E6EEF6' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        {/* Left: stop name and id */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <LocalShippingIcon sx={{ color: '#2979FF' }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>{title}</Typography>
            <Typography variant="caption" color="text.secondary">#{id}</Typography>
          </Box>
        </Box>

        {/* Right: schedule info and status chip grouped together */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
            <AccessTimeIcon sx={{ fontSize: 16 }} />
            <Typography variant="caption">Arrival 10:00 am</Typography>
            <Typography variant="caption" sx={{ mx: 0.5 }}>|</Typography>
            <Typography variant="caption">Dispatch - 10:45 am</Typography>
          </Box>
          {getStatusChip()}
        </Box>
      </Box>

      <Box sx={{ mt: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ flex: 1 }}>
            <LinearProgress 
              variant="determinate" 
              value={progress} 
              sx={{ 
                height: 8, 
                borderRadius: 4,
                backgroundColor: progress === 0 ? '#E0E0E0' : '#E3F2FD',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: progress === 100 ? '#4CAF50' : '#2979FF',
                },
              }} 
            />
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ minWidth: 28, textAlign: 'right' }}>{progress}%</Typography>
        </Box>
      </Box>

      <Box sx={{ mt: 2, p: 1.5, borderRadius: 1, backgroundColor: '#F3F8FF' }}>
        <Typography variant="caption" color="text.secondary">Order Items</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mt: 1 }}>
          {Array.from({ length: 9 }).map((_, i) => (
            <Typography key={i} variant="caption">Cake - 3 (60 pieces)</Typography>
          ))}
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
          <Typography variant="caption">{itemsTotal} ({itemsCount} items)</Typography>
        </Box>
      </Box>
    </Paper>
  );
};

const LoadScreen = () => {
  const handleBack = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tab = (params.get('tab') || '').toLowerCase();
      if (tab.startsWith('transport job status/load')) {
        window.location.href = '/?tab=Transport%20Job%20Status';
        return;
      }
    } catch {}
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = '/?tab=Transport%20Job%20Status';
    }
  };

  return (
    <Box sx={{ p: 3, backgroundColor: '#f7f7f7', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <IconButton size="small" onClick={handleBack}><ArrowBackIcon /></IconButton>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>WPL 1234 - Heavy Truck</Typography>
      </Box>

      {[{
        title: 'Bambalapitiya', id: '456', status: 'Dispatched', progress: 100, itemsTotal: 45, itemsCount: 15
      }, {
        title: 'Horana', id: '465', status: 'In Progress', progress: 60, itemsTotal: 27, itemsCount: 9
      }, {
        title: 'Wellawatte', id: '456', status: 'Not Started', progress: 0, itemsTotal: 18, itemsCount: 6
      }, {
        title: 'Slave Island', id: '456', status: 'Not Started', progress: 0, itemsTotal: 33, itemsCount: 9
      }].map((seg, idx) => (
        <LoadCard key={idx} {...seg} />
      ))}

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
        <Button variant="contained">Print</Button>
      </Box>
    </Box>
  );
};

export default LoadScreen;


