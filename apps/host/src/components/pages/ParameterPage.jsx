import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
  ToggleButton,
  ToggleButtonGroup,
  useTheme,
  useMediaQuery,
  Autocomplete,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
} from '@mui/material';
import {
  getSetupParameters,
  upsertSetupParameter,
  deleteAttribute,
  getCategories,
  createCategory,
} from '../../services/SetupParameterService';
import {
  GenericSearch,
  SplitButton,
  PaginationComponent,
  SnackbarComponentMUI,
  ModalView,
  PageLoader,
} from '@tms/shared';
import GridViewIcon from '@mui/icons-material/GridView';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import { useTranslation } from 'react-i18next';
import ParameterTable from './ParameterTable';
import ParameterCard from './ParameterCard';

const ParameterPage = ({ embedded = false }) => {
  const [allParameters, setAllParameters] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [displayMode, setDisplayMode] = useState('list');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const { t } = useTranslation('transportOrder');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));

  // Parameter dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingParam, setEditingParam] = useState({
    paramKey: '',
    paramValue: '',
    categoryId: null,
    paramDescription: '',
  });

  // Category (Module) dialog state
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({ categoryName: '', description: '' });
  const [savingCategory, setSavingCategory] = useState(false);

  // Delete confirm dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingParam, setDeletingParam] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const tenantId = localStorage.getItem('tenantId');

  // Helper to resolve categoryId → categoryName
  const getCategoryName = useCallback(
    (categoryId) => {
      const cat = categories.find((c) => c.id === categoryId);
      return cat ? cat.categoryName : categoryId ? `#${categoryId}` : '-';
    },
    [categories]
  );

  const fetchCategories = useCallback(async () => {
    try {
      const data = await getCategories();
      setCategories(data || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  }, []);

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
    fetchCategories();
    fetchAllParameters();
  }, [fetchCategories, fetchAllParameters]);

  // ===== Parameter Dialog Handlers =====
  const handleOpenDialog = (param = null) => {
    if (param) {
      setEditingParam({
        ...param,
        categoryId: param.categoryId ?? null,
        paramDescription: param.paramDescription || '',
      });
      setIsEditMode(true);
    } else {
      setEditingParam({
        paramKey: '',
        paramValue: '',
        categoryId: null,
        paramDescription: '',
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
      categoryId: null,
      paramDescription: '',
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
    if (!tenantId || !String(editingParam.paramKey || '').trim() || !editingParam.categoryId) return;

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

  // ===== Category Dialog Handlers =====
  const handleOpenCategoryDialog = () => {
    setNewCategory({ categoryName: '', description: '' });
    setCategoryDialogOpen(true);
  };

  const handleCloseCategoryDialog = () => {
    setCategoryDialogOpen(false);
    setNewCategory({ categoryName: '', description: '' });
  };

  const handleSaveCategory = async () => {
    if (!String(newCategory.categoryName || '').trim()) return;
    try {
      setSavingCategory(true);
      await createCategory(newCategory);
      setSnackbar({
        open: true,
        message: 'Module created successfully!',
        severity: 'success',
      });
      await fetchCategories();
      handleCloseCategoryDialog();
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to create module. Please try again.',
        severity: 'error',
      });
    } finally {
      setSavingCategory(false);
    }
  };

  // ===== Delete Handlers =====
  const handleOpenDeleteDialog = (param) => {
    setDeletingParam(param);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setDeletingParam(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingParam) return;
    try {
      setDeleting(true);
      await deleteAttribute(deletingParam.id);
      setSnackbar({
        open: true,
        message: 'Parameter deleted successfully!',
        severity: 'success',
      });
      fetchAllParameters();
      handleCloseDeleteDialog();
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Failed to delete parameter. Please try again.',
        severity: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  // ===== Other Handlers =====
  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setCurrentPage(1);
  };

  const filteredParameters = allParameters.filter((param) => {
    const catName = getCategoryName(param.categoryId);
    const matchesSearch =
      !searchQuery ||
      param.paramKey?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      param.paramDescription?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      param.paramValue?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      catName?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSearch;
  });

  const paginatedParameters = filteredParameters.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="40vh">
        <PageLoader height="400px" />
      </Box>
    );
  }

  // Find the selected category object for the autocomplete
  const selectedCategory = categories.find((c) => c.id === editingParam.categoryId) || null;

  return (
    <Box
      sx={{
        height: embedded ? 'auto' : '84vh',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Header Section */}
      {!embedded && (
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 'fit-content', ml: 'auto' }}>
          <GenericSearch
            onSearch={handleSearch}
            placeholder="Search parameters..."
            isMobile={isMobile}
            value={searchQuery}
          />

          {searchQuery && (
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
            label="Parameter"
            onLabelClick={() => handleOpenDialog()}
            showDropdown={true}
            onImport={handleOpenCategoryDialog}
            importLabel="Add Module"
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
      )}

      {embedded && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, flexWrap: 'wrap' }}>
          <GenericSearch
            onSearch={handleSearch}
            placeholder="Search parameters..."
            isMobile={isMobile}
            value={searchQuery}
          />
          <SplitButton
            label="Parameter"
            onLabelClick={() => handleOpenDialog()}
            showDropdown={true}
            onImport={handleOpenCategoryDialog}
            importLabel="Add Module"
          />
        </Box>
      )}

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
                categoryName={getCategoryName(param.categoryId)}
                onEdit={handleOpenDialog}
                onDelete={handleOpenDeleteDialog}
              />
            ))}
          </Box>
        ) : (
          <ParameterTable
            parameters={paginatedParameters}
            categories={categories}
            getCategoryName={getCategoryName}
            onEdit={handleOpenDialog}
            onDelete={handleOpenDeleteDialog}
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

      {/* Add/Edit Parameter Modal */}
      <ModalView
        open={dialogOpen}
        onClose={handleCloseDialog}
        title={isEditMode ? 'Edit Parameter' : 'Add New Parameter'}
        maxWidth="sm"
      >
        <Box display="flex" flexDirection="column" gap={2} mt={1}>
          <Autocomplete
            options={categories}
            getOptionLabel={(option) => option.categoryName || ''}
            value={selectedCategory}
            onChange={(event, newValue) => {
              setEditingParam((prev) => ({
                ...prev,
                categoryId: newValue ? newValue.id : null,
              }));
            }}
            disabled={isEditMode}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Module (Category)"
                helperText="Select the module this parameter belongs to."
                fullWidth
              />
            )}
            isOptionEqualToValue={(option, value) => option.id === value.id}
          />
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
            disabled={isEditMode}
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
          <Box display="flex" justifyContent="flex-end" gap={2} mt={2}>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button
              onClick={handleSaveParam}
              variant="contained"
              color="primary"
              disabled={saving || !String(editingParam.paramKey || '').trim() || !editingParam.categoryId}
            >
              {saving ? <CircularProgress size={20} /> : 'Save'}
            </Button>
          </Box>
        </Box>
      </ModalView>

      {/* Add Module Dialog */}
      <ModalView
        open={categoryDialogOpen}
        onClose={handleCloseCategoryDialog}
        title="Add New Module"
        maxWidth="sm"
      >
        <Box display="flex" flexDirection="column" gap={2} mt={1}>
          <TextField
            label="Module Name"
            value={newCategory.categoryName}
            onChange={(e) =>
              setNewCategory((prev) => ({ ...prev, categoryName: e.target.value }))
            }
            fullWidth
            helperText="Name for this module (e.g., MAPS, SYSTEM)."
          />
          <TextField
            label="Description"
            value={newCategory.description}
            onChange={(e) =>
              setNewCategory((prev) => ({ ...prev, description: e.target.value }))
            }
            fullWidth
            multiline
            rows={2}
          />
          <Box display="flex" justifyContent="flex-end" gap={2} mt={2}>
            <Button onClick={handleCloseCategoryDialog}>Cancel</Button>
            <Button
              onClick={handleSaveCategory}
              variant="contained"
              color="primary"
              disabled={savingCategory || !String(newCategory.categoryName || '').trim()}
            >
              {savingCategory ? <CircularProgress size={20} /> : 'Save'}
            </Button>
          </Box>
        </Box>
      </ModalView>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleCloseDeleteDialog}>
        <DialogTitle>Delete Parameter</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the parameter{' '}
            <strong>{deletingParam?.paramKey}</strong>? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog} disabled={deleting}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            disabled={deleting}
          >
            {deleting ? <CircularProgress size={20} /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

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
