import React, { useEffect, useState } from 'react';
import { Alert, Button, Typography, Box } from '@mui/material';
import { ExcelUpload } from '@tms/shared';

const VehicleExcelModal = ({
  handleDownloadTemplate,
  handleFileUpload,
  uploadStatus,
  uploadMessage,
  uploading,
  tableData,
  children,
}) => {
  const [showTableOnly, setShowTableOnly] = useState(false);

  useEffect(() => {
    if (tableData && tableData.length > 0) {
      setShowTableOnly(true);
    } else {
      setShowTableOnly(false);
    }
  }, [tableData]);

  return (
    <>
      {!showTableOnly && (
        <ExcelUpload
          handleDownloadTemplate={handleDownloadTemplate}
          handleFileUpload={handleFileUpload}
          uploadStatus={uploadStatus}
          uploadMessage={uploadMessage}
          uploading={uploading}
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
            <Button
              variant="outlined"
              size="small"
              onClick={() => setShowTableOnly(false)}
            >
              Back
            </Button>
          </Box>
          {children}
        </Box>
      )}
    </>
  );
};

export default VehicleExcelModal;
