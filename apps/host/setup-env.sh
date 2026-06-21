#!/bin/bash

# Setup environment variables for local development.
# Creates apps/host/.env from env.template when available.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "Setting up environment variables for host app..."

if [ -f "env.template" ]; then
  cp env.template .env
  echo "Created .env from env.template"
else
  cat > .env << 'EOF'
# Module Federation Remote URLs (local dev)
VITE_MFE_CUSTOMER_URL=http://localhost:4173/assets/remoteEntry.js
VITE_MFE_VEHICLE_URL=http://localhost:4174/assets/remoteEntry.js
VITE_MFE_DRIVER_URL=http://localhost:4175/assets/remoteEntry.js
VITE_MFE_TRANSPORT_URL=http://localhost:4176/assets/remoteEntry.js
VITE_HOST_MFE_URL=http://localhost:5173

# Keycloak (required for authentication)
VITE_KC_URL=https://kc.tms.kainglobe.com
VITE_KC_REALM=Tms_dev
VITE_KC_CLIENTID=mfe-host

# API endpoints
VITE_ADMIN_API=https://api.admin.dev.tms.kainglobe.com/admin/api
VITE_BACKEND_API=https://api.admin.dev.tms.kainglobe.com/admin/api
VITE_AUTH_API=https://api.auth.dev.tms.kainglobe.com/auth/api/v1
VITE_CORE_API=https://api.core.dev.tms.kainglobe.com/api

VITE_AUTO_REFRESH_INTERVAL=21600000
EOF
  echo "Created .env with default local development values"
fi

echo ""
echo "Environment file ready. Customize apps/host/.env if needed."
echo "Restart the host dev server after changing .env (Vite reads env at startup)."
