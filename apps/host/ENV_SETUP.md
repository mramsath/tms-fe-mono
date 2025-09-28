# Environment Setup for Host Application

## Overview
This application uses environment variables for configuration. Since `.env` files are excluded from git for security reasons, you need to create them locally.

## Setup Instructions

### 1. Development Environment
Copy the development template to create your local `.env` file:
```bash
cp env.template .env
```

### 2. UAT Environment
Copy the UAT template to create your local `.env.uat` file:
```bash
cp env.uat.template .env.uat
```

### 3. Production Environment
Copy the production template to create your local `.env.production` file:
```bash
cp env.production.template .env.production
```

## Environment Variables

### MFE URLs
- `VITE_MFE_CUSTOMER_URL`: Customer microfrontend URL
- `VITE_MFE_VEHICLE_URL`: Vehicle microfrontend URL
- `VITE_MFE_DRIVER_URL`: Driver microfrontend URL
- `VITE_MFE_TRANSPORT_URL`: Transport order microfrontend URL
- `VITE_HOST_MFE_URL`: Host application URL

### Authentication
- `VITE_KC_URL`: Keycloak server URL
- `VITE_KC_REALM`: Keycloak realm
- `VITE_KC_CLIENTID`: Keycloak client ID

### API Endpoints
- `VITE_ADMIN_API`: Admin API endpoint
- `VITE_AUTH_API`: Authentication API endpoint
- `VITE_CORE_API`: Core API endpoint

## CI/CD
The Docker build process automatically uses the appropriate template files when the actual `.env` files are not available, ensuring builds work in CI/CD environments.
