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

RUN if [ "$BUILD_MODE" = "uat" ]; then \
      echo "Build for UAT" && \
      rm -f apps/host/.env && \
      if [ -f "apps/host/.env.uat" ]; then \
        mv apps/host/.env.uat apps/host/.env; \
      elif [ -f "apps/host/env.uat.template" ]; then \
        cp apps/host/env.uat.template apps/host/.env; \
        echo "Created .env from UAT template"; \
      else \
        echo "Warning: No UAT environment file or template found"; \
      fi; \
    else \
      echo "Build for Production" && \
      rm -f apps/host/.env && \
      if [ -f "apps/host/.env.production" ]; then \
        mv apps/host/.env.production apps/host/.env; \
      elif [ -f "apps/host/env.production.template" ]; then \
        cp apps/host/env.production.template apps/host/.env; \
        echo "Created .env from Production template"; \
      else \
        echo "Warning: No Production environment file or template found"; \
      fi; \
    fi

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
