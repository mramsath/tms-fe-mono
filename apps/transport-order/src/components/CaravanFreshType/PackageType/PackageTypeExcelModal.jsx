import React, { useEffect, useState } from 'react';
import { Alert, Box, Button, Typography } from '@mui/material';
import { ExcelUpload } from '@tms/shared';
import { useTranslation } from 'react-i18next';

const PackageTypeExcelModal = ({
  handleDownloadTemplate,
  handleFileUpload,
  uploadStatus,
  uploadMessage,
  uploading,
  tableData,
  children,
  onBack,
}) => {
  const [showTableOnly, setShowTableOnly] = useState(false);
  const { t } = useTranslation('transportOrder');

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
              {t('packageTypes.previewUploadedData')}
            </Typography>
            <Button variant="outlined" size="small" onClick={handleBackClick}>
              {t('actions.cancel')}
            </Button>
          </Box>
          {children}
        </Box>
      )}
    </>
  );
};

export default PackageTypeExcelModal;

