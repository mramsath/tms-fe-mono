import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  IconButton,
} from '@mui/material';
import {
  OpenFormButton,
  SnackbarComponentMUI,
  ConfirmationDialog,
  authApiClient,
} from '@tms/shared';
import UITypeForm from './UITypeForm';
import DeleteIcon from '@mui/icons-material/Delete';

const UITypePage = ({ userInfo }) => {
  const [showUITypeForm, setShowUITypeForm] = useState(false);
  const [uiTypes, setUITypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [selectedUIType, setSelectedUIType] = useState(null);
  const [formMode, setFormMode] = useState('add');
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const fetchUITypes = async () => {
    setLoading(true);
    try {
      const response = await authApiClient.get('/ui-type', {
        params: { page: 0, size: 1000 }
      });
      const data = response?.data?.content || response?.data || [];
      setUITypes(Array.isArray(data) ? data : []);
    } catch (error) {
      setUITypes([]);
      handleShowSnackbar('Failed to fetch ui types', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await authApiClient.delete(`/ui-type/${id}`);
      handleShowSnackbar('UI type deleted successfully!', 'success');
      fetchUITypes();
    } catch (error) {
      handleShowSnackbar(
        error?.response?.data?.message || error?.message || 'Failed to delete UI type',
        'error'
      );
    }
  };

  useEffect(() => {
    fetchUITypes();
  }, []);

  const handleShowSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  return (
    <Box p={2} sx={{ position: 'relative', minHeight: '80vh' }}>
      <Box
        display="flex"
        justifyContent="flex-end"
        alignItems="center"
        gap={2}
        mb={2}
      >
        {!showUITypeForm && (
          <OpenFormButton
            label="Add UI Type"
            onClick={() => {
              setSelectedUIType(null);
              setFormMode('add');
              setShowUITypeForm(true);
            }}
          />
        )}
      </Box>
      {showUITypeForm && (
        <UITypeForm
          uiType={selectedUIType}
          mode={formMode}
          onSaveComplete={() => {
            setShowUITypeForm(false);
            setSelectedUIType(null);
            setFormMode('add');
            fetchUITypes();
            handleShowSnackbar(
              formMode === 'edit'
                ? 'UI type updated successfully!'
                : 'UI type saved successfully!',
              'success'
            );
          }}
          onCancel={() => {
            setShowUITypeForm(false);
            setSelectedUIType(null);
            setFormMode('add');
          }}
          showSnackbar={handleShowSnackbar}
        />
      )}
      {!showUITypeForm &&
        (loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="200px"
          >
            <CircularProgress />
          </Box>
        ) : uiTypes.length > 0 ? (
          <Grid container spacing={3}>
            {uiTypes.map((bt) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={bt.id}>
                <Card
                  variant="outlined"
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    width: '450px',
                    cursor: 'pointer',
                    position: 'relative',
                  }}
                  onClick={() => {
                    setSelectedUIType(bt);
                    setFormMode('edit');
                    setShowUITypeForm(true);
                  }}
                >
                  <IconButton
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      zIndex: 2,
                      bgcolor: '#fff',
                      '&:hover': { bgcolor: '#ffeaea' },
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(bt.id);
                      setShowConfirm(true);
                    }}
                  >
                    <DeleteIcon color="error" fontSize="small" />
                  </IconButton>
                  <CardContent>
                    <Typography variant="body1" color="text.secondary">
                      UI Type ID: {bt.id}
                    </Typography>
                    <Typography variant="h6" component="div" gutterBottom>
                      Name: {bt.name}
                    </Typography>
                    {bt.description && (
                      <Typography variant="body2" color="text.secondary">
                        Description: {bt.description}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Typography align="center" color="text.secondary" sx={{ my: 4 }}>
            No ui types found.
          </Typography>
        ))}
      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />
      <ConfirmationDialog
        visible={showConfirm}
        onAccept={() => {
          handleDelete(selectedId);
          setShowConfirm(false);
        }}
        onReject={() => setShowConfirm(false)}
        message="Do you really want to delete this UI type?"
        header="Delete Confirmation"
      />
    </Box>
  );
};

export default UITypePage;

