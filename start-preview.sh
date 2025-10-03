#!/bin/bash

# Kill any existing processes
pkill -f vite
pkill -f nx

echo "🏗️  Building all microfrontends for preview mode..."

# Build all microfrontends first
echo "📦 Building customer microfrontend..."
nx build customer

echo "🚗 Building vehicle microfrontend..."
nx build vehicle

echo "👨‍💼 Building driver microfrontend..."
nx build driver

echo "📦 Building transport-order microfrontend..."
nx build transport-order

echo "🏠 Building host application..."
nx build host

echo "✅ All builds completed successfully!"
echo ""
echo "🚀 Starting all microfrontends in preview mode..."

# Start all microfrontends using nx preview commands in parallel
echo "📱 Starting customer microfrontend preview..."
nx preview customer &

echo "🚗 Starting vehicle microfrontend preview..."
nx preview vehicle &

echo "👨‍💼 Starting driver microfrontend preview..."
nx preview driver &

echo "📦 Starting transport-order microfrontend preview..."
nx preview transport-order &

echo "🏠 Starting host application preview..."
nx preview host &

# Wait for all background processes to complete
echo "⏳ All microfrontends are starting up in preview mode..."
echo "🌐 Access your applications at:"
echo "   - Host: http://localhost:4173"
echo "   - Customer: http://localhost:4174"
echo "   - Vehicle: http://localhost:4175"
echo "   - Driver: http://localhost:4176"
echo "   - Transport Order: http://localhost:4177"
echo ""
echo "Press Ctrl+C to stop all services"

wait
