/// <reference types='vitest' />
import { defineConfig, loadEnv } from 'vite';
import path from 'path';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';


// Load environment variables explicitly
function loadCustomEnv(mode: string) {
  const env = loadEnv(mode, process.cwd());
  // In development mode, remoteEntry.js is served at the root path
  // In production mode, it's served at /assets/remoteEntry.js
  const isDev = mode === 'development';
  const pathPrefix = isDev ? '' : '/assets';
  
  // Only include remotes if they are explicitly configured
  // This allows the host app to work without all micro-frontends running
  const remotes: Record<string, string> = {};
  
  if (env.VITE_MFE_CUSTOMER_URL) {
    remotes.mfe_customer = env.VITE_MFE_CUSTOMER_URL;
  } else if (isDev) {
    // In development, only add if explicitly enabled
    console.log('ℹ️  Customer micro-frontend not configured. Set VITE_MFE_CUSTOMER_URL to enable.');
  }
  
  if (env.VITE_MFE_VEHICLE_URL) {
    remotes.mfe_vehicle = env.VITE_MFE_VEHICLE_URL;
  } else if (isDev) {
    console.log('ℹ️  Vehicle micro-frontend not configured. Set VITE_MFE_VEHICLE_URL to enable.');
  }
  
  if (env.VITE_MFE_DRIVER_URL) {
    remotes.mfe_driver = env.VITE_MFE_DRIVER_URL;
  } else if (isDev) {
    console.log('ℹ️  Driver micro-frontend not configured. Set VITE_MFE_DRIVER_URL to enable.');
  }
  
  if (env.VITE_MFE_TRANSPORT_URL) {
    remotes.mfe_transport_order = env.VITE_MFE_TRANSPORT_URL;
  } else if (isDev) {
    console.log('ℹ️  Transport Order micro-frontend not configured. Set VITE_MFE_TRANSPORT_URL to enable.');
  }
  
  return {
    remotes,
    mfeCustomerUrl: env.VITE_MFE_CUSTOMER_URL,
    mfeVehicleUrl: env.VITE_MFE_VEHICLE_URL,
    mfeDriverUrl: env.VITE_MFE_DRIVER_URL,
    mfeTransportOrderUrl: env.VITE_MFE_TRANSPORT_URL,
  };
}

const mode = process.env.NODE_ENV || "development";
const { remotes, mfeCustomerUrl, mfeVehicleUrl, mfeDriverUrl, mfeTransportOrderUrl } = loadCustomEnv(mode);

// Log the remote URLs for debugging
console.log('🚀 Module Federation Configuration:');
console.log('🔧 Mode:', mode);
console.log('📋 Configured Remotes:', Object.keys(remotes));
if (mfeCustomerUrl) console.log('📦 Customer:', mfeCustomerUrl);
if (mfeVehicleUrl) console.log('🚗 Vehicle:', mfeVehicleUrl);
if (mfeDriverUrl) console.log('👤 Driver:', mfeDriverUrl);
if (mfeTransportOrderUrl) console.log('📋 Transport Order:', mfeTransportOrderUrl);


export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/host',
  resolve: {
    conditions: ['development'],
    dedupe: ['react', 'react-dom', '@emotion/react', '@emotion/styled'],
    alias: {
      '@tms/shared': path.resolve(__dirname, '../../packages/shared/src/index.ts'),
    },
  },
  server: {
    port: 5173,
    host: 'localhost',
  },
  preview: {
    port: 5173,
    host: 'localhost',
  },
  define: {
    global: 'window',
  },
  plugins: [
    react(),
    federation({
      name: 'hostApp',
      remotes: remotes, // Only include configured remotes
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
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          // Separate vendor chunks for better caching
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'mui-vendor': ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
          'form-vendor': ['formik', 'yup'],
          'utils-vendor': ['axios', 'date-fns', 'jwt-decode'],
          'i18n-vendor': ['react-i18next', 'i18next', 'i18next-browser-languagedetector', 'i18next-http-backend'],
        },
        // Optimize chunk file names for better caching
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },
    // Increase chunk size warning limit for module federation
    chunkSizeWarningLimit: 1000,
    // Enable CSS code splitting
    cssCodeSplit: true,
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      '@mui/material',
      '@mui/icons-material',
      '@emotion/react',
      '@emotion/styled',
      'axios',
      'formik',
      'yup',
    ],
    exclude: ['@tms/shared'],
  },
}));
