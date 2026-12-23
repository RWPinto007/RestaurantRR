# Tio Waldner's Burger API

NestJS backend for menu, auth, orders, payments, and live delivery updates.

## Run

```bash
npm install
npm run start:dev
```

The API listens on `http://localhost:3002`.

## Useful routes

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `GET /menu`
- `POST /orders`
- `GET /payments/methods`
- `POST /payments`
- `POST /payments/confirm`

Set `SEED_ON_BOOT=true` to load the demo menu and accounts on startup.
