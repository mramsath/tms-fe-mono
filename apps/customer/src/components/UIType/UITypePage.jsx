import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
} from '@mui/material';
import { OpenFormButton, SnackbarComponentMUI } from '@tms/shared';
import { getAllUITypes, getUIType } from '../../services/UITypeService';
import UITypeForm from './UITypeForm';

const UIComponentPage = () => {
  const [showUITypeForm, setShowUITypeForm] = useState(false);
  const [uiTypes, setUITypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [selectedUIType, setSelectedUIType] = useState(null);
  const [formMode, setFormMode] = useState('add'); // 'add' or 'edit'

  const fetchUITypes = async () => {
    setLoading(true);
    try {
      const data = await getAllUITypes();
      console.log({ data });

      setUITypes(data || []); // Ensure we set the data correctly
    } catch (error) {
      setUITypes([]);
      handleShowSnackbar('Failed to fetch ui types', 'error');
    } finally {
      setLoading(false);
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
                  }}
                  onClick={() => {
                    setSelectedUIType(bt);
                    setFormMode('edit');
                    setShowUITypeForm(true);
                  }}
                >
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
    </Box>
  );
};

export default UIComponentPage;
