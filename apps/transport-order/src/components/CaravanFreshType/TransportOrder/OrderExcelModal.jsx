import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert,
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
import { ExcelUpload } from '@tms/shared';

const OrderExcelModal = ({
  handleDownloadTemplate,
  handleFileUpload,
  uploadStatus,
  uploadMessage,
  uploading,
  tableData,
  children,
}) => {
  return (
    <>
      <ExcelUpload
        handleDownloadTemplate={handleDownloadTemplate}
        handleFileUpload={handleFileUpload}
        uploadStatus={uploadStatus}
        uploadMessage={uploadMessage}
        uploading={uploading}
        showPresetOptions={true}
      />
      {/* Editable Preview Table */}
      {tableData && tableData.length > 0 && <Box mt={2}>{children}</Box>}
    </>
  );
};

export default OrderExcelModal;
