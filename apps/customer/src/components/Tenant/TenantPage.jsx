import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid, // Import Grid for responsive layout
  Card, // Import Card for individual tenant cards
  CardContent, // Import CardContent for card content
  Typography,
  CircularProgress, // Import CircularProgress for better loading indicator
} from '@mui/material';
import {
  countUsersByTenantId,
  getAllTenants,
  OpenFormButton,
  SnackbarComponentMUI,
} from '@tms/shared';
import TenantForm from './TenantForm';

const TenantPage = () => {
  const [showTenantForm, setShowTenantForm] = useState(false);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [userCounts, setUserCounts] = useState({}); // { [tenantId]: count }
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [formMode, setFormMode] = useState('add'); // 'add' or 'edit'

  const fetchUserCounts = async (tenantsList) => {
    const counts = {};
    await Promise.all(
      tenantsList.map(async (tenant) => {
        try {
          // countUsersByTenantId expects tenantId as parameter
          const res = await countUsersByTenantId(tenant.tenantId);
          // Support both {data: count} and direct count
          counts[tenant.tenantId] =
            typeof res === 'object' && res !== null && 'data' in res
              ? res.data
              : res;
        } catch {
          counts[tenant.tenantId] = 0;
        }
      })
    );
    setUserCounts(counts);
  };

  const fetchTenants = async () => {
    setLoading(true);
    try {
      const data = await getAllTenants();
      console.log('getAllTenants response:', data); // Debug: log the response
      // Filter out tenants where tenantName is null before setting the state
      const filteredTenants =
        data?.data?.filter(
          (tenant) =>
            tenant.tenantName !== null && tenant.tenantName !== undefined
        ) || [];
      setTenants(filteredTenants);
      // Fetch user counts after tenants are loaded
      fetchUserCounts(filteredTenants);
    } catch (error) {
      console.error('getAllTenants error:', error); // Debug: log the error
      setTenants([]);
      setUserCounts({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  // Debug: log tenants state
  console.log('tenants state:', tenants);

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
        {!showTenantForm && (
          <OpenFormButton
            label="Add Tenant"
            onClick={() => {
              setSelectedTenant(null);
              setFormMode('add');
              setShowTenantForm(true);
            }}
          />
        )}
      </Box>
      {showTenantForm && (
        <TenantForm
          tenant={selectedTenant}
          mode={formMode}
          onSaveComplete={() => {
            setShowTenantForm(false);
            setSelectedTenant(null);
            setFormMode('add');
            fetchTenants();
            handleShowSnackbar(
              formMode === 'edit'
                ? 'Tenant updated successfully!'
                : 'Tenant saved successfully!',
              'success'
            );
          }}
          onCancel={() => {
            setShowTenantForm(false);
            setSelectedTenant(null);
            setFormMode('add');
          }}
          showSnackbar={handleShowSnackbar}
        />
      )}
      {!showTenantForm &&
        (loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            sx={{ my: 4 }}
          >
            <CircularProgress />
            <Typography ml={2} color="text.secondary">
              Loading tenants...
            </Typography>
          </Box>
        ) : tenants.length > 0 ? (
          <Grid container spacing={3}>
            {tenants.map((tenant) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={tenant.tenantId}>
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
                    setSelectedTenant(tenant);
                    setFormMode('edit');
                    setShowTenantForm(true);
                  }}
                >
                  <CardContent>
                    <Typography variant="body1" color="text.secondary">
                      Tenant ID: {tenant.tenantId}
                    </Typography>
                    <Typography variant="h6" component="div" gutterBottom>
                      Name: {tenant.tenantName}
                    </Typography>
                    {/* Show business type name if available */}
                    {tenant.businessType && tenant.businessType.name && (
                      <Typography variant="body2" color="text.secondary">
                        Business Type: {tenant.businessType.name}
                      </Typography>
                    )}
                    {tenant.tenantDescription && (
                      <Typography variant="body2" color="text.secondary">
                        Description: {tenant.tenantDescription}
                      </Typography>
                    )}
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 1 }}
                    >
                      Users:{' '}
                      {userCounts[tenant.tenantId] === undefined ? (
                        <CircularProgress size={16} />
                      ) : (
                        userCounts[tenant.tenantId]
                      )}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Typography align="center" color="text.secondary" sx={{ my: 4 }}>
            No tenants found.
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

export default TenantPage;
