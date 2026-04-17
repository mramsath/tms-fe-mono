import React from 'react';
import { Box, Typography, TextField, MenuItem } from '@mui/material';

const ErpMetadataForm = ({ erpMeta = {}, erpMetaErrors = {}, onChange }) => {
  return (
    <Box mb={2}>
      <Typography variant="subtitle2" fontWeight={600}>
        ERP Metadata
      </Typography>

      <Box
        mt={1}
        display="grid"
        gridTemplateColumns="repeat(2, minmax(0, 1fr))"
        gap={2}
      >
        {/* Request Date */}
        <Box display="flex" flexDirection="column">
          <Typography
            variant="body2"
            sx={{
              mb: 0.5,
              color: erpMetaErrors.orderDate ? 'error.main' : 'text.secondary',
            }}
          >
            Request Date
          </Typography>
          <TextField
            type="date"
            value={erpMeta.orderDate || ''}
            onChange={(e) => onChange?.('orderDate', e.target.value)}
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
            inputProps={{ placeholder: 'YYYY-MM-DD' }}
          />
          {erpMetaErrors.orderDate && (
            <Typography color="error" variant="caption" sx={{ mt: 0.5 }}>
              {erpMetaErrors.orderDate}
            </Typography>
          )}
        </Box>

        {/* Production Date */}
        <Box display="flex" flexDirection="column">
          <Typography
            variant="body2"
            sx={{
              mb: 0.5,
              color: erpMetaErrors.deliveryDate
                ? 'error.main'
                : 'text.secondary',
            }}
          >
            Production Date
          </Typography>
          <TextField
            type="date"
            value={erpMeta.deliveryDate || ''}
            onChange={(e) => onChange?.('deliveryDate', e.target.value)}
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
            inputProps={{ placeholder: 'YYYY-MM-DD' }}
          />
          {erpMetaErrors.deliveryDate && (
            <Typography color="error" variant="caption" sx={{ mt: 0.5 }}>
              {erpMetaErrors.deliveryDate}
            </Typography>
          )}
        </Box>

        {/* Restaurant Name */}
        <TextField
          label="Restaurant Name"
          value={erpMeta.restaurantName || ''}
          onChange={(e) => onChange?.('restaurantName', e.target.value)}
          size="small"
          fullWidth
          error={Boolean(erpMetaErrors.restaurantName)}
          helperText={erpMetaErrors.restaurantName || ''}
        />

        {/* Department Name */}
        <TextField
          label="Department Name"
          value={erpMeta.departmentName || ''}
          onChange={(e) => onChange?.('departmentName', e.target.value)}
          size="small"
          fullWidth
          error={Boolean(erpMetaErrors.departmentName)}
          helperText={erpMetaErrors.departmentName || ''}
        />

        {/* Shift Name */}
        <TextField
          select
          label="Shift Name"
          value={erpMeta.shiftName || ''}
          onChange={(e) => onChange?.('shiftName', e.target.value)}
          size="small"
          fullWidth
          error={Boolean(erpMetaErrors.shiftName)}
          helperText={erpMetaErrors.shiftName || ''}
        >
          {['MORNING', 'EVENING'].map((option) => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </TextField>
      </Box>
    </Box>
  );
};

export default React.memo(ErpMetadataForm);
