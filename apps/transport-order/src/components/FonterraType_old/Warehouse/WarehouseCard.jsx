import React from 'react';
import { Box, Card, CardContent, Typography, IconButton, Chip } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'react-i18next';

const WarehouseCard = ({ warehouse, onEdit, onDelete }) => {
  const { t } = useTranslation('warehouse');
  
  return (
    <Card sx={{ 
      width: '100%', 
      maxWidth: 345, 
      borderRadius: 2,
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      transition: 'transform 0.2s, box-shadow 0.2s',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
      }
    }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Typography variant="h6" component="div" sx={{ fontWeight: 600, mb: 1 }}>
            {warehouse.warehouseName}
          </Typography>
          <Box>
            <IconButton 
              size="small" 
              onClick={() => onEdit(warehouse.id)}
              sx={{ color: '#0E4E97' }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton 
              size="small" 
              onClick={() => onDelete(warehouse.id)}
              sx={{ color: '#d32f2f' }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {warehouse.location}
        </Typography>
        
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="body2">
            {t('capacity')}: {warehouse.capacity} m³
          </Typography>
          <Typography variant="body2">
            {t('manager')}: {warehouse.managerName}
          </Typography>
        </Box>
        
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="body2">
            {t('contact')}: {warehouse.contactNumber}
          </Typography>
          <Chip 
            label={warehouse.status} 
            size="small"
            sx={{ 
              backgroundColor: warehouse.status === 'ACTIVE' ? '#e8f5e9' : '#ffebee',
              color: warehouse.status === 'ACTIVE' ? '#2e7d32' : '#c62828',
              fontWeight: 500
            }}
          />
        </Box>
      </CardContent>
    </Card>
  );
};

export default WarehouseCard; 