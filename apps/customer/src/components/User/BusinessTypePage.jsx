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
import BusinessTypeForm from './BusinessTypeForm';
// import { getAllBusinessTypes } from '../../services/BusinessTypeService';

const BusinessTypePage = () => {
  const [showBusinessTypeForm, setShowBusinessTypeForm] = useState(false);
  // Use dummy data instead of fetching from a service
  const [businessTypes, setBusinessTypes] = useState([
    {
      id: 1,
      businessTypeName: 'Retail',
      businessTypeDescription: 'Retail business type description',
    },
    {
      id: 2,
      businessTypeName: 'Wholesale',
      businessTypeDescription: 'Wholesale business type description',
    },
    {
      id: 3,
      businessTypeName: 'Manufacturing',
      businessTypeDescription: 'Manufacturing business type description',
    },
  ]);
  // Remove loading state
  // const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  // Remove fetchBusinessTypes and useEffect
  /*
  const fetchBusinessTypes = async () => {
    setLoading(true);
    try {
      const data = await getAllBusinessTypes();
      const filteredBusinessTypes =
        data?.content?.filter(
          (bt) =>
            bt.businessTypeName !== null && bt.businessTypeName !== undefined
        ) || [];
      setBusinessTypes(filteredBusinessTypes);
    } catch (error) {
      setBusinessTypes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinessTypes();
  }, []);
  */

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
        <OpenFormButton
          label="Add Business Type"
          onClick={() => setShowBusinessTypeForm(true)}
        />
      </Box>
      {showBusinessTypeForm && (
        <BusinessTypeForm
          onSaveComplete={() => {
            setShowBusinessTypeForm(false);
            // Optionally, you can add logic to update the dummy data here
            handleShowSnackbar('Business type saved successfully!', 'success');
          }}
          onCancel={() => setShowBusinessTypeForm(false)}
          showSnackbar={handleShowSnackbar}
        />
      )}
      {!showBusinessTypeForm &&
        (businessTypes.length > 0 ? (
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
                      Name: {bt.businessTypeName}
                    </Typography>
                    {bt.businessTypeDescription && (
                      <Typography variant="body2" color="text.secondary">
                        Description: {bt.businessTypeDescription}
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
