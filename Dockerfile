# Multi-stage Dockerfile for Google Cloud Run deployment
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package descriptors and install build dependencies
COPY package*.json ./
RUN npm ci

# Copy application sources and build production assets into dist/
COPY . .
RUN npm run build

# Production container runner
FROM node:22-alpine AS runner
WORKDIR /app

# Cloud Run injects PORT dynamically at runtime (e.g. PORT=3000 or 8080).
# Do not force or hardcode an incompatible PORT value.
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

# Copy built frontend assets, backend server, and configurations
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.ts ./server.ts
COPY --from=builder /app/src ./src
COPY --from=builder /app/firebase-applet-config.json ./firebase-applet-config.json

# Start the full-stack server using the production start script
CMD ["npm", "start"]
