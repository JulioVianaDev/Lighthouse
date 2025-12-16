# Lighthouse API - cURL Examples

Base URL: `http://localhost:8080` (change if your backend runs on a different port)

## App Endpoints

### Get Hello Message
```bash
curl -X GET http://localhost:8080/
```

### Health Check (Ping)
```bash
curl -X GET http://localhost:8080/ping
```

## Products Endpoints

### Get All Products
```bash
curl -X GET "http://localhost:8080/v1/products?page=1&pageSize=10"
```

### Search Products
```bash
curl -X GET "http://localhost:8080/v1/products?search=Google&page=1&pageSize=10"
```

### Get Product by SKU
```bash
curl -X GET "http://localhost:8080/v1/products/120P90"
```

### Create Product
```bash
curl -X POST "http://localhost:8080/v1/products" \
  -H "Content-Type: application/json" \
  -d '{
    "sku": "120P90",
    "name": "Google Home",
    "price": 49.99
  }'
```

### Update Product
```bash
curl -X PUT "http://localhost:8080/v1/products/120P90" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Google Home Mini",
    "price": 39.99
  }'
```

### Delete Product
```bash
curl -X DELETE "http://localhost:8080/v1/products/120P90"
```

## Promotions Endpoints

### Get All Promotions
```bash
curl -X GET "http://localhost:8080/v1/promotions?page=1&pageSize=10"
```

### Get Promotion by ID
```bash
curl -X GET "http://localhost:8080/v1/promotions/550e8400-e29b-41d4-a716-446655440000"
```

### Create Promotion (BUY_X_GET_Y)
Buy 3 Google Homes for the price of 2:
```bash
curl -X POST "http://localhost:8080/v1/promotions" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "BUY_X_GET_Y",
    "name": "Buy 3 Google Homes for the price of 2",
    "description": "Buy 3 Google Homes and pay for only 2",
    "buyQuantity": 3,
    "getQuantity": 2,
    "targetSku": "120P90",
    "active": true
  }'
```

### Create Promotion (FREE_ITEM)
MacBook Pro comes with a free Raspberry Pi:
```bash
curl -X POST "http://localhost:8080/v1/promotions" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "FREE_ITEM",
    "name": "MacBook Pro comes with a free Raspberry Pi",
    "description": "Buy MacBook Pro and get Raspberry Pi for free",
    "triggerSku": "43N23P",
    "freeSku": "234234",
    "targetSku": "43N23P",
    "active": true
  }'
```

### Create Promotion (DISCOUNT)
10% discount on Alexa Speakers for more than 3:
```bash
curl -X POST "http://localhost:8080/v1/promotions" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "DISCOUNT",
    "name": "10% discount on Alexa Speakers for more than 3",
    "description": "Get 10% off when buying more than 3 Alexa Speakers",
    "minQuantity": 3,
    "discountPercentage": 10,
    "targetSku": "A304SD",
    "active": true
  }'
```

### Update Promotion
```bash
curl -X PUT "http://localhost:8080/v1/promotions/550e8400-e29b-41d4-a716-446655440000" \
  -H "Content-Type: application/json" \
  -d '{
    "active": false
  }'
```

### Delete Promotion
```bash
curl -X DELETE "http://localhost:8080/v1/promotions/550e8400-e29b-41d4-a716-446655440000"
```

## Cart Endpoints

### Create Cart
```bash
curl -X POST "http://localhost:8080/v1/cart"
```

Response will include a `cartId` (UUID) that you'll need for subsequent operations.

### Get Cart
```bash
curl -X GET "http://localhost:8080/v1/cart/550e8400-e29b-41d4-a716-446655440000"
```

### Add Item to Cart
```bash
curl -X POST "http://localhost:8080/v1/cart/550e8400-e29b-41d4-a716-446655440000/items" \
  -H "Content-Type: application/json" \
  -d '{
    "sku": "120P90",
    "quantity": 2
  }'
```

### Update Cart Item
```bash
curl -X PUT "http://localhost:8080/v1/cart/550e8400-e29b-41d4-a716-446655440000/items" \
  -H "Content-Type: application/json" \
  -d '{
    "sku": "120P90",
    "quantity": 3
  }'
```

### Remove Item from Cart
```bash
curl -X DELETE "http://localhost:8080/v1/cart/550e8400-e29b-41d4-a716-446655440000/items/120P90"
```

### Delete Cart
```bash
curl -X DELETE "http://localhost:8080/v1/cart/550e8400-e29b-41d4-a716-446655440000"
```

## Checkout Endpoints

### Create Checkout

**Important**: Checkout requires a `cartId`. First create a cart and add items to it, then use the `cartId` for checkout.

**Step 1: Create a cart**
```bash
curl -X POST "http://localhost:8080/v1/cart"
```

Response will include a `cartId` (UUID).

**Step 2: Add items to cart**
```bash
curl -X POST "http://localhost:8080/v1/cart/{cartId}/items" \
  -H "Content-Type: application/json" \
  -d '{
    "sku": "120P90",
    "quantity": 3
  }'
```

**Step 3: Create checkout using cartId**
```bash
curl -X POST "http://localhost:8080/v1/checkout" \
  -H "Content-Type: application/json" \
  -d '{
    "cartId": "550e8400-e29b-41d4-a716-446655440000"
  }'
```

Replace `{cartId}` and `550e8400-e29b-41d4-a716-446655440000` with your actual cart UUID.

## Notes

- All prices in requests are in **dollars** (e.g., 49.99)
- All prices in responses are in **dollars** (converted from cents)
- Replace `550e8400-e29b-41d4-a716-446655440000` with actual UUIDs from your responses
- The backend uses versioning, so all endpoints (except root `/` and `/ping`) are prefixed with `/v1`
- Make sure your backend is running before making requests

## Quick Test Sequence

1. **Create products:**
```bash
curl -X POST "http://localhost:8080/v1/products" -H "Content-Type: application/json" -d '{"sku":"120P90","name":"Google Home","price":49.99}'
curl -X POST "http://localhost:8080/v1/products" -H "Content-Type: application/json" -d '{"sku":"43N23P","name":"MacBook Pro","price":5399.99}'
curl -X POST "http://localhost:8080/v1/products" -H "Content-Type: application/json" -d '{"sku":"234234","name":"Raspberry Pi","price":30.00}'
curl -X POST "http://localhost:8080/v1/products" -H "Content-Type: application/json" -d '{"sku":"A304SD","name":"Alexa Speaker","price":109.50}'
```

2. **Create promotions:**
```bash
curl -X POST "http://localhost:8080/v1/promotions" -H "Content-Type: application/json" -d '{"type":"BUY_X_GET_Y","name":"Buy 3 Google Homes for the price of 2","description":"Buy 3 Google Homes and pay for only 2","buyQuantity":3,"getQuantity":2,"targetSku":"120P90","active":true}'
```

3. **Create cart and test checkout:**
```bash
# Create cart (save the cartId from response)
curl -X POST "http://localhost:8080/v1/cart"

# Add 3 Google Homes to cart (replace {cartId} with actual UUID)
curl -X POST "http://localhost:8080/v1/cart/{cartId}/items" \
  -H "Content-Type: application/json" \
  -d '{"sku":"120P90","quantity":3}'

# Create checkout (replace {cartId} with actual UUID)
curl -X POST "http://localhost:8080/v1/checkout" \
  -H "Content-Type: application/json" \
  -d '{"cartId":"{cartId}"}'
```
