#!/bin/bash

# Script to set up local environment files for all MFEs

echo "🚀 Setting up local environment files for all MFEs..."

MFES=("host" "customer" "vehicle" "driver" "transport-order")

# Function to setup environment for an MFE
setup_mfe_env() {
    local mfe=$1
    local app_path="apps/$mfe"
    
    echo "📁 Setting up environment for $mfe..."
    
    # Check if .env already exists
    if [ -f "$app_path/.env" ]; then
        echo "⚠️  $mfe/.env already exists. Skipping..."
        return
    fi
    
    # Copy template to create .env
    if [ -f "$app_path/env.production.template" ]; then
        cp "$app_path/env.production.template" "$app_path/.env"
        echo "✅ Created $mfe/.env from template"
    else
        echo "❌ Template file not found for $mfe"
    fi
}

# Setup environment for all MFEs
for mfe in "${MFES[@]}"; do
    setup_mfe_env "$mfe"
done

echo ""
echo "🎉 Environment setup complete!"
echo ""
echo "📋 Summary:"
echo "   - All MFE environment files created from templates"
echo "   - You can now customize each .env file as needed"
echo "   - Files are git-ignored for security"
echo ""
echo "🔧 Next steps:"
echo "   1. Review and customize the .env files in each app directory"
echo "   2. Update API URLs, ports, and other settings as needed"
echo "   3. Run your development servers with: ./start-dev.sh"
echo ""
echo "📁 Environment files created:"
for mfe in "${MFES[@]}"; do
    if [ -f "apps/$mfe/.env" ]; then
        echo "   ✅ apps/$mfe/.env"
    else
        echo "   ❌ apps/$mfe/.env (failed)"
    fi
done
