#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

API_URL="http://localhost:3000/api"

echo -e "${BLUE}═══════════════════════════════════════════${NC}"
echo -e "${BLUE}  🔧 Predictive Maintenance API Test${NC}"
echo -e "${BLUE}═══════════════════════════════════════════${NC}\n"

# Check if server is running
echo -e "${YELLOW}🔍 Checking if server is running...${NC}"
if ! curl -s --fail $API_URL/sensor-data > /dev/null; then
    echo -e "❌ Server is not running. Please start the server with: npm run start:dev"
    exit 1
fi
echo -e "${GREEN}✅ Server is running!${NC}\n"

# Clear old data
echo -e "${YELLOW}🧹 Clearing old data...${NC}"
curl -s -X DELETE $API_URL/sensor-data | jq
echo ""

# Add sensor data
echo -e "${YELLOW}📊 Adding sensor data with linear temperature increase...${NC}"
temperatures=(50 55 60 65 70 75 80 85 90 95)

for temp in "${temperatures[@]}"; do
  echo -e "${GREEN}  → Adding temperature: ${temp}°C${NC}"
  curl -s -X POST $API_URL/sensor-data \
    -H "Content-Type: application/json" \
    -d "{\"temperature\": $temp}" | jq -c '{id, temperature, timestamp}'
  sleep 1  # Wait 1 second between measurements
done

echo ""
echo -e "${GREEN}✅ All data added successfully!${NC}\n"

# Get all sensor data
echo -e "${YELLOW}📋 All sensor data:${NC}"
curl -s $API_URL/sensor-data | jq

echo ""

# Get prediction
echo -e "${YELLOW}🔮 Getting prediction...${NC}"
echo -e "${BLUE}═══════════════════════════════════════════${NC}"
curl -s $API_URL/prediction | jq
echo -e "${BLUE}═══════════════════════════════════════════${NC}\n"

echo -e "${GREEN}✅ Test completed!${NC}"

