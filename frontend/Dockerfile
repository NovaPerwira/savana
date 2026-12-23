# Savana website + admin panel (/cms), one Next.js app. The final image holds only production dependencies.
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .

# Fixed at build time: rewrites and NEXT_PUBLIC_* values are part of the build output.
ARG SAVANA_API_URL=http://savana-api:3100
ARG NEXT_PUBLIC_API_URL=/api
ARG NEXT_PUBLIC_CENTER_CMS_URL=http://localhost:3200
ENV SAVANA_API_URL=$SAVANA_API_URL \
    NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_CENTER_CMS_URL=$NEXT_PUBLIC_CENTER_CMS_URL \
    NEXT_TELEMETRY_DISABLED=1
# "compile" skips prerendering, so the build does not need the API: pages render on request
# and the data getters keep their one-minute cache.
RUN npx next build --experimental-build-mode compile

FROM node:22-bookworm-slim AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:22-bookworm-slim
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    SAVANA_API_URL=http://savana-api:3100
WORKDIR /app
# --chown here instead of a later `RUN chown -R`, which would copy every file into a second layer.
COPY --chown=node:node --from=prod-deps /app/node_modules ./node_modules
COPY --chown=node:node --from=build /app/.next ./.next
COPY --chown=node:node --from=build /app/public ./public
COPY --chown=node:node --from=build /app/package.json /app/next.config.ts ./
USER node
EXPOSE 3000
CMD ["npx", "next", "start", "-p", "3000"]
