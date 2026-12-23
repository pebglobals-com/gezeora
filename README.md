# Gezeora Commercial Enterprises Nigeria

Production website for the Gezeora group. One Cloudflare Pages project and one D1 database serve three hostnames:

| Host | What it serves |
| --- | --- |
| `gezeora.com` (and `www.gezeora.com`) | Group home, About, Values, Contact, Privacy, Terms |
| `bakery.gezeora.com` | Gezeora Commercial Enterprise Bakery Warri: shop, gallery, contact, cart and checkout |
| `rice.gezeora.com` | Gezeora Commercial Enterprise Rice Sales Depot Warri: rice range, quote requests, contact |

`www.gezeora.com` permanently redirects to `gezeora.com`.

## Stack

- Vite + React 19 + TypeScript, React Router 7, Framer Motion, Tailwind CSS 3.4
- Zustand for branch-scoped carts and quote baskets (`localStorage`)
- Cloudflare Pages Functions with D1, Resend, Paystack and Turnstile
- Self-hosted Outfit/Inter fonts; responsive WebP images generated from the curated source set

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Dev server: `http://127.0.0.1:5173`. To test the three sites without DNS, use the
`?site=` override on localhost or `*.pages.dev` previews: `/?site=bakery`,
`/?site=rice`, `/?site=group`. The choice is remembered for the session.

Functions (contact, orders, admin, sitemap, robots) need the Pages runtime:

```bash
npm run build
wrangler pages dev dist
```

```bash
npm run build          # text scan + type-check + production build
npm run preview        # preview dist/
npm run check:content  # report unconfirmed/null/priced-on-request content
npm run check:text     # fail on banned public-facing strings
npm run optimize-images
```

## Site structure and routing

- `src/lib/site.ts` is the single hostname resolver: `siteFromHostname()` maps
  `gezeora.com`/`www` to `group`, `bakery.gezeora.com` to `bakery` and `rice.gezeora.com` to
  `rice`. `siteUrl()` builds cross-site links (absolute URLs on real hosts, same-origin paths
  with `?site=` on previews). The same module is imported by the browser app and the
  Pages Functions.
- `src/App.tsx` mounts one route tree per resolved site. The bakery and rice pages live at
  the root of their own subdomain (`/shop`, `/products`, ...).
- `functions/_middleware.ts` enforces the same rules server-side from the `Host` header,
  rewrites the HTML title/description/OG/canonical per host for non-JS scrapers, and
  301s legacy URLs:
  - `/businesses/big-dad-bakery-warri/*` → `https://bakery.gezeora.com/*`
  - `/businesses/rice-wholesale-warri/*` → `https://rice.gezeora.com/*`
  - group `/shop`, `/cart`, `/checkout`, `/product/:slug` → the bakery subdomain
  - `/businesses` → `https://gezeora.com/#businesses`

## Per-host admin and API rules

| Endpoint | Allowed host |
| --- | --- |
| `/admin/orders`, `/api/admin/orders*`, `/api/orders`, `/api/paystack/verify` | `bakery.gezeora.com` only |
| `/admin/rice`, `/api/rice/*`, `/api/admin/rice/*` | `rice.gezeora.com` only |
| `/api/contact` | All hosts. The posted `businessSlug` must match the host: bakery slug on the bakery host, rice slug on the rice host, no slug on the group host. Anything else is a clean 404. |

Requests on the wrong host return a plain 404 and never data. On `localhost` and
`*.pages.dev` previews the middleware does not enforce hosts (the `?site=` override is
client-side only), but each endpoint's own token checks still apply. Admin pages are
`noindex, nofollow` and keep their existing `ADMIN_TOKEN` / `RICE_ADMIN_TOKEN` checks.

## Where to edit content

- **Businesses and branches**: `src/data/businesses.ts`. Each business has a `branches`
  list; the contact pages render every branch, so adding a branch is a data entry only.
  `contact` mirrors the first branch for order/WhatsApp helpers. Unknown values stay
  `null`; the UI hides them or uses an honest fallback. Add real photos for a business in
  `public/images/<business-slug>/`; the next build picks them up through
  `src/data/business-photos.json` with no code changes.
- **Group homepage office gallery**: drop office exterior photos into the repo-root
  `office/` folder. `npm run dev` / `npm run build` optimizes them into `public/office/` and
  updates the hero banner automatically.
- **Group facts** (mission, vision, culture, values, contact): `src/data/group.ts`.
- **Bakery products**: `src/data/products.ts`. `price: 0` renders "Price on request" and
  becomes an enquiry line only; card payment is blocked for such items.
- **Rice products**: `src/data/rice-products.ts`. Only entries with `confirmed: true` are
  published. The file is intentionally empty until real, verified products exist.
- **Gallery**: `src/data/gallery.ts` and `public/images/MANIFEST.md`.
- **Legal pages**: `src/pages/Privacy.tsx` and `src/pages/Terms.tsx`. **Have both reviewed
  by a lawyer before launch.**

## Adding a new business later

The structure is built for "one data entry plus one subdomain":

1. Add the business (and its first branch) to `src/data/businesses.ts`.
2. Add its hostname to `SITE_ORIGINS`, `SITE_META` and `siteFromHostname()` in
   `src/lib/site.ts` (plus the `SiteId` union), and add a route tree in `src/App.tsx`.
3. Add its host rules to `functions/_middleware.ts` (admin/API paths, legacy redirects) and
   its pages to `functions/sitemap.xml.ts`.
4. In Cloudflare, add the subdomain as a custom domain on the same Pages project (DNS:
   a CNAME for the subdomain pointing at the Pages project).
5. If it uses forms, add the subdomain to the Turnstile widget's allowed hostnames.

No new Pages project or D1 database is needed.

## Order and enquiry flows

- Bakery: cart key `cart:big-dad-bakery-warri`; references `BDW-YYYY-NNNN`; same-day or
  next-day slots, 8AM–6PM, wholesale/bulk option. Checkout stores the order via
  `/api/orders` and opens a branch-named WhatsApp message. When Paystack is configured and
  every item has a confirmed price, inline card payment is verified server-side, including
  the amount, before the order is marked paid.
- Rice wholesale: multi-step quote form with a per-branch basket
  (`quote:rice-wholesale-warri`), server references `RWW-YYYY-NNNN`, posts to
  `/api/rice/quotes` (isolated `rice_*` tables), and falls back to WhatsApp if the API is
  unavailable.
- Group contact: `src/lib/contact.ts` posts to `/api/contact` with no business slug, with a
  WhatsApp fallback. Rice Depot enquiries from the rice site are additionally mirrored into
  `rice_enquiries` for the rice manager.
- Admin (bakery): `https://bakery.gezeora.com/admin/orders` requires `ADMIN_TOKEN` and only
  lists Bakery Warri orders (`business = 'big-dad-bakery-warri'`); it lists orders by month,
  saves status/internal notes and confirmed line prices, and exports CSV or a print report.
  It is not linked publicly and is marked `noindex`.
- Admin (rice): `https://rice.gezeora.com/admin/rice` requires the separate
  `RICE_ADMIN_TOKEN` and only reads/writes `rice_*` tables: sales overview
  (today/week/month/custom), orders, enquiries, catalogue/stock, manual orders and CSV
  export. The two tokens are not interchangeable.
- Carts, quote baskets and admin tokens live in `localStorage`/`sessionStorage`, which is
  per origin: data saved on `gezeora.com` is not visible on the subdomains and vice versa.
- If any API is unavailable, forms fall back to WhatsApp so no enquiry is lost.

## Cloudflare setup

1. Create the D1 database and apply `db/schema.sql` (see `docs/DEPLOY.md`).
2. Set secrets in Cloudflare: `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`,
   `NOTIFICATION_EMAIL`, `PAYSTACK_SECRET_KEY`, `ADMIN_TOKEN` (bakery manager),
   `RICE_ADMIN_TOKEN` (Rice Depot manager). Public site keys go in `.env` as
   `VITE_TURNSTILE_SITE_KEY` and `VITE_PAYSTACK_PUBLIC_KEY`.
3. Connect the Git repository to a Cloudflare Pages project with build command
   `npm run build` and output `dist`.
4. Add `gezeora.com`, `www.gezeora.com`, `bakery.gezeora.com` and `rice.gezeora.com` as
   custom domains on the same project and check the `wrangler.toml` D1 binding ID.
5. Add all hostnames to the Turnstile widget's allowed hostnames; test the WhatsApp
   fallback with all keys absent, then test Paystack in test mode on the bakery subdomain.

Full instructions: `docs/DEPLOY.md`.

## Security and SEO

- `public/_headers` sets CSP, `X-Content-Type-Options`, `Referrer-Policy`,
  `X-Frame-Options`, `Permissions-Policy` and HSTS.
- Turnstile plus honeypot fields and basic rate limiting protect every form.
- `useSeo` sets each page's title, description, OG tags and a canonical URL on the current
  host. `functions/_middleware.ts` rewrites the served HTML meta per host for scrapers.
- JSON-LD is per host: the group page emits the Organization with both businesses linked to
  their subdomains; each business subdomain emits only its own `Bakery`/`LocalBusiness`
  structured data with its real branch address.
- `functions/sitemap.xml.ts` and `functions/robots.txt.ts` are generated at request time and
  list only the requesting host's own pages with its own absolute URLs.
- Cloudflare Web Analytics is off by default and only loads when
  `VITE_CF_ANALYTICS_TOKEN` is set.

## Launch checklist

- [ ] Confirm all product prices and pack sizes, or leave them as enquiries
- [ ] Confirm the rice range via `rice-products.ts`
- [ ] Add real business photos to their `public/images/<slug>/` folders
- [ ] Set and verify D1, Resend, Turnstile, Paystack and admin credentials
- [ ] Add both subdomains to the Turnstile allowed hostnames
- [ ] Lawyer review of Privacy and Terms
- [ ] Run `npm run build`, `npm run check:content` and a mobile accessibility pass
