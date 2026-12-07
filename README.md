# OSHE — saree shop with WhatsApp ordering

Live shop + admin for OSHE (Drape Confidence). Customers browse sarees, add them to a bag,
and send the order to OSHE's WhatsApp with one tap. The order is also saved, so the admin
can confirm it, take payment, ship it and see the month's accounts.

- **Shop:** home, shop with fabric filters/search/sort, saree pages with stock badges,
  bag with delivery charge (Kerala / rest of India / free above a limit), order → WhatsApp,
  "Ask on WhatsApp" and "Ask when it's back", policy pages (shipping, exchange, privacy, terms).
- **Admin (`#/admin`):** dashboard, orders (status, payment ref, tracking, ready-made
  WhatsApp messages), products (add/edit, photo upload, stock +/-, live/featured, cost price),
  accounts (sales, cost of sarees, expenses, profit, CSV export), settings
  (WhatsApp number, UPI ID, delivery charges, announcement bar, Instagram link).

Stack: React + Vite, hosted on GitHub Pages; Supabase (Postgres, Auth, Storage) as backend.
See [SETUP.md](SETUP.md) for the first-time steps and [supabase/README.md](supabase/README.md)
for the database.

## Develop

```bash
npm install
npm run dev
```

Pushing to `main` builds and deploys to GitHub Pages automatically.
