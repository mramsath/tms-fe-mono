# Step 1: Initializing the base image to build 
FROM node:23-alpine3.20 AS base

# Step 2: Dependency installation 
FROM base AS build
WORKDIR /app
COPY . .
RUN npm ci

# Install nx globally
RUN npm install -g nx@latest


# # Setup environment files for all applications based on BUILD_MODE
# RUN echo "Setting up environment files for BUILD_MODE: $BUILD_MODE" && \
#     if [ "$BUILD_MODE" = "uat" ]; then \
#       echo "Setting up UAT environment files..." && \
#       for app in host customer vehicle driver transport-order; do \
#         rm -f apps/$app/.env && \
#         if [ -f "apps/$app/.env.uat" ]; then \
#           mv apps/$app/.env.uat apps/$app/.env && \
#           echo "Using existing UAT env for $app"; \
#         elif [ -f "apps/$app/env.uat.template" ]; then \
#           cp apps/$app/env.uat.template apps/$app/.env && \
#           echo "Created $app .env from UAT template"; \
#         else \
#           echo "Warning: No UAT environment file or template found for $app"; \
#         fi; \
#       done; \
#     elif [ "$BUILD_MODE" = "dev" ]; then \
#       echo "Setting up DEV environment files..." && \
#       for app in host customer vehicle driver transport-order; do \
#         if [ -f "apps/$app/.env" ]; then \
#           echo "Using existing dev env for $app"; \
#         elif [ -f "apps/$app/env.template" ]; then \
#           cp apps/$app/env.template apps/$app/.env && \
#           echo "Created $app .env from dev template"; \
#         else \
#           echo "Warning: No dev environment file or template found for $app"; \
#         fi; \
#       done; \
#     else \
#       echo "Setting up PRODUCTION environment files..." && \
#       for app in host customer vehicle driver transport-order; do \
#         rm -f apps/$app/.env && \
#         if [ -f "apps/$app/.env.production" ]; then \
#           mv apps/$app/.env.production apps/$app/.env && \
#           echo "Using existing Production env for $app"; \
#         elif [ -f "apps/$app/env.production.template" ]; then \
#           cp apps/$app/env.production.template apps/$app/.env && \
#           echo "Created $app .env from Production template"; \
#         else \
#           echo "Warning: No Production environment file or template found for $app"; \
#         fi; \
#       done; \
#     fi


# Set build mode as an argument
ARG BUILD_MODE=production

# install bash
RUN apk add --no-cache bash

# Run setup scripts depending on BUILD_MODE
ENV DOCKER_BUILD=1
RUN if [ "$BUILD_MODE" = "production" ]; then \
      bash ./setup-production-env.sh; \
    elif [ "$BUILD_MODE" = "uat" ]; then \
      bash ./setup-uat-env.sh; \
    else \
      echo "⚠️ No setup script for BUILD_MODE=$BUILD_MODE"; \
    fi



# Local Nx cache only (no Nx Cloud)
ENV NX_NO_CLOUD=true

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
