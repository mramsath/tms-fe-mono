import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
} from '@mui/material';
import {
  getAllBusinessTypes,
  OpenFormButton,
  SnackbarComponentMUI,
} from '@tms/shared';
import BusinessTypeForm from './BusinessTypeForm';

const BusinessTypePage = () => {
  const [showBusinessTypeForm, setShowBusinessTypeForm] = useState(false);
  const [businessTypes, setBusinessTypes] = useState([]);
  const [loading, setLoading] = useState(false); // Restore loading state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  // Restore fetchBusinessTypes and useEffect
  const fetchBusinessTypes = async () => {
    setLoading(true);
    try {
      const data = await getAllBusinessTypes();
      const filteredBusinessTypes = (
        Array.isArray(data) ? data : data?.content || []
      ).filter((bt) => bt.name !== null && bt.name !== undefined);
      setBusinessTypes(filteredBusinessTypes);
    } catch (error) {
      setBusinessTypes([]);
      handleShowSnackbar('Failed to fetch business types', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinessTypes();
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
        {!showBusinessTypeForm && (
          <OpenFormButton
            label="Add Business Type"
            onClick={() => setShowBusinessTypeForm(true)}
          />
        )}
      </Box>
      {showBusinessTypeForm && (
        <BusinessTypeForm
          onSaveComplete={() => {
            setShowBusinessTypeForm(false);
            fetchBusinessTypes(); // Refresh list after save
            handleShowSnackbar('Business type saved successfully!', 'success');
          }}
          onCancel={() => setShowBusinessTypeForm(false)}
          showSnackbar={handleShowSnackbar}
        />
      )}
      {!showBusinessTypeForm &&
        (loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="200px"
          >
            <CircularProgress />
          </Box>
        ) : businessTypes.length > 0 ? (
          <Grid container spacing={3}>
            {businessTypes.map((bt) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={bt.id}>
                <Card
                  variant="outlined"
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    width: '450px',
                  }}
                >
                  <CardContent>
                    <Typography variant="body1" color="text.secondary">
                      Business Type ID: {bt.id}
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
            No business types found.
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

export default BusinessTypePage;
