import React, { useState } from 'react';
import { Box, Grid, IconButton, Button, TextField, MenuItem } from '@mui/material';
import GridViewIcon from '@mui/icons-material/GridView';
import ListIcon from '@mui/icons-material/List';
import AddIcon from '@mui/icons-material/Add';
import { useTranslation } from 'react-i18next';
import WarehouseCard from './WarehouseCard';

const WarehousePage = () => {
  const { t } = useTranslation('warehouse');
  const [viewMode, setViewMode] = useState('grid');
  const [filters, setFilters] = useState({
    search: '',
    status: 'all'
  });

  // Dummy data for warehouses
  const warehouses = [
    {
      id: 1,
      warehouseName: 'Main Warehouse',
      location: 'Colombo',
      capacity: 1000,
      managerName: 'John Doe',
      contactNumber: '+94 77 123 4567',
      status: 'ACTIVE'
    },
    {
      id: 2,
      warehouseName: 'North Warehouse',
      location: 'Jaffna',
      capacity: 500,
      managerName: 'Jane Smith',
      contactNumber: '+94 77 234 5678',
      status: 'ACTIVE'
    },
    {
      id: 3,
      warehouseName: 'South Warehouse',
      location: 'Galle',
      capacity: 750,
      managerName: 'Mike Johnson',
      contactNumber: '+94 77 345 6789',
      status: 'INACTIVE'
    }
  ];

  const fields = [
    { 
      key: 'warehouseName', 
      label: t('warehouseName'),
      align: 'left'
    },
    { 
      key: 'location', 
      label: t('location'),
      align: 'left'
    },
    { 
      key: 'capacity', 
      label: t('capacity'),
      align: 'left',
      render: (value) => `${value} m³`
    },
    { 
      key: 'managerName', 
      label: t('manager'),
      align: 'left'
    },
    { 
      key: 'contactNumber', 
      label: t('contact'),
      align: 'left'
    },
    { 
      key: 'status', 
      label: t('status'),
      align: 'center',
      render: (value) => (
        <Box
          sx={{
            backgroundColor: value === 'ACTIVE' ? '#e8f5e9' : '#ffebee',
            color: value === 'ACTIVE' ? '#2e7d32' : '#c62828',
            padding: '4px 8px',
            borderRadius: '4px',
            fontWeight: 500,
            display: 'inline-block'
          }}
        >
          {value}
        </Box>
      )
    }
  ];

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddWarehouse = () => {
    // TODO: Implement add warehouse functionality
    console.log('Add warehouse clicked');
  };

  const handleEditWarehouse = (id) => {
    // TODO: Implement edit warehouse functionality
    console.log('Edit warehouse clicked', id);
  };

  const handleDeleteWarehouse = (id) => {
    // TODO: Implement delete warehouse functionality
    console.log('Delete warehouse clicked', id);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" gap={1}>
          <IconButton 
            onClick={() => handleViewModeChange('grid')}
            sx={{ 
              color: viewMode === 'grid' ? '#0E4E97' : 'inherit',
              backgroundColor: viewMode === 'grid' ? 'rgba(14, 78, 151, 0.08)' : 'transparent'
            }}
          >
            <GridViewIcon />
          </IconButton>
          <IconButton 
            onClick={() => handleViewModeChange('list')}
            sx={{ 
              color: viewMode === 'list' ? '#0E4E97' : 'inherit',
              backgroundColor: viewMode === 'list' ? 'rgba(14, 78, 151, 0.08)' : 'transparent'
            }}
          >
            <ListIcon />
          </IconButton>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddWarehouse}
          sx={{
            backgroundColor: '#0E4E97',
            '&:hover': {
              backgroundColor: '#0a3d7a'
            }
          }}
        >
          {t('addWarehouse')}
        </Button>
      </Box>

      <Box display="flex" gap={2} mb={3}>
        <TextField
          label={t('search')}
          variant="outlined"
          size="small"
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          sx={{ width: 300 }}
        />
        <TextField
          select
          label={t('status')}
          variant="outlined"
          size="small"
          value={filters.status}
          onChange={(e) => handleFilterChange('status', e.target.value)}
          sx={{ width: 200 }}
        >
          <MenuItem value="all">{t('all')}</MenuItem>
          <MenuItem value="ACTIVE">{t('active')}</MenuItem>
          <MenuItem value="INACTIVE">{t('inactive')}</MenuItem>
        </TextField>
      </Box>

        <Grid container spacing={3}>
          {warehouses.map((warehouse) => (
            <Grid item xs={12} sm={6} md={4} key={warehouse.id}>
              <WarehouseCard
                warehouse={warehouse}
                onEdit={handleEditWarehouse}
                onDelete={handleDeleteWarehouse}
              />
            </Grid>
          ))}
        </Grid>
      
    </Box>
  );
};

export default WarehousePage;