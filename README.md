# Tio Waldner's Burger

Ordering site for a single restaurant: menu, cart, guest checkout, order tracking, and a kitchen board. The API prices every order. Card numbers are never collected.

## Run it locally

You need Node 22 and MongoDB on `127.0.0.1:27017`.

```bash
cd backend-nest
copy .env.example .env
npm install
npm run start:dev
```

In another terminal:

```bash
cd frontend
copy .env.example .env.local
npm install
npm run dev
```

The site is at http://localhost:3000 and the API at http://localhost:3002.

On first boot the API loads the menu and two demo accounts:

| Account | Email | Password |
| --- | --- | --- |
| Guest | demo@tiowaldner.com | password123 |
| Kitchen | kitchen@tiowaldner.com | kitchen123 |

Sign in as kitchen, open `/kitchen`, and move orders from received to completed. Guests can order without an account.

## Deploy with Docker

From the project root:

```bash
copy .env.example .env
docker compose up --build
```

- Site: http://localhost
- API: http://localhost:3002
- Health: http://localhost:3002/health
- MongoDB stays on `127.0.0.1:27017` and is not published on every network interface

The browser calls the API on the host, so `NEXT_PUBLIC_API_BASE_URL` is baked into the frontend image at build time. For a public host, set that variable to the public API origin and set `FRONTEND_ORIGIN` to the public site origin, then build again.

```bash
docker compose build --no-cache frontend
```

Inside the API container the process listens on port 3000. Compose maps that to 3002 on the host. `PORT` in `backend-nest/.env` is only for `npm run start:dev`.

## Before you take real customers

1. Set `JWT_SECRET` to a long random value and set `SEED_DEMO_USERS=false`.
2. Serve the site and the API over HTTPS.
3. Put MongoDB on a private network with authentication and backups. The compose file is for a single machine.
4. Keep charging cards at the counter or through a payment processor. Do not add card fields to this API.
5. Change the shop name, phone, and address in `frontend/src/data/menu.ts` (`SHOP`).

Tax is 8% and delivery is $2.99. The same numbers live in `backend-nest/src/orders/pricing.ts` and `frontend/src/lib/pricing.ts`. The API total is the one that gets stored.

## What was removed

The customer app follows the Figma screens: welcome, login, menu, burger detail with a spice slider, biometric confirmation, payment success, and the two-minute arrival screen. The confirmation does not store a fingerprint or a card number. The old Figma embed, placeholder icons, and courier websocket are gone.
