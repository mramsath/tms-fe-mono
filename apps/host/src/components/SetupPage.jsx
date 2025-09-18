import React, { useState, Suspense } from 'react';
import { Box, Paper } from '@mui/material';
import { ClipLoader } from 'react-spinners';
import { CustomTabs } from '@tms/shared';

// Remote component imports with fallbacks
const RemoteCategoryPageV2 = React.lazy(() =>
  import('mfe_transport_order/CategoryPage').catch(() => {
    return {
      default: () => <div>Category Page not found, please try again.</div>,
    };
  })
);

const RemoteProductPageV2 = React.lazy(() =>
  import('mfe_transport_order/ProductPage').catch(() => {
    return {
      default: () => <div>Product Page not found, please try again.</div>,
    };
  })
);

const RemotePackageType = React.lazy(() =>
  import('mfe_transport_order/PackageType').catch(() => {
    return {
      default: () => <div>Package Type Page not found, please try again.</div>,
    };
  })
);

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

  const loadingFallback = (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '50vh',
        backgroundColor: '#f5f5f5',
      }}
    >
      <ClipLoader color="#053E7F" size={50} />
    </div>
  );

  return (
    <Paper sx={{ m: 2, p: 2, borderRadius: 2, minHeight: '80vh' }}>
      <CustomTabs
        tabs={tabs}
        value={tabIndex}
        onChange={(_, newValue) => setTabIndex(newValue)}
      />
      <Box mt={2}>
        {tabIndex === 0 && (
          <Suspense fallback={loadingFallback}>
            <RemoteCategoryPageV2 />
          </Suspense>
        )}
        {tabIndex === 1 && (
          <Suspense fallback={loadingFallback}>
            <RemoteProductPageV2 />
          </Suspense>
        )}
        {tabIndex === 2 && (
          <Suspense fallback={loadingFallback}>
            <RemotePackageType />
          </Suspense>
        )}
      </Box>
    </Paper>
  );
};

export default SetupPage;
