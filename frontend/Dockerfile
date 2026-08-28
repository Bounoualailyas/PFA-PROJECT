# Phase 1 : Build de l'application Vite / React
FROM node:23-alpine AS builder
WORKDIR /app

# Optimisation mémoire pour les gros assets
ENV NODE_OPTIONS="--max-old-space-size=4096"

COPY package*.json ./
RUN npm ci || npm install

COPY . .
RUN npm run build

# Phase 2 : Serveur Nginx pour servir le dossier dist
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]