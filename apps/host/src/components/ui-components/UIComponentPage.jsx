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
import UIComponentForm from './UIComponentForm';
import DeleteIcon from '@mui/icons-material/Delete';

const UIComponentPage = ({ userInfo }) => {
  const [showUIForm, setShowUIForm] = useState(false);
  const [uiComponents, setUIComponents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [selectedUIComponent, setSelectedUIComponent] = useState(null);
  const [formMode, setFormMode] = useState('add');
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const fetchUIComponents = async () => {
    setLoading(true);
    try {
      const response = await authApiClient.get('/ui-component', {
        params: { page: 0, size: 1000 }
      });
      const data = response?.data?.content || response?.data || [];
      const filtered = Array.isArray(data) 
        ? data.filter((bt) => bt.name !== null && bt.name !== undefined)
        : [];
      setUIComponents(filtered);
    } catch (error) {
      setUIComponents([]);
      handleShowSnackbar('Failed to fetch UI Components', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await authApiClient.delete(`/ui-component/${id}`);
      handleShowSnackbar('UI component deleted successfully!', 'success');
      fetchUIComponents();
    } catch (error) {
      handleShowSnackbar(
        error?.response?.data?.message || error?.message || 'Failed to delete UI component',
        'error'
      );
    }
  };

  useEffect(() => {
    fetchUIComponents();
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
        {!showUIForm && (
          <OpenFormButton
            label="Add UI Component"
            onClick={() => {
              setSelectedUIComponent(null);
              setFormMode('add');
              setShowUIForm(true);
            }}
          />
        )}
      </Box>
      {showUIForm && (
        <UIComponentForm
          uiComponent={selectedUIComponent}
          mode={formMode}
          onSaveComplete={() => {
            setShowUIForm(false);
            setSelectedUIComponent(null);
            setFormMode('add');
            fetchUIComponents();
            handleShowSnackbar(
              formMode === 'edit'
                ? 'UI Component updated successfully!'
                : 'UI Component saved successfully!',
              'success'
            );
          }}
          onCancel={() => {
            setShowUIForm(false);
            setSelectedUIComponent(null);
            setFormMode('add');
          }}
          showSnackbar={handleShowSnackbar}
        />
      )}
      {!showUIForm &&
        (loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="200px"
          >
            <CircularProgress />
          </Box>
        ) : uiComponents.length > 0 ? (
          <Grid container spacing={3}>
            {uiComponents.map((bt) => (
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
                    setSelectedUIComponent(bt);
                    setFormMode('edit');
                    setShowUIForm(true);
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
                      UI Component ID: {bt.id}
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
            No UI Components found.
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
        message="Do you really want to delete this UI component?"
        header="Delete Confirmation"
      />
    </Box>
  );
};

export default UIComponentPage;

