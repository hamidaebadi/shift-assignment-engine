
# ==========================================
# Stage 1: Build React frontend
# ==========================================
FROM node:22-bookworm-slim AS frontend-build

WORKDIR /app/frontend

COPY frontend/package*.json ./

RUN npm ci --include=dev

COPY frontend/ ./

RUN npm run build


# ==========================================
# Stage 2: Build TypeScript backend
# ==========================================
FROM node:22-bookworm-slim AS backend-build

WORKDIR /app/backend

COPY backend/package*.json ./

RUN npm ci --include=dev

COPY backend/ ./

RUN npm run build


# ==========================================
# Stage 3: Production runtime
# ==========================================
FROM node:22-bookworm-slim AS production

ENV NODE_ENV=production
ENV PORT=3000
ENV TZ=Europe/Helsinki

WORKDIR /app/backend

COPY backend/package*.json ./

RUN npm ci --omit=dev && npm cache clean --force

COPY --from=backend-build /app/backend/dist ./dist

COPY --from=frontend-build /app/frontend/dist /app/frontend/dist

# Run the application as a non-root user
USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist/server.js"]
