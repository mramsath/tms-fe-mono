import React from 'react';
import { Alert, Box, CircularProgress, LinearProgress } from '@mui/material';

/**
 * Shown while ERP bulk save runs (orders + route creation).
 */
const ErpUploadProgressBanner = ({
  uploading = false,
  message = '',
  batchIndex = 0,
  batchTotal = 0,
}) => {
  if (!uploading || !message) return null;

  const showBatchProgress =
    batchTotal > 0 && batchIndex > 0 && batchIndex <= batchTotal;
  const batchPercent = showBatchProgress
    ? Math.round((batchIndex / batchTotal) * 100)
    : null;

  return (
    <Alert
      severity="info"
      icon={<CircularProgress size={18} color="inherit" />}
      sx={{ mb: 2 }}
    >
      <Box>{message}</Box>
      {showBatchProgress && (
        <Box mt={1.5}>
          <LinearProgress
            variant="determinate"
            value={batchPercent}
            sx={{ height: 6, borderRadius: 1 }}
          />
        </Box>
      )}
    </Alert>
  );
};

export default ErpUploadProgressBanner;
