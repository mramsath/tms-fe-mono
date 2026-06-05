import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Tooltip,
  Typography,
} from '@mui/material';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { getUnassignedBranches } from '../../services/CaravanFreshType/RouteService';

const getBranchLabel = (branch) =>
  branch?.branchName || branch?.name || branch?.locationName || '';

const UnassignedBranchesBanner = ({ refreshToken, variant = 'banner' }) => {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const isInline = variant === 'inline';

  const fetchBranches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getUnassignedBranches();
      const list = Array.isArray(data) ? data : [];
      const sorted = [...list].sort((a, b) =>
        getBranchLabel(a).localeCompare(getBranchLabel(b), undefined, {
          sensitivity: 'base',
        })
      );
      setBranches(sorted);
    } catch (err) {
      console.error('Error fetching unassigned branches:', err);
      setError('Could not load unassigned branches');
      setBranches([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBranches();
  }, [fetchBranches, refreshToken]);

  const labels = branches.map(getBranchLabel).filter(Boolean);

  if (loading && branches.length === 0 && !error) {
    if (isInline) {
      return (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flex: { xs: '1 1 100%', md: '1 1 280px' },
            minWidth: 0,
            maxWidth: { md: 520 },
            px: 1.25,
            py: 0.5,
            borderRadius: 1,
            bgcolor: 'action.hover',
          }}
        >
          <CircularProgress size={14} />
          <Typography variant="caption" color="text.secondary">
            Checking branches…
          </Typography>
        </Box>
      );
    }
    return (
      <Box
        sx={{
          marginTop: '8px',
          marginRight: '10px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          py: 0.75,
          px: 1.5,
          bgcolor: 'background.paper',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        }}
      >
        <CircularProgress size={16} />
        <Typography variant="caption" color="text.secondary">
          Loading unassigned branches…
        </Typography>
      </Box>
    );
  }

  if (error) {
    if (isInline) {
      return (
        <Tooltip title={error}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              flex: { xs: '1 1 100%', md: '1 1 200px' },
              minWidth: 0,
              px: 1.25,
              py: 0.5,
              borderRadius: 1,
              bgcolor: 'error.50',
              border: '1px solid',
              borderColor: 'error.light',
            }}
          >
            <WarningAmberRoundedIcon color="error" sx={{ fontSize: 18 }} />
            <Typography variant="caption" color="error.main" fontWeight={500}>
              Branch check failed
            </Typography>
          </Box>
        </Tooltip>
      );
    }
    return (
      <Alert
        severity="error"
        sx={{ marginTop: '8px', marginRight: '10px', borderRadius: '12px' }}
        variant="outlined"
      >
        {error}
      </Alert>
    );
  }

  if (labels.length === 0) {
    if (isInline) return null;
    return (
      <Alert
        severity="success"
        icon={<StorefrontOutlinedIcon fontSize="small" />}
        sx={{ marginTop: '8px', marginRight: '10px', borderRadius: '12px' }}
        variant="outlined"
      >
        <Typography variant="caption">
          All branches are assigned to a route.
        </Typography>
      </Alert>
    );
  }

  const chipList = (
    <Box
      sx={{
        display: 'flex',
        flexWrap: isInline ? 'nowrap' : 'wrap',
        gap: 0.5,
        overflowX: isInline ? 'auto' : 'visible',
        overflowY: 'hidden',
        maxHeight: isInline ? 28 : 72,
        flex: isInline ? 1 : undefined,
        minWidth: 0,
        '&::-webkit-scrollbar': { height: 4 },
      }}
    >
      {labels.map((label) => (
        <Chip
          key={label}
          label={label}
          size="small"
          variant="outlined"
          sx={{
            height: 22,
            fontSize: '0.7rem',
            flexShrink: 0,
            borderColor: 'warning.main',
            color: 'warning.dark',
            bgcolor: 'background.paper',
          }}
        />
      ))}
    </Box>
  );

  if (isInline) {
    return (
      <Tooltip
        title={
          <Box component="span" sx={{ display: 'block', maxWidth: 280 }}>
            These branches are not linked to any route. Assign them from Edit
            Route or create a new route.
          </Box>
        }
        arrow
        placement="bottom"
      >
        <Box
          role="status"
          aria-live="polite"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flex: { xs: '1 1 100%', md: '1 1 280px' },
            minWidth: { xs: 0, md: 200 },
            maxWidth: { xs: '100%', md: 520, lg: 600 },
            px: 1.25,
            py: 0.625,
            borderRadius: 1.5,
            bgcolor: (theme) =>
              theme.palette.mode === 'dark'
                ? 'rgba(237, 108, 2, 0.12)'
                : '#FFF8E1',
            border: '1px solid',
            borderColor: 'warning.light',
            boxShadow: '0 1px 2px rgba(237, 108, 2, 0.08)',
          }}
        >
          <WarningAmberRoundedIcon
            color="warning"
            sx={{ fontSize: 20, flexShrink: 0 }}
          />
          <Typography
            variant="caption"
            fontWeight={600}
            color="warning.dark"
            sx={{ flexShrink: 0, whiteSpace: 'nowrap', lineHeight: 1.2 }}
          >
            {labels.length} unassigned
          </Typography>
          {chipList}
        </Box>
      </Tooltip>
    );
  }

  return (
    <Alert
      severity="warning"
      icon={<StorefrontOutlinedIcon fontSize="small" />}
      sx={{
        marginTop: '8px',
        marginRight: '10px',
        borderRadius: '12px',
        py: 0.75,
        alignItems: 'flex-start',
        '& .MuiAlert-message': { width: '100%', overflow: 'hidden' },
      }}
      variant="outlined"
    >
      <Typography variant="caption" fontWeight={600} display="block" sx={{ mb: 0.5 }}>
        Unassigned to route ({labels.length})
      </Typography>
      {chipList}
    </Alert>
  );
};

export default React.memo(UnassignedBranchesBanner);
