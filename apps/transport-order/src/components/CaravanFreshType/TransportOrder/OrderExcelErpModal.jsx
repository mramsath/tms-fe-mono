import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Typography,
  TextField,
  MenuItem,
} from '@mui/material';
import { ExcelUpload } from '@tms/shared';
import ErpMetadataForm from './ErpMetadataForm';

const OrderExcelErpModal = ({
  handleFileUpload,

  uploadStatus,

  uploadMessage,

  uploading,

  tableData,

  erpMeta = {},
  erpMetaErrors = {},
  onErpMetaChange,

  children,

  onBack,
  btnSx,
  hidePreviewBack = false,
}) => {
  // const [showTableOnly, setShowTableOnly] = useState(false);

  // useEffect(() => {
  //   if (tableData && tableData.length > 0) {
  //     setShowTableOnly(true);
  //   } else {
  //     setShowTableOnly(false);
  //   }
  // }, [tableData]);
  const hasTable = tableData && tableData.length > 0;
  const handleBackClick = () => {
    if (typeof onBack === 'function') {
      onBack();
    }

    setShowTableOnly(false);
  };

  return (
    <>
      {!hasTable && (
        <ExcelUpload
          handleFileUpload={handleFileUpload}
          uploadStatus={uploadStatus}
          uploadMessage={uploadMessage}
          uploading={uploading}
          btnSx={btnSx}
          multiple={true}
        />
      )}

      {hasTable && (
        <Box>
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

            {!hidePreviewBack && (
              <Button variant="outlined" size="small" onClick={handleBackClick}>
                Back
              </Button>
            )}
          </Box>

          {tableData && tableData.length > 0 && (
            <ErpMetadataForm
              erpMeta={erpMeta}
              erpMetaErrors={erpMetaErrors}
              onChange={onErpMetaChange}
            />
          )}

          {children}
        </Box>
      )}
    </>
  );
};

export default React.memo(OrderExcelErpModal);
