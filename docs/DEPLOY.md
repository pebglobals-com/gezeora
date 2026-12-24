# Cloudflare Pages deployment

One Pages project (`gezeora`) and one D1 database (`gezeora`) serve three hostnames:
`gezeora.com` (+ `www`), `bakery.gezeora.com` and `rice.gezeora.com`.

## 1. Create the D1 database

```bash
wrangler d1 create gezeora
```

Copy the returned `database_id` into `wrangler.toml`.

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
wrangler pages secret put EMAIL_FROM --project-name=gezeora
wrangler pages secret put GROUP_NOTIFY_TO --project-name=gezeora
wrangler pages secret put BAKERY_NOTIFY_TO --project-name=gezeora
wrangler pages secret put BAKERY_PH_NOTIFY_TO --project-name=gezeora
wrangler pages secret put RICE_NOTIFY_TO --project-name=gezeora
wrangler pages secret put RICE_PH_NOTIFY_TO --project-name=gezeora
wrangler pages secret put PAYSTACK_SECRET_KEY --project-name=gezeora
wrangler pages secret put ADMIN_TOKEN --project-name=gezeora
wrangler pages secret put RICE_ADMIN_TOKEN --project-name=gezeora
```

Notification recipients and sender:

- `EMAIL_FROM` — verified sender, e.g. `Gezeora <noreply@gezeora.com>`. Resend rejects the sandbox address for real domains, so email is skipped (with a logged warning) when this is unset.
- `GROUP_NOTIFY_TO` — `info@gezeora.com`. Also the fallback for every unset recipient variable.
- `BAKERY_NOTIFY_TO` — `warribakery@gezeora.com` for bakery orders and bakery enquiries.
- `RICE_NOTIFY_TO` — `ricedepotwarri@gezeora.com` for rice quotes and rice enquiries.
- `BAKERY_PH_NOTIFY_TO` / `RICE_PH_NOTIFY_TO` — Port Harcourt inboxes (`phbakery@gezeora.com` / `ricedepotph@gezeora.com`) for orders/quotes whose selected region is Port Harcourt. When unset, those notifications fall back to `BAKERY_NOTIFY_TO` / `RICE_NOTIFY_TO` (then the group inbox), so nothing is lost. Contact-form enquiries carry no region and always use the business inbox above.
- All three accept comma-separated addresses. `NOTIFICATION_EMAIL` is still read as a legacy fallback for the group inbox.
- Each submission is saved before any email is attempted, and a failed send never fails the request. Customer replies go to the customer's email when supplied (`reply_to`).

These are Pages secrets, not Worker secrets; `wrangler secret put` does not work in a Pages project.

`ADMIN_TOKEN` protects `/admin/orders` and `/api/admin/orders`; `RICE_ADMIN_TOKEN` protects `/admin/rice` and `/api/admin/rice/*`. Generate long random values with a password manager or `openssl rand -hex 32`, and never put them in `VITE_*` variables or source files. The admin pages store them in `sessionStorage` for the current browser tab only.

- Turnstile: create a widget at Cloudflare Zero Trust → Turnstile. Put the **site key** in `VITE_TURNSTILE_SITE_KEY` in your Pages build environment; the secret key above stays server-side. Add every hostname that serves forms (`gezeora.com`, `www.gezeora.com`, `bakery.gezeora.com`, `rice.gezeora.com`) to the widget's allowed hostnames, otherwise the widget will not render on the subdomains.
- Resend: create an API key, verify a sending domain, and set `EMAIL_FROM` to an address on that domain (for example `Gezeora <noreply@gezeora.com>`) before going live. If no key is set, orders are still stored and the site continues to work.
- Paystack: the public key goes in `VITE_PAYSTACK_PUBLIC_KEY`; the secret key goes in the Cloudflare secret above. With no public key, card payment is hidden and WhatsApp/pay-on-delivery remain available. The checkout uses Paystack's inline popup with a JS callback, so no HTTP callback URL is configured in code; if the Paystack dashboard has a callback/webhook URL set, point it at the bakery subdomain.

Public build variables (`VITE_*`) are set in the Cloudflare Pages dashboard under Settings → Environment variables, or in a local `.env` copied from `.env.example`.

## 3. Connect the repository

In Cloudflare Pages → Create a project → Connect to Git, select the repository and use:

- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`

The build script runs the text scan, type-check and Vite build. Deep links are served by the Pages SPA fallback (verified with `wrangler pages dev`; no `_redirects` file is needed), and the Pages Functions under `functions/` are deployed automatically, including `functions/_middleware.ts`, which enforces the per-host rules.

## 4. Add the custom domains

Cloudflare Pages → your project → Settings → Custom domains → Add a domain, on the **same project**:

1. `gezeora.com` (apex; this is the group site)
2. `www.gezeora.com` (the middleware 301s it to the apex)
3. `bakery.gezeora.com`
4. `rice.gezeora.com`

Set the DNS records Cloudflare provides. If the zone is on Cloudflare's DNS, a subdomain is normally a `CNAME` pointing at the Pages project (e.g. `bakery` → `gezeora.pages.dev`), and the apex uses Cloudflare's flattening. Do not create a new Pages project or a new D1 database for the subdomains.

## 5. Host routing, admin and API rules

`src/lib/site.ts` resolves the host (`group`, `bakery`, `rice`) and `functions/_middleware.ts` enforces the same rules server-side:

- `gezeora.com` / `www`: group pages only. `/businesses` 301s to `/#businesses`; legacy `/shop`, `/cart`, `/checkout`, `/product/:slug` 301 to the bakery subdomain; `/admin/*` and business APIs return 404.
- `bakery.gezeora.com`: bakery pages at the root. `/admin/orders`, `/api/admin/orders*`, `/api/orders` and `/api/paystack/verify` work only here. Rice-only endpoints return 404. Group pages (`/about`, `/values`, `/privacy`, `/terms`) 301 to `gezeora.com`.
- `rice.gezeora.com`: rice pages at the root. `/admin/rice`, `/api/rice/*` and `/api/admin/rice/*` work only here. Bakery-only endpoints return 404. Group pages 301 to `gezeora.com`.
- `/api/contact` works on all hosts; the `businessSlug` must match the host (bakery slug → bakery host, rice slug → rice host, no slug → group host), otherwise it returns 404.
- Old business URLs (`/businesses/<slug>/...`) 301 to the matching subdomain path.

## 6. Test a payment in Paystack test mode (on the bakery subdomain)

1. Use Paystack test public and secret keys.
2. Set a real confirmed price in `src/data/products.ts` for one test product (all current prices are `0`, so card payment is hidden).
3. Build, open `https://bakery.gezeora.com/shop` (or the preview with `?site=bakery`), add the product, go to checkout and choose "Pay by card with Paystack".
4. Pay with Paystack's test card. The browser calls `/api/paystack/verify` for immediate feedback, then `/api/orders` independently re-verifies the transaction with Paystack. The order is stored as paid only when the status is `success`, the currency is `NGN`, and the amount equals the server-computed cart total from `src/data/products.ts`.
5. Check the D1 `orders` table for the record and `paid = 1`:

```bash
wrangler d1 execute gezeora --remote --command "SELECT reference, paid FROM orders ORDER BY id DESC LIMIT 5"
```

6. Confirm the notification email arrives, then switch to live keys and remove the test price.

## 7. Use the order managers (per subdomain)

- Bakery: open `https://bakery.gezeora.com/admin/orders` and paste `ADMIN_TOKEN`. The page lists orders by month, allows status and internal notes, and saves confirmed prices per line. It supports search, CSV export and a print-friendly monthly report.
- Rice: open `https://rice.gezeora.com/admin/rice` and paste `RICE_ADMIN_TOKEN`.
- Tokens are stored per origin in `sessionStorage`, so managers must enter them again at the new subdomain URLs (an old token saved on `gezeora.com` is not carried over).

Admin tables:

- `order_items` stores the product, size label, quantity and confirmed unit price in kobo.
- `order_admin` stores the status, internal note and last update time.

When the admin tables are not migrated, public ordering still works, but the admin page returns a migration message.

## 7b. Rice Depot manager (isolated)

The Rice Depot has its own manager, token and tables — completely separate from the bakery admin above:

- Page: `rice.gezeora.com/admin/rice`, token: `RICE_ADMIN_TOKEN` (Pages secret, different value from `ADMIN_TOKEN`). Each token only works on its own manager; cross-token requests return 401.
- Tables: `rice_products`, `rice_orders`, `rice_order_items`, `rice_enquiries` (migration `db/migrations/002_rice_admin.sql`). Rice endpoints never query bakery tables, and the bakery admin only lists `business = 'big-dad-bakery-warri'`.
- Public quote endpoint: `POST /api/rice/quotes` on `rice.gezeora.com`. `POST /api/orders` accepts bakery orders only and rejects `rice-quote` requests and any other business slug.
- Deploy order: apply the rice migration and set `RICE_ADMIN_TOKEN` **before** deploying the build that contains `/api/rice/quotes` and the `/api/orders` rejection, so no quote is lost between the switch.

```bash
wrangler d1 execute gezeora --remote --file=db/migrations/002_rice_admin.sql
wrangler pages secret put RICE_ADMIN_TOKEN --project-name=gezeora
```

## 8. Verify forms without keys

With `TURNSTILE_SECRET_KEY` and `RESEND_API_KEY` unset, forms still submit: Turnstile verification is skipped, records are stored in D1, and no email is sent. If the API is unreachable, the client opens WhatsApp with a pre-filled message so the customer is not lost.

## 9. Preview, smoke test and merge

1. Push the `subdomain-split` branch. Cloudflare Pages builds a preview deployment; on `*.pages.dev` use `?site=bakery` / `?site=rice` to test all three sites without DNS.
2. After the custom domains are attached, smoke-test the production deployment:
   - `https://gezeora.com` home, `/about`, `/contact`; `https://www.gezeora.com` 301s to the apex.
   - `https://bakery.gezeora.com/shop` and a refresh/deep link (e.g. open `/shop/big-dad-bread` directly): the SPA must load, not a 404.
   - `https://rice.gezeora.com/products` and `/request-quote`, direct and refreshed.
   - Old URLs: `https://gezeora.com/businesses/big-dad-bakery-warri/shop` 301s to `https://bakery.gezeora.com/shop`.
   - `https://gezeora.com/sitemap.xml`, `https://bakery.gezeora.com/sitemap.xml`, `https://rice.gezeora.com/sitemap.xml` each list only their own host's pages.
   - `https://bakery.gezeora.com/admin/orders` loads its login, `https://rice.gezeora.com/admin/orders` returns 404, and vice versa for `/admin/rice`.
   - One real bakery enquiry and one rice quote (Turnstile must be configured for the subdomains first).
3. Merge only after everything passes, from a reviewed branch:

```bash
git checkout main
git merge --no-ff subdomain-split
git push origin main
```

Cloudflare Pages redeploys `main` to production. Keep `subdomain-split` until the production smoke test passes.
