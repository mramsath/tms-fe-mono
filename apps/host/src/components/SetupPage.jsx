import React, { useState } from 'react';
import { Box, Paper } from '@mui/material';
import { CustomTabs } from '@tms/shared';
import CategoryPageV2 from 'mfe_transport_order/CategoryPage';
import ProductPageV2 from 'mfe_transport_order/ProductPage';
import PackageType from 'mfe_transport_order/PackageType';

const SetupPage = () => {
  const [tabIndex, setTabIndex] = useState(0);

  const tabs = [
    { label: 'Category' },
    { label: 'Product' },
    { label: 'Package' },
  ];

  return (
    <Paper sx={{ m: 2, p: 2, borderRadius: 2, minHeight: '80vh' }}>
      <CustomTabs
        tabs={tabs}
        value={tabIndex}
        onChange={(_, newValue) => setTabIndex(newValue)}
      />
      <Box mt={2}>
        {tabIndex === 0 && <CategoryPageV2 />}
        {tabIndex === 1 && <ProductPageV2 />}
        {tabIndex === 2 && <PackageType />}
      </Box>
    </Paper>
  );
};

export default SetupPage;
