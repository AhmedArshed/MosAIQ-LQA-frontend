# Use official Node.js image as base with fallback
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Install dependencies with better error handling
ARG NEXT_PUBLIC_API_BASE_URL
ENV NEXT_PUBLIC_API_BASE_URL=${NEXT_PUBLIC_API_BASE_URL}

# Copy package files first for better caching
COPY package.json package-lock.json ./

# Install dependencies with retry logic and better npm config
RUN npm config set registry https://registry.npmjs.org \
 && npm config set fetch-retries 10 \
 && npm config set fetch-retry-maxtimeout 300000 \
 && npm config set fetch-timeout 300000 \
 && npm config set fetch-retry-factor 2 \
 && npm config set fetch-retry-mintimeout 10000 \
 && npm install --legacy-peer-deps --no-audit --no-fund --verbose

# Copy source code
COPY . .

# Build Next.js app
RUN npm run build

# Production image
FROM node:20-alpine AS runner

# Set working directory
WORKDIR /app

# Copy built files and production dependencies
ARG NEXT_PUBLIC_API_BASE_URL
ENV NEXT_PUBLIC_API_BASE_URL=${NEXT_PUBLIC_API_BASE_URL}

# Copy only necessary files for production
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/package-lock.json ./package-lock.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/next.config.mjs ./next.config.mjs
COPY --from=builder /app/postcss.config.mjs ./postcss.config.mjs
COPY --from=builder /app/tailwind.config.ts ./tailwind.config.ts

# Copy source directories
COPY --from=builder /app/app ./app
COPY --from=builder /app/components ./components
COPY --from=builder /app/services ./services
COPY --from=builder /app/store ./store
COPY --from=builder /app/styles ./styles
COPY --from=builder /app/hooks ./hooks
COPY --from=builder /app/lib ./lib
COPY --from=builder /app/hoc ./hoc
COPY --from=builder /app/reactQuery ./reactQuery
COPY --from=builder /app/constants ./constants
COPY --from=builder /app/contexts ./contexts
COPY --from=builder /app/interfaces ./interfaces
COPY --from=builder /app/types ./types
COPY --from=builder /app/utils ./utils

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Change ownership of the app directory
RUN chown -R nextjs:nodejs /app
USER nextjs

# Expose port
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Start Next.js app
CMD ["npm", "start"]