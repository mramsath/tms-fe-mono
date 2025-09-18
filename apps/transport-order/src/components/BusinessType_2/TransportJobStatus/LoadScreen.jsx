import React from 'react';
import { Box, Typography, Paper, Chip, LinearProgress, Button, IconButton } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

const LoadCard = ({ title, id, status, progress, itemsTotal, itemsCount }) => {
  const getStatusChip = () => {
    if (status === 'Dispatched') return <Chip label="Dispatched" size="small" sx={{ backgroundColor: '#E8F5E9', color: '#388E3C' }} />;
    if (status === 'In Progress') return <Chip label="In Progress" size="small" sx={{ backgroundColor: '#E3F2FD', color: '#1976D2' }} />;
    return <Chip label="Not Started" size="small" sx={{ backgroundColor: '#F5F5F5', color: '#666' }} />;
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2, borderColor: '#E6EEF6' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LocalShippingIcon sx={{ color: '#2979FF' }} />
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 'medium' }}>{title}</Typography>
            <Typography variant="caption" color="text.secondary">#{id}</Typography>
          </Box>
          {getStatusChip()}
        </Box>
        <Typography variant="caption" color="text.secondary">Arrival 10:00 am | Dispatch - 10:45 am</Typography>
      </Box>

      <Box sx={{ mt: 2 }}>
        <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 4 }} />
        <Typography variant="caption" color="text.secondary" sx={{ float: 'right' }}>{progress}%</Typography>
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

const LoadScreen = ({ onBack, job }) => {
  return (
    <Box sx={{ p: 3, backgroundColor: '#f7f7f7', minHeight: '90vh' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        {onBack && (
          <IconButton size="small" onClick={onBack}><ArrowBackIcon /></IconButton>
        )}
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


