import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Typography,
  TextField,
  MenuItem,
} from '@mui/material';
import { ExcelUpload } from '@tms/shared';

const OrderExcelErpModal = ({
  handleFileUpload,

  uploadStatus,

  uploadMessage,

  uploading,

  tableData,

  erpMeta = {},
  erpMetaErrors = {},
  onErpMetaChange,

  children,

  onBack,
  btnSx,
}) => {
  const [showTableOnly, setShowTableOnly] = useState(false);

  useEffect(() => {
    if (tableData && tableData.length > 0) {
      setShowTableOnly(true);
    } else {
      setShowTableOnly(false);
    }
  }, [tableData]);

  const handleBackClick = () => {
    if (typeof onBack === 'function') {
      onBack();
    }

    setShowTableOnly(false);
  };

  return (
    <>
      {!showTableOnly && (
        <ExcelUpload
          handleFileUpload={handleFileUpload}
          uploadStatus={uploadStatus}
          uploadMessage={uploadMessage}
          uploading={uploading}
          btnSx={btnSx}
          multiple={true}
        />
      )}

      {showTableOnly && tableData && tableData.length > 0 && (
        <Box mt={2}>
          {uploadStatus && (
            <Alert
              severity={uploadStatus === 'success' ? 'success' : 'error'}
              sx={{ mb: 1 }}
            >
              {uploadMessage}
            </Alert>
          )}

          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={1}
          >
            <Typography variant="subtitle1" fontWeight={600}>
              Preview uploaded data
            </Typography>

            <Button variant="outlined" size="small" onClick={handleBackClick}>
              Back
            </Button>
          </Box>

          {tableData && tableData.length > 0 && (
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
                <Box display="flex" flexDirection="column">
                  <Typography variant="body2" sx={{ mb: 0.5, color: erpMetaErrors.orderDate ? 'error.main' : 'text.secondary' }}>
                    Request Date
                  </Typography>
                  <TextField
                    type="date"
                    value={erpMeta.orderDate || ''}
                    onChange={(e) => onErpMetaChange?.('orderDate', e.target.value)}
                    size="small"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    inputProps={{
                      placeholder: 'YYYY-MM-DD',
                    }}
                  />
                  {erpMetaErrors.orderDate && (
                    <Typography color="error" variant="caption" sx={{ mt: 0.5 }}>
                      {erpMetaErrors.orderDate}
                    </Typography>
                  )}
                </Box>
                <Box display="flex" flexDirection="column">
                  <Typography variant="body2" sx={{ mb: 0.5, color: erpMetaErrors.deliveryDate ? 'error.main' : 'text.secondary' }}>
                    Production Date
                  </Typography>
                  <TextField
                    type="date"
                    value={erpMeta.deliveryDate || ''}
                    onChange={(e) => onErpMetaChange?.('deliveryDate', e.target.value)}
                    size="small"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    inputProps={{
                      placeholder: 'YYYY-MM-DD',
                    }}
                  />
                  {erpMetaErrors.deliveryDate && (
                    <Typography color="error" variant="caption" sx={{ mt: 0.5 }}>
                      {erpMetaErrors.deliveryDate}
                    </Typography>
                  )}
                </Box>
                <TextField
                  label="Restaurant Name"
                  value={erpMeta.restaurantName || ''}
                  onChange={(e) =>
                    onErpMetaChange?.('restaurantName', e.target.value)
                  }
                  size="small"
                  fullWidth
                  error={Boolean(erpMetaErrors.restaurantName)}
                  helperText={erpMetaErrors.restaurantName || ''}
                />
                <TextField
                  label="Department Name"
                  value={erpMeta.departmentName || ''}
                  onChange={(e) =>
                    onErpMetaChange?.('departmentName', e.target.value)
                  }
                  size="small"
                  fullWidth
                  error={Boolean(erpMetaErrors.departmentName)}
                  helperText={erpMetaErrors.departmentName || ''}
                />
                <TextField
                  select
                  label="Shift Name"
                  value={erpMeta.shiftName || ''}
                  onChange={(e) =>
                    onErpMetaChange?.('shiftName', e.target.value)
                  }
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
          )}

          {children}
        </Box>
      )}
    </>
  );
};

export default OrderExcelErpModal;
