# Build the react app.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# baked into the built files, so it must be set before the build
ARG VITE_API_URL
RUN npm run build

# Serve the built files.
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
