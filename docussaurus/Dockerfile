# Build stage - reuse backend builder to have backend available for swagger generation
FROM node:22.12.0-alpine AS backend-builder

WORKDIR /app

# Copy environment file
COPY .env /app/.env

# Copy package files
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

# Build types
WORKDIR /app/types
RUN npm run build

# Generate Prisma Client and build backend
WORKDIR /app/backend
RUN npm run build

# Docusaurus stage
FROM node:22.12.0-alpine AS docusaurus-builder

WORKDIR /app

# Copy environment file
COPY .env /app/.env

# Copy backend from builder (needed for gen-openapi script)
# The backend builder already has all dependencies including devDependencies (ts-node, tsconfig-paths)
COPY --from=backend-builder /app/backend /app/backend
COPY --from=backend-builder /app/types /app/types
COPY --from=backend-builder /app/backend/node_modules /app/backend/node_modules
COPY --from=backend-builder /app/types/node_modules /app/types/node_modules

# Copy docusaurus files
COPY ./docussaurus/package* /app/docussaurus/

# Install docusaurus dependencies
WORKDIR /app/docussaurus
RUN npm install

# Copy docusaurus source code
COPY ./docussaurus /app/docussaurus/

# Generate API docs (this runs gen-openapi in backend and then gen-api-docs in docusaurus)
WORKDIR /app/docussaurus
RUN npm run docs:generate

# Production stage
FROM node:22.12.0-alpine

WORKDIR /app

# Install production dependencies
RUN apk add --no-cache openssl

# Copy environment file
COPY .env /app/.env

# Copy docusaurus from builder
COPY --from=docusaurus-builder /app/docussaurus /app/docussaurus
COPY --from=docusaurus-builder /app/docussaurus/node_modules /app/docussaurus/node_modules

# Set working directory
WORKDIR /app/docussaurus

# Expose port
EXPOSE 3000

# Start docusaurus
CMD ["npm", "start", "--", "--host", "0.0.0.0", "--port", "3000"]
