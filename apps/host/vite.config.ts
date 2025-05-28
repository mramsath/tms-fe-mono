/// <reference types='vitest' />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';


// Load environment variables explicitly
function loadCustomEnv(mode: string) {
  const env = loadEnv(mode, process.cwd());
  return {
    mfeCustomerUrl: env.VITE_MFE_CUSTOMER_URL,
    mfeVehicleUrl: env.VITE_MFE_VEHICLE_URL,
    mfeDriverUrl: env.VITE_MFE_DRIVER_URL,
    mfeTransportOrderUrl: env.VITE_MFE_TRANSPORT_URL,
  };
}

const mode = process.env.NODE_ENV || "development";
const { mfeCustomerUrl, mfeVehicleUrl, mfeDriverUrl, mfeTransportOrderUrl } = loadCustomEnv(mode);


export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/host',
  server: {
    port: 5173,
    host: 'localhost',
  },
  preview: {
    port: 5173,
    host: 'localhost',
  },
  plugins: [
    react(),
    federation({
      name: 'hostApp',
      remotes: {
        mfe_driver: mfeDriverUrl, // Replace with the actual remote URL
        mfe_customer: mfeCustomerUrl, // Replace with the actual remote URL
        mfe_transport_order: mfeTransportOrderUrl, // Replace with the actual remote URL
        mfe_vehicle: mfeVehicleUrl, // Replace with the actual remote URL
      },
      shared: ['react', 'react-dom', "react-i18next", "i18next"], // Shared dependencies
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
