# Vantore Virelli Laravel API

Laravel 12 REST API using MySQL, Sanctum authentication, role middleware, policies, server-backed carts and transactional checkout.

## Setup

Create the `vantore_virelli` MySQL database, then run:

```bash
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

On macOS/Linux, replace the `copy` command with `cp`. Edit `.env` if the local MySQL credentials differ from the example.

## Quality checks

```bash
php artisan test
vendor/bin/pint --test
```

Automated tests use an isolated in-memory SQLite database. The application runtime and demo database use MySQL.

See [`docs/API.md`](docs/API.md) and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
