import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, Alert } from '@mui/material';
import { CustomTabs } from '@tms/shared';

const SetupPage = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [components, setComponents] = useState({
    CategoryPageV2: null,
    ProductPageV2: null,
    PackageType: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const tabs = [
    { label: 'Category' },
    { label: 'Product' },
    { label: 'Package' },
  ];

  useEffect(() => {
    const loadComponents = async () => {
      try {
        setLoading(true);
        const [CategoryPageV2, ProductPageV2, PackageType] = await Promise.allSettled([
          import('mfe_transport_order/CategoryPage').catch(() => null),
          import('mfe_transport_order/ProductPage').catch(() => null),
          import('mfe_transport_order/PackageType').catch(() => null),
        ]);

        setComponents({
          CategoryPageV2: CategoryPageV2.status === 'fulfilled' ? CategoryPageV2.value.default : null,
          ProductPageV2: ProductPageV2.status === 'fulfilled' ? ProductPageV2.value.default : null,
          PackageType: PackageType.status === 'fulfilled' ? PackageType.value.default : null,
        });
      } catch (err) {
        setError('Failed to load micro-frontend components');
        console.error('Error loading micro-frontends:', err);
      } finally {
        setLoading(false);
      }
    };

    loadComponents();
  }, []);

  const renderTabContent = () => {
    if (loading) {
      return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <Typography>Loading micro-frontend components...</Typography>
        </Box>
      );
    }

    if (error) {
      return (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      );
    }

    const componentsList = [components.CategoryPageV2, components.ProductPageV2, components.PackageType];
    const Component = componentsList[tabIndex];

    if (!Component) {
      return (
        <Alert severity="warning" sx={{ mt: 2 }}>
          <Typography variant="h6">Micro-frontend not available</Typography>
          <Typography>
            The {tabs[tabIndex].label} component is not available. 
            Make sure the transport-order micro-frontend is running and configured.
          </Typography>
        </Alert>
      );
    }

    return <Component />;
  };

  return (
    <Paper sx={{ m: 2, p: 2, borderRadius: 2, minHeight: '80vh' }}>
      <CustomTabs
        tabs={tabs}
        value={tabIndex}
        onChange={(_, newValue) => setTabIndex(newValue)}
      />
      <Box mt={2}>
        {renderTabContent()}
      </Box>
    </Paper>
  );
};

export default SetupPage;
