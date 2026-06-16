import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Typography,
} from '@mui/material';
import {
  getSetupParameterDefault,
  getVisibleSectionParameters,
  SnackbarComponentMUI,
  resetGoogleMapsLoader,
  getActiveTenantId,
  getTenantSetupParams,
  resetSetupParameterValues,
  setSetupParameterValues,
} from '@tms/shared';
import SetupParameterField from './SetupParameterField';

const SetupParameterSectionPanel = ({ section, tenantColors }) => {
  const tenantId = getActiveTenantId();
  const [draftValues, setDraftValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const defaultValues = useMemo(() => {
    const defaults = {};
    section.parameters.forEach((param) => {
      defaults[param.key] = getSetupParameterDefault(param.key);
    });
    return defaults;
  }, [section.parameters]);

  useEffect(() => {
    const stored = getTenantSetupParams(tenantId);
    const nextDraft = {};
    section.parameters.forEach((param) => {
      nextDraft[param.key] =
        stored[param.key] !== undefined
          ? stored[param.key]
          : getSetupParameterDefault(param.key);
    });
    setDraftValues(nextDraft);
  }, [section.parameters, tenantId]);

  const handleFieldChange = (paramKey, value) => {
    setDraftValues((prev) => ({
      ...prev,
      [paramKey]: value,
    }));
  };

  const visibleParameters = useMemo(
    () => getVisibleSectionParameters(section, draftValues),
    [section, draftValues]
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      setSetupParameterValues(tenantId, draftValues);
      if (section.id === 'maps') {
        resetGoogleMapsLoader();
      }
      setSnackbar({
        open: true,
        message: `${section.label} settings saved locally.`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Failed to save setup parameters:', error);
      setSnackbar({
        open: true,
        message: 'Failed to save settings. Please try again.',
        severity: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    const keys = section.parameters.map((param) => param.key);
    resetSetupParameterValues(tenantId, keys);
    setDraftValues(defaultValues);
    setSnackbar({
      open: true,
      message: `${section.label} settings reset to defaults.`,
      severity: 'info',
    });
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Typography variant="h6" fontWeight={700} gutterBottom>
        {section.label}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {section.description}
      </Typography>

      <Alert severity="info" sx={{ mb: 2 }}>
        Settings are stored in the browser for this tenant only. Backend sync will
        be connected later.
      </Alert>

      <Box>
        {visibleParameters.map((parameter) => (
          <SetupParameterField
            key={parameter.key}
            definition={parameter}
            value={draftValues[parameter.key]}
            onChange={handleFieldChange}
          />
        ))}
      </Box>

      <Box display="flex" justifyContent="flex-end" gap={1.5} mt={2}>
        <Button variant="outlined" onClick={handleReset} disabled={saving}>
          Reset section
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={saving}
          sx={{
            backgroundColor: tenantColors.primary,
            '&:hover': {
              backgroundColor: tenantColors.primaryDark || tenantColors.primary,
            },
          }}
        >
          {saving ? <CircularProgress size={18} color="inherit" /> : 'Save section'}
        </Button>
      </Box>

      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Paper>
  );
};

export default SetupParameterSectionPanel;
