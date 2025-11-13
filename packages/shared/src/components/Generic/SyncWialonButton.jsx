import React from 'react';
import { Box, Button, Typography, CircularProgress } from '@mui/material';
import SyncIcon from '@mui/icons-material/Sync';

/**
 * Reusable Sync Wialon Button component
 * @param {boolean} isSynced - Whether sync is currently active
 * @param {Date|null} lastSyncTime - Last sync timestamp
 * @param {function} onSync - Callback when button is clicked
 * @param {string} [label='Sync Wialon'] - Custom label text (without Sync/Unsync prefix)
 * @param {boolean} [isLoading=false] - Whether an API call is in progress; disables button
 */
const SyncWialonButton = ({
  isSynced,
  lastSyncTime,
  onSync,
  label = 'Wialon',
  isLoading = false,
}) => {
  return (
    <Button
      variant="contained"
      color="success"
      disabled={isLoading}
      sx={{
        whiteSpace: 'nowrap',
        minWidth: '120px',
        padding: '20px 20px',
        height: '40px',
        borderRadius: '8px',
        fontWeight: 600,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        opacity: isLoading ? 0.8 : 1,
        cursor: isLoading ? 'not-allowed' : 'pointer',
      }}
      onClick={onSync}
    >
      {isLoading ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
          <CircularProgress size={16} sx={{ color: 'white' }} />
          <Typography
            sx={{
              fontSize: '12px',
              fontWeight: 600,
              color: 'white',
            }}
          >
            Syncing...
          </Typography>
        </Box>
      ) : (
        <>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box
              sx={{
                fontSize: lastSyncTime ? '12px' : '13px',
                fontWeight: 600,
                mr: 0.5,
              }}
            >
              {isSynced ? `Unsync ${label}` : `Sync ${label}`}
            </Box>
            <SyncIcon sx={{ fontSize: lastSyncTime ? '14px' : '18px' }} />
          </Box>
          {lastSyncTime && (
            <Typography
              variant="caption"
              sx={{
                color: 'rgba(255, 255, 255, 0.9)',
                fontSize: '10px',
                fontWeight: 400,
              }}
            >
              {lastSyncTime.toLocaleString()}
            </Typography>
          )}
        </>
      )}
    </Button>
  );
};

export default SyncWialonButton;
