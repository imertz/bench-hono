# Hono.js Dockerfile (Bun runtime)
FROM oven/bun:latest

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN bun install --production

# Copy application files
COPY hono/ ./hono/
COPY db.sqlite* ./

# Create necessary directories
RUN mkdir -p uploads test-files

# Expose port
EXPOSE 3032

# Start the server
CMD ["bun", "run", "hono/hono-server.js"]
