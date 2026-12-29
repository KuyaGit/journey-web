FROM node:24-alpine AS base

# Install dependencies only when needed
FROM base AS deps
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
# git: Baileys pulls one dependency (libsignal) straight from GitHub.
RUN apk add --no-cache libc6-compat git
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

# Pass the production site URL so canonical/OG/sitemap URLs are baked into the build.
# Supply at build time: docker build --build-arg NEXT_PUBLIC_SITE_URL=https://your-domain.com
ARG NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# public/ must be copied separately — standalone does not include it automatically
COPY --from=builder /app/public ./public

# Standalone bundle: contains server.js + minimal traced node_modules
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./

# Static assets: must be placed at .next/static so server.js can serve them
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Linked WhatsApp login (Baileys). Mount a persistent volume here in Coolify, or the QR has to be
# scanned again after every deploy.
RUN mkdir -p /app/.data/whatsapp-auth && chown -R nextjs:nodejs /app/.data
ENV WHATSAPP_AUTH_DIR=/app/.data/whatsapp-auth

USER nextjs

EXPOSE 3000

# server.js is created by next build from the standalone output
# https://nextjs.org/docs/pages/api-reference/next-config-js/output
CMD ["node", "server.js"]
