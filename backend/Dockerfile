# Savana API (NestJS + Prisma + MySQL). The final image holds only production dependencies.
FROM node:22-bookworm-slim AS base
# Prisma's schema engine needs OpenSSL.
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm@10
WORKDIR /app
COPY package.json pnpm-lock.yaml ./

FROM base AS build
RUN pnpm install --frozen-lockfile --ignore-workspace
COPY . .
RUN npx prisma generate && npx nest build

FROM base AS prod-deps
RUN pnpm install --prod --frozen-lockfile --ignore-workspace

FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production \
    PORT=3100 \
    UPLOADS_DIR=/data/uploads \
    DATA_DIR=/data/private
WORKDIR /app
# --chown here instead of a later `RUN chown -R`, which would copy every file into a second layer.
COPY --chown=node:node --from=prod-deps /app/node_modules ./node_modules
COPY --chown=node:node --from=build /app/dist ./dist
COPY --chown=node:node package.json prisma.config.ts ./
# Schema and migrations: `prisma migrate deploy` runs at start (the Prisma CLI is a production dependency).
COPY --chown=node:node prisma ./prisma
RUN mkdir -p /data/uploads /data/private && chown node:node /data /data/uploads /data/private
USER node
EXPOSE 3100
# Apply pending migrations, then serve. The container fails fast if the database is unreachable.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
