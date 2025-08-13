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
          color="primary"
          fullWidth
          onClick={handleDownloadTemplate}
          sx={{ mb: 2 }}
        >
          Download Template
        </Button>
        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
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
          <CircularProgress size={20} />
          <Typography variant="body2">Uploading...</Typography>
        </Box>
      )}
      {uploadStatus === 'success' && (
        <Alert severity="success" sx={{ mt: 2 }}>
          {uploadMessage}
        </Alert>
      )}
      {uploadStatus === 'error' && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {uploadMessage}
        </Alert>
      )}
      {/* Editable Preview Table */}
      {tableData && tableData.length > 0 && children}
    </>
  );
};

export default VehicleExcelModal;
