import React, { useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TextField,
} from '@mui/material';

const mainBg = '#313131';
const hoverBg = '#222';
const borderColor = '#444';
const textColor = '#fff';
const disabledBg = '#d3d3d3';

const VehicleExcelModal = ({
  handleDownloadTemplate,
  handleFileUpload,
  uploadStatus,
  uploadMessage,
  uploading,
  tableData,
  children,
}) => {
  const fileInputRef = useRef(null);
  return (
    <>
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
      {/* Editable Preview Table */}
      {tableData && tableData.length > 0 && (
        <Box mt={2}>
          {/* <TableContainer
            component={Paper}
            sx={{
              maxHeight: 300,
              backgroundColor: '#fafafa',
              border: `1px solid ${borderColor}`,
              borderRadius: 2,
            }}
          > */}
          {children}
          {/* </TableContainer> */}
        </Box>
      )}
    </>
  );
};

export default VehicleExcelModal;
