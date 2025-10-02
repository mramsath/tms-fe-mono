# Environment Setup Guide

## Overview
This monorepo contains multiple microfrontends (MFEs) that require environment configuration. Since `.env` files contain sensitive information, they are excluded from git tracking for security reasons.

## Quick Setup

### 1. Automated Setup (Recommended)
Run the setup script to create all environment files from templates:
```bash
./setup-local-env.sh
```

### 2. Manual Setup
If you prefer to set up manually, copy template files for each MFE:
```bash
# Host application
cp apps/host/env.template apps/host/.env

# Customer MFE
cp apps/customer/env.template apps/customer/.env

# Vehicle MFE
cp apps/vehicle/env.template apps/vehicle/.env

# Driver MFE
cp apps/driver/env.template apps/driver/.env

# Transport Order MFE
cp apps/transport-order/env.template apps/transport-order/.env
```

## Environment Files Structure

### Available Templates
Each MFE has three template files:
- `env.template` - Development environment (localhost)
- `env.production.template` - Production environment
- `env.uat.template` - UAT environment

### Environment Variables

#### MFE URLs
- `VITE_MFE_CUSTOMER_URL` - Customer microfrontend URL
- `VITE_MFE_VEHICLE_URL` - Vehicle microfrontend URL
- `VITE_MFE_DRIVER_URL` - Driver microfrontend URL
- `VITE_MFE_TRANSPORT_URL` - Transport order microfrontend URL
- `VITE_HOST_MFE_URL` - Host application URL

#### Authentication
- `VITE_KC_URL` - Keycloak server URL
- `VITE_KC_REALM` - Keycloak realm (Tms_dev, Tms_uat, etc.)
- `VITE_KC_CLIENTID` - Keycloak client ID

#### API Endpoints
- `VITE_ADMIN_API` - Admin API endpoint
- `VITE_AUTH_API` - Authentication API endpoint
- `VITE_CORE_API` - Core API endpoint

## Development vs Production

### Development (localhost)
- All MFE URLs point to localhost with different ports
- API endpoints may point to local development servers
- Uses `Tms_dev` realm

### Production
- All MFE URLs point to production domains
- API endpoints point to production servers
- Uses `Tms_dev` realm (or production realm)

### UAT
- All MFE URLs point to UAT domains
- API endpoints point to UAT servers
- Uses `Tms_uat` realm

## CI/CD Integration

The Dockerfile automatically handles environment setup during builds:

1. **UAT Build**: Uses `.env.uat` files or falls back to `env.uat.template`
2. **Production Build**: Uses `.env.production` files or falls back to `env.production.template`

### Build Commands
```bash
# UAT build
docker build --build-arg BUILD_MODE=uat -t tms-app:uat .

# Production build
docker build --build-arg BUILD_MODE=production -t tms-app:prod .
```

## Troubleshooting

### Missing Environment Files
If you get errors about missing environment variables:
1. Run `./setup-local-env.sh` to create all .env files
2. Check that each MFE has its .env file in the correct location
3. Verify the environment variables match your setup

### CI/CD Build Failures
If Docker builds fail:
1. Ensure template files exist for all MFEs
2. Check that the Dockerfile can find the template files
3. Verify the BUILD_MODE argument is set correctly

### Port Conflicts
If you have port conflicts in development:
1. Update the port numbers in your local .env files
2. Ensure the ports match your development server configuration
3. Update the start-dev.sh script if needed

## Security Notes

- Never commit .env files to git
- Use template files for sharing configuration structure
- Keep sensitive data (API keys, secrets) in environment variables
- Use different realms and endpoints for different environments

## File Structure
```
apps/
├── host/
│   ├── env.template
│   ├── env.production.template
│   ├── env.uat.template
│   └── .env (created locally)
├── customer/
│   ├── env.template
│   ├── env.production.template
│   ├── env.uat.template
│   └── .env (created locally)
└── ... (similar for other MFEs)
```
