# Stage 1: Build Backend
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependencies
COPY package*.json ./
COPY backend/package*.json ./backend/

# Install in backend
WORKDIR /app/backend
RUN npm ci

# Copy source and config files from root
WORKDIR /app
COPY prisma ./prisma
COPY tsconfig.json ./backend/tsconfig.json
COPY src ./backend/src

WORKDIR /app/backend
RUN npm run build && npx prisma generate

# Stage 2: Production Runtime
FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/backend/dist ./dist
COPY --from=builder /app/backend/node_modules ./node_modules
WORKDIR /app/backend

EXPOSE 4000

CMD ["node", "dist/app.js"]
