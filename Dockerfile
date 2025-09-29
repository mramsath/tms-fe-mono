# Step 1: Initializing the base image to build 
FROM node:23-alpine3.20 AS base

# Step 2: Dependency installation 
FROM base AS build
WORKDIR /app
COPY . .
RUN npm ci

# Install nx globally
RUN npm install -g nx@latest





# Set build mode as an argument
ARG BUILD_MODE=production

# Function to setup environment files for an app
RUN setup_env() { \
      local app=$1; \
      local env_file="apps/$app/.env"; \
      local template_file=""; \
      \
      rm -f "$env_file"; \
      \
      if [ "$BUILD_MODE" = "uat" ]; then \
        if [ -f "apps/$app/.env.uat" ]; then \
          mv "apps/$app/.env.uat" "$env_file"; \
          echo "Using existing UAT env for $app"; \
        elif [ -f "apps/$app/env.uat.template" ]; then \
          cp "apps/$app/env.uat.template" "$env_file"; \
          echo "Created $app .env from UAT template"; \
        else \
          echo "Warning: No UAT environment file or template found for $app"; \
        fi; \
      elif [ "$BUILD_MODE" = "dev" ]; then \
        if [ -f "apps/$app/.env" ]; then \
          echo "Using existing dev env for $app"; \
        elif [ -f "apps/$app/env.template" ]; then \
          cp "apps/$app/env.template" "$env_file"; \
          echo "Created $app .env from dev template"; \
        else \
          echo "Warning: No dev environment file or template found for $app"; \
        fi; \
      else \
        if [ -f "apps/$app/.env.production" ]; then \
          mv "apps/$app/.env.production" "$env_file"; \
          echo "Using existing Production env for $app"; \
        elif [ -f "apps/$app/env.production.template" ]; then \
          cp "apps/$app/env.production.template" "$env_file"; \
          echo "Created $app .env from Production template"; \
        else \
          echo "Warning: No Production environment file or template found for $app"; \
        fi; \
      fi; \
    }

# Setup environment files for all applications
RUN echo "Setting up environment files for BUILD_MODE: $BUILD_MODE" && \
    setup_env host && \
    setup_env customer && \
    setup_env vehicle && \
    setup_env driver && \
    setup_env transport-order

RUN nx run-many --target=build --all --verbose

# Step 4: Production image with NGINX
FROM nginx:1.27-alpine AS prod

# Set working directory
WORKDIR /app

# Copy NGINX configs
COPY ./nginx-configs /etc/nginx/conf.d

# Create necessary directories
RUN mkdir -p driver customer vehicle transport host

# Copy build artifacts
COPY --from=build /app/apps/host/dist ./host
COPY --from=build /app/apps/customer/dist ./customer
COPY --from=build /app/apps/driver/dist ./driver
COPY --from=build /app/apps/transport-order/dist ./transport
COPY --from=build /app/apps/vehicle/dist ./vehicle
# Expose required ports
EXPOSE 5173
EXPOSE 4176
EXPOSE 4175
EXPOSE 4174
EXPOSE 4173
