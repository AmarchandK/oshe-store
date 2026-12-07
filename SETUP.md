# OSHE shop — first-time setup (about 15 minutes)

Shop: https://amarchandk.github.io/oshe-store/
Admin: https://amarchandk.github.io/oshe-store/#/admin

Until step 3 is done, the shop shows sarees but customers cannot send orders
(there is no WhatsApp number yet).

## 1. Point sign-in emails at the shop

Supabase dashboard → project **oshe-store** → Authentication → URL Configuration:
- **Site URL:** `https://amarchandk.github.io/oshe-store/`

Without this, the confirmation email link opens a "localhost" page. The email is still
confirmed when you click it, so you can also ignore the error page and sign in.

## 2. Create your admin login

1. Open the admin link above → **Create account** → your email + a password (8+ characters).
2. Open the confirmation email and click the link.
3. Make that email an admin. Supabase dashboard → SQL Editor → run (with your email):

   ```sql
   insert into public.admins (email) values ('your-email@example.com');
   ```

   Do the same for your wife's email if she will manage orders too.
4. Back on the admin page, sign in.

## 3. Settings (admin → Settings)

- **WhatsApp number** with country code, no spaces: `91` + your 10-digit number.
- **UPI ID** (goes into the payment message you send customers).
- Delivery charges (₹79 Kerala / ₹99 India / free above ₹2,999 are already filled in).
- Instagram link.

## 4. Products (admin → Products)

22 sarees are already loaded from your photos, with codes like MEERA and NILA.
They are a starting point:
- Fabric names are my best guess from the photos. Fix any that are wrong.
- Stock is set to 2 each. Set the real count.
- Untick **Live** for sarees you don't have.
- Replace the photos with proper ones when you shoot (first photo = cover).
- Your cost is filled in as ₹450 / ₹650 / ₹850 by fabric. Correct it; only admins see it.

## 5. How an order works

1. Customer sends the order on WhatsApp. It appears in **admin → Orders** as `new`.
2. Tap **Confirm + payment** to send the payment message, set status `confirmed`.
   Stock goes down automatically.
3. When paid: add the UPI/Razorpay reference, set `paid`.
4. Book the courier, add tracking, set `shipped`, tap **Shipped** to send tracking.
5. Cancelled? Set `cancelled` and the stock goes back.

**Accounts** shows each month's sales, cost of sarees, expenses (add ads, packaging,
courier there) and profit, with CSV downloads for your CA.

## 6. Your own domain (when you buy oshe.in)

GitHub → repo **oshe-store** → Settings → Pages → Custom domain → `oshe.in`.
At your domain registrar add the DNS records GitHub shows (four A records for the root
domain, or a CNAME `www` → `amarchandk.github.io`). Then update the Site URL in step 1.

## Good to know

- **Supabase free plan pauses a project after about a week with no activity.** Regular
  shop visits keep it awake. If the shop ever shows no sarees, open the Supabase
  dashboard and press **Restore**.
- The Supabase key inside the website is the public "publishable" key. That is normal:
  the database rules decide what it can do (customers can only read sarees and place orders).
- Every push to `main` on GitHub redeploys the site in about a minute.
