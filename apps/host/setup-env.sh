#!/bin/bash

# Setup environment variables for Module Federation
# This script creates a .env file with the default remote URLs

echo "Setting up environment variables for Module Federation..."

cat > .env << EOF
# API Client Environment Variables
# These URLs point to your API endpoints

# Admin/Backend API
VITE_BACKEND_API=https://api.admin.tms.kainglobe.com/admin/api

# Authentication API
VITE_AUTH_API=https://api.auth.dev.tms.kainglobe.com/auth/api/v1

# Core TMS API
VITE_CORE_API=https://api.core.dev.tms.kainglobe.com/api

# Module Federation Remote URLs
# These URLs should point to the remoteEntry.js files of your micro-frontends

# Customer Micro-Frontend
VITE_MFE_CUSTOMER_URL=http://localhost:4173/assets/remoteEntry.js

# Vehicle Micro-Frontend  
VITE_MFE_VEHICLE_URL=http://localhost:4174/assets/remoteEntry.js

# Driver Micro-Frontend
VITE_MFE_DRIVER_URL=http://localhost:4175/assets/remoteEntry.js

# Transport Order Micro-Frontend
VITE_MFE_TRANSPORT_URL=http://localhost:4176/assets/remoteEntry.js
EOF

echo "Environment file created successfully!"
echo "You can now customize the URLs in the .env file as needed."
echo ""
echo "API Client Environment Variables:"
echo "- VITE_BACKEND_API: Admin/Backend API endpoint"
echo "- VITE_AUTH_API: Authentication API endpoint"  
echo "- VITE_CORE_API: Core TMS API endpoint"
echo ""
echo "Module Federation URLs:"
echo "- VITE_MFE_CUSTOMER_URL: Customer micro-frontend"
echo "- VITE_MFE_VEHICLE_URL: Vehicle micro-frontend"
echo "- VITE_MFE_DRIVER_URL: Driver micro-frontend"
echo "- VITE_MFE_TRANSPORT_URL: Transport Order micro-frontend"
