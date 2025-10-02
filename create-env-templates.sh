#!/bin/bash

# Script to create environment template files for all MFEs

MFES=("customer" "vehicle" "driver" "transport-order")

# Function to create template files for an MFE
create_templates() {
    local mfe=$1
    local app_path="apps/$mfe"
    
    echo "Creating templates for $mfe..."
    
    # Development template
    cat > "$app_path/env.template" << 'EOF'
VITE_MFE_CUSTOMER_URL = "http://localhost:4173/assets/remoteEntry.js"
VITE_MFE_VEHICLE_URL = "http://localhost:4174/assets/remoteEntry.js"
VITE_MFE_DRIVER_URL = "http://localhost:4175/assets/remoteEntry.js"
VITE_MFE_TRANSPORT_URL = "http://localhost:4176/assets/remoteEntry.js"
VITE_ADMIN_API_URL = "https://api.admin.dev.tms.kainglobe.com/admin/api"

VITE_HOST_MFE_URL = "http://localhost:5173"

VITE_KC_URL = "https://kc.tms.kainglobe.com"
VITE_KC_REALM = "Tms_dev"
VITE_KC_CLIENTID = "mfe-host"

VITE_ADMIN_API = "https://api.admin.dev.tms.kainglobe.com/admin/api"

# API Client Environment Variables
VITE_AUTH_API = "https://api.auth.dev.tms.kainglobe.com/auth/api/v1"
VITE_CORE_API = "https://api.core.dev.tms.kainglobe.com/api"
EOF

    # Production template
    cat > "$app_path/env.production.template" << 'EOF'
VITE_MFE_CUSTOMER_URL = "https://customers.dev.tms.kainglobe.com/assets/remoteEntry.js"
VITE_MFE_VEHICLE_URL = "https://vehicles.dev.tms.kainglobe.com/assets/remoteEntry.js"
VITE_MFE_DRIVER_URL = "https://drivers.dev.tms.kainglobe.com/assets/remoteEntry.js"
VITE_MFE_TRANSPORT_URL = "https://transport-orders.dev.tms.kainglobe.com/assets/remoteEntry.js"

VITE_HOST_MFE_URL = "https://hosttestbyrag.dev.tms.kainglobe.com"

VITE_KC_URL = "https://kc.tms.kainglobe.com"
VITE_KC_REALM = "Tms_dev"
VITE_KC_CLIENTID = "mfe-host"

VITE_ADMIN_API = "https://api.admin.dev.tms.kainglobe.com/admin/api"

# API Client Environment Variables
VITE_AUTH_API = "https://api.auth.dev.tms.kainglobe.com/auth/api/v1"
VITE_CORE_API = "https://api.core.dev.tms.kainglobe.com/api"
EOF

    # UAT template
    cat > "$app_path/env.uat.template" << 'EOF'
VITE_MFE_CUSTOMER_URL = "https://customers.uat.tms.kainglobe.com/assets/remoteEntry.js"
VITE_MFE_VEHICLE_URL = "https://vehicles.uat.tms.kainglobe.com/assets/remoteEntry.js"
VITE_MFE_DRIVER_URL = "https://drivers.uat.tms.kainglobe.com/assets/remoteEntry.js"
VITE_MFE_TRANSPORT_URL = "https://transport-orders.uat.tms.kainglobe.com/assets/remoteEntry.js"

VITE_HOST_MFE_URL = "https://host.uat.tms.kainglobe.com"

VITE_KC_URL = "https://kc.tms.kainglobe.com"
VITE_KC_REALM = "Tms_uat"
VITE_KC_CLIENTID = "mfe-host"

VITE_ADMIN_API = "https://api.admin.uat.tms.kainglobe.com/admin/api"

# API Client Environment Variables
VITE_AUTH_API = "https://api.auth.dev.tms.kainglobe.com/auth/api/v1"
VITE_CORE_API = "https://api.core.dev.tms.kainglobe.com/api"
EOF

    echo "✅ Templates created for $mfe"
}

# Create templates for all MFEs
for mfe in "${MFES[@]}"; do
    create_templates "$mfe"
done

echo "🎉 All environment templates created successfully!"
echo ""
echo "Next steps:"
echo "1. Copy template files to create your local .env files:"
echo "   cp apps/customer/env.template apps/customer/.env"
echo "   cp apps/vehicle/env.template apps/vehicle/.env"
echo "   cp apps/driver/env.template apps/driver/.env"
echo "   cp apps/transport-order/env.template apps/transport-order/.env"
echo ""
echo "2. Update the Dockerfile to handle all MFEs"
