#!/bin/bash

# JamTanai - Universal Deployment Script
# Usage: bash deploy.sh [environment]
# Example: bash deploy.sh production

set -e

ENVIRONMENT=${1:-development}
APP_NAME="jamtanai"

echo "🚀 Deploying JamTanai ($ENVIRONMENT)..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Docker installation
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Docker found${NC}"

# Build Docker image
echo -e "${YELLOW}Building Docker image...${NC}"
docker build -t ${APP_NAME}:latest .

# Run with Docker Compose
echo -e "${YELLOW}Starting containers with Docker Compose...${NC}"
docker-compose up -d

# Wait for app to be ready
echo -e "${YELLOW}Waiting for application to start...${NC}"
sleep 5

# Check health
echo -e "${YELLOW}Checking application health...${NC}"
if curl -f http://localhost:8000/api/health > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Application is healthy${NC}"
else
    echo -e "${RED}❌ Application health check failed${NC}"
    docker-compose logs app
    exit 1
fi

# Show status
echo -e "\n${GREEN}✓ Deployment successful!${NC}"
echo ""
echo "🎉 JamTanai is running!"
echo "   Frontend: http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo "   Health Check: http://localhost:8000/api/health"
echo ""
echo "📋 Useful commands:"
echo "   View logs: docker-compose logs -f app"
echo "   Stop app: docker-compose down"
echo "   Restart app: docker-compose restart"
