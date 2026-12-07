# OSHE store — build plan

Order-on-WhatsApp saree shop. Static React site on GitHub Pages, Supabase backend.

## Decisions
- Frontend: Vite + React, HashRouter (works on GitHub Pages without server rewrites).
- Backend: Supabase project `oshe-store` (ref `dhwnrqphxbupolnhcste`, ap-south-1, free plan).
  - Tables: products, settings (single row), orders, admins, product_costs, expenses.
  - RLS: public reads active products + settings; everything else admin-only.
  - `place_order()` RPC: takes the bag, prices it from the database, adds delivery
    (Kerala / rest of India / free above threshold), saves the order, returns order no.
  - Trigger: order status confirmed/paid/shipped/delivered deducts stock once; cancelled restores it.
  - Storage bucket `product-images` (public read, admin write).
- Admin login: email + password (Supabase Auth). Admin rights = email listed in `admins` table.
- Logo: owner's own logo (public/brand/logo.jpg).
- Seed: 22 sarees cropped from the owner's photos, prices from the Pricing board (1,199 / 1,499 / 1,999).

## Customer features
Home, shop with fabric filters + search + sort, product page with gallery and stock badge,
bag, order form → saved order → WhatsApp opens with the full order text,
"Ask on WhatsApp" for single sarees and sold-out ones, policy pages.

## Admin features
Dashboard, products (add/edit/images/stock +/-/active/featured, cost price),
orders (status, payment ref, tracking, notes, WhatsApp the customer with templates),
accounts (monthly revenue, cost of goods, expenses, profit, CSV export), settings.

## Status
- [x] Supabase schema, security, seed
- [ ] Frontend shop
- [ ] Admin
- [ ] Local test
- [ ] GitHub repo + Pages deploy
- [ ] SETUP notes for owner
