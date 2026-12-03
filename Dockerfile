FROM node:22-slim

WORKDIR /app

# Install dependencies first for better layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Copy application source
COPY . .

# Preserve initial seeded SQLite database so Railway persistent volume can auto-initialize
RUN mkdir -p /app/seed-data && \
    if [ -f /app/data/pustaka-pahlawan.db ]; then cp /app/data/pustaka-pahlawan.db /app/seed-data/pustaka-pahlawan.db; fi

# Build Next.js production bundle
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

EXPOSE 3000

CMD ["node", "scripts/railway-start.mjs"]
