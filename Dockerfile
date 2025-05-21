# Step 1: intializing the base image to build 
FROM node:23-alpine3.20 AS base

# Step 2: dependency installation 
FROM base AS deps

# mfe s and host dependency install
WORKDIR /app
RUN mkdir -p driver customer vehicle transport host
COPY ["./mfe driver/package.json", "./mfe driver/package-lock.json", "./driver"]
COPY ["./mfe customer/package.json", "./mfe customer/package-lock.json", "./customer"]
COPY ["./mfe vehicle/package.json", "./mfe vehicle/package-lock.json", "./vehicle"]
COPY ["./mfe transport order/package.json", "./mfe transport order/package-lock.json", "./transport"]
COPY ["./host/package.json", "./host/package-lock.json", "./host"]

#npm i
RUN npm --prefix /app/driver ci && \
    npm --prefix /app/customer ci && \
    npm --prefix /app/vehicle ci && \
    npm --prefix /app/transport ci && \
    npm --prefix /app/host ci


#Step 3: Building stage
FROM base AS build
WORKDIR /app
RUN mkdir -p driver customer vehicle transport host

#copy the installed dependencies from deps
COPY --from=deps /app/driver/node_modules ./driver/node_modules
COPY --from=deps /app/customer/node_modules ./customer/node_modules
COPY --from=deps /app/vehicle/node_modules ./vehicle/node_modules
COPY --from=deps /app/transport/node_modules ./transport/node_modules
COPY --from=deps /app/host/node_modules ./host/node_modules

#copy all contents from driver
COPY ["./mfe driver", "./driver"]
COPY ["./mfe customer", "./customer"]
COPY ["./mfe vehicle", "./vehicle"]
COPY ["./mfe transport order", "./transport"]
COPY ["./host", "./host"]


# Set build mode (default to production)
ARG BUILD_MODE=production
ENV BUILD_MODE=${BUILD_MODE}


# Build the project based on mode
RUN if [ "$BUILD_MODE" = "uat" ]; then \
      npm --prefix /app/driver run uat-build && \
      npm --prefix /app/customer run uat-build && \
      npm --prefix /app/vehicle run uat-build && \
      npm --prefix /app/transport run uat-build && \
      npm --prefix /app/host run uat-build ; \
    else \
      npm --prefix /app/driver run build && \
      npm --prefix /app/customer run build && \
      npm --prefix /app/vehicle run build && \
      npm --prefix /app/transport run build && \
      npm --prefix /app/host run build ; \
    fi



#Step 4: production stage
FROM nginx:1.27-alpine AS prod

#copy nginx config
COPY ./nginx-configs /etc/nginx/conf.d

#copy the build to nginx
WORKDIR /app
RUN mkdir -p driver customer vehicle transport host
COPY --from=build /app/driver/dist ./driver
COPY --from=build /app/customer/dist ./customer
COPY --from=build /app/vehicle/dist ./vehicle
COPY --from=build /app/transport/dist ./transport
COPY --from=build /app/host/dist ./host

EXPOSE 5173
EXPOSE 4176
EXPOSE 4175
EXPOSE 4174
EXPOSE 4173

