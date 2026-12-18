# syntax=docker/dockerfile:1
# Multi-stage build: stage 1 installs/verifies, stage 2 is a slim runtime.
# Result: smaller image, no build tools in production, non-root user.

# ---------- Stage 1: build / test ----------
FROM node:20-alpine AS build
WORKDIR /app
COPY app/package.json ./
# No external dependencies, but npm install keeps the pattern production-real.
RUN npm install --omit=dev --no-audit --no-fund
COPY app/server.js app/test.js ./
RUN npm test

# ---------- Stage 2: runtime ----------
FROM node:20-alpine AS runtime
ENV NODE_ENV=production PORT=3000
WORKDIR /app
# Run as the built-in non-root "node" user (security best practice).
COPY --from=build --chown=node:node /app ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "server.js"]
