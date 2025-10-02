#!/bin/bash

# Kill any existing processes
pkill -f vite
pkill -f nx

echo "🚀 Starting all microfrontends in development mode with hot reload..."

# Reset Nx daemon to fix any issues
echo "🔄 Resetting Nx daemon..."
nx reset --force

# Start all microfrontends using nx serve commands in parallel
echo "📱 Starting customer microfrontend..."
NX_DAEMON=false nx serve customer &

echo "🚗 Starting vehicle microfrontend..."
NX_DAEMON=false nx serve vehicle &

echo "👨‍💼 Starting driver microfrontend..."
NX_DAEMON=false nx serve driver &

echo "📦 Starting transport-order microfrontend..."
NX_DAEMON=false nx serve transport-order &

echo "🏠 Starting host application..."
NX_DAEMON=false nx serve host &

# Wait for all background processes to complete
echo "⏳ All microfrontends are starting up..."
echo "🌐 Access your applications at:"
echo "   - Host: http://localhost:4200"
echo "   - Customer: http://localhost:4201"
echo "   - Vehicle: http://localhost:4202"
echo "   - Driver: http://localhost:4203"
echo "   - Transport Order: http://localhost:4204"
echo ""
echo "Press Ctrl+C to stop all services"

wait 