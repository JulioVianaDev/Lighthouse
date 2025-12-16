#!/bin/sh

# Run database migrations
echo "Running database migrations..."
npm run seed

# Start the application
echo "Starting NestJS application..."
npm run start:prod 