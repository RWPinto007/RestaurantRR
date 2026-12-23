# Tio Waldner's Burger

Restaurant ordering for web and mobile. Customers can browse the menu, check out with several payment methods, and track orders. Staff can run the kitchen board.

The Next.js app is mobile-first and installable as a PWA, so the same product works in the browser and on a phone home screen.

## Stack

- `frontend`: Next.js web app and installable mobile PWA
- `backend-nest`: NestJS API, MongoDB, JWT auth, payments, live order updates

## Quick start

1. Start MongoDB locally, or use Docker Compose.
2. Copy env files:

```bash
copy backend-nest\.env.example backend-nest\.env
copy frontend\.env.example frontend\.env.local
```

3. Install and run the API:

```bash
cd backend-nest
npm install
npm run start:dev
```

4. Install and run the web/mobile app:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). On a phone, use the browser menu and choose Add to Home Screen.

## Demo accounts

- Customer: `demo@burger.com` / `password123`
- Kitchen: `admin@burger.com` / `admin123`

## Payments

Checkout supports:

- Card
- Apple Pay
- Google Pay
- PayPal
- MB Way
- Cash on delivery
- Pay at pickup

Card numbers are validated and tokenized in the browser. The API stores brand, last 4 digits, and expiry only. Demo card: `4242 4242 4242 4242`, expiry `12/30`, CVV `123`.

Promo codes: `WELCOME10`, `BURGER5`.

## Docker

```bash
docker compose up --build
```

## Security

Dependencies were updated for the reported advisories in Handlebars, MongoDB, Engine.IO, Mongoose, and cross-spawn.
