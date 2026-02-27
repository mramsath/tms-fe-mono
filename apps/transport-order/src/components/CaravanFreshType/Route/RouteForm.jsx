import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import { formValidationSchema as routeFormValidation } from '../../../validation/routeValidation';
import { Box, Typography, useMediaQuery, useTheme, FormControlLabel, Checkbox, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Select, MenuItem, Button, ListItemText } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'react-i18next';
import {
  ActionButtons,
  GenericHeader,
  InputField,
  SnackbarComponentMUI,
  ConfirmationDialog,
} from '@tms/shared';
import { createRoute, updateRoute, getRoute, getAllBranches, getUnassignedBranches } from '../../../services/CaravanFreshType/RouteService';

const RouteForm = ({ route, viewOnlyMode = false, onSaved, onCancel }) => {
  const { t } = useTranslation('transportOrder');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingActiveValue, setPendingActiveValue] = useState(null);
  const [selectedBranches, setSelectedBranches] = useState([]);
  const [availableBranches, setAvailableBranches] = useState([]);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [selectedBranchesToAdd, setSelectedBranchesToAdd] = useState([]);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const formik = useFormik({
    initialValues: {
      routeName: route?.routeName || route?.name || '',
      description: route?.description || '',
      active: typeof route?.active === 'boolean' ? route.active : true,
    },
    validationSchema: routeFormValidation,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        const payload = {
          routeName: values.routeName,
          description: values.description,
          active: values.active,
          defaultBranchesIds: selectedBranches.map(branch => branch.id || branch.branchId)
        };

        if (route?.id) {
          await updateRoute(route.id, payload);
          setSnackbar({ open: true, message: 'Route updated successfully!', severity: 'success' });
        } else {
          await createRoute(payload);
          setSnackbar({ open: true, message: 'Route created successfully!', severity: 'success' });
          formik.resetForm();
          setSelectedBranches([]);
        }
        if (onSaved) setTimeout(() => onSaved(), 800);
      } catch (error) {
        console.error('Error saving route:', error);
        setSnackbar({ open: true, message: 'Error saving route. Please try again.', severity: 'error' });
      }
    },
  });

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (formik.dirty) { event.preventDefault(); event.returnValue = ''; }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [formik.dirty]);

  // Fetch all available branches and route-specific branches
  useEffect(() => {
    const fetchData = async () => {
      setLoadingBranches(true);
      try {
        // Fetch all available branches
        const branchesData = await getUnassignedBranches();
        // console.log('Fetched branches data:', branchesData);
        // Sort branches alphabetically by name
        const sortedBranches = [...branchesData].sort((a, b) => {
          const nameA = (a.name || a.branchName || '').toLowerCase();
          const nameB = (b.name || b.branchName || '').toLowerCase();
          return nameA.localeCompare(nameB);
        });
        setAvailableBranches(sortedBranches);

        // If editing existing route, fetch its associated branches
        if (route?.id) {
          const routeData = await getRoute(route.id);
          // console.log('Route data:', routeData);
          // console.log('Route data keys:', Object.keys(routeData || {}));

          // Try multiple possible field names for branches
          const associatedBranches = routeData?.defaultBranchLocationDTOS ||
            routeData?.branches ||
            routeData?.branchLocations ||
            routeData?.defaultBranches ||
            routeData?.branchLocationDTOList ||
            routeData?.branchLocationDTOS ||
            [];
          // console.log('Associated branches:', associatedBranches);
          // console.log('Associated branches length:', associatedBranches.length);
          setSelectedBranches(associatedBranches);
        }
      } catch (error) {
        console.error('Error fetching branches:', error);
        setSnackbar({ open: true, message: 'Error loading branches', severity: 'error' });
      } finally {
        setLoadingBranches(false);
      }
    };

    fetchData();
  }, [route?.id]);

  const confirmAndNavigate = (navigateFn) => {
    const canLeave = !formik.dirty || window.confirm('You have unsaved changes. Discard them?');
    if (canLeave && typeof navigateFn === 'function') navigateFn();
  };

  const handleActiveChange = (event) => {
    const newValue = event.target.checked;

    // If trying to uncheck (set to false), show confirmation
    if (!newValue) {
      setPendingActiveValue(newValue);
      setShowConfirm(true);
    } else {
      // If checking (set to true), update directly
      formik.setFieldValue('active', newValue);
    }
  };

  const handleConfirmActiveChange = () => {
    if (pendingActiveValue !== null) {
      formik.setFieldValue('active', pendingActiveValue);
      setPendingActiveValue(null);
    }
    setShowConfirm(false);
  };

  const handleCancelActiveChange = () => {
    setPendingActiveValue(null);
    setShowConfirm(false);
  };

  return (
    <Box bgcolor={'#FFFFFF'} display={'flex'} flexDirection="column" gap={2} flex={1} padding={2}>
      <GenericHeader
        title={
          viewOnlyMode
            ? (t('routes.viewRoute') || 'View Route')
            : route?.id ? (t('routes.editRoute') || 'Edit Route') : (t('routes.newRoute') || 'New Route')
        }
        onBackClick={() => confirmAndNavigate(() => onCancel && onCancel())}
        isMobile={isMobile}
      />

      <Box display={'flex'} flexDirection="column" gap={2} flex={1}>
        <Typography variant="subtitle1" gutterBottom>
          {t('routes.details') || 'Route Details'}
        </Typography>

        <Box display={'grid'} gridTemplateColumns={{ xs: '1fr', sm: 'repeat(2,1fr)', md: 'repeat(2, 1fr)' }} p={2} gap={2} style={{ backgroundColor: '#F7F7F7', borderRadius: '8px' }}>
          <InputField
            label={t('routes.name') || 'Route Name'}
            name="routeName"
            value={formik.values.routeName}
            onChange={viewOnlyMode ? undefined : formik.handleChange}
            onBlur={viewOnlyMode ? undefined : formik.handleBlur}
            disabled={viewOnlyMode}
            required={true}
            error={formik.touched.routeName && Boolean(formik.errors.routeName)}
            helperText={formik.touched.routeName && formik.errors.routeName}
            placeholder="Enter Route Name"
            inputProps={{ maxLength: 100 }}
          />

          <InputField
            label={t('routes.description') || 'Description'}
            name="description"
            value={formik.values.description}
            onChange={viewOnlyMode ? undefined : formik.handleChange}
            onBlur={viewOnlyMode ? undefined : formik.handleBlur}
            disabled={viewOnlyMode}
            error={formik.touched.description && Boolean(formik.errors.description)}
            helperText={formik.touched.description && formik.errors.description}
            placeholder="Enter Description"
            inputProps={{ maxLength: 500 }}
          />

          <Box>
            <Typography variant="subtitle2" >
              Status
            </Typography>
            <FormControlLabel
              control={<Checkbox name="active" checked={formik.values.active} onChange={viewOnlyMode ? undefined : handleActiveChange} disabled={viewOnlyMode} />}
              label={t('routes.active') || 'Active'}
            />
          </Box>
        </Box>

        {/* Associated Branches Section */}
        <Box mt={2}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="subtitle1">
              {`Associated Branches (${selectedBranches.length})`}
            </Typography>
            {/* Add Branch Controls - Only show when not in view-only mode */}
            {!viewOnlyMode && (
              <Box display="flex" gap={1} alignItems="center">
                <Select
                  multiple
                  value={selectedBranchesToAdd}
                  onChange={(e) => setSelectedBranchesToAdd(e.target.value)}
                  displayEmpty
                  size="small"
                  sx={{ minWidth: 250 }}
                  disabled={loadingBranches}
                  renderValue={(selected) => {
                    if (selected.length === 0) {
                      return 'Select branches to add';
                    }
                    return `${selected.length} branch(es) selected`;
                  }}
                >
                  {availableBranches
                    .filter(branch => !selectedBranches.some(sb => (sb.id || sb.branchId) === (branch.id || branch.branchId)))
                    .map((branch) => (
                      <MenuItem key={branch.id || branch.branchId} value={branch.id || branch.branchId}>
                        <Checkbox
                          checked={selectedBranchesToAdd.indexOf(branch.id || branch.branchId) > -1}
                          sx={{ padding: '4px' }}
                        />
                        <ListItemText primary={`${branch.name || branch.branchName} (${branch.id || branch.branchId})`} />
                      </MenuItem>
                    ))
                  }
                </Select>
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => {
                    if (selectedBranchesToAdd.length > 0) {
                      const branchesToAdd = availableBranches.filter(b =>
                        selectedBranchesToAdd.includes(b.id || b.branchId)
                      );
                      setSelectedBranches([...selectedBranches, ...branchesToAdd]);
                      setSelectedBranchesToAdd([]);
                    }
                  }}
                  disabled={selectedBranchesToAdd.length === 0 || loadingBranches}
                >
                  Add ({selectedBranchesToAdd.length})
                </Button>
              </Box>
            )}
          </Box>

          <TableContainer component={Paper} sx={{ backgroundColor: '#F7F7F7', borderRadius: '8px' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><strong>Branch ID</strong></TableCell>
                  <TableCell><strong>Branch Name</strong></TableCell>
                  {!viewOnlyMode && <TableCell align="center"><strong>Actions</strong></TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                {loadingBranches ? (
                  <TableRow>
                    <TableCell colSpan={viewOnlyMode ? 2 : 3} align="center">
                      <Typography variant="body2" color="text.secondary">
                        Loading branches...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : selectedBranches.length > 0 ? (
                  selectedBranches.map((branch, index) => (
                    <TableRow key={branch.id || branch.branchId || index}>
                      <TableCell>{branch.id || branch.branchId || 'N/A'}</TableCell>
                      <TableCell>{branch.name || branch.branchName || 'N/A'}</TableCell>
                      {!viewOnlyMode && (
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => {
                              setSelectedBranches(selectedBranches.filter((_, i) => i !== index));
                            }}
                            title="Remove branch"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={viewOnlyMode ? 2 : 3} align="center">
                      <Typography variant="body2" color="text.secondary">
                        No branches associated with this route
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Box>

      {viewOnlyMode ? (
        <Box display="flex" gap={2} p={2} bgcolor={'#F7F7F7'}>
          <Button variant="outlined" color="error" onClick={() => confirmAndNavigate(() => onCancel && onCancel())}>
            Cancel
          </Button>
        </Box>
      ) : (
        <ActionButtons
          onCancel={() => confirmAndNavigate(() => onCancel && onCancel())}
          onClear={() => formik.resetForm()}
          onSave={formik.handleSubmit}
          isLastTab={true}
        />
      )}
      <SnackbarComponentMUI open={snackbar.open} handleClose={() => setSnackbar({ ...snackbar, open: false })} message={snackbar.message} severity={snackbar.severity} />

      <ConfirmationDialog
        visible={showConfirm}
        onAccept={handleConfirmActiveChange}
        onReject={handleCancelActiveChange}
        message="Are you sure you want to make this route inactive?"
        header="Confirm Status Change"
      />
    </Box>
  );
};

export default RouteForm;


