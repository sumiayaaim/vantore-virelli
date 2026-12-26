# Setup and end-to-end verification

## Services required

Run these three processes during evaluation:

| Service | Default address | How to start |
| --- | --- | --- |
| MySQL | `127.0.0.1:3306` | MySQL service or Laragon's MySQL toggle |
| Laravel API | `127.0.0.1:8000` | `php artisan serve --host=127.0.0.1 --port=8000` |
| React/Vite | `127.0.0.1:5173` | `npm run dev` |

Laragon may be used to provide PHP, Composer and MySQL on Windows, but it is not part of the submitted application architecture.

## First-time setup

1. Create a MySQL database named `vantore_virelli`.
2. In `backend`, run `composer install`.
3. Copy `.env.example` to `.env` and confirm the `DB_*` credentials.
4. Run `php artisan key:generate`.
5. Run `php artisan migrate --seed`.
6. Run `php artisan storage:link`.
7. Start the API with `php artisan serve --host=127.0.0.1 --port=8000`.
8. In `frontend`, run `npm ci`, then `npm run dev`.
9. Open `http://127.0.0.1:5173`.

Use `php artisan migrate:fresh --seed` only when you deliberately want to erase and rebuild all local demo data.

## End-to-end test checklist

1. Open `/api/health` and confirm the JSON success response.
2. Open `/api/products?per_page=24` and confirm a JSON list of seeded products.
3. Refresh the storefront and confirm the API-unavailable strip is absent.
4. Confirm separate Perfume and Clothing sections display database products.
5. Register a new customer and verify a row appears in both `users` and `customers`.
6. Add an item, change its quantity, remove/re-add it and open checkout.
7. Place an order and confirm it appears under the customer account.
8. In MySQL, confirm rows in `orders` and `order_items` and reduced product stock.
9. Sign out, use the seeded admin account and open `/admin`.
10. Create/edit/archive a product, manage a category, inspect the customer, and update the order status.
11. Confirm a customer cannot open an admin route and cannot retrieve another customer's order.

## Useful database queries

```sql
USE vantore_virelli;
SELECT id, name, email, role, status, created_at FROM users ORDER BY id DESC;
SELECT id, user_id, phone, city FROM customers ORDER BY id DESC;
SELECT id, order_number, customer_id, status, total FROM orders ORDER BY id DESC;
SELECT order_id, product_id, product_name, quantity, line_total FROM order_items ORDER BY id DESC;
```

## Troubleshooting

### API health works but `/api/products` returns 500

- Confirm MySQL is running.
- Confirm `backend/.env` points to `vantore_virelli` with the correct credentials.
- Run `php artisan config:clear`.
- Run `php artisan migrate --seed` if the tables have not been created.
- Inspect the API terminal or `backend/storage/logs/laravel.log` for the actual exception.

### Storefront shows “API unavailable”

- Keep the Laravel terminal open on port `8000`.
- Open `http://127.0.0.1:8000/api/health` directly.
- Confirm `frontend/.env`, if present, uses `VITE_API_URL=http://127.0.0.1:8000/api`.
- Restart Vite after changing any frontend environment variable.

### Uploaded product image does not display

Run `php artisan storage:link` from `backend`. The public `/storage` link must exist for admin uploads.

### Port already in use

Stop the older Laravel/Vite process or start it on the documented port. The included CORS defaults allow local Vite origins on port `5173`.

## Local URLs and accounts

- Storefront: `http://127.0.0.1:5173`
- API health: `http://127.0.0.1:8000/api/health`
- Admin: `http://127.0.0.1:5173/admin`
- Admin account: `admin@vantorevirelli.test` / `Admin@VV2026!`
- Customer account: `customer@vantorevirelli.test` / `Customer@VV2026!`
