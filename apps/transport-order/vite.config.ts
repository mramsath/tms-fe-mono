/// <reference types='vitest' />
import { defineConfig } from 'vite';
import path from 'path';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/transport-order',
  resolve: {
    conditions: ['development'],
    dedupe: ['react', 'react-dom', '@emotion/react', '@emotion/styled'],
    alias: {
      '@tms/shared': path.resolve(__dirname, '../../packages/shared/src/index.ts'),
      '@services/SetupParameterService': path.resolve(__dirname, '../host/src/services/SetupParameterService.js'),
    },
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
          // './src/components/FonterraType/TransportOrderAllTabsV2.jsx',
          './src/components/FonterraType/TransportOrder/TransportOrderAllTabsV2.jsx',
        './TransportOrderV2Page':
          './src/components/CaravanFreshType/TransportOrder/TransportOrderAllTabsV2.jsx',
        './TransportJobPage_bt1':
          // './src/components/FonterraType/TransportJob/TransportJobPage.jsx',
          './src/components/FonterraType/TransportJob/TransportJobPage.jsx',
        './TransportJobStatusPage_bt1':
          // './src/components/FonterraType/TransportJobStatus/TransportJobStatusPage.jsx',
          './src/components/FonterraType/TransportJobStatus/TransportJobStatusPage.jsx',
        './ProductPage':
          // './src/components/FonterraType/Product/ProductPageV2.jsx',
          './src/components/FonterraType/Product/ProductPageV2.jsx',
        './CategoryPage':
          // './src/components/FonterraType/Category/CategoryPageV2.jsx',
          './src/components/FonterraType/Category/CategoryPageV2.jsx',
        './ProductPageV2':
          './src/components/CaravanFreshType/Product/ProductPageV2.jsx',
        './CategoryPageV2':
          './src/components/CaravanFreshType/Category/CategoryPageV2.jsx',
        './RoutePage':
          './src/components/CaravanFreshType/Route/RoutePage.jsx',
        // './WarehousePage':
        // './src/components/FonterraType/Warehouse/WarehousePage.jsx',
        // './src/components/FonterraType/Warehouse/WarehousePage.jsx',

        './TransportJobPage_bt2':
          './src/components/CaravanFreshType/TransportJob/TransportJobPage.jsx',
        './TransportJobStatusPage_bt2':
          './src/components/CaravanFreshType/TransportJobStatus/TransportJobStatusPage.jsx',
        './PackageType':
          './src/components/CaravanFreshType/PackageType/PackageType.jsx',
        './DeliveryUpdateScreen':
          './src/components/CaravanFreshType/TransportJobStatus/DeliveryUpdateScreen.jsx',
        './FactoryExitUpdateScreen':
          './src/components/CaravanFreshType/TransportJobStatus/FactoryExitUpdateScreen.jsx',
        './NewLoadScreen':
          './src/components/CaravanFreshType/TransportJobStatus/NewLoadScreen.jsx',
        './BranchManagerUpdateScreen':
          './src/components/CaravanFreshType/TransportJobStatus/BranchManagerUpdateScreen.jsx',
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
        'react-router-dom',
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
