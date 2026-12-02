# Cloudflare Pages deployment

## 1. Create the D1 database

```bash
wrangler d1 create gezeora
```

Copy the returned `database_id` into `wrangler.toml` in place of `REPLACE_WITH_D1_DATABASE_ID`.

Apply the schema locally and remotely:

```bash
wrangler d1 execute DB --local --file=db/schema.sql
wrangler d1 execute gezeora --remote --file=db/schema.sql
```

The binding name used by the functions is `DB`; do not change it unless you also change `env.DB` in `functions/`.

For an existing database, apply the admin tables migration once:

```bash
wrangler d1 execute gezeora --remote --file=db/migrations/001_admin.sql
```

The migration is idempotent for fresh installs because `db/schema.sql` already includes the same tables.

## 2. Set secrets

Secrets are never committed. Set them on the Pages project's production environment:

```bash
wrangler pages secret put TURNSTILE_SECRET_KEY --project-name=gezeora
wrangler pages secret put RESEND_API_KEY --project-name=gezeora
wrangler pages secret put NOTIFICATION_EMAIL --project-name=gezeora
wrangler pages secret put PAYSTACK_SECRET_KEY --project-name=gezeora
wrangler pages secret put ADMIN_TOKEN --project-name=gezeora
```

These are Pages secrets, not Worker secrets; `wrangler secret put` does not work in a Pages project.

`ADMIN_TOKEN` protects `/admin/orders` and `/api/admin/orders`. Generate a long random value with a password manager or `openssl rand -hex 32`, and never put it in `VITE_*` variables or source files. The admin page stores it in `sessionStorage` for the current browser tab only.

- Turnstile: create a widget at Cloudflare Zero Trust → Turnstile. Put the **site key** in `VITE_TURNSTILE_SITE_KEY` in your Pages build environment; the secret key above stays server-side.
- Resend: create an API key and a verified sending domain. Update the `from` address in `functions/lib/email.ts` to that domain before going live. If no key is set, orders are still stored and the site continues to work.
- Paystack: the public key goes in `VITE_PAYSTACK_PUBLIC_KEY`; the secret key goes in the Cloudflare secret above. With no public key, card payment is hidden and WhatsApp/pay-on-delivery remain available.

Public build variables (`VITE_*`) are set in the Cloudflare Pages dashboard under Settings → Environment variables, or in a local `.env` copied from `.env.example`.

## 3. Connect the repository

In Cloudflare Pages → Create a project → Connect to Git, select the repository and use:

- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`

The build script runs the text scan, type-check and Vite build. `public/_redirects` supplies the SPA fallback, and the Pages Functions under `functions/` are deployed automatically.

## 4. Add the custom domain

Cloudflare Pages → your project → Settings → Custom domains → Add a domain. Set the DNS records Cloudflare provides. The sitemap and robots.txt use the request origin, so they automatically reflect the live domain.

## 5. Test a payment in Paystack test mode

1. Use Paystack test public and secret keys.
2. Set a real confirmed price in `src/data/products.ts` for one test product (all current prices are `0`, so card payment is hidden).
3. Build and open the shop, add the product, go to checkout and choose "Pay by card with Paystack".
4. Pay with Paystack's test card. The browser calls `/api/paystack/verify` for immediate feedback, then `/api/orders` independently re-verifies the transaction with Paystack. The order is stored as paid only when the status is `success`, the currency is `NGN`, and the amount equals the server-computed cart total from `src/data/products.ts`.
5. Check the D1 `orders` table for the record and `paid = 1`:

```bash
wrangler d1 execute gezeora --remote --command "SELECT reference, paid FROM orders ORDER BY id DESC LIMIT 5"
```

6. Confirm the notification email arrives, then switch to live keys and remove the test price.

## 6. Use the order manager

Open `/admin/orders` after deployment and paste `ADMIN_TOKEN`. The page lists orders by month, allows status and internal notes, and saves confirmed prices per line. It supports search, CSV export and a print-friendly monthly report.

Admin tables:

- `order_items` stores the product, size label, quantity and confirmed unit price in kobo.
- `order_admin` stores the status, internal note and last update time.

When the admin tables are not migrated, public ordering still works, but the admin page returns a migration message.

## 7. Verify forms without keys

With `TURNSTILE_SECRET_KEY` and `RESEND_API_KEY` unset, forms still submit: Turnstile verification is skipped, records are stored in D1, and no email is sent. If the API is unreachable, the client opens WhatsApp with a pre-filled message so the customer is not lost.
