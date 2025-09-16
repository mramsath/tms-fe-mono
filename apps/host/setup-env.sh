#!/bin/bash

# Setup environment variables for Module Federation
# This script creates a .env file with the default remote URLs

echo "Setting up environment variables for Module Federation..."

cat > .env << EOF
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
echo "To use the provided transport URL, update VITE_MFE_TRANSPORT_URL in .env to:"
echo "VITE_MFE_TRANSPORT_URL=http://localhost:4176/assets/remoteEntry.js"
