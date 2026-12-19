# Stage 1: Build Frontend & Backend
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY backend/package*.json backend/
COPY frontend/package*.json frontend/

RUN npm run build:install # Adjust based on root package.json scripts

COPY . .

RUN npm run build

# Stage 2: Production Runtime
FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/frontend/dist ./public/
COPY --from=builder /app/backend/node_modules ./node_modules/

WORKDIR /app/backend

EXPOSE 4000

CMD ["node", "dist/app.js"]
