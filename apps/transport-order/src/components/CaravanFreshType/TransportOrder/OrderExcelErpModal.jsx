import React from 'react';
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
  importSummary = null,

  children,

  onBack,
  btnSx,
  hidePreviewBack = false,
  isUploadDisabled = false,
  isValidatingRouteAssignment = false,
  validationMessage = '',
  validationError = false,
  onAssignRoute,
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
  };

  return (
    <>
      {!hasTable && (
        <>
          {(validationMessage || isValidatingRouteAssignment) && (
            <Box mb={2} display="flex" gap={1} alignItems="center" flexWrap="wrap">
              <Alert
                severity={validationError ? 'error' : 'warning'}
                sx={{ flex: 1, minWidth: 240 }}
              >
                {isValidatingRouteAssignment
                  ? 'Validating route assignment...'
                  : validationMessage}
              </Alert>
              {!validationError && validationMessage && onAssignRoute && (
                <Button
                  variant="contained"
                  size="small"
                  onClick={onAssignRoute}
                >
                  Assign Route
                </Button>
              )}
            </Box>
          )}

          <Box
            sx={{
              position: 'relative',
              borderRadius: 1,
              backgroundColor: isUploadDisabled ? '#f5f5f5' : 'transparent',
              opacity: isUploadDisabled ? 0.65 : 1,
            }}
          >
            <Box
              sx={{
                pointerEvents: isUploadDisabled ? 'none' : 'auto',
              }}
            >
              <ExcelUpload
                handleFileUpload={handleFileUpload}
                uploadStatus={uploadStatus}
                uploadMessage={uploadMessage}
                uploading={uploading}
                btnSx={btnSx}
                multiple={true}
              />
            </Box>
          </Box>
        </>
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

          {importSummary && (
            <Alert severity="info" sx={{ mb: 2 }}>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                Import summary
              </Typography>
              <Typography variant="body2">
                {importSummary.branchCount} branch
                {importSummary.branchCount !== 1 ? 'es' : ''} ·{' '}
                {importSummary.orderCount} order
                {importSummary.orderCount !== 1 ? 's' : ''} ·{' '}
                {importSummary.lineItemCount} product line
                {importSummary.lineItemCount !== 1 ? 's' : ''}
              </Typography>
            </Alert>
          )}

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
