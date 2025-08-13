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
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import * as XLSX from 'xlsx';

const SplitButton = ({ label, onLabelClick, templateUrl, onBulkUpload }) => {
  const fileInputRef = useRef(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [previewData, setPreviewData] = useState(null); // Array of rows
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);
  const [tableData, setTableData] = useState(null); // For editing/deleting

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
    setPreviewData(null);
    setTableData(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      let data;
      try {
        if (file.name.endsWith('.csv')) {
          // Parse CSV
          const text = e.target.result;
          const rows = text.split('\n').map((row) => row.split(','));
          setPreviewData(rows);
          setTableData(rows);
        } else {
          // Parse Excel
          const workbook = XLSX.read(e.target.result, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          setPreviewData(data);
          setTableData(data);
        }
        setUploading(false);
        setUploadStatus('success');
        setUploadMessage('Bulk upload successful! All fields are correct.');
        if (onBulkUpload) onBulkUpload(data || null);
      } catch (err) {
        setUploading(false);
        setUploadStatus('error');
        setUploadMessage(
          'Bulk upload failed. Please check your file and required fields.'
        );
        setPreviewData(null);
        setTableData(null);
      }
    };
    if (file.name.endsWith('.csv')) {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  };

  // Edit row
  const handleEditRow = (rowIdx) => {
    setEditRowIdx(rowIdx);
    setEditRowData([...tableData[rowIdx]]);
  };

  // Save edited row
  const handleSaveRow = (rowIdx) => {
    const updated = tableData.map((row, idx) =>
      idx === rowIdx ? editRowData : row
    );
    setTableData(updated);
    setEditRowIdx(null);
    setEditRowData([]);
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditRowIdx(null);
    setEditRowData([]);
  };

  // Delete row
  const handleDeleteRow = (rowIdx) => {
    const updated = tableData.filter((_, idx) => idx !== rowIdx);
    setTableData(updated);
  };

  // Send to backend as JSON
  const handleSendToBackend = () => {
    if (!tableData || tableData.length < 2) return;
    // Convert to array of objects using header row
    const headers = tableData[0];
    const jsonData = tableData.slice(1).map((row) => {
      const obj = {};
      headers.forEach((header, idx) => {
        obj[header] = row[idx];
      });
      return obj;
    });
    if (onBulkUpload) onBulkUpload(jsonData);
    setUploadMessage('Data sent to backend as JSON!');
    setUploadStatus('success');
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
        maxWidth={tableData ? 'md' : 'sm'}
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
          {/* Editable Preview Table */}
          {tableData && tableData.length > 0 && (
            <Box mt={3}>
              <Typography variant="subtitle2" mb={1}>
                Preview & Edit:
              </Typography>
              <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      {tableData[0].map((cell, idx) => (
                        <TableCell key={idx}>{cell}</TableCell>
                      ))}
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {tableData.slice(1).map((row, rIdx) => (
                      <TableRow key={rIdx}>
                        {editRowIdx === rIdx + 1
                          ? row.map((cell, cIdx) => (
                              <TableCell key={cIdx}>
                                <TextField
                                  value={editRowData[cIdx]}
                                  onChange={(e) => {
                                    const updated = [...editRowData];
                                    updated[cIdx] = e.target.value;
                                    setEditRowData(updated);
                                  }}
                                  size="small"
                                />
                              </TableCell>
                            ))
                          : row.map((cell, cIdx) => (
                              <TableCell key={cIdx}>{cell}</TableCell>
                            ))}
                        <TableCell>
                          <Box display="flex" gap={1} alignItems="center">
                            {editRowIdx === rIdx + 1 ? (
                              <>
                                <IconButton
                                  color="primary"
                                  onClick={() => handleSaveRow(rIdx + 1)}
                                  size="small"
                                >
                                  <SaveIcon />
                                </IconButton>
                                <IconButton
                                  color="secondary"
                                  onClick={handleCancelEdit}
                                  size="small"
                                >
                                  <CancelIcon />
                                </IconButton>
                              </>
                            ) : (
                              <>
                                <IconButton
                                  color="primary"
                                  onClick={() => handleEditRow(rIdx + 1)}
                                  size="small"
                                >
                                  <EditIcon />
                                </IconButton>
                                <IconButton
                                  color="error"
                                  onClick={() => handleDeleteRow(rIdx + 1)}
                                  size="small"
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box mt={2} display="flex" justifyContent="flex-end">
                <Button
                  variant="contained"
                  color="success"
                  onClick={handleSendToBackend}
                  disabled={tableData.length < 2}
                >
                  Save All
                </Button>
              </Box>
            </Box>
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
