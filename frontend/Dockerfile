# Build stage: Node LTS with Yarn classic (bundled in the official image).
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --non-interactive --network-timeout 600000
COPY . .
RUN yarn prd:build

# Runtime stage: nginx serves the static build and proxies /rest-api to the backend.
FROM nginx:1.30-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
