import {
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
  Paper,
  IconButton,
} from '@mui/material';
import { CloudUpload, Delete } from '@mui/icons-material';
import React, { useRef, useState } from 'react';

const mainBg = '#313131';
const hoverBg = '#222';
const textColor = '#fff';
const disabledBg = '#d3d3d3';

const ExcelUpload = ({
  handleDownloadTemplate,
  handleFileUpload,
  uploading,
  showPresetOptions = false,
  btnSx = {},
  multiple = false,
}) => {
  const fileInputRef = useRef(null);

  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const todayStr = new Date().toISOString().split('T')[0];

  const [preset, setPreset] = useState('morning');
  const [orderTime, setOrderTime] = useState('04:00');
  const [deliveryTime, setDeliveryTime] = useState('06:00');
  const [orderDate, setOrderDate] = useState(todayStr);
  const [deliveryDate, setDeliveryDate] = useState(todayStr);

  /* =============================
     FILE HANDLING
  ============================= */
  const processFiles = (files) => {
    const fileArray = Array.from(files);
    setSelectedFiles(fileArray);
    handleFileUpload({ target: { files: fileArray } });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.length) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleSelect = (e) => {
    processFiles(e.target.files);
  };

  const removeFile = (index) => {
    const updated = [...selectedFiles];
    updated.splice(index, 1);
    setSelectedFiles(updated);
  };

  /* =============================
     TEMPLATE DOWNLOAD
  ============================= */
  const onDownload = () => {
    if (!handleDownloadTemplate) return;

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
  };

  return (
    <>
      {/* ===== PRESET OPTIONS ===== */}
      {showPresetOptions && (
        <FormControl sx={{ mb: 2, width: '100%' }}>
          <FormLabel>Template preset</FormLabel>
          <RadioGroup
            row
            value={preset}
            onChange={(e) => setPreset(e.target.value)}
            sx={{ justifyContent: 'space-between' }}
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
            <Box mt={1} display="flex" flexDirection="column" gap={1}>
              <Box display="flex" gap={1}>
                <TextField
                  type="date"
                  size="small"
                  value={orderDate}
                  onChange={(e) => setOrderDate(e.target.value)}
                  fullWidth
                />
                <TextField
                  type="time"
                  size="small"
                  value={orderTime}
                  onChange={(e) => setOrderTime(e.target.value)}
                  fullWidth
                />
              </Box>

              <Box display="flex" gap={1}>
                <TextField
                  type="date"
                  size="small"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  fullWidth
                />
                <TextField
                  type="time"
                  size="small"
                  value={deliveryTime}
                  onChange={(e) => setDeliveryTime(e.target.value)}
                  fullWidth
                />
              </Box>
            </Box>
          )}
        </FormControl>
      )}

      {/* ===== DOWNLOAD BUTTON ===== */}
      {handleDownloadTemplate && (
        <Button
          variant="outlined"
          fullWidth
          onClick={onDownload}
          sx={{ mb: 2, fontWeight: 600, ...btnSx }}
        >
          Download Template
        </Button>
      )}

      {/* ===== DRAG & DROP AREA ===== */}
      <Paper
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        sx={{
          p: 3,
          textAlign: 'center',
          border: '2px dashed',
          borderColor: dragActive ? mainBg : '#ccc',
          backgroundColor: dragActive ? '#f5f5f5' : '#fafafa',
          cursor: 'pointer',
          transition: '0.2s',
        }}
      >
        <CloudUpload sx={{ fontSize: 40, color: mainBg }} />

        <Typography fontWeight={600}>
          Drag & drop {multiple ? 'files' : 'a file'} here
        </Typography>

        <Typography variant="body2" color="textSecondary">
          or click to browse
        </Typography>

        <Typography variant="caption" display="block" mt={1}>
          Supports .xlsx, .xls, .csv
        </Typography>
      </Paper>

      <input
        ref={fileInputRef}
        type="file"
        hidden
        multiple={multiple}
        accept=".xlsx,.xls,.csv"
        onChange={handleSelect}
      />

      {/* ===== FILE LIST ===== */}
      {selectedFiles.length > 0 && (
        <Box mt={2}>
          <Typography variant="subtitle2" mb={1}>
            Selected Files
          </Typography>

          {selectedFiles.map((file, i) => (
            <Box
              key={i}
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              p={1}
              border="1px solid #eee"
              borderRadius={1}
              mb={1}
            >
              <Typography variant="body2">{file.name}</Typography>

              {/* <IconButton size="small" onClick={() => removeFile(i)}>
                <Delete fontSize="small" />
              </IconButton> */}
            </Box>
          ))}
        </Box>
      )}

      {/* ===== LOADING ===== */}
      {uploading && (
        <Box display="flex" alignItems="center" gap={1} mt={2}>
          <CircularProgress size={20} />
          <Typography variant="body2">Processing files...</Typography>
        </Box>
      )}
    </>
  );
};

export default ExcelUpload;
