import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  LinearProgress,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  Alert,
} from '@mui/material';
import {
  PlayArrow,
  Link as LinkIcon,
  Refresh,
  DeleteOutline,
  EditOutlined,
  BoltOutlined,
} from '@mui/icons-material';
import { SnackbarComponentMUI, LoadingSpinner } from '@tms/shared';
import {
  NOTIFICATION_TYPES,
  TYPE_CONFIG,
  getDefaultGeofenceCallbackUrl,
  getStoredConfig,
  saveConfig,
  login,
  searchUnits,
  loadZones,
  listGeofenceTriggers,
  createGeofenceTrigger,
  updateGeofenceNotification,
  deleteNotification,
  fireExistingTrigger,
  resolveZonesByIds,
} from '../../services/wialonDirectApi';
import WialonCallbackBell from './WialonCallbackBell';
import MainContent from '../main_content/MainContent';

const TAB_EXISTING = 0;
const TAB_CREATE = 1;
const SELECT_ALL_UNITS = '__all_units__';
const SELECT_ALL_ZONES = '__all_zones__';

const WialonTriggerCreator = () => {
  const stored = getStoredConfig();
  const defaultCallback = getDefaultGeofenceCallbackUrl();

  const [token, setToken] = useState(stored.token);
  const [resourceId, setResourceId] = useState(stored.resourceId);
  const [sid, setSid] = useState(stored.sid);
  const [webhookUrl, setWebhookUrl] = useState(defaultCallback);

  const [units, setUnits] = useState([]);
  const [zones, setZones] = useState([]);
  const [existingTriggers, setExistingTriggers] = useState([]);

  const [selectedUnitIds, setSelectedUnitIds] = useState([]);
  const [selectedZoneIds, setSelectedZoneIds] = useState([]);
  const [notificationType, setNotificationType] = useState(NOTIFICATION_TYPES.ENTRY);
  const [fireAfterCreate, setFireAfterCreate] = useState(true);

  const [activeTab, setActiveTab] = useState(TAB_EXISTING);
  const [connecting, setConnecting] = useState(false);
  const [loadingTriggers, setLoadingTriggers] = useState(false);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const [logs, setLogs] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [editOpen, setEditOpen] = useState(false);
  const [editTrigger, setEditTrigger] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    callbackUrl: '',
    textTemplate: '',
    enabled: true,
    unitIds: [],
    zoneIds: [],
  });

  const unitsById = useMemo(
    () => new Map(units.map((u) => [u.wialonUnitId, u])),
    [units]
  );
  const zonesById = useMemo(
    () => new Map(zones.map((z) => [z.wialonZoneId, z])),
    [zones]
  );

  const appendLog = useCallback((message) => {
    const line = `[${new Date().toLocaleTimeString()}] ${message}`;
    setLogs((prev) => [...prev, line]);
  }, []);

  const refreshTriggers = useCallback(
    async (sessionId, unitList, zoneList) => {
      if (!sessionId || !resourceId.trim()) return [];
      setLoadingTriggers(true);
      try {
        const { triggers, rawCount } = await listGeofenceTriggers(
          sessionId,
          resourceId.trim(),
          unitList ?? units,
          zoneList ?? zones
        );
        setExistingTriggers(triggers);
        appendLog(
          `Loaded ${triggers.length} geofence trigger(s) from ${rawCount} Wialon notification(s).`
        );
        if (rawCount > 0 && triggers.length === 0) {
          appendLog(
            'Warning: Wialon returned notifications but none matched geofence entry/exit rules. ' +
              'Check trigger type and geozone_ids in Wialon.'
          );
        }
        return triggers;
      } catch (err) {
        appendLog(`Failed to load triggers: ${err.message}`);
        return [];
      } finally {
        setLoadingTriggers(false);
      }
    },
    [resourceId, units, zones, appendLog]
  );

  const handleConnect = async () => {
    if (!token.trim()) {
      setSnackbar({ open: true, message: 'Wialon token is required', severity: 'warning' });
      return;
    }
    if (!resourceId.trim()) {
      setSnackbar({ open: true, message: 'Resource ID is required', severity: 'warning' });
      return;
    }

    setConnecting(true);
    setLogs([]);
    try {
      saveConfig({ token: token.trim(), resourceId: resourceId.trim() });
      appendLog('Logging in to Wialon…');
      const sessionId = await login(token.trim());
      setSid(sessionId);

      appendLog('Loading units…');
      const unitList = await searchUnits(sessionId);
      setUnits(unitList);

      appendLog('Loading geofences…');
      const zoneList = await loadZones(sessionId, resourceId.trim());
      setZones(zoneList);

      await refreshTriggers(sessionId, unitList, zoneList);

      setSelectedUnitIds([]);
      setSelectedZoneIds([]);

      setSnackbar({ open: true, message: 'Connected to Wialon', severity: 'success' });
    } catch (err) {
      appendLog(`Error: ${err.message}`);
      setSnackbar({ open: true, message: err.message, severity: 'error' });
    } finally {
      setConnecting(false);
    }
  };

  const availableUnits = units;
  const availableZones = zones;

  const canCreate =
    selectedUnitIds.length > 0 && selectedZoneIds.length > 0;

  const allAvailableUnitIds = useMemo(
    () => availableUnits.map((u) => String(u.wialonUnitId)),
    [availableUnits]
  );
  const allAvailableZoneIds = useMemo(
    () => availableZones.map((z) => String(z.wialonZoneId)),
    [availableZones]
  );

  const allUnitsSelected =
    availableUnits.length > 0 &&
    allAvailableUnitIds.every((id) => selectedUnitIds.includes(id));
  const someUnitsSelected =
    selectedUnitIds.length > 0 && !allUnitsSelected;
  const allZonesSelected =
    availableZones.length > 0 &&
    allAvailableZoneIds.every((id) => selectedZoneIds.includes(id));
  const someZonesSelected =
    selectedZoneIds.length > 0 && !allZonesSelected;

  const handleUnitsChange = (e) => {
    const picked = e.target.value;
    const values = typeof picked === 'string' ? picked.split(',') : picked;
    if (values.includes(SELECT_ALL_UNITS)) {
      setSelectedUnitIds(allUnitsSelected ? [] : [...allAvailableUnitIds]);
      return;
    }
    setSelectedUnitIds(values);
  };

  const handleZonesChange = (e) => {
    const picked = e.target.value;
    const values = typeof picked === 'string' ? picked.split(',') : picked;
    if (values.includes(SELECT_ALL_ZONES)) {
      setSelectedZoneIds(allZonesSelected ? [] : [...allAvailableZoneIds]);
      return;
    }
    setSelectedZoneIds(values);
  };

  const pruneInvalidSelections = useCallback((unitList, zoneList) => {
    const validUnitIds = new Set(unitList.map((u) => String(u.wialonUnitId)));
    const validZoneIds = new Set(zoneList.map((z) => String(z.wialonZoneId)));

    setSelectedUnitIds((prev) => {
      const next = prev.filter((id) => validUnitIds.has(String(id)));
      if (next.length === prev.length && next.every((id, i) => id === prev[i])) {
        return prev;
      }
      return next;
    });

    setSelectedZoneIds((prev) => {
      const next = prev.filter((id) => validZoneIds.has(String(id)));
      if (next.length === prev.length && next.every((id, i) => id === prev[i])) {
        return prev;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    pruneInvalidSelections(availableUnits, availableZones);
  }, [availableUnits, availableZones, pruneInvalidSelections]);

  const handleCreateTriggers = async () => {
    if (!sid) {
      setSnackbar({ open: true, message: 'Connect to Wialon first', severity: 'warning' });
      return;
    }
    if (!canCreate) {
      setSnackbar({
        open: true,
        message: 'Select at least one vehicle and one geofence',
        severity: 'warning',
      });
      return;
    }

    setCreating(true);
    try {
      const result = await createGeofenceTrigger({
        sid,
        resourceId: resourceId.trim(),
        unitIds: selectedUnitIds.map(Number),
        zoneIds: selectedZoneIds.map(Number),
        zonesById,
        notificationType,
        webhookUrl,
        onStep: appendLog,
        fireAfterCreate,
      });
      appendLog(
        `Done. One rule created (#${result.notificationId}) with ${result.unitIds.length} vehicle(s) and ${result.zoneIds.length} geofence(s).`
      );
      await refreshTriggers(sid);
      setSelectedUnitIds([]);
      setSelectedZoneIds([]);
      setActiveTab(TAB_EXISTING);
      setSnackbar({
        open: true,
        message: `Created rule #${result.notificationId}`,
        severity: 'success',
      });
    } catch (err) {
      setSnackbar({ open: true, message: err.message, severity: 'error' });
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteTrigger = async (trigger) => {
    if (!window.confirm(`Delete rule #${trigger.notificationId} (${trigger.unitName} · ${trigger.zoneName})?`)) {
      return;
    }
    setBusyId(trigger.notificationId);
    try {
      await deleteNotification(sid, resourceId.trim(), trigger.notificationId);
      appendLog(`Deleted trigger #${trigger.notificationId}`);
      await refreshTriggers(sid);
      setSnackbar({ open: true, message: 'Trigger deleted', severity: 'success' });
    } catch (err) {
      setSnackbar({ open: true, message: err.message, severity: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  const editAllUnitIds = useMemo(
    () => units.map((u) => String(u.wialonUnitId)),
    [units]
  );
  const editAllZoneIds = useMemo(
    () => zones.map((z) => String(z.wialonZoneId)),
    [zones]
  );

  const editAllUnitsSelected =
    editAllUnitIds.length > 0 &&
    editAllUnitIds.every((id) => editForm.unitIds.includes(id));
  const editSomeUnitsSelected =
    editForm.unitIds.length > 0 && !editAllUnitsSelected;
  const editAllZonesSelected =
    editAllZoneIds.length > 0 &&
    editAllZoneIds.every((id) => editForm.zoneIds.includes(id));
  const editSomeZonesSelected =
    editForm.zoneIds.length > 0 && !editAllZonesSelected;

  const handleEditUnitsChange = (e) => {
    const picked = e.target.value;
    const values = typeof picked === 'string' ? picked.split(',') : picked;
    if (values.includes(SELECT_ALL_UNITS)) {
      setEditForm((f) => ({
        ...f,
        unitIds: editAllUnitsSelected ? [] : [...editAllUnitIds],
      }));
      return;
    }
    setEditForm((f) => ({ ...f, unitIds: values }));
  };

  const handleEditZonesChange = (e) => {
    const picked = e.target.value;
    const values = typeof picked === 'string' ? picked.split(',') : picked;
    if (values.includes(SELECT_ALL_ZONES)) {
      setEditForm((f) => ({
        ...f,
        zoneIds: editAllZonesSelected ? [] : [...editAllZoneIds],
      }));
      return;
    }
    setEditForm((f) => ({ ...f, zoneIds: values }));
  };

  const openEdit = (trigger) => {
    setEditTrigger(trigger);
    setEditForm({
      name: trigger.name,
      callbackUrl: trigger.callbackUrl || defaultCallback,
      textTemplate: trigger.textTemplate || TYPE_CONFIG[trigger.notificationType].txt,
      enabled: trigger.enabled,
      unitIds: (trigger.unitIds || [trigger.unitId]).map(String),
      zoneIds: (trigger.zoneIds || [trigger.zoneId]).map(String),
    });
    setEditOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editTrigger) return;
    if (!editForm.unitIds.length || !editForm.zoneIds.length) {
      setSnackbar({
        open: true,
        message: 'Select at least one vehicle and one geofence',
        severity: 'warning',
      });
      return;
    }

    setBusyId(editTrigger.notificationId);
    try {
      const { freshZones } = await resolveZonesByIds(
        sid,
        resourceId.trim(),
        editForm.zoneIds.map(Number),
        zonesById
      );
      if (!freshZones.length) {
        throw new Error('Could not resolve selected geofences');
      }

      await updateGeofenceNotification(sid, {
        resourceId: resourceId.trim(),
        notificationId: editTrigger.notificationId,
        unitIds: editForm.unitIds.map(Number),
        zones: freshZones,
        notificationType: editTrigger.notificationType,
        geozoneLogic: editTrigger.geozoneLogic || 'OR',
        webhookUrl: editForm.callbackUrl,
        name: editForm.name,
        textTemplate: editForm.textTemplate,
        enabled: editForm.enabled,
        existingRaw: editTrigger.raw,
      });
      appendLog(
        `Updated trigger #${editTrigger.notificationId} · ${editForm.unitIds.length} vehicle(s) · ${editForm.zoneIds.length} geofence(s)`
      );
      await refreshTriggers(sid);
      setEditOpen(false);
      setSnackbar({ open: true, message: 'Trigger updated', severity: 'success' });
    } catch (err) {
      setSnackbar({ open: true, message: err.message, severity: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  const handleFireTrigger = async (trigger) => {
    setBusyId(trigger.notificationId);
    try {
      await fireExistingTrigger(sid, resourceId.trim(), trigger, zonesById, appendLog);
      setSnackbar({ open: true, message: 'Test fire sent', severity: 'success' });
    } catch (err) {
      setSnackbar({ open: true, message: err.message, severity: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <MainContent scrollable={false}>
      <Box
        sx={{
          height: '100%',
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          p: { xs: 1.5, sm: 2 },
          boxSizing: 'border-box',
          bgcolor: '#f5f7fa',
        }}
      >
        <Paper
          elevation={0}
          sx={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2,
              bgcolor: '#1a237e',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              flexShrink: 0,
            }}
          >
            <Box>
              <Typography variant="h6" fontWeight={600}>
                Wialon Trigger Creator
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.85 }}>
                Manage geofence entry & exit rules — multi-vehicle, CRUD, TMS callbacks
              </Typography>
            </Box>
            <WialonCallbackBell />
          </Box>

          <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', p: { xs: 2, sm: 3 } }}>
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Wialon connection
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <TextField
                label="Wialon token"
                size="small"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                type="password"
                sx={{ minWidth: 280, flex: 1 }}
              />
              <TextField
                label="Resource ID"
                size="small"
                value={resourceId}
                onChange={(e) => setResourceId(e.target.value)}
                sx={{ width: 160 }}
              />
              <Button
                variant="contained"
                startIcon={connecting ? null : <LinkIcon />}
                onClick={handleConnect}
                disabled={connecting}
              >
                {connecting ? 'Connecting…' : 'Connect'}
              </Button>
              {sid && (
                <Button
                  variant="outlined"
                  startIcon={<Refresh />}
                  onClick={() => refreshTriggers(sid)}
                  disabled={loadingTriggers}
                >
                  Refresh triggers
                </Button>
              )}
            </Box>
            {sid && (
              <Alert severity="success" sx={{ mt: 2 }}>
                Session active · {units.length} units · {zones.length} geofences ·{' '}
                {existingTriggers.length} trigger(s)
              </Alert>
            )}
          </CardContent>
        </Card>

        {sid && (
          <Card sx={{ mb: 2 }}>
            <Tabs
              value={activeTab}
              onChange={(_, v) => setActiveTab(v)}
              sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
            >
              <Tab label={`Existing triggers (${existingTriggers.length})`} />
              <Tab label="Create new" />
            </Tabs>

            {activeTab === TAB_EXISTING && (
              <CardContent>
                {loadingTriggers ? (
                  <LinearProgress sx={{ mb: 2 }} />
                ) : null}
                {existingTriggers.length === 0 ? (
                  <Typography color="text.secondary" variant="body2">
                    No geofence triggers on this resource. Use &quot;Create new&quot; to add rules.
                  </Typography>
                ) : (
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Name</TableCell>
                          <TableCell>Vehicles</TableCell>
                          <TableCell>Geofences</TableCell>
                          <TableCell>Type</TableCell>
                          <TableCell>Callback</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell align="right">Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {existingTriggers.map((t) => (
                          <TableRow
                            key={`${t.notificationId}-${t.notificationType}`}
                            hover
                          >
                            <TableCell>
                              <Typography variant="body2" fontWeight={500}>
                                {t.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                #{t.notificationId}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Tooltip title={(t.unitNames || [t.unitName]).join(', ')}>
                                <Typography variant="body2">{t.unitName}</Typography>
                              </Tooltip>
                              <Typography variant="caption" color="text.secondary">
                                {(t.unitIds || [t.unitId]).length} vehicle(s)
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Tooltip title={(t.zoneNames || [t.zoneName]).join(', ')}>
                                <Typography variant="body2">{t.zoneName}</Typography>
                              </Tooltip>
                              <Typography variant="caption" color="text.secondary">
                                {(t.zoneIds || [t.zoneId]).length} geofence(s)
                                {t.geozoneLogic ? ` · ${t.geozoneLogic}` : ''}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={TYPE_CONFIG[t.notificationType]?.label || t.notificationType}
                                color={
                                  t.notificationType === NOTIFICATION_TYPES.EXIT
                                    ? 'warning'
                                    : 'primary'
                                }
                                variant="outlined"
                              />
                            </TableCell>
                            <TableCell sx={{ maxWidth: 200 }}>
                              <Tooltip title={t.callbackUrl || '—'}>
                                <Typography variant="caption" noWrap display="block">
                                  {t.callbackUrl || '—'}
                                </Typography>
                              </Tooltip>
                            </TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={t.enabled ? 'Active' : 'Disabled'}
                                color={t.enabled ? 'success' : 'default'}
                              />
                            </TableCell>
                            <TableCell align="right">
                              <Tooltip title="Fire test (move vehicle)">
                                <IconButton
                                  size="small"
                                  onClick={() => handleFireTrigger(t)}
                                  disabled={busyId === t.notificationId}
                                >
                                  <BoltOutlined fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit">
                                <IconButton
                                  size="small"
                                  onClick={() => openEdit(t)}
                                  disabled={busyId === t.notificationId}
                                >
                                  <EditOutlined fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleDeleteTrigger(t)}
                                  disabled={busyId === t.notificationId}
                                >
                                  <DeleteOutline fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </CardContent>
            )}

            {activeTab === TAB_CREATE && (
              <CardContent>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
                  <FormControl size="small" sx={{ minWidth: 260 }}>
                    <InputLabel>Vehicles (multi-select)</InputLabel>
                    <Select
                      multiple
                      label="Vehicles (multi-select)"
                      value={selectedUnitIds}
                      onChange={handleUnitsChange}
                      disabled={!availableUnits.length}
                      renderValue={(selected) => (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {selected.map((id) => {
                            const u = unitsById.get(Number(id));
                            return (
                              <Chip key={id} label={u?.unitName || id} size="small" />
                            );
                          })}
                        </Box>
                      )}
                    >
                      <MenuItem
                        value={SELECT_ALL_UNITS}
                        sx={{
                          fontWeight: 600,
                          borderBottom: 1,
                          borderColor: 'divider',
                          bgcolor: 'action.hover',
                        }}
                      >
                        <Checkbox
                          checked={allUnitsSelected}
                          indeterminate={someUnitsSelected}
                          size="small"
                          tabIndex={-1}
                          disableRipple
                          sx={{ pointerEvents: 'none' }}
                        />
                        <ListItemText
                          primary={
                            allUnitsSelected
                              ? 'Clear all vehicles'
                              : `Select all vehicles (${availableUnits.length})`
                          }
                        />
                      </MenuItem>
                      {availableUnits.map((u) => (
                        <MenuItem key={u.wialonUnitId} value={String(u.wialonUnitId)}>
                          <Checkbox
                            checked={selectedUnitIds.includes(String(u.wialonUnitId))}
                            size="small"
                          />
                          <ListItemText
                            primary={u.unitName}
                            secondary={`ID ${u.wialonUnitId}`}
                          />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl size="small" sx={{ minWidth: 280 }}>
                    <InputLabel>Geofences (multi-select)</InputLabel>
                    <Select
                      multiple
                      label="Geofences (multi-select)"
                      value={selectedZoneIds}
                      onChange={handleZonesChange}
                      disabled={!availableZones.length}
                      renderValue={(selected) => (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {selected.map((id) => {
                            const z = zonesById.get(Number(id));
                            return (
                              <Chip key={id} label={z?.zoneName || id} size="small" />
                            );
                          })}
                        </Box>
                      )}
                    >
                      <MenuItem
                        value={SELECT_ALL_ZONES}
                        sx={{
                          fontWeight: 600,
                          borderBottom: 1,
                          borderColor: 'divider',
                          bgcolor: 'action.hover',
                        }}
                      >
                        <Checkbox
                          checked={allZonesSelected}
                          indeterminate={someZonesSelected}
                          size="small"
                          tabIndex={-1}
                          disableRipple
                          sx={{ pointerEvents: 'none' }}
                        />
                        <ListItemText
                          primary={
                            allZonesSelected
                              ? 'Clear all geofences'
                              : `Select all geofences (${availableZones.length})`
                          }
                        />
                      </MenuItem>
                      {availableZones.map((z) => (
                        <MenuItem key={z.wialonZoneId} value={String(z.wialonZoneId)}>
                          <Checkbox
                            checked={selectedZoneIds.includes(String(z.wialonZoneId))}
                            size="small"
                          />
                          <ListItemText
                            primary={z.zoneName}
                            secondary={`ID ${z.wialonZoneId}`}
                          />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl size="small" sx={{ minWidth: 160 }}>
                    <InputLabel>Trigger type</InputLabel>
                    <Select
                      label="Trigger type"
                      value={notificationType}
                      onChange={(e) => {
                        setNotificationType(e.target.value);
                        setSelectedUnitIds([]);
                        setSelectedZoneIds([]);
                      }}
                    >
                      {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
                        <MenuItem key={key} value={key}>
                          {cfg.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <TextField
                    label="TMS callback URL"
                    size="small"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    sx={{ minWidth: 300, flex: 1 }}
                  />
                </Box>

                <Alert severity="info" variant="outlined" sx={{ mb: 2 }}>
                  Creates <strong>one Wialon rule</strong> with all selected vehicles and
                  geofences. Any selected vehicle entering/exiting any selected geofence fires
                  the TMS callback (geofence logic: OR).
                </Alert>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={fireAfterCreate}
                        onChange={(e) => setFireAfterCreate(e.target.checked)}
                        size="small"
                      />
                    }
                    label="Fire test after create (first vehicle + first geofence)"
                  />
                  <Typography variant="body2" color="text.secondary">
                    {canCreate
                      ? `1 rule · ${selectedUnitIds.length} vehicle(s) · ${selectedZoneIds.length} geofence(s)`
                      : 'Select vehicles and geofences'}
                  </Typography>
                </Box>

                {creating && <LinearProgress sx={{ mb: 2 }} />}

                <Button
                  variant="contained"
                  size="large"
                  startIcon={creating ? null : <PlayArrow />}
                  onClick={handleCreateTriggers}
                  disabled={creating || !canCreate}
                >
                  {creating ? 'Creating rule…' : 'Create trigger rule'}
                </Button>
              </CardContent>
            )}
          </Card>
        )}

        <Paper variant="outlined" sx={{ p: 2, bgcolor: '#0d1117', color: '#c9d1d9', minHeight: 140 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="caption" sx={{ color: '#8b949e' }}>
              Activity log
            </Typography>
            <Button
              size="small"
              startIcon={<Refresh />}
              onClick={() => setLogs([])}
              sx={{ color: '#8b949e', minWidth: 0 }}
            >
              Clear
            </Button>
          </Box>
          {logs.length === 0 ? (
            <Typography variant="body2" sx={{ color: '#8b949e' }}>
              Connect to Wialon to load triggers or create new rules.
            </Typography>
          ) : (
            logs.map((line, i) => (
              <Typography
                key={i}
                variant="body2"
                component="div"
                sx={{ fontFamily: 'monospace', fontSize: 12 }}
              >
                {line}
              </Typography>
            ))
          )}
        </Paper>
          </Box>
        </Paper>
      </Box>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit trigger #{editTrigger?.notificationId}</DialogTitle>
        <DialogContent>
          {editTrigger && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <Typography variant="body2" color="text.secondary">
                {TYPE_CONFIG[editTrigger.notificationType]?.label} · Rule #{editTrigger.notificationId}
              </Typography>

              <FormControl fullWidth size="small">
                <InputLabel>Vehicles</InputLabel>
                <Select
                  multiple
                  label="Vehicles"
                  value={editForm.unitIds}
                  onChange={handleEditUnitsChange}
                  disabled={!units.length}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((id) => {
                        const u = unitsById.get(Number(id));
                        return (
                          <Chip key={id} label={u?.unitName || id} size="small" />
                        );
                      })}
                    </Box>
                  )}
                >
                  <MenuItem value={SELECT_ALL_UNITS} sx={{ fontWeight: 600, bgcolor: 'action.hover' }}>
                    <Checkbox
                      checked={editAllUnitsSelected}
                      indeterminate={editSomeUnitsSelected}
                      size="small"
                      sx={{ pointerEvents: 'none' }}
                    />
                    <ListItemText
                      primary={
                        editAllUnitsSelected
                          ? 'Clear all vehicles'
                          : `Select all vehicles (${units.length})`
                      }
                    />
                  </MenuItem>
                  {units.map((u) => (
                    <MenuItem key={u.wialonUnitId} value={String(u.wialonUnitId)}>
                      <Checkbox
                        checked={editForm.unitIds.includes(String(u.wialonUnitId))}
                        size="small"
                      />
                      <ListItemText primary={u.unitName} secondary={`ID ${u.wialonUnitId}`} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <InputLabel>Geofences</InputLabel>
                <Select
                  multiple
                  label="Geofences"
                  value={editForm.zoneIds}
                  onChange={handleEditZonesChange}
                  disabled={!zones.length}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((id) => {
                        const z = zonesById.get(Number(id));
                        return (
                          <Chip key={id} label={z?.zoneName || id} size="small" />
                        );
                      })}
                    </Box>
                  )}
                >
                  <MenuItem value={SELECT_ALL_ZONES} sx={{ fontWeight: 600, bgcolor: 'action.hover' }}>
                    <Checkbox
                      checked={editAllZonesSelected}
                      indeterminate={editSomeZonesSelected}
                      size="small"
                      sx={{ pointerEvents: 'none' }}
                    />
                    <ListItemText
                      primary={
                        editAllZonesSelected
                          ? 'Clear all geofences'
                          : `Select all geofences (${zones.length})`
                      }
                    />
                  </MenuItem>
                  {zones.map((z) => (
                    <MenuItem key={z.wialonZoneId} value={String(z.wialonZoneId)}>
                      <Checkbox
                        checked={editForm.zoneIds.includes(String(z.wialonZoneId))}
                        size="small"
                      />
                      <ListItemText primary={z.zoneName} secondary={`ID ${z.wialonZoneId}`} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                label="Rule name"
                value={editForm.name}
                onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                fullWidth
                size="small"
              />
              <TextField
                label="Callback URL"
                value={editForm.callbackUrl}
                onChange={(e) => setEditForm((f) => ({ ...f, callbackUrl: e.target.value }))}
                fullWidth
                size="small"
              />
              <TextField
                label="Notification text template"
                value={editForm.textTemplate}
                onChange={(e) => setEditForm((f) => ({ ...f, textTemplate: e.target.value }))}
                fullWidth
                size="small"
                multiline
                minRows={2}
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={editForm.enabled}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, enabled: e.target.checked }))
                    }
                  />
                }
                label="Enabled"
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSaveEdit}
            disabled={
              busyId != null ||
              !editForm.unitIds.length ||
              !editForm.zoneIds.length
            }
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {(connecting || creating) && <LoadingSpinner />}
      <SnackbarComponentMUI snackbar={snackbar} setSnackbar={setSnackbar} />
    </MainContent>
  );
};

export default WialonTriggerCreator;
