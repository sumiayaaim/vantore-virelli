# Vantore Virelli Frontend

React 18, React Router, Bootstrap 5 and Vite storefront/administration client.

```bash
npm ci
npm run dev
```

The API URL defaults to `http://127.0.0.1:8000/api`. Copy `.env.example` to `.env` only if it must be overridden.

Product and category records are retrieved through Laravel; the React source contains no hard-coded product catalogue. Start the Laravel API separately before testing the complete cart, authentication, checkout and administration flow.

```bash
npm run lint
npm run build
```
