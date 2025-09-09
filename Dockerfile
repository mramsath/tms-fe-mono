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
      echo "Build for UAT"; \
      for app in host driver customer vehicle transport-order; do \
        cp apps/$app/.env.uat apps/$app/.env.production && \
        rm -f apps/$app/.env.uat; \
      done; \
    else \
      echo "Build for Production"; \
      for app in host driver customer vehicle transport-order; do \
        cp apps/$app/.env.production apps/$app/.env && \
        rm -f apps/$app/.env.production; \
      done; \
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
