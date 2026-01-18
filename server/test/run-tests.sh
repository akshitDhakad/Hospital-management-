#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🧪 Running Hospital Management System Tests${NC}\n"

# Check if database is set up
if [ -z "$DATABASE_URL" ]; then
  echo -e "${YELLOW}⚠️  DATABASE_URL not set. Using test database...${NC}"
  export DATABASE_URL="postgresql://test:test@localhost:5432/hms_test"
fi

# Run unit tests
echo -e "${GREEN}📦 Running Unit Tests...${NC}"
npm run test -- --coverage

if [ $? -ne 0 ]; then
  echo -e "${RED}❌ Unit tests failed!${NC}"
  exit 1
fi

# Run E2E tests
echo -e "\n${GREEN}🌐 Running E2E Tests...${NC}"
npm run test:e2e

if [ $? -ne 0 ]; then
  echo -e "${RED}❌ E2E tests failed!${NC}"
  exit 1
fi

echo -e "\n${GREEN}✅ All tests passed!${NC}"
