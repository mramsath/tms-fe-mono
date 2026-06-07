import React, { useState, useEffect, useCallback } from 'react';
import { Box, Typography, TextField, MenuItem } from '@mui/material';

// simple debounce hook
const useDebounce = (value, delay = 400) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};

const ErpMetadataForm = React.memo(
  ({ erpMeta = {}, erpMetaErrors = {}, onChange }) => {
    const [localMeta, setLocalMeta] = useState(erpMeta);

    // keep local state in sync if parent changes externally
    useEffect(() => {
      setLocalMeta(erpMeta);
    }, [erpMeta]);

    // debounce updates to parent
    const debouncedMeta = useDebounce(localMeta, 400);

    useEffect(() => {
      if (!onChange) return;

      Object.keys(debouncedMeta).forEach((key) => {
        if (debouncedMeta[key] !== erpMeta[key]) {
          onChange(key, debouncedMeta[key]);
        }
      });
    }, [debouncedMeta, onChange, erpMeta]);

    const handleChange = useCallback((key, value) => {
      setLocalMeta((prev) => ({
        ...prev,
        [key]: value,
      }));
    }, []);

    return (
      <Box mb={2}>
        <Box
          mt={1}
          display="grid"
          gridTemplateColumns="repeat(2, minmax(0, 1fr))"
          gap={2}
        >
          {/* Request Date */}
          <TextField
            label="Request Date"
            type="date"
            value={localMeta.orderDate || ''}
            onChange={(e) => handleChange('orderDate', e.target.value)}
            size="small"
            fullWidth
            error={Boolean(erpMetaErrors.orderDate)}
            helperText={erpMetaErrors.orderDate || ''}
            InputLabelProps={{ shrink: true }}
          />

          {/* Delivery Date — required after import; not taken from Excel Production Date */}
          <TextField
            label="Delivery Date"
            type="date"
            value={localMeta.deliveryDate || ''}
            onChange={(e) => handleChange('deliveryDate', e.target.value)}
            size="small"
            fullWidth
            required
            error={Boolean(erpMetaErrors.deliveryDate)}
            helperText={
              erpMetaErrors.deliveryDate ||
              'Required — choose the delivery date for all imported orders'
            }
            InputLabelProps={{ shrink: true }}
          />

          {/* Branch Name (restaurantName) hidden — branch comes from ERP matrix columns */}
          {/* <TextField
            label="Branch Name"
            value={localMeta.restaurantName || ''}
            onChange={(e) => handleChange('restaurantName', e.target.value)}
            size="small"
            fullWidth
            error={Boolean(erpMetaErrors.restaurantName)}
            helperText={erpMetaErrors.restaurantName || ''}
          /> */}

          {/* Department */}
          {/* <TextField
            label="Department Name"
            value={localMeta.departmentName || ''}
            onChange={(e) => handleChange('departmentName', e.target.value)}
            size="small"
            fullWidth
            error={Boolean(erpMetaErrors.departmentName)}
            helperText={erpMetaErrors.departmentName || ''}
          /> */}

          {/* Shift */}
          <TextField
            select
            label="Shift Name"
            value={localMeta.shiftName || ''}
            onChange={(e) => handleChange('shiftName', e.target.value)}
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
  }
);

export default ErpMetadataForm;
