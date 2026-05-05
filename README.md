# Cart API — Node + Express + PostgreSQL (Sequelize) + JWT

User → Product (1-M) plus a Cart entity. Each user has a personal cart and can add / view / update-quantity / remove products. The cart response includes `totalBill`.

## Setup

```bash
npm install
```

### Configure Postgres
Edit `.env` and make sure these match your local Postgres:

```
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=cartdb
DB_USER=postgres
DB_PASSWORD=MyDB2024!Secure
```

Create the database (one-time):
```sql
CREATE DATABASE cartdb;
```
Or via psql:
```bash
psql -U postgres -c "CREATE DATABASE cartdb;"
```

Tables are auto-created/altered on startup via `sequelize.sync({ alter: true })`.

## Run

```bash
npm run dev
# or
npm start
```

Server: `http://localhost:5000`

## Auth header

All `/api/cart/*` routes require:
```
Authorization: Bearer <token>
```

### Register — `POST /api/auth/register`
```json
{ "name": "Ali", "email": "ali@test.com", "password": "secret123" }
```

### Login — `POST /api/auth/login`
```json
{ "email": "ali@test.com", "password": "secret123" }
```

Both return `{ id, name, email, token }`.

## Products

| Method | Route | Auth | Body |
|---|---|---|---|
| POST | `/api/products` | yes | `{ name, price, description?, stock? }` |
| GET  | `/api/products` | no  | — |
| GET  | `/api/products/mine` | yes | — |
| GET  | `/api/products/:id` | no  | — |

Creating a product attaches it to the logged-in user (1-M: `User hasMany Product`).

## Cart (all require JWT)

| Method | Route | Body | Purpose |
|---|---|---|---|
| POST   | `/api/cart` | `{ productId, quantity? }` | Add product to cart |
| GET    | `/api/cart` | — | Fetch cart + total bill |
| GET    | `/api/cart/:productId` | — | Fetch a specific product in cart |
| PUT    | `/api/cart/:productId` | `{ quantity }` | Update quantity |
| DELETE | `/api/cart/:productId` | — | Remove product from cart |

Cart response shape:
```json
{
  "id": 1,
  "userId": 1,
  "items": [
    { "id": 5, "quantity": 2, "product": { "id": 3, "name": "...", "price": "100.00" }, "subtotal": 200 }
  ],
  "totalBill": 200
}
```

## Schema (auto-generated)

- `users(id, name, email, password, createdAt, updatedAt)`
- `products(id, name, price, description, stock, userId → users.id)`
- `carts(id, userId → users.id)`
- `cart_items(id, cartId → carts.id, productId → products.id, quantity)`

## Project layout

```
config/        db.js                 (Sequelize connection)
controllers/   authController.js, productController.js, cartController.js
middleware/    auth.js               (JWT protect)
models/        User.js, Product.js, Cart.js, CartItem.js, index.js (associations)
routes/        authRoutes.js, productRoutes.js, cartRoutes.js
server.js
```
