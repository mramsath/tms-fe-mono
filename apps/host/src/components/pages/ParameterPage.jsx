import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Switch,
  TextField,
  Button,
  FormControlLabel,
  CircularProgress,
  DialogContent,
  DialogActions,
  ToggleButton,
  ToggleButtonGroup,
  useTheme,
  useMediaQuery,
  Checkbox,
} from '@mui/material';
import {
  getSetupParameters,
  upsertSetupParameter,
} from '../../services/SetupParameterService';
import {
  GenericSearch,
  SplitButton,
  PaginationComponent,
  SnackbarComponentMUI,
  ModalView,
  PageLoader,
  StatusIndicators,
} from '@tms/shared';
import GridViewIcon from '@mui/icons-material/GridView';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import { useTranslation } from 'react-i18next';
import ParameterTable from './ParameterTable';
import ParameterCard from './ParameterCard';

const ParameterPage = () => {
  const [allParameters, setAllParameters] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [displayMode, setDisplayMode] = useState('list');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [showSensitive, setShowSensitive] = useState({});

  const { t } = useTranslation('transportOrder');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));

  const [dialogOpen, setDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingParam, setEditingParam] = useState({
    paramKey: '',
    paramValue: '',
    enabled: true,
    categoryId: '',
    paramDescription: '',
    isSensitive: false,
  });

  const tenantId = localStorage.getItem('tenantId');

  const fetchAllParameters = useCallback(async () => {
    if (!tenantId) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await getSetupParameters(tenantId);
      setAllParameters(data || []);
      setTotalItems(data?.length || 0);
    } catch (error) {
      console.error('Failed to fetch all parameters:', error);
      setSnackbar({
        open: true,
        message: 'Failed to load configuration parameters.',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    fetchAllParameters();
  }, [fetchAllParameters]);

  // Dialog Handlers
  const handleOpenDialog = (param = null) => {
    if (param) {
      setEditingParam({
        ...param,
        categoryId: param.categoryId || '',
        paramDescription: param.paramDescription || '',
        isSensitive: param.isSensitive || false,
      });
      setIsEditMode(true);
    } else {
      setEditingParam({
        paramKey: '',
        paramValue: '',
        enabled: true,
        categoryId: '',
        paramDescription: '',
        isSensitive: false,
      });
      setIsEditMode(false);
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingParam({
      paramKey: '',
      paramValue: '',
      enabled: true,
      categoryId: '',
      paramDescription: '',
      isSensitive: false,
    });
  };

  const handleDialogChange = (event) => {
    const { name, value, checked, type } = event.target;
    setEditingParam((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSaveParam = async () => {
    if (!tenantId || !String(editingParam.paramKey || '').trim()) return;

    try {
      setSaving(true);
      await upsertSetupParameter(tenantId, editingParam);
      setSnackbar({
        open: true,
        message: `Parameter ${isEditMode ? 'updated' : 'added'} successfully!`,
        severity: 'success',
      });
      fetchAllParameters();
      handleCloseDialog();
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to save parameter. Please try again.',
        severity: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleReveal = (id) => {
    setShowSensitive((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedStatus('All');
    setCurrentPage(1);
  };

  const handleStatusClick = (status) => {
    setSelectedStatus(status);
    setCurrentPage(1);
  };

  const filteredParameters = allParameters.filter((param) => {
    const matchesSearch =
      !searchQuery ||
      param.paramKey?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      param.paramDescription?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      param.paramValue?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      selectedStatus === 'All' ||
      (selectedStatus === 'Enabled' && param.enabled) ||
      (selectedStatus === 'Disabled' && !param.enabled);

    return matchesSearch && matchesStatus;
  });

  const paginatedParameters = filteredParameters.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const parameterStatuses = [
    { status: 'All', displayName: 'All', count: filteredParameters.length },
    { status: 'Enabled', displayName: 'Enabled', count: filteredParameters.filter(p => p.enabled).length },
    { status: 'Disabled', displayName: 'Disabled', count: filteredParameters.filter(p => !p.enabled).length },
  ];

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="40vh">
        <PageLoader height="400px" />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        height: '84vh',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Header Section */}
      <Box
        sx={{
          backgroundColor: '#fff',
          padding: '16px',
          marginTop: '8px',
          marginRight: '10px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 'fit-content' }}>
          <StatusIndicators
            statuses={parameterStatuses}
            selectedStatus={selectedStatus}
            handleStatusClick={handleStatusClick}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 'fit-content' }}>
          <GenericSearch
            onSearch={handleSearch}
            placeholder="Search parameters..."
            isMobile={isMobile}
            value={searchQuery}
          />

          {(searchQuery || selectedStatus !== 'All') && (
            <Button
              variant="outlined"
              onClick={clearAllFilters}
              sx={{
                whiteSpace: 'nowrap',
                minWidth: '120px',
                height: '40px',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '13px',
              }}
            >
              Clear Filters
            </Button>
          )}

          <SplitButton
            label="New Parameter"
            onLabelClick={() => handleOpenDialog()}
            showDropdown={false}
          />

          <ToggleButtonGroup
            value={displayMode}
            exclusive
            onChange={(e, next) => next && setDisplayMode(next)}
            size="small"
            sx={{
              '& .MuiToggleButton-root': {
                height: 38,
                '&.Mui-selected': {
                  backgroundColor: 'primary.backgroundSecondary',
                },
              },
            }}
          >
            <ToggleButton value="grid">
              <GridViewIcon fontSize="small" />
            </ToggleButton>
            <ToggleButton value="list">
              <FormatListBulletedIcon fontSize="small" />
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Box>

      {/* Content Section */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <PageLoader height="400px" />
        ) : filteredParameters.length === 0 ? (
          <Box
            sx={{
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              p: 5,
              color: '#666',
            }}
          >
            No parameters found matching your criteria.
          </Box>
        ) : displayMode === 'grid' ? (
          <Box display="flex" flexWrap="wrap" gap={2}>
            {paginatedParameters.map((param) => (
              <ParameterCard
                key={param.id}
                parameter={param}
                onEdit={handleOpenDialog}
                onToggleReveal={handleToggleReveal}
                showSensitive={showSensitive}
              />
            ))}
          </Box>
        ) : (
          <ParameterTable
            parameters={paginatedParameters}
            onEdit={handleOpenDialog}
            onToggleReveal={handleToggleReveal}
            showSensitive={showSensitive}
          />
        )}
      </Box>

      {/* Pagination */}
      <PaginationComponent
        totalItems={filteredParameters.length}
        pageSize={pageSize}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        first={currentPage === 1}
        last={currentPage >= Math.ceil(filteredParameters.length / pageSize)}
        empty={filteredParameters.length === 0}
      />

      {/* Add/Edit Modal */}
      <ModalView
        open={dialogOpen}
        onClose={handleCloseDialog}
        title={isEditMode ? 'Edit Parameter' : 'Add New Parameter'}
        maxWidth="sm"
      >
        <Box display="flex" flexDirection="column" gap={2} mt={1}>
          <TextField
            label="Param Key (Technical Name)"
            name="paramKey"
            value={editingParam.paramKey}
            onChange={handleDialogChange}
            fullWidth
            disabled={isEditMode}
            helperText="Unique technical key for this parameter."
          />
          <TextField
            label="Description"
            name="paramDescription"
            value={editingParam.paramDescription}
            onChange={handleDialogChange}
            fullWidth
          />
          <TextField
            label="Value"
            name="paramValue"
            value={editingParam.paramValue}
            onChange={handleDialogChange}
            fullWidth
            multiline
            rows={2}
          />
          <Box display="flex" gap={4}>
            <FormControlLabel
              control={
                <Switch
                  checked={editingParam.enabled}
                  onChange={handleDialogChange}
                  name="enabled"
                  color="primary"
                />
              }
              label={editingParam.enabled ? 'Enabled' : 'Disabled'}
            />
            <FormControlLabel
              control={
                <Checkbox
                   style={{ padding: 0, marginRight: 8 }}
                  checked={editingParam.isSensitive}
                  onChange={handleDialogChange}
                  name="isSensitive"
                  color="primary"
                />
              }
              label="Is Sensitive (Masked in table)"
            />
          </Box>
          <Box display="flex" justifyContent="flex-end" gap={2} mt={2}>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button
              onClick={handleSaveParam}
              variant="contained"
              color="primary"
              disabled={saving || !String(editingParam.paramKey || '').trim()}
            >
              {saving ? <CircularProgress size={20} /> : 'Save'}
            </Button>
          </Box>
        </Box>

      </ModalView>

      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={handleCloseSnackbar}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </Box>
  );
};

export default ParameterPage;

