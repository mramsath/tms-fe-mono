import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
  ensureTenantSetupParametersLoaded,
  SETUP_PARAMS_CHANGED_EVENT,
} from '@tms/shared';
import SetupParameterField from './SetupParameterField';

const SetupParameterSectionPanel = ({ section, tenantColors }) => {
  const tenantId = getActiveTenantId();
  const [draftValues, setDraftValues] = useState({});
  const [loading, setLoading] = useState(true);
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

  const hydrateDraftFromStore = useCallback(() => {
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

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        await ensureTenantSetupParametersLoaded(tenantId);
        if (!cancelled) {
          hydrateDraftFromStore();
        }
      } catch (error) {
        console.error('Failed to load setup parameters:', error);
        if (!cancelled) {
          hydrateDraftFromStore();
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    const handleChange = () => {
      if (!cancelled) {
        hydrateDraftFromStore();
      }
    };

    window.addEventListener(SETUP_PARAMS_CHANGED_EVENT, handleChange);

    return () => {
      cancelled = true;
      window.removeEventListener(SETUP_PARAMS_CHANGED_EVENT, handleChange);
    };
  }, [tenantId, hydrateDraftFromStore]);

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
      const sectionUpdates = {};
      section.parameters.forEach((param) => {
        sectionUpdates[param.key] = draftValues[param.key];
      });

      await setSetupParameterValues(tenantId, sectionUpdates);

      if (section.id === 'maps') {
        resetGoogleMapsLoader();
      }

      hydrateDraftFromStore();
      setSnackbar({
        open: true,
        message: `${section.label} settings saved.`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Failed to save setup parameters:', error);
      setSnackbar({
        open: true,
        message:
          error?.response?.data?.message ||
          'Failed to save settings. Please try again.',
        severity: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    const keys = section.parameters.map((param) => param.key);
    setSaving(true);
    try {
      await resetSetupParameterValues(tenantId, keys);

      if (section.id === 'maps') {
        resetGoogleMapsLoader();
      }

      hydrateDraftFromStore();
      setSnackbar({
        open: true,
        message: `${section.label} settings reset to defaults.`,
        severity: 'info',
      });
    } catch (error) {
      console.error('Failed to reset setup parameters:', error);
      setSnackbar({
        open: true,
        message:
          error?.response?.data?.message ||
          'Failed to reset settings. Please try again.',
        severity: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress size={32} />
      </Box>
    );
  }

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

      <Box>
        {visibleParameters.map((parameter) => (
          <SetupParameterField
            key={parameter.key}
            definition={parameter}
            value={draftValues[parameter.key]}
            onChange={handleFieldChange}
            disabled={saving}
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
