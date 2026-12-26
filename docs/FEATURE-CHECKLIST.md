# Feature implementation map

| Feature area | Implementation evidence |
| --- | --- |
| Responsive landing page | `frontend/src/pages/HomePage.jsx` and `frontend/src/styles.css`; separate perfume and clothing catalogue sections |
| Dynamic products | `StoreContext.jsx` requests `GET /api/products`; product records live in MySQL seed/migration data |
| Categories | Recursive `categories.parent_id` relation, public tree API and protected admin CRUD |
| Users and customers | Separate one-to-one `users` and `customers` tables; transactional registration |
| Authentication | Laravel Sanctum register/login/logout/me endpoints and frontend protected routes |
| Role authorization | Admin/customer middleware, Sanctum abilities, policies and role-aware navigation |
| Product management | Admin list, create, edit, image upload and soft-delete API/UI |
| Cart | Guest persistence plus authenticated database cart; add, update quantity and remove |
| Checkout and orders | Validated customer/address form, transactional order/order-item creation, stock update and confirmation |
| Customer area | Customer profile and own order history/detail |
| Admin area | Dashboard, products, categories, customers and order/status views |
| Database integrity | Foreign keys, unique indexes, restricted deletes, decimal money and order snapshots |
| API quality | Form Requests, API Resources, throttling, consistent JSON errors, filters and pagination |
| UI states | Loading skeletons, empty states, validation messages, stock states and API error strip |
| Documentation | Root README, API reference, architecture notes, schema/ER diagram and setup checklist |
| Verification | PHPUnit feature tests, Laravel Pint configuration, ESLint and Vite production build |

## Implemented bonus items

Sanctum bearer tokens, protected routes, pagination, search, product/category filtering, image upload, API documentation, structured form validation, loading skeletons and automated feature tests are included.

## Intentionally outside scope

The demo does not require a payment gateway, tax/shipping provider, product variants, Docker or a large administration suite. These were left out to keep the solution focused and explainable.
