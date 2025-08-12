import React, { useRef, useState } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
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
} from '@mui/material';

const SplitButton = ({
  label,
  onLabelClick,
  templateUrl, // URL for template download
  onBulkUpload, // callback for bulk upload with parsed data
}) => {
  const fileInputRef = useRef(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // 'success' | 'error' | null
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploading, setUploading] = useState(false);

  // Download template handler
  const handleDownloadTemplate = () => {
    if (templateUrl) {
      window.open(templateUrl, '_blank');
    }
  };

  // File upload handler
  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadStatus(null);
    setUploadMessage('');
    // Simulate parsing and upload
    setTimeout(() => {
      // Simulate validation: success if file name contains "valid"
      const isSuccess = file.name.toLowerCase().includes('valid');
      setUploading(false);
      setUploadStatus(isSuccess ? 'success' : 'error');
      setUploadMessage(
        isSuccess
          ? 'Bulk upload successful! All fields are correct.'
          : 'Bulk upload failed. Please check your file and required fields.'
      );
      if (onBulkUpload) onBulkUpload(isSuccess ? file : null);
    }, 1200);
  };

  return (
    <div
      style={{
        display: 'inline-flex',
        position: 'relative',
        borderRadius: 6,
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        overflow: 'visible',
      }}
    >
      {/* Main Button */}
      <button
        onClick={onLabelClick}
        style={{
          background: '#1976d2',
          color: '#fff',
          fontWeight: 600,
          padding: '8px 20px',
          border: 'none',
          borderRadius: '6px 0 0 6px',
          cursor: 'pointer',
          outline: 'none',
          fontSize: '15px',
          transition: 'background 0.2s',
          height: '38px',
        }}
        onMouseOver={(e) => (e.currentTarget.style.background = '#1565c0')}
        onMouseOut={(e) => (e.currentTarget.style.background = '#1976d2')}
      >
        {label}
      </button>

      {/* Dropdown Toggle */}
      <button
        onClick={() => setModalOpen(true)}
        style={{
          background: '#1976d2',
          color: '#fff',
          padding: '8px 12px',
          border: 'none',
          borderLeft: '1px solid #1565c0',
          borderRadius: '0 6px 6px 0',
          cursor: 'pointer',
          outline: 'none',
          fontSize: '15px',
          transition: 'background 0.2s',
          display: 'flex',
          alignItems: 'center',
        }}
        onMouseOver={(e) => (e.currentTarget.style.background = '#1565c0')}
        onMouseOut={(e) => (e.currentTarget.style.background = '#1976d2')}
      >
        <KeyboardArrowDownIcon style={{ width: 20, height: 20 }} />
      </button>

      {/* Modal for Bulk Upload */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Bulk Upload</DialogTitle>
        <DialogContent>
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
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalOpen(false)} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default SplitButton;
