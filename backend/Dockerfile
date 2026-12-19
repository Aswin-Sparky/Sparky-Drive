
FROM node:20-alpine

WORKDIR /app

# Copy backend dependencies
COPY backend/package*.json ./

RUN npm ci

# Copy Prisma schema and migrations
COPY backend/prisma ./prisma

# Copy TypeScript configuration and source
COPY backend/tsconfig.json ./tsconfig.json
COPY backend/src ./src

# Generate Prisma client and compile TypeScript
RUN npx prisma generate && npm run build

EXPOSE 4000

CMD ["sh", "-c", "npm run db:migrate:deploy && npm run seed:google-config:docker && node dist/server.js"]
