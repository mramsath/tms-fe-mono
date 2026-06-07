import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Badge,
  Box,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Menu,
  Tooltip,
  Typography,
} from '@mui/material';
import CellTowerIcon from '@mui/icons-material/CellTower';
import { wialonCallbackWebsocketService } from '../../services/websocketService';
import {
  getAdminWsUrl,
  WIALON_GEOFENCE_CALLBACK_TOPIC,
} from '../../utils/notificationWebSocketUtils';

const MAX_EVENTS = 100;

const OUTCOME_COLORS = {
  SUCCESS: 'success',
  NOTIFIED: 'info',
  IGNORED: 'default',
  NO_MATCH: 'warning',
  ERROR: 'error',
};

const formatTime = (iso) => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

const formatEventLine = (event) => {
  const parts = [
    event.notificationType || event.eventType || 'EVENT',
    event.unit,
    event.zone,
  ].filter(Boolean);
  return parts.join(' · ');
};

const WialonCallbackBell = () => {
  const [events, setEvents] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [connectionState, setConnectionState] = useState('connecting');
  const seenRef = useRef(new Set());
  const subscribedRef = useRef(false);

  const handleIncoming = useCallback((payload) => {
    const key = `${payload.receivedAt}|${payload.unit}|${payload.zone}|${payload.outcome}`;
    if (seenRef.current.has(key)) {
      return;
    }
    seenRef.current.add(key);
    if (seenRef.current.size > MAX_EVENTS * 2) {
      seenRef.current.clear();
    }

    setEvents((prev) => [payload, ...prev].slice(0, MAX_EVENTS));
  }, []);

  const subscribeToFeed = useCallback(() => {
    if (subscribedRef.current) {
      return;
    }
    wialonCallbackWebsocketService.subscribe(
      WIALON_GEOFENCE_CALLBACK_TOPIC,
      handleIncoming
    );
    subscribedRef.current = true;
  }, [handleIncoming]);

  const connectFeed = useCallback(() => {
    const adminWsUrl = getAdminWsUrl();
    setConnectionState('connecting');

    wialonCallbackWebsocketService.connect(
      adminWsUrl,
      () => {
        setConnectionState('connected');
        subscribeToFeed();
      },
      () => {
        setConnectionState('error');
        subscribedRef.current = false;
      }
    );
  }, [subscribeToFeed]);

  useEffect(() => {
    connectFeed();

    return () => {
      wialonCallbackWebsocketService.unsubscribe(WIALON_GEOFENCE_CALLBACK_TOPIC);
      subscribedRef.current = false;
      wialonCallbackWebsocketService.disconnect();
    };
  }, [connectFeed]);

  const unreadCount = events.filter((e) => e.outcome !== 'IGNORED').length;
  const isConnected = connectionState === 'connected';

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
    if (!wialonCallbackWebsocketService.isConnected()) {
      connectFeed();
    } else if (!subscribedRef.current) {
      subscribeToFeed();
    }
  };

  const handleClose = () => setAnchorEl(null);
  const handleClear = () => {
    setEvents([]);
    seenRef.current.clear();
  };

  const emptyMessage = (() => {
    if (connectionState === 'error') {
      return 'Could not connect to admin WebSocket. Check network / redeploy tms-admin.';
    }
    if (isConnected) {
      return 'Connected — waiting for Wialon callbacks…';
    }
    return 'Connecting to admin WebSocket…';
  })();

  return (
    <>
      <Tooltip
        title={
          isConnected
            ? 'Wialon callbacks from TMS (all events)'
            : connectionState === 'error'
              ? 'WebSocket connection failed — click to retry'
              : 'Connecting to Wialon callback feed…'
        }
      >
        <IconButton color="inherit" onClick={handleOpen} sx={{ ml: 1 }}>
          <Badge
            badgeContent={unreadCount}
            color={connectionState === 'error' ? 'error' : 'secondary'}
            max={99}
          >
            <CellTowerIcon />
          </Badge>
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          sx: { width: 420, maxHeight: 480 },
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box>
            <Typography variant="subtitle2" fontWeight={600}>
              Wialon Callback Feed
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              Every geofence webhook TMS receives — no job/order filter
            </Typography>
            <Chip
              label={
                isConnected
                  ? 'Live'
                  : connectionState === 'error'
                    ? 'Disconnected'
                    : 'Connecting…'
              }
              size="small"
              color={
                isConnected
                  ? 'success'
                  : connectionState === 'error'
                    ? 'error'
                    : 'default'
              }
              sx={{ mt: 0.5, height: 20, fontSize: '0.7rem' }}
            />
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {connectionState === 'error' && (
              <Typography
                variant="caption"
                color="primary"
                sx={{ cursor: 'pointer' }}
                onClick={connectFeed}
              >
                Retry
              </Typography>
            )}
            {events.length > 0 && (
              <Typography
                variant="caption"
                color="primary"
                sx={{ cursor: 'pointer' }}
                onClick={handleClear}
              >
                Clear
              </Typography>
            )}
          </Box>
        </Box>

        {events.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              {emptyMessage}
            </Typography>
          </Box>
        ) : (
          <List dense disablePadding sx={{ overflow: 'auto', maxHeight: 400 }}>
            {events.map((event, index) => (
              <ListItem
                key={`${event.receivedAt}-${index}`}
                divider
                alignItems="flex-start"
                sx={{ py: 1 }}
              >
                <ListItemText
                  primary={
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        mb: 0.5,
                      }}
                    >
                      <Chip
                        label={event.outcome || 'EVENT'}
                        size="small"
                        color={OUTCOME_COLORS[event.outcome] || 'default'}
                        sx={{ height: 20, fontSize: '0.7rem' }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {formatTime(event.receivedAt)}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    <>
                      <Typography
                        variant="body2"
                        component="span"
                        display="block"
                      >
                        {formatEventLine(event)}
                      </Typography>
                      {event.message && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                        >
                          {event.message}
                        </Typography>
                      )}
                      {(event.jobId || event.orderId || event.vehicleId) && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                        >
                          {[
                            event.vehicleId ? `vehicle ${event.vehicleId}` : null,
                            event.jobId ? `job ${event.jobId}` : null,
                            event.orderId ? `order ${event.orderId}` : null,
                            event.geofenceId ? `geofence ${event.geofenceId}` : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </Typography>
                      )}
                    </>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Menu>
    </>
  );
};

export default WialonCallbackBell;
