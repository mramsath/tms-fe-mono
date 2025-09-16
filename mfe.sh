#!/bin/bash

# Usage examples:
#   ./mfe.sh start dev
#   ./mfe.sh start preview
#   ./mfe.sh start dev customer
#   ./mfe.sh stop customer
#   ./mfe.sh stop all
#   ./mfe.sh restart dev customer

# ---- CONFIG ----
declare -A PORTS=(
  ["host"]=5173
  ["customer"]=4173
  ["transport-order"]=4176
  ["vehicle"]=4174
  ["driver"]=4175
)

APPS=("host" "customer" "transport-order" "vehicle" "driver")

LOG_DIR="./logs"
mkdir -p "$LOG_DIR"

# ---- HELPERS ----
kill_by_port() {
  local port=$1
  local pid
  pid=$(lsof -ti :$port)
  if [[ -n "$pid" ]]; then
    echo "Killing process on port $port (PID $pid)..."
    kill -9 "$pid"
  fi
}

start_app() {
  local mode=$1
  local app=$2
  local cmd
  if [[ "$mode" == "dev" ]]; then
    cmd="serve"
  elif [[ "$mode" == "preview" ]]; then
    cmd="preview"
  else
    echo "❌ Invalid mode: $mode. Use 'dev' or 'preview'."
    exit 1
  fi
  echo "Starting $app ($mode) on port ${PORTS[$app]}..."
  nx "$cmd" "$app" > "$LOG_DIR/${app}-${mode}.log" 2>&1 &
}

stop_app() {
  local app=$1
  local port=${PORTS[$app]}
  if [[ -z "$port" ]]; then
    echo "❌ Unknown app: $app"
    exit 1
  fi
  kill_by_port "$port"
}

# ---- COMMANDS ----
ACTION=$1
MODE=$2
TARGET=$3

if [[ "$ACTION" == "start" ]]; then
  if [[ -z "$MODE" ]]; then
    echo "Usage: $0 start [dev|preview] [app|all]"
    exit 1
  fi

  if [[ -n "$TARGET" && "$TARGET" != "all" ]]; then
    start_app "$MODE" "$TARGET"
  else
    for app in "${APPS[@]}"; do
      start_app "$MODE" "$app"
    done
  fi
  echo "✅ Started."

elif [[ "$ACTION" == "stop" ]]; then
  if [[ -z "$MODE" ]]; then
    MODE="all"
  fi

  if [[ "$MODE" == "all" ]]; then
    echo "Stopping all MFEs..."
    for app in "${APPS[@]}"; do
      stop_app "$app"
    done
  else
    stop_app "$MODE"
  fi
  echo "✅ Stopped."

elif [[ "$ACTION" == "restart" ]]; then
  if [[ -z "$MODE" || -z "$TARGET" ]]; then
    echo "Usage: $0 restart [dev|preview] [app]"
    exit 1
  fi
  stop_app "$TARGET"
  sleep 1
  start_app "$MODE" "$TARGET"
  echo "✅ Restarted $TARGET in $MODE mode."

else
  echo "Usage:"
  echo "  $0 start [dev|preview] [app|all]"
  echo "  $0 stop [app|all]"
  echo "  $0 restart [dev|preview] [app]"
  exit 1
fi
