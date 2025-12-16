# Lighthouse Checkout System

A complete e-commerce checkout system built with NestJS, Elasticsearch, and Docusaurus. This system supports multiple promotion types and provides a comprehensive API documentation interface.

![Project Overview](images/docussaurus_intro.png)

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose installed
- Node.js 20+ (for running tests locally)

### Setup Steps

1. **Configure Environment Variables**

   Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

   The `.env` file contains:
   ```
   ELASTIC_SEARCH_URL=http://localhost:9200
   NEST_PORT=8080
   ```

2. **Build and Start Production Environment**

   ```bash
   docker-compose -f docker-compose.production.yaml up -d --build
   ```

   This will start:
   - **Elasticsearch** on port `9200`
   - **Backend API** on port `8080`
   - **Docusaurus Documentation** on port `3000`

3. **Access the Application**

   - **API Documentation**: http://localhost:3000
   - **Backend API**: http://localhost:8080
   - **Elasticsearch**: http://localhost:9200

## 📖 How to Use

### Initial Setup

The system comes pre-populated with:
- **Products**: Google Home, MacBook Pro, Alexa Speaker, Raspberry Pi
- **Promotions**: All three required promotions are already configured

### Using the API via Docusaurus

1. Navigate to http://localhost:3000
2. Use the header navigation to access all API controllers:
   - Products
   - Promotions
   - Cart
   - Checkout
   - Logs

### E-commerce Workflow(you can use by docussaurus UI)

#### 1. Create a Cart

Like any e-commerce platform, you need to create a shopping cart first:

```bash
POST /v1/cart
```

Response will include a `cartId` (UUID) that you'll use for subsequent operations.

#### 2. Add Products to Cart

Add products to your cart using the cart ID:

```bash
POST /v1/cart/{cartId}/items
Content-Type: application/json

{
  "sku": "120P90",
  "quantity": 3
}
```

#### 3. Generate Checkout

Once you've added all products to your cart, generate the checkout:

```bash
POST /v1/checkout
Content-Type: application/json

{
  "cartId": "your-cart-id-here"
}
```

The checkout will automatically apply all eligible promotions and return:
- Final total price
- Items with applied discounts
- Promotions applied
- Free items (if any)

### Available Promotions

1. **Buy 3 Google Homes for the price of 2**
   - SKU: `120P90`
   - Add 3 Google Homes to cart
   - Pay for only 2

2. **Free Raspberry Pi with MacBook Pro**
   - SKU: `43N23P` (MacBook Pro)
   - SKU: `344222` (Raspberry Pi)
   - Add MacBook Pro to cart
   - Add Raspberry Pi to cart (will be free)

3. **10% discount on 3+ Alexa Speakers**
   - SKU: `A304SD`
   - Add 3 or more Alexa Speakers
   - Get 10% discount on all Alexa Speakers

### Example Scenarios

**Scenario 1: MacBook Pro + Raspberry Pi**
```bash
# Create cart
POST /v1/cart

# Add MacBook Pro
POST /v1/cart/{cartId}/items
{ "sku": "43N23P", "quantity": 1 }

# Add Raspberry Pi (will be free)
POST /v1/cart/{cartId}/items
{ "sku": "344222", "quantity": 1 }

# Checkout
POST /v1/checkout
{ "cartId": "your-cart-id" }
# Total: $5,399.99
```

**Scenario 2: 3 Google Homes**
```bash
# Create cart
POST /v1/cart

# Add 3 Google Homes
POST /v1/cart/{cartId}/items
{ "sku": "120P90", "quantity": 3 }

# Checkout
POST /v1/checkout
{ "cartId": "your-cart-id" }
# Total: $99.98 (pay for 2, get 1 free)
```

**Scenario 3: 3 Alexa Speakers**
```bash
# Create cart
POST /v1/cart

# Add 3 Alexa Speakers
POST /v1/cart/{cartId}/items
{ "sku": "A304SD", "quantity": 3 }

# Checkout
POST /v1/checkout
{ "cartId": "your-cart-id" }
# Total: $295.65 (10% discount applied)
```

## 🧪 Running Tests

After the Docker Compose production environment is running, you can run tests from the backend folder.

### Navigate to Backend Directory

```bash
cd backend
```

### Run E2E Tests

These are the required tests that verify all promotion scenarios:

```bash
npm run test:e2e
```

This will test:
- ✅ Buy 3 Google Homes for the price of 2
- ✅ Free Raspberry Pi with MacBook Pro
- ✅ 10% discount on 3+ Alexa Speakers

### Run Tests with Coverage

To see test coverage:

```bash
npm run test:cov
```

This will generate a coverage report showing which parts of the codebase are covered by tests.

## 🏗️ Architecture

### Services

- **Backend** (NestJS): RESTful API with Fastify
- **Elasticsearch**: Product, promotion, cart, and log storage
- **Docusaurus**: Interactive API documentation

### Networks

- `database-network`: Backend ↔ Elasticsearch communication
- `backend-network`: Backend ↔ Docusaurus communication
- `frontend-network`: Docusaurus network

## 📝 API Endpoints

### Products
- `GET /v1/products` - List all products
- `GET /v1/products/{sku}` - Get product by SKU
- `POST /v1/products` - Create product
- `PUT /v1/products/{sku}` - Update product
- `DELETE /v1/products/{sku}` - Delete product

### Promotions
- `GET /v1/promotions` - List all promotions
- `GET /v1/promotions/{id}` - Get promotion by ID
- `POST /v1/promotions` - Create promotion
- `PUT /v1/promotions/{id}` - Update promotion
- `DELETE /v1/promotions/{id}` - Delete promotion

### Cart
- `POST /v1/cart` - Create cart
- `GET /v1/cart/{cartId}` - Get cart
- `POST /v1/cart/{cartId}/items` - Add item to cart
- `PUT /v1/cart/{cartId}/items` - Update cart item
- `DELETE /v1/cart/{cartId}/items/{sku}` - Remove item from cart
- `DELETE /v1/cart/{cartId}` - Delete cart

### Checkout
- `POST /v1/checkout` - Process checkout with promotions

### Logs
- `GET /v1/logs` - View system logs

## 🛠️ Development

### Prerequisites for Local Development

- Node.js 20+ installed
- Docker and Docker Compose (for Elasticsearch)
- 3 terminal windows/tabs

### Local Development Setup

You need to run 3 services simultaneously in separate terminals:

#### Terminal 1: Types (Monorepo Integration)

Build the shared types package for frontend integration:

```bash
cd types
npm install
npm run build
# Keep this running in watch mode for development
npm run dev
```

#### Terminal 2: Backend

Start Elasticsearch first (if not using Docker Compose):

```bash
# Option 1: Use Docker Compose for Elasticsearch only
docker-compose up -d --build
```

Then start the backend:

```bash
cd backend
npm install
# Seed the database with products and promotions
npm run seed
# Start the backend in development mode
npm run dev
```

The backend will be available at `http://localhost:8080`

#### Terminal 3: Docusaurus

Generate API documentation and start the UI:

```bash
cd docussaurus
npm install
# Generate API documentation from backend
npm run docs:generate
# Start Docusaurus development server
npm start
```

The documentation will be available at `http://localhost:3000`

### Docker Development

#### Stop Services

```bash
docker-compose  down
```

#### View Logs

```bash
docker-compose  logs -f
```

#### Rebuild After Changes

```bash
docker-compose  up -d --build
```

## 📚 Additional Resources

- **API Examples**: See `backend/API_EXAMPLES.md` for detailed cURL examples
- **Interactive Documentation**: Full API documentation available at http://localhost:3000

## 🎯 Key Features

- ✅ Multiple promotion types (BUY_X_GET_Y, FREE_ITEM, DISCOUNT)
- ✅ Shopping cart management
- ✅ Automatic promotion application
- ✅ Comprehensive API documentation
- ✅ E2E test coverage
- ✅ Production-ready Docker setup

---

**Note**: The system automatically seeds products and promotions on startup, so you can start using it immediately after starting the containers.
