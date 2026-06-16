/// <reference types='vitest' />
import { defineConfig, loadEnv } from 'vite';
import path from 'path';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

function loadCustomEnv(mode: string) {
  const env = loadEnv(mode, __dirname);
  const isDev = mode === 'development';

  const remotes: Record<string, string> = {};

  if (env.VITE_MFE_CUSTOMER_URL) {
    remotes.mfe_customer = env.VITE_MFE_CUSTOMER_URL;
  } else if (isDev) {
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

export default defineConfig(({ mode }) => {
  const buildMode = mode || process.env.NODE_ENV || 'development';
  const { remotes, mfeCustomerUrl, mfeVehicleUrl, mfeDriverUrl, mfeTransportOrderUrl } =
    loadCustomEnv(buildMode);

  console.log('🚀 Module Federation Configuration:');
  console.log('🔧 Mode:', buildMode);
  console.log('📋 Configured Remotes:', Object.keys(remotes));
  if (mfeCustomerUrl) console.log('📦 Customer:', mfeCustomerUrl);
  if (mfeVehicleUrl) console.log('🚗 Vehicle:', mfeVehicleUrl);
  if (mfeDriverUrl) console.log('👤 Driver:', mfeDriverUrl);
  if (mfeTransportOrderUrl) console.log('📋 Transport Order:', mfeTransportOrderUrl);

  return {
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
      proxy: {
        '/wialon-api': {
          target: 'https://hst-api.wialon.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/wialon-api/, '/wialon/ajax.html'),
        },
      },
    },
    preview: {
      port: 5173,
      host: 'localhost',
      proxy: {
        '/wialon-api': {
          target: 'https://hst-api.wialon.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/wialon-api/, '/wialon/ajax.html'),
        },
      },
    },
    define: {
      global: 'window',
    },
    plugins: [
      react(),
      federation({
        name: 'hostApp',
        remotes,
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
    build: {
      outDir: './dist',
      emptyOutDir: true,
      reportCompressedSize: true,
      commonjsOptions: {
        transformMixedEsModules: true,
      },
      target: 'esnext',
    },
  };
});
