/// <reference types='vitest' />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/vehicle',
  resolve: {
    conditions: ['development'],
    dedupe: ['react', 'react-dom', '@emotion/react', '@emotion/styled'],
  },
  server: {
    port: 4174,
    host: 'localhost',
  },
  preview: {
    port: 4174,
    host: 'localhost',
  },
  plugins: [
    react(),
    federation({
      name: 'vehicleApp',
      filename: 'remoteEntry.js',
      exposes: {
        './VehiclePage':
          './src/components/BusinessType_1/Vehicle/VehiclePageV2.jsx', // Replace with your actual component path
        './VehiclePageV2':
          './src/components/BusinessType_2/Vehicle/VehiclePageV2.jsx',
      },
      remotes: {
        // Example: 'hostApp': 'http://localhost:5173/remoteEntry.js'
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
