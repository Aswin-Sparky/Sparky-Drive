# Stage 1: Build Backend
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY backend/package*.json ./backend/

WORKDIR /app/backend
RUN npm ci

COPY prisma ./prisma
COPY tsconfig.json ./
COPY src ./src

RUN npm run build && npx prisma generate

# Stage 2: Production Runtime
FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/backend/dist ./dist
COPY --from=builder /app/backend/node_modules ./node_modules
WORKDIR /app/backend

EXPOSE 4000

CMD ["node", "dist/app.js"]
