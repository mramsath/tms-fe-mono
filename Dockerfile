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
      rm -f apps/host/.env.production && \
      mv apps/host/.env.uat apps/host/.env && \
      rm -f apps/driver/.env && \
      rm -f apps/driver/.env.production && \
      mv apps/driver/.env.uat apps/driver/.env && \
      rm -f apps/customer/.env && \
      rm -f apps/customer/.env.production && \
      mv apps/customer/.env.uat apps/customer/.env && \
      rm -f apps/vehicle/.env && \
      rm -f apps/vehicle/.env.production && \
      mv apps/vehicle/.env.uat apps/vehicle/.env && \
      rm -f apps/transport-order/.env && \
      rm -f apps/transport-order/.env.production && \
      mv apps/transport-order/.env.uat apps/transport-order/.env && \
       rm -f packages/shared/.env && \
      rm -f packages/shared/.env.production && \
      mv packages/shared/.env.uat packages/shared/.env; \
    else \
      echo "Build for Production" && \
      rm -f apps/host/.env && \
      mv apps/host/.env.production apps/host/.env && \
      rm -f apps/driver/.env && \
      mv apps/driver/.env.production apps/driver/.env && \
      rm -f apps/customer/.env && \
      mv apps/customer/.env.production apps/customer/.env && \
      rm -f apps/vehicle/.env && \
      mv apps/vehicle/.env.production apps/vehicle/.env && \
      rm -f apps/transport-order/.env && \
      mv apps/transport-order/.env.production apps/transport-order/.env; \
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
