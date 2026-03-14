# Use mirror to avoid Docker Hub rate limit (429); or run: docker login
# ─── Stage 1: Build ─────────────────────────────────────────────────────────
FROM mirror.gcr.io/library/node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install dependencies (including devDependencies for build)
RUN npm ci

# Copy source
COPY . .

# Build for production
RUN npm run build

# ─── Stage 2: Serve ─────────────────────────────────────────────────────────
FROM mirror.gcr.io/library/nginx:alpine

# Remove default nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port 80
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
