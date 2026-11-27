# Gezeora Commercial Enterprises Nigeria

A premium marketing website for Gezeora Commercial Enterprises Nigeria, a bakery and food producer in Warri, Delta State. Phase 1 delivered the Home page and global layout; Phase 2 adds a filterable shop, product detail pages, a persistent cart and a checkout that hands the order off to WhatsApp. Online payment is planned for a later phase.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS 3.4 with brand tokens in `tailwind.config.js`
- Framer Motion for motion (respects `prefers-reduced-motion`)
- React Router 7
- Zustand with `localStorage` persistence for the cart
- Self-hosted variable fonts: Outfit (display) and Inter (body)
- `lucide-react` icons
- Sharp-based image pipeline producing responsive WebP variants

## Getting started

```bash
npm install
npm run optimize-images
npm run dev
```

The dev server runs at `http://localhost:5173`.

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check (`tsc --noEmit`) and build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run optimize-images` | Regenerate WebP variants, `src/data/image-data.json`, favicons and the OG image |

## Project structure

```
src/
  components/
    brand/        Logo
    layout/       Announcement bar, navbar, footer, WhatsApp button, loader, scroll manager
    product/      Product card and thumbnail
    ui/           Button, Container, SectionHeading, Badge, SmartImage, RatingStars, Toast, Lightbox
  data/           Site, products, gallery and generated image data
  hooks/          usePageTitle
  lib/            cn, motion variants, currency formatting, order messages
  pages/          Home, Shop, ProductDetail, Cart, Checkout, NotFound
  sections/home/  Hero through FinalCTA
  store/          Cart and UI (toast) stores
public/
  images/         Curated image set, optimized variants, favicons, OG image
  _redirects      SPA fallback for Cloudflare Pages
scripts/
  optimize-images.mjs
  start-dev.mjs   Detached dev server used during development
```

## Editing content

- **Business details**: `src/data/site.ts` (name, address, phone, hours, rating, navigation).
- **Products and brands**: `src/data/products.ts`. Prices of `0` render as "Price on request"; `packSize: null` renders a fallback note.
- **Gallery**: `src/data/gallery.ts` and `public/images/MANIFEST.md`.
- **Images**: add files under `public/images/`, update `scripts/optimize-images.mjs` if new folders are introduced, then run `npm run optimize-images`. Components reference images by key (path without extension) through `SmartImage`, which reads `src/data/image-data.json`.

## Order flow

1. Browse and filter the shop, then open a product for details.
2. Add items to the cart (persisted in `localStorage`).
3. Review quantities in the cart, then continue to checkout.
4. Checkout validates the customer details and opens WhatsApp with the full order message. The team confirms availability, pack sizes and pricing before the order is prepared.

No payment is taken online yet, so no card details are collected.

## Current placeholders

- Product prices and pack sizes are not yet confirmed. Four products have no photo yet (Big Dad Lite, D-Boss Premium, D-Boss Special, D-Boss Extra Soft) and use a branded fallback tile.
- No premises or team photos exist in the source set, so none are shown.
- Payment integration (for example Paystack) is planned for a later phase; `VITE_PAYSTACK_PUBLIC_KEY` is reserved in `.env.example`.

## Deployment

The site is a static SPA. For Cloudflare Pages:

- Build command: `npm run build`
- Output directory: `dist`
- `public/_redirects` provides the SPA fallback.

## Accessibility and performance

- Semantic landmarks, skip link, keyboard-operable lightbox, focus-visible styles.
- WCAG AA color contrast on brand surfaces.
- Responsive WebP images with `srcSet`, explicit dimensions and lazy loading below the fold.
- Fonts self-hosted with `font-display: swap`.
- Motion reduced automatically for users who prefer it.
