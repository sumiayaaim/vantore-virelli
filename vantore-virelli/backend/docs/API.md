# Vantore Virelli REST API

Base URL: `http://127.0.0.1:8000/api`

Protected endpoints require `Authorization: Bearer <token>` and `Accept: application/json`. Customer and admin route groups also verify the token's matching `customer` or `admin` ability before role middleware and policies authorize the resource action.

## Response contract

Successful responses use `success: true` with a `data` object or array. Validation failures return HTTP `422` with field errors. Authentication, authorization, missing resources and conflicts return `401`, `403`, `404` and `409` respectively.

## Endpoints

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | API health check |
| POST | `/auth/register` | Public | Create customer, profile, cart and Sanctum token |
| POST | `/auth/login` | Public | Issue Sanctum bearer token |
| GET | `/auth/me` | Authenticated | Current user and customer profile |
| POST | `/auth/logout` | Authenticated | Revoke current token |
| GET | `/categories` | Public | Active nested category tree |
| GET | `/products` | Public | Paginated product catalogue |
| GET | `/products/{slug}` | Public | Product detail |
| GET | `/cart` | Customer | Current server-side cart |
| POST | `/cart/items` | Customer | Add product or increase existing quantity |
| PATCH | `/cart/items/{id}` | Customer | Set cart-line quantity |
| DELETE | `/cart/items/{id}` | Customer | Remove cart line |
| GET | `/orders` | Customer | Customer's own orders |
| POST | `/orders` | Customer | Transactional checkout |
| GET | `/orders/{id}` | Owner | Customer's own order detail |
| GET | `/admin/categories` | Admin | Complete nested category tree |
| POST | `/admin/categories` | Admin | Create category |
| PATCH | `/admin/categories/{id}` | Admin | Update or move category |
| DELETE | `/admin/categories/{id}` | Admin | Delete unused leaf category |
| GET | `/admin/products` | Admin | Product CRUD table data |
| POST | `/admin/products` | Admin | Create product with image upload |
| GET | `/admin/products/{id}` | Admin | Product edit detail |
| PUT/PATCH | `/admin/products/{id}` | Admin | Update product |
| DELETE | `/admin/products/{id}` | Admin | Soft-delete product |
| GET | `/admin/orders` | Admin | Paginated all-orders list |
| GET | `/admin/orders/{id}` | Admin | Any order detail |
| PATCH | `/admin/orders/{id}/status` | Admin | Validated order-state transition |
| GET | `/admin/customers` | Admin | Registered customers with order summaries |

## Customer filters

`GET /admin/customers` accepts `search`, `status`, `page` and `per_page`. Search matches customer name, email, phone or city. Each row includes order count, non-cancelled lifetime value and latest order date.

## Product filters

`GET /products` accepts:

- `search`: name, description or SKU
- `category`: category ID or slug; descendants are included
- `gender`: `men`, `women`, `unisex`
- `product_type`: `perfume`, `clothing`
- `featured`: boolean
- `sort`: `newest`, `price_asc`, `price_desc`, `name_asc`
- `page` and `per_page` (`per_page` maximum: 24)

## Checkout body

```json
{
  "customer_name": "Ayla Virelli",
  "customer_email": "ayla@example.com",
  "customer_phone": "+92 300 1234567",
  "shipping_address_line_1": "Block 5, Clifton",
  "shipping_address_line_2": null,
  "shipping_city": "Karachi",
  "shipping_state": "Sindh",
  "shipping_postal_code": "75600",
  "shipping_country": "Pakistan",
  "payment_method": "cash_on_delivery",
  "notes": null
}
```

The API ignores client-provided prices or totals. Checkout locks the cart and product rows, verifies availability, recalculates totals from database prices, snapshots order data, decrements stock and clears the cart in one transaction.

## Product image upload

Use `multipart/form-data`. Accepted formats are JPG, PNG and WebP up to 5 MB. For multipart updates, send a POST request with `_method=PUT`, which Laravel converts to a PUT request.

## Seeded accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@vantorevirelli.test` | `Admin@VV2026!` |
| Customer | `customer@vantorevirelli.test` | `Customer@VV2026!` |

Seed credentials are for local demo use and must be changed or disabled before a public deployment.
