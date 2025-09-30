/// <reference types='vitest' />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/transport-order',
  resolve: {
    conditions: ['development'],
    dedupe: ['react', 'react-dom', '@emotion/react', '@emotion/styled'],
  },
  server: {
    port: 4176,
    host: 'localhost',
    cors: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  },
  preview: {
    port: 4176,
    host: 'localhost',
    cors: true,
  },
  plugins: [
    react(),
    federation({
      name: 'transportOrderApp',
      filename: 'remoteEntry.js',
      exposes: {
        './TransportOrderPage':
          './src/components/BusinessType_1/TransportOrderAllTabsV2.jsx',
        './TransportOrderV2Page':
          './src/components/BusinessType_2/TransportOrder/TransportOrderAllTabsV2.jsx',
        './TransportJobPage_bt1':
          './src/components/BusinessType_1/TransportJob/TransportJobPage.jsx',
        './TransportJobStatusPage_bt1':
          './src/components/BusinessType_1/TransportJobStatus/TransportJobStatusPage.jsx',
        './ProductPage':
          './src/components/BusinessType_1/Product/ProductPageV2.jsx',
        './CategoryPage':
          './src/components/BusinessType_1/Category/CategoryPageV2.jsx',
          './ProductPageV2':
          './src/components/BusinessType_2/Product/ProductPageV2.jsx',
        './CategoryPageV2':
          './src/components/BusinessType_2/Category/CategoryPageV2.jsx',
        './RoutePage':
          './src/components/BusinessType_2/Route/RoutePage.jsx',
        './WarehousePage':
          './src/components/BusinessType_1/Warehouse/WarehousePage.jsx',

        './TransportJobPage_bt2':
          './src/components/BusinessType_2/TransportJob/TransportJobPage.jsx',
        './TransportJobStatusPage_bt2':
          './src/components/BusinessType_2/TransportJobStatus/TransportJobStatusPage.jsx',
        './PackageType':
          './src/components/BusinessType_2/PackageType/PackageType.jsx',
      },
      shared: [
        'react',
        'react-dom',
        '@emotion/react',
        '@emotion/styled',
        '@mui/material',
        '@mui/system',
        '@mui/icons-material',
        'react-i18next',
        'i18next',
      ],
    }),
  ],
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [ nxViteTsPaths() ],
  // },
  build: {
    outDir: './dist',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    target: 'esnext',
  },
}));
