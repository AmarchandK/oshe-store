# Database (Supabase)

Project: `oshe-store` (ref `dhwnrqphxbupolnhcste`, region Mumbai `ap-south-1`).

Migrations applied, in order:
1. `oshe_schema` — products, settings, admins, orders; `is_admin()`, `place_order()`,
   stock trigger on order status, row-level security, `product-images` storage bucket.
2. `oshe_accounts` — `product_costs` (admin-only cost price), `expenses`.
3. `settings_upi` — `settings.upi_id`.

Security model:
- Anyone can read live products and the settings row.
- Customers can only create orders through `place_order()`, which prices the bag
  from the database (a customer cannot change prices) and never returns other orders.
- Everything else (orders, costs, expenses, editing products/settings, uploading photos)
  needs a signed-in user whose email is in the `admins` table.

Supabase's linter warns that `place_order()` and `is_admin()` can be called publicly.
That is intended: `place_order()` is how customers order, and `is_admin()` only answers
"am I an admin?" for the caller.
