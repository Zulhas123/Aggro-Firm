# Aggro Firm (Next.js)

Livestock marketplace + dashboard demo for cows and goats.

## Features

- Left sidebar + top bar + footer dashboard layout (`/dashboard`) — accessible without login
- Login / logout / register (customer + owner registration; admin is seeded)
- Guest browsing for animals (`/animals`) + add-to-cart
- Animal pictures + YouTube videos (embed)
- Price inquiry flow (guest/customer asks price, owner/admin answers)
- Customer address book
- Cart + guest checkout like e-commerce
- Order list (customer), order management (admin)
- Delivery list (admin)
- Billing / invoices (customer + admin)
- Owner can register/list animals for sale (owner dashboard)
- Admin can manage data from the app (animals, orders, deliveries, invoices, users)

Data is stored as **dummy JSON** in `data/db.json` (created automatically on first run).

## Getting started

1. Install dependencies:
   - `npm install` (PowerShell may require `npm.cmd install`)
2. Run dev server:
   - `npm run dev` (PowerShell may require `npm.cmd run dev`)
3. Open:
   - `http://localhost:3001` (home redirects to `/dashboard`)

### Demo accounts

- Admin: `admin@aggro.local` / `Admin@123`
- Owner: `owner@aggro.local` / `Owner@123`
- Customer: `customer@aggro.local` / `Customer@123`

## Notes

- Set `AUTH_SECRET` in `.env.local` for production (see `.env.example`).
- This demo uses file-based persistence (`data/db.json`). For real production use, replace with a database (PostgreSQL/SQLite/etc).
