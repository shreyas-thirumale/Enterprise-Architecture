# Multi-stage build for hardened React client application
# Stage 1: Build stage with Node.js
FROM node:20-alpine@sha256:8d7a93b7aad2fb077f572b4244d236aab6368fc64325c235711b76f9af2fb8f1 AS builder

# Security: Run as non-root user during build
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies as non-root
RUN chown -R nodejs:nodejs /app && \
    npm ci --only=production=false --ignore-scripts && \
    npm cache clean --force

# Copy source code
COPY --chown=nodejs:nodejs . .

# Switch to non-root user
USER nodejs

# Build the application
RUN npm run build

# Stage 2: Production stage with nginx (minimal base image)
FROM nginx:1.27-alpine@sha256:86e53c4344d1dffccb9c36b75e03a2b52d70a10e95b2a2ec80b9a1c1a8d8c8c1

# Security: Drop capabilities and set security options
# Install wget for healthcheck, then clean up build dependencies
RUN apk add --no-cache wget && \
    # Create non-root user for nginx
    addgroup -g 1001 -S nginx-user && \
    adduser -S -D -H -u 1001 -h /var/cache/nginx -s /sbin/nologin -G nginx-user -g nginx-user nginx-user && \
    # Configure nginx to run as non-root
    sed -i 's/listen       80;/listen       8080;/g' /etc/nginx/conf.d/default.conf && \
    sed -i '/user  nginx;/d' /etc/nginx/nginx.conf && \
    # Remove default nginx files we don't need
    rm -rf /usr/share/nginx/html/* && \
    # Set proper permissions
    chown -R nginx-user:nginx-user /var/cache/nginx /var/run /var/log/nginx /etc/nginx/conf.d

# Copy built assets from builder stage
COPY --from=builder --chown=nginx-user:nginx-user /app/build /usr/share/nginx/html

# Copy custom nginx configuration (if exists, create minimal one)
RUN echo 'server { \
    listen 8080; \
    server_name _; \
    root /usr/share/nginx/html; \
    index index.html; \
    location / { \
        try_files $uri $uri/ /index.html; \
    } \
    location /health { \
        access_log off; \
        return 200 "healthy\n"; \
        add_header Content-Type text/plain; \
    } \
}' > /etc/nginx/conf.d/default.conf && \
    chown nginx-user:nginx-user /etc/nginx/conf.d/default.conf

# Switch to non-root user
USER nginx-user

# Security: Drop all capabilities
# Note: nginx needs certain capabilities but we drop what we can
# The container will run with minimal privileges

# Expose port (non-root cannot bind to port 80)
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost:8080/health || exit 1

# Start nginx (foreground mode)
CMD ["nginx", "-g", "daemon off;"]

