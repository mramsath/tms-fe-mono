import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Typography,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  TextField,
} from '@mui/material';
import React, { useRef } from 'react';
import { useState } from 'react';

const mainBg = '#313131';
const hoverBg = '#222';
const borderColor = '#444';
const textColor = '#fff';
const disabledBg = '#d3d3d3';

const ExcelUpload = ({
  handleDownloadTemplate,
  handleFileUpload,
  uploadStatus,
  uploadMessage,
  uploading,
  showPresetOptions = false,
  btnSx = {},
  multiple = false,
}) => {
  const fileInputRef = useRef(null);
  const todayStr = (() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  })();
  const [preset, setPreset] = useState('morning');
  const [orderTime, setOrderTime] = useState('04:00');
  const [deliveryTime, setDeliveryTime] = useState('06:00');
  const [orderDate, setOrderDate] = useState(todayStr);
  const [deliveryDate, setDeliveryDate] = useState(todayStr);

  const onDownload = () => {
    if (typeof handleDownloadTemplate === 'function') {
      if (preset === 'custom') {
        handleDownloadTemplate({
          type: 'custom',
          order: orderTime,
          delivery: deliveryTime,
          orderDate,
          deliveryDate,
        });
      } else {
        handleDownloadTemplate(preset);
      }
    }
  };

  return (
    <React.Fragment>
      <Box>
        {showPresetOptions && (
          <FormControl component="fieldset" sx={{ mb: 1, width: '100%' }}>
            <FormLabel component="legend">Template preset</FormLabel>
            <RadioGroup
              row
              aria-label="template-preset"
              name="template-preset"
              value={preset}
              sx={{ display: 'flex', justifyContent: 'space-between' }}
              onChange={(e) => setPreset(e.target.value)}
            >
              <FormControlLabel
                value="morning"
                control={<Radio />}
                label="Morning"
              />
              <FormControlLabel
                value="evening"
                control={<Radio />}
                label="Evening"
              />
              <FormControlLabel
                value="custom"
                control={<Radio />}
                label="Custom"
              />
            </RadioGroup>

            {preset === 'custom' && (
              <Box display="flex" flexDirection="column" gap={1} mt={1}>
                <Box display="flex" gap={1} alignItems="center">
                  <TextField
                    label="Order date"
                    type="date"
                    size="small"
                    value={orderDate}
                    onChange={(e) => setOrderDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                  />
                  <TextField
                    label="Order time"
                    type="time"
                    size="small"
                    value={orderTime}
                    onChange={(e) => setOrderTime(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{ step: 60 }}
                    fullWidth
                  />
                </Box>
                <Box display="flex" gap={1} alignItems="center">
                  <TextField
                    label="Delivery date"
                    type="date"
                    size="small"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                  />
                  <TextField
                    label="Delivery time"
                    type="time"
                    size="small"
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{ step: 60 }}
                    fullWidth
                  />
                </Box>
              </Box>
            )}
          </FormControl>
        )}
        {handleDownloadTemplate && (
          <Box display="flex" gap={1} mb={1}>
            <Button
              variant="outlined"
              fullWidth
              onClick={onDownload}
              sx={{
                borderColor: mainBg,
                color: mainBg,
                fontWeight: 600,
                '&:hover': {
                  borderColor: hoverBg,
                  backgroundColor: '#f5f5f5',
                  color: hoverBg,
                },
                ...btnSx,
              }}
            >
              Download Template
            </Button>
          </Box>
        )}

        <Button
          variant="contained"
          fullWidth
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          sx={{
            backgroundColor: uploading ? disabledBg : mainBg,
            color: textColor,
            fontWeight: 600,
            // '&:hover': {
            //   backgroundColor: uploading ? disabledBg : hoverBg,
            //   color: textColor,
            // },
            ...btnSx,
          }}
        >
          {multiple ? 'Upload Excel/CSV Files' : 'Upload Excel/CSV'}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx, .xls, .csv"
          onChange={handleFileUpload}
          style={{ display: 'none' }}
          multiple={multiple}
        />
      </Box>
      {uploading && (
        <Box display="flex" alignItems="center" gap={1} mt={2}>
          <CircularProgress size={20} sx={{ color: mainBg }} />
          <Typography variant="body2" sx={{ color: mainBg }}>
            Uploading...
          </Typography>
        </Box>
      )}
      {/* {uploadStatus === 'success' && (
        <Alert
          severity="success"
          sx={{ mt: 2, backgroundColor: '#e8f5e9', color: mainBg }}
        >
          {uploadMessage}
        </Alert>
      )}
      {uploadStatus === 'error' && (
        <Alert
          severity="error"
          sx={{ mt: 2, backgroundColor: '#ffebee', color: mainBg }}
        >
          {uploadMessage}
        </Alert>
      )} */}
    </React.Fragment>
  );
};

export default ExcelUpload;
