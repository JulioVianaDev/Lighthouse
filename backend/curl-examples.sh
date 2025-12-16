#!/bin/bash

# Lighthouse API - cURL Examples
# Base URL - Change this to match your backend URL
BASE_URL="http://localhost:8080"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== Lighthouse API cURL Examples ===${NC}\n"

# ============================================
# APP ENDPOINTS
# ============================================
echo -e "${GREEN}--- APP ENDPOINTS ---${NC}\n"

echo "1. Get Hello Message:"
echo "curl -X GET ${BASE_URL}/"
curl -X GET "${BASE_URL}/"
echo -e "\n\n"

echo "2. Health Check (Ping):"
echo "curl -X GET ${BASE_URL}/ping"
curl -X GET "${BASE_URL}/ping"
echo -e "\n\n"

# ============================================
# PRODUCTS ENDPOINTS
# ============================================
echo -e "${GREEN}--- PRODUCTS ENDPOINTS ---${NC}\n"

echo "3. Get All Products (with pagination):"
echo "curl -X GET '${BASE_URL}/v1/products?page=1&pageSize=10'"
curl -X GET "${BASE_URL}/v1/products?page=1&pageSize=10"
echo -e "\n\n"

echo "4. Search Products:"
echo "curl -X GET '${BASE_URL}/v1/products?search=Google&page=1&pageSize=10'"
curl -X GET "${BASE_URL}/v1/products?search=Google&page=1&pageSize=10"
echo -e "\n\n"

echo "5. Get Product by SKU:"
echo "curl -X GET '${BASE_URL}/v1/products/120P90'"
curl -X GET "${BASE_URL}/v1/products/120P90"
echo -e "\n\n"

echo "6. Create Product:"
echo "curl -X POST '${BASE_URL}/v1/products' \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"sku\":\"120P90\",\"name\":\"Google Home\",\"price\":49.99}'"
curl -X POST "${BASE_URL}/v1/products" \
  -H "Content-Type: application/json" \
  -d '{"sku":"120P90","name":"Google Home","price":49.99}'
echo -e "\n\n"

echo "7. Update Product:"
echo "curl -X PUT '${BASE_URL}/v1/products/120P90' \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"name\":\"Google Home Mini\",\"price\":39.99}'"
curl -X PUT "${BASE_URL}/v1/products/120P90" \
  -H "Content-Type: application/json" \
  -d '{"name":"Google Home Mini","price":39.99}'
echo -e "\n\n"

echo "8. Delete Product:"
echo "curl -X DELETE '${BASE_URL}/v1/products/120P90'"
curl -X DELETE "${BASE_URL}/v1/products/120P90"
echo -e "\n\n"

# ============================================
# PROMOTIONS ENDPOINTS
# ============================================
echo -e "${GREEN}--- PROMOTIONS ENDPOINTS ---${NC}\n"

echo "9. Get All Promotions:"
echo "curl -X GET '${BASE_URL}/v1/promotions?page=1&pageSize=10'"
curl -X GET "${BASE_URL}/v1/promotions?page=1&pageSize=10"
echo -e "\n\n"

echo "10. Get Promotion by ID:"
echo "curl -X GET '${BASE_URL}/v1/promotions/{promotion-id}'"
echo "# Replace {promotion-id} with actual UUID"
echo -e "\n\n"

echo "11. Create Promotion (BUY_X_GET_Y):"
echo "curl -X POST '${BASE_URL}/v1/promotions' \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{"
echo "    \"type\":\"BUY_X_GET_Y\","
echo "    \"name\":\"Buy 3 Google Homes for the price of 2\","
echo "    \"description\":\"Buy 3 Google Homes and pay for only 2\","
echo "    \"buyQuantity\":3,"
echo "    \"getQuantity\":2,"
echo "    \"targetSku\":\"120P90\","
echo "    \"active\":true"
echo "  }'"
curl -X POST "${BASE_URL}/v1/promotions" \
  -H "Content-Type: application/json" \
  -d '{
    "type":"BUY_X_GET_Y",
    "name":"Buy 3 Google Homes for the price of 2",
    "description":"Buy 3 Google Homes and pay for only 2",
    "buyQuantity":3,
    "getQuantity":2,
    "targetSku":"120P90",
    "active":true
  }'
echo -e "\n\n"

echo "12. Create Promotion (FREE_ITEM):"
echo "curl -X POST '${BASE_URL}/v1/promotions' \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{"
echo "    \"type\":\"FREE_ITEM\","
echo "    \"name\":\"MacBook Pro comes with a free Raspberry Pi\","
echo "    \"description\":\"Buy MacBook Pro and get Raspberry Pi for free\","
echo "    \"triggerSku\":\"43N23P\","
echo "    \"freeSku\":\"234234\","
echo "    \"targetSku\":\"43N23P\","
echo "    \"active\":true"
echo "  }'"
curl -X POST "${BASE_URL}/v1/promotions" \
  -H "Content-Type: application/json" \
  -d '{
    "type":"FREE_ITEM",
    "name":"MacBook Pro comes with a free Raspberry Pi",
    "description":"Buy MacBook Pro and get Raspberry Pi for free",
    "triggerSku":"43N23P",
    "freeSku":"234234",
    "targetSku":"43N23P",
    "active":true
  }'
echo -e "\n\n"

echo "13. Create Promotion (DISCOUNT):"
echo "curl -X POST '${BASE_URL}/v1/promotions' \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{"
echo "    \"type\":\"DISCOUNT\","
echo "    \"name\":\"10% discount on Alexa Speakers for more than 3\","
echo "    \"description\":\"Get 10% off when buying more than 3 Alexa Speakers\","
echo "    \"minQuantity\":3,"
echo "    \"discountPercentage\":10,"
echo "    \"targetSku\":\"A304SD\","
echo "    \"active\":true"
echo "  }'"
curl -X POST "${BASE_URL}/v1/promotions" \
  -H "Content-Type: application/json" \
  -d '{
    "type":"DISCOUNT",
    "name":"10% discount on Alexa Speakers for more than 3",
    "description":"Get 10% off when buying more than 3 Alexa Speakers",
    "minQuantity":3,
    "discountPercentage":10,
    "targetSku":"A304SD",
    "active":true
  }'
echo -e "\n\n"

echo "14. Update Promotion:"
echo "curl -X PUT '${BASE_URL}/v1/promotions/{promotion-id}' \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"active\":false}'"
echo "# Replace {promotion-id} with actual UUID"
echo -e "\n\n"

echo "15. Delete Promotion:"
echo "curl -X DELETE '${BASE_URL}/v1/promotions/{promotion-id}'"
echo "# Replace {promotion-id} with actual UUID"
echo -e "\n\n"

# ============================================
# CART ENDPOINTS
# ============================================
echo -e "${GREEN}--- CART ENDPOINTS ---${NC}\n"

echo "16. Create Cart:"
echo "curl -X POST '${BASE_URL}/v1/cart'"
CART_RESPONSE=$(curl -s -X POST "${BASE_URL}/v1/cart")
echo "$CART_RESPONSE"
CART_ID=$(echo "$CART_RESPONSE" | grep -o '"id":"[^"]*' | cut -d'"' -f4)
echo -e "\n\n"

echo "17. Get Cart:"
echo "curl -X GET '${BASE_URL}/v1/cart/{cart-id}'"
echo "# Replace {cart-id} with actual cart UUID"
echo -e "\n\n"

echo "18. Add Item to Cart:"
echo "curl -X POST '${BASE_URL}/v1/cart/{cart-id}/items' \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"sku\":\"120P90\",\"quantity\":2}'"
echo "# Replace {cart-id} with actual cart UUID"
echo -e "\n\n"

echo "19. Update Cart Item:"
echo "curl -X PUT '${BASE_URL}/v1/cart/{cart-id}/items' \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"sku\":\"120P90\",\"quantity\":3}'"
echo "# Replace {cart-id} with actual cart UUID"
echo -e "\n\n"

echo "20. Remove Item from Cart:"
echo "curl -X DELETE '${BASE_URL}/v1/cart/{cart-id}/items/120P90'"
echo "# Replace {cart-id} with actual cart UUID"
echo -e "\n\n"

echo "21. Delete Cart:"
echo "curl -X DELETE '${BASE_URL}/v1/cart/{cart-id}'"
echo "# Replace {cart-id} with actual cart UUID"
echo -e "\n\n"

# ============================================
# CHECKOUT ENDPOINTS
# ============================================
echo -e "${GREEN}--- CHECKOUT ENDPOINTS ---${NC}\n"

echo "22. Create Checkout (using cartId):"
echo "# First, create a cart and add items (see examples 16-18)"
echo "# Then use the cartId for checkout"
echo "curl -X POST '${BASE_URL}/v1/checkout' \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{"
echo "    \"cartId\":\"{cart-id-here}\""
echo "  }'"
echo "# Replace {cart-id-here} with actual cart UUID"
echo -e "\n\n"

# Example: Create cart, add items, then checkout
echo "Example: Complete checkout flow"
echo "Step 1: Create cart"
CART_RESPONSE=$(curl -s -X POST "${BASE_URL}/v1/cart")
echo "$CART_RESPONSE"
CART_ID=$(echo "$CART_RESPONSE" | grep -o '"id":"[^"]*' | cut -d'"' -f4)
echo -e "\n"

if [ -n "$CART_ID" ]; then
  echo "Step 2: Add items to cart (cartId: $CART_ID)"
  curl -X POST "${BASE_URL}/v1/cart/${CART_ID}/items" \
    -H "Content-Type: application/json" \
    -d '{"sku":"120P90","quantity":3}'
  echo -e "\n"
  
  echo "Step 3: Create checkout"
  curl -X POST "${BASE_URL}/v1/checkout" \
    -H "Content-Type: application/json" \
    -d "{\"cartId\":\"${CART_ID}\"}"
  echo -e "\n\n"
else
  echo "Could not extract cartId. Please create a cart manually first."
  echo -e "\n\n"
fi

echo -e "${BLUE}=== End of Examples ===${NC}"
