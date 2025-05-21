#!/bin/bash

# Kill any existing Vite processes
pkill -f vite

# Start microfrontends with specific ports and host flag
cd "mfe customer" && npm run dev -- --port 4173 --host --force &
cd "mfe vehicle" && npm run dev -- --port 4174 --host --force &
cd "mfe driver" && npm run dev -- --port 4175 --host --force &
cd "mfe transport order" && npm run dev -- --port 4176 --host --force &

# Start host application with host flag
cd host && npm run dev -- --port 5173 --host --force &

# Wait for all background processes to complete
wait 