# Build stage
FROM node:22.12.0-alpine AS builder

WORKDIR /app


COPY .env /app/.env
COPY ./backend/package* /app/backend/
COPY ./types/package* /app/types/

# Install dependencies
WORKDIR /app/backend
RUN npm install

WORKDIR /app/types
RUN npm install

# Copy source code
COPY ./backend /app/backend/
COPY ./types /app/types/

# Then build types
WORKDIR /app/types
RUN npm run build

# Generate Prisma Client first
WORKDIR /app/backend
RUN npm run build


# Production stage
FROM node:22.12.0-alpine

WORKDIR /app

# Install production dependencies
RUN apk add --no-cache openssl netcat-openbsd wget

# Copy environment file
COPY .env /app/.env

# Copy built files and dependencies from builder
COPY --from=builder /app/backend /app/backend
COPY --from=builder /app/types /app/types
COPY --from=builder /app/backend/node_modules /app/backend/node_modules
COPY --from=builder /app/types/node_modules /app/types/node_modules

# Copy and set up entrypoint
COPY ./backend/entrypoint.sh /app/entrypoint.sh
RUN chmod +x /app/entrypoint.sh

# Set working directory
WORKDIR /app/backend

# Expose port
EXPOSE 8080

# Start the application
CMD ["/app/entrypoint.sh"]