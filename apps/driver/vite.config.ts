/// <reference types='vitest' />
import { defineConfig } from 'vite';
import path from 'path';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/driver',
  resolve: {
    conditions: ['development'],
    dedupe: ['react', 'react-dom', '@emotion/react', '@emotion/styled'],
    alias: {
      '@tms/shared': path.resolve(__dirname, '../../packages/shared/src/index.ts'),
    },
  },
  server: {
    port: 4175,
    host: 'localhost',
  },
  preview: {
    port: 4175,
    host: 'localhost',
  },
  plugins: [
    react(),
    federation({
      name: 'driverApp',
      filename: 'remoteEntry.js',
      exposes: {
        './DriverPage': './src/components/Driver/DriverPageV2.jsx', // Replace with your actual component path
      },
      remotes: {
        // Example: 'otherApp': 'http://localhost:5000/remoteEntry.js'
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
