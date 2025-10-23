# Express.js Dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application files
COPY express/ ./express/
COPY db.sqlite* ./

# Create necessary directories
RUN mkdir -p uploads test-files

# Expose port
EXPOSE 3031

# Start the server
CMD ["node", "express/express-server.js"]
