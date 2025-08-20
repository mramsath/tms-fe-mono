import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Typography,
} from '@mui/material';
import React, { useRef } from 'react';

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
}) => {
  const fileInputRef = useRef(null);
  return (
    <React.Fragment>
      <Box mb={2}>
        <Button
          variant="outlined"
          fullWidth
          onClick={handleDownloadTemplate}
          sx={{
            mb: 2,
            borderColor: mainBg,
            color: mainBg,
            fontWeight: 600,
            '&:hover': {
              borderColor: hoverBg,
              backgroundColor: '#f5f5f5',
              color: hoverBg,
            },
          }}
        >
          Download Template
        </Button>
        <Button
          variant="contained"
          fullWidth
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          sx={{
            backgroundColor: uploading ? disabledBg : mainBg,
            color: textColor,
            fontWeight: 600,
            '&:hover': {
              backgroundColor: uploading ? disabledBg : hoverBg,
              color: textColor,
            },
          }}
        >
          Upload Excel/CSV
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx, .xls, .csv"
          onChange={handleFileUpload}
          style={{ display: 'none' }}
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
      {uploadStatus === 'success' && (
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
      )}
    </React.Fragment>
  );
};

export default ExcelUpload;
