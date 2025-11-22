# Multi-stage build for hardened Node.js server application
# Stage 1: Build stage (if needed for any build steps)
FROM node:20-alpine@sha256:8d7a93b7aad2fb077f572b4244d236aab6368fc64325c235711b76f9af2fb8f1 AS builder

# Security: Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including devDependencies if needed for build)
RUN chown -R nodejs:nodejs /app && \
    npm ci --ignore-scripts && \
    npm cache clean --force

# Copy source code
COPY --chown=nodejs:nodejs . .

# Switch to non-root user
USER nodejs

# Stage 2: Production stage with minimal dependencies
FROM node:20-alpine@sha256:8d7a93b7aad2fb077f572b4244d236aab6368fc64325c235711b76f9af2fb8f1

# Security: Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    # Install dumb-init for proper signal handling
    apk add --no-cache dumb-init curl && \
    # Remove unnecessary packages and clean cache
    rm -rf /var/cache/apk/* /tmp/*

# Security: Set working directory with proper permissions
WORKDIR /app

# Copy package files
COPY --chown=nodejs:nodejs package*.json ./

# Install only production dependencies
RUN chown -R nodejs:nodejs /app && \
    npm ci --only=production --ignore-scripts && \
    npm cache clean --force && \
    rm -rf /tmp/*

# Copy application code
COPY --chown=nodejs:nodejs --from=builder /app ./

# Remove any test files or unnecessary files
RUN find . -name "*.test.js" -o -name "*.spec.js" -o -name "__tests__" -type f -delete 2>/dev/null || true && \
    find . -type d -name "__tests__" -exec rm -rf {} + 2>/dev/null || true

# Switch to non-root user
USER nodejs

# Security: Drop all capabilities (done via securityContext in K8s)
# Set environment variables for security
ENV NODE_ENV=production \
    NPM_CONFIG_PRODUCTION=true \
    NPM_CONFIG_AUDIT=false \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_UPDATE_NOTIFIER=false

# Expose application port
EXPOSE 4000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD node -e "require('http').get('http://localhost:4000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})" || exit 1

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "index.js"]

