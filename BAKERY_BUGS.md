# Bakery backend bugs & risks — recorded, not fixed

Recorded during the Rice Depot isolation work (Dec 2026). Per instructions these were
**not** fixed in that pass; schedule them separately. The rice system was built to avoid
repeating them. Bakery order behaviour for normal bakery orders is unchanged.

## Security

1. **Shared `ADMIN_TOKEN` had group-wide reach.** Before the rice isolation change,
   `/api/admin/orders` returned and edited *all* businesses' orders (including rice
   quotes). Fixed for rice by allowlisting `business = 'big-dad-bakery-warri'` in the
   bakery admin and giving rice its own `RICE_ADMIN_TOKEN`, but the bakery token is
   still a single shared secret with no per-manager accounts, no expiry and no audit log
   of who changed a status/price (`functions/lib/admin.ts`, `functions/api/admin/orders.ts`).
2. **Token stored in `sessionStorage`, never expires** (`src/pages/admin/AdminOrders.tsx`,
   key `gezeora.admin.token`). Any XSS on the origin can steal it; CSP still allows
   `'unsafe-inline'` scripts (`public/_headers`).
3. **Turnstile fails open** when `TURNSTILE_SECRET_KEY` is unset
   (`functions/lib/turnstile.ts:6` returns `true`). If the secret is ever missing in
   production, bot protection silently disappears.
4. **Rate limiting is an in-memory `Map`** (`functions/lib/rate-limit.ts`): per-isolate,
   resets on cold start, not shared across Cloudflare. `clientIp` also falls back to the
   spoofable `x-forwarded-for` header.
5. **`/api/paystack/verify` has no rate limit or Turnstile** — anyone who knows/guesses a
   payment reference can probe paid status and amount (`functions/api/paystack/verify.ts`).
6. **Raw request JSON is stored forever** in `orders.data`, including the Turnstile token,
   honeypot value and payment reference (`functions/api/orders.ts`).

## Correctness

7. **Reference numbers are `COUNT(*) + 1` with no retry** (`functions/api/orders.ts`,
   `functions/api/contact.ts`). Concurrent submissions can collide on the UNIQUE
   constraint (unhandled → 500); deletions cause number reuse. Rice endpoints use
   retry-on-collision; bakery still does not.
8. **Client-generated references diverge from server references.** The browser generates
   `BDW-YYYY-NNNN` from per-device `localStorage` (`src/data/bakery.ts`), so every device
   starts at 0001; the server counts independently. Admin shows both, which confuses
   reconciliation.
9. **Bakery items are stored with price 0 / unconfirmed even when a catalogue price
   exists and Paystack payment was verified** (`functions/api/orders.ts` batch insert).
   Admin "confirmed value" is therefore ₦0 until a manager re-types every line price.
10. **Legacy-line pricing can lose data and duplicate rows** (`functions/api/admin/orders.ts`
    PATCH): pricing only *some* lines of a legacy order makes GET prefer the stored rows
    and drop the remaining legacy lines from view; saving again inserts duplicate
    `order_items` rows. Updates are sequential awaits with no batch/transaction, so a
    mid-save failure leaves partial state.
11. **Admin totals count cancelled orders as revenue** and are computed client-side over
    the *filtered* list, not server-side over the range (`src/pages/admin/AdminOrders.tsx`).
    GET also silently truncates at `LIMIT 1000`.
12. **Silent order-loss path in checkout:** non-card bakery checkout clears the cart and
    navigates even if the API call failed (`.catch(() => {})` in `src/pages/Checkout.tsx`);
    the order then exists only in the WhatsApp message the customer may never send.
13. **No foreign keys** between `orders`, `order_items` and `order_admin`; the
    items/admin batch insert is best-effort with errors only logged, so orders can exist
    without admin rows (admin then defaults status/note).
14. **Contact enquiries have no manager view.** `contact_messages` (bakery + group contact
    forms) are only visible via email notification or direct D1 queries; there is no
    admin list/status workflow for them.
15. **Static catalogue coupling:** bakery prices/sizes live in `src/data/products.ts`,
    imported by both client and Functions, so a price change needs a redeploy; all current
    prices are `0` ("price on request"), which makes the Paystack path unreachable.
16. **Quantity cap 999** on order lines (fine for loaves; noted only because the same
    validator was initially shared with rice).
17. **Notification email `from` is the Resend sandbox address**
    (`functions/lib/email.ts`, `onboarding@resend.dev`) — `docs/DEPLOY.md` already warns it
    must be changed to a verified domain before live notifications work.
18. **Docs drift:** `docs/DEPLOY.md` claims `public/_redirects` provides SPA fallback, but
    no `_redirects` file exists in the repo or build output — verify deep-link/refresh
    behaviour on the live site.
19. **No automated tests** anywhere in the app (only the build's `tsc` + text checks);
    admin/order behaviour has only ever been smoke-tested manually.
