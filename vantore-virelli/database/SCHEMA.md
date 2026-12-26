# Vantore Virelli database schema

The Laravel migrations in `backend/database/migrations` are the canonical schema. The design targets MySQL 8 and keeps authentication, customer profile data, catalogue data, carts, and immutable order snapshots separated by responsibility.

## Entity relationships

```mermaid
erDiagram
    USERS ||--o| CUSTOMERS : "has profile"
    USERS ||--o{ PERSONAL_ACCESS_TOKENS : "owns tokens"
    CUSTOMERS ||--o| CARTS : "has active cart"
    CARTS ||--o{ CART_ITEMS : contains
    PRODUCTS ||--o{ CART_ITEMS : appears_in
    CUSTOMERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : references
    CATEGORIES o|--o{ CATEGORIES : "parent of"
    CATEGORIES ||--o{ PRODUCTS : classifies
```

The required commerce path is `User -> Customer -> Order -> OrderItem -> Product`. A category can have a parent category and many children, allowing structures such as `Clothing -> Men -> Jackets` and `Perfumes -> Women -> Floral` without adding separate taxonomy tables.

## Table responsibilities

| Table | Responsibility | Important constraints |
| --- | --- | --- |
| `users` | Identity, credentials, role and account status | Unique email; `admin/customer` role |
| `customers` | Customer-only phone and address profile | Unique `user_id` enforces a true 1:1 profile |
| `personal_access_tokens` | Laravel Sanctum bearer tokens | Unique hashed token; polymorphic owner |
| `categories` | One recursive catalogue taxonomy | Unique slug; self-FK; parent deletion is restricted |
| `products` | Perfume and clothing catalogue | Unique slug/SKU; category FK; soft deletion |
| `carts` | One current server-side cart per customer | Unique `customer_id` |
| `cart_items` | Product quantities in a cart | Unique `(cart_id, product_id)` prevents duplicates |
| `orders` | Checkout totals, state, payment state and address snapshot | Unique order number; customer deletion restricted |
| `order_items` | Purchased product and price snapshots | Unique `(order_id, product_id)`; stored line total |

## Key decisions and trade-offs

### Separate `customers` table

`users` remains focused on authentication and authorization. `customers` holds commerce-specific profile data. This adds one join, but it keeps admin accounts from carrying irrelevant address columns and makes the required User-to-Customer relationship explicit. Registration will create both records in one database transaction.

### One active cart per customer

The unique `carts.customer_id` constraint gives each customer one durable server-side cart across devices. Checkout will create an order transactionally and clear the cart items. Abandoned-cart history is intentionally outside the demo scope.

### Historical order integrity

Products use soft deletion, and physical product deletion is restricted while referenced. Each order stores the checkout address, and every order item stores the product name, SKU, unit price and line total as snapshots. Later catalogue or customer-profile edits therefore do not rewrite purchase history.

### Money and totals

Money uses `DECIMAL(12,2)`, never floating point. The API will calculate totals from current database prices inside a transaction; it will not accept a trusted total from React. Request validation and checkout service logic will enforce positive quantities, non-negative prices, and `sale_price < price` when a sale price is present.

### Delete behavior

Cascade deletion is used only for dependent/transient data such as a cart's items or an order's items. Taxonomy and historical-commerce relationships use restricted deletion. Category and product admin endpoints will return a conflict response when a requested destructive change would violate those rules.
