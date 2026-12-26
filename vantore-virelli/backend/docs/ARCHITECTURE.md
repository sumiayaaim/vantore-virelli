# Backend architecture notes

## Request flow

```mermaid
flowchart LR
    R[React client] --> A[Laravel API route]
    A --> M[Sanctum + role middleware]
    M --> V[Form request validation]
    V --> C[Controller / policy]
    C --> S[Service transaction]
    S --> D[(MySQL)]
```

Controllers handle HTTP concerns, Form Requests own input rules, policies authorize specific resources, middleware protects route groups, API Resources create stable response shapes, and `CheckoutService` owns the multi-model checkout transaction.

## Authentication and authorization

Sanctum issues bearer tokens at registration/login and stores only their hashes. Tokens carry either the `customer` or `admin` ability. Protected routes verify authentication, active account state, token ability and database-backed role. Order detail additionally uses `OrderPolicy` so one customer cannot retrieve another customer's order by guessing its ID.

The customer directory is admin-only and exposes profile and aggregate order information through a dedicated resource. Customer accounts cannot access this endpoint.

## Checkout consistency

Checkout runs in one database transaction with retry support:

1. Lock the customer's cart and cart items.
2. Lock active product rows.
3. Validate current stock.
4. Resolve sale/regular prices from MySQL and calculate in integer cents.
5. Create the order and immutable order-line snapshots.
6. Decrement stock and clear the cart.
7. Commit all changes together or roll everything back.

The request cannot dictate a trusted total, which prevents price manipulation from browser developer tools.

## Product and order deletion

Admin product deletion is soft deletion. Historical order lines retain the product FK plus snapshot name, SKU and price. Categories use restricted physical deletion: a category with children or any live/soft-deleted products returns HTTP `409` until those relationships are deliberately resolved.

## Deliberate scope limits

The brief does not specify a payment gateway, variants/sizes, tax engine or shipping-rate provider. The implementation therefore supports cash on delivery, a zero shipping charge and one stock quantity per product. The schema and service boundaries allow those concerns to be added without changing the storefront contract unnecessarily.
