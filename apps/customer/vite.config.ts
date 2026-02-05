/// <reference types='vitest' />
import { defineConfig } from 'vite';
import path from 'path';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/customer',
  resolve: {
    conditions: ['development'],
    dedupe: ['react', 'react-dom', '@emotion/react', '@emotion/styled'],
    alias: {
      '@tms/shared': path.resolve(__dirname, '../../packages/shared/src/index.ts'),
    },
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
    minify: 'terser' as const,
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'mui-vendor': ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
        },
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },
    chunkSizeWarningLimit: 1000,
    cssCodeSplit: true,
  },
  optimizeDeps: {
    include: ['react', 'react-dom', '@mui/material', '@emotion/react', '@emotion/styled'],
    exclude: ['@tms/shared'],
  },
}));
