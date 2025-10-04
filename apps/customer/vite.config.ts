/// <reference types='vitest' />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/customer',
  resolve: {
    conditions: ['development'],
    dedupe: ['react', 'react-dom', '@emotion/react', '@emotion/styled'],
  },
  server: {
    port: 4173,
    host: 'localhost',
  },
  preview: {
    port: 4173,
    host: 'localhost',
  },
  plugins: [
    react(),
    federation({
      name: 'customerApp',
      filename: 'remoteEntry.js',
      exposes: {
        './Entities': './src/components/Entity/Entities.jsx',
        './EntitiesV2Page':
          './src/components/Entity/CaravanFreshType/EntityPage.jsx',
        './Branches': './src/components/Branch/Branches.jsx',
        './BranchV2Page':
          './src/components/Branch/CaravanFreshType/BranchV2Page.jsx',
        './UserPage': './src/components/User/UserPage.jsx',
        './TenantPage': './src/components/Tenant/TenantPage.jsx',
        './BusinessTypePage':
          './src/components/BusinessType/BusinessTypePage.jsx',
        './UIComponentPage': './src/components/UIComponent/UIComponentPage.jsx',
        './UITypePage': './src/components/UIType/UITypePage.jsx',
      },
      remotes: {
        // Example: 'driverApp': 'http://localhost:4200/remoteEntry.js'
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
