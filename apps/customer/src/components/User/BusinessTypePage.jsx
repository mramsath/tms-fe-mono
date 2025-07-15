import React, { useState } from 'react';
import { Box, Card, CardContent, Typography, Grid } from '@mui/material';
import { OpenFormButton, SnackbarComponentMUI } from '@tms/shared';

// Dummy business types data
const dummyBusinessTypes = [
  { id: 1, name: 'Retail', description: 'Retail business type' },
  { id: 2, name: 'Wholesale', description: 'Wholesale business type' },
  { id: 3, name: 'Logistics', description: 'Logistics business type' },
];

const BusinessTypePage = () => {
  const [businessTypes, setBusinessTypes] = useState(dummyBusinessTypes);
  const [showSnackbar, setShowSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  // Placeholder for add action
  const handleAddBusinessType = () => {
    setShowSnackbar({
      open: true,
      message: 'Add Business Type functionality coming soon!',
      severity: 'info',
    });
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
          onClick={handleAddBusinessType}
        />
      </Box>
      <Grid container spacing={3}>
        {businessTypes.map((bt) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={bt.id}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" component="div" gutterBottom>
                  {bt.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {bt.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <SnackbarComponentMUI
        open={showSnackbar.open}
        handleClose={() => setShowSnackbar({ ...showSnackbar, open: false })}
        message={showSnackbar.message}
        severity={showSnackbar.severity}
      />
    </Box>
  );
};

export default BusinessTypePage;
