import React from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import AddBusinessOutlinedIcon from '@mui/icons-material/AddBusinessOutlined';

const UnassignedGeofencesPanel = ({
  geofences = [],
  loading = false,
  creatingGeofenceId = null,
  onCreateBranch,
  onRefresh,
  refreshing = false,
}) => {
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={4}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (!geofences.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        No unassigned geofences available. Sync from Wialon to import new geofences.
      </Typography>
    );
  }

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
        gap={1}
        flexWrap="wrap"
      >
        <Typography variant="body2" color="text.secondary">
          {geofences.length} unassigned geofence
          {geofences.length !== 1 ? 's' : ''} ready to link as branches.
        </Typography>
        {onRefresh && (
          <Button size="small" onClick={onRefresh} disabled={refreshing}>
            {refreshing ? 'Refreshing…' : 'Refresh list'}
          </Button>
        )}
      </Box>

      <TableContainer sx={{ maxHeight: 420 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Geofence</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Description</TableCell>
              <TableCell sx={{ fontWeight: 700, width: 90 }}>ID</TableCell>
              <TableCell sx={{ fontWeight: 700, width: 150 }} align="right">
                Action
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {geofences.map((geofence) => {
              const isCreating = creatingGeofenceId === geofence.id;

              return (
                <TableRow key={geofence.id} hover>
                  <TableCell>{geofence.name}</TableCell>
                  <TableCell sx={{ textTransform: 'capitalize' }}>
                    <Chip
                      label={geofence.type || '—'}
                      size="small"
                      variant="outlined"
                      sx={{ height: 22, fontSize: '0.7rem' }}
                    />
                  </TableCell>
                  <TableCell>{geofence.description || '—'}</TableCell>
                  <TableCell>{geofence.id ?? '—'}</TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={
                        isCreating ? (
                          <CircularProgress size={14} color="inherit" />
                        ) : (
                          <AddBusinessOutlinedIcon sx={{ fontSize: 16 }} />
                        )
                      }
                      disabled={Boolean(creatingGeofenceId)}
                      onClick={() => onCreateBranch?.(geofence)}
                    >
                      {isCreating ? 'Creating…' : 'Create Branch'}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default UnassignedGeofencesPanel;
