import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { LoadingSpinner } from '@tms/shared';
import { getOrderAuditHistory } from '../../../services/TransportOrderService';
import { formatAuditEventDetails } from '../../../utils/auditHistoryUtils';

const formatLocalTime = (value) => {
  if (!value) return null;
  try {
    return new Date(value).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return null;
  }
};

const OrderAuditHistoryDialog = ({ open, order, onClose }) => {
  const [auditData, setAuditData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !order?.id) return;

    let cancelled = false;

    const loadAudit = async () => {
      setLoading(true);
      setAuditData(null);
      try {
        const history = await getOrderAuditHistory(order.id);
        if (!cancelled) setAuditData(history);
      } catch (error) {
        console.error('Error fetching audit details:', error);
        if (!cancelled) setAuditData({ orderId: order.id, events: [], error: true });
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadAudit();

    return () => {
      cancelled = true;
    };
  }, [open, order?.id]);

  if (!order) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="h6" sx={{ flex: 1, fontWeight: 700 }}>
          Audit Details - Order #{order.orderNo || order.id}
        </Typography>
        <IconButton aria-label="close" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <LoadingSpinner size={40} message="Loading audit details..." />
          </Box>
        ) : auditData ? (
          <TableContainer>
            {auditData.error && (
              <Typography variant="body2" color="error" sx={{ mb: 2 }}>
                Failed to load audit history. Please try again.
              </Typography>
            )}
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>When</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Event</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Details</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>By</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(auditData.events || []).map((event) => (
                  <TableRow key={event.id}>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {formatLocalTime(event.occurredAt) ||
                        (event.occurredAt
                          ? new Date(event.occurredAt).toLocaleString()
                          : '-')}
                    </TableCell>
                    <TableCell>
                      {event.eventType === 'QUANTITY_ADJUSTMENT'
                        ? 'Quantity adjustment'
                        : event.eventType === 'STATUS_CHANGE'
                          ? 'Status change'
                          : event.eventType || '-'}
                    </TableCell>
                    <TableCell>{formatAuditEventDetails(event)}</TableCell>
                    <TableCell>{event.performedBy || '-'}</TableCell>
                  </TableRow>
                ))}
                {(!auditData.events || auditData.events.length === 0) &&
                  !auditData.error && (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        <Typography variant="body2" color="text.secondary">
                          No audit events recorded for this order.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Typography variant="body2" color="text.secondary">
            No audit data available
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="contained" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default OrderAuditHistoryDialog;
