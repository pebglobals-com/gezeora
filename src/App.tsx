import { lazy, Suspense, useEffect } from 'react'
import { MotionConfig, motion } from 'framer-motion'
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { BusinessLayout } from '@/components/layout/BusinessLayout'
import { GroupLayout } from '@/components/layout/GroupLayout'
import { Loader } from '@/components/layout/Loader'
import { ScrollManager } from '@/components/layout/ScrollManager'
import { bakery } from '@/data/bakery'
import { getBusiness } from '@/data/businesses'
import { riceBusiness } from '@/data/rice'
import { SITE_ORIGINS, getSite, siteFromHostname, type SiteId } from '@/lib/site'
import { easeOut } from '@/lib/motion'

const Home = lazy(() => import('@/pages/Home'))
const About = lazy(() => import('@/pages/About'))
const Values = lazy(() => import('@/pages/Values'))
const Contact = lazy(() => import('@/pages/Contact'))
const Privacy = lazy(() => import('@/pages/Privacy'))
const Terms = lazy(() => import('@/pages/Terms'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const AdminOrders = lazy(() => import('@/pages/admin/AdminOrders'))
const RiceAdmin = lazy(() => import('@/pages/admin/RiceAdmin'))

const BakeryHome = lazy(() => import('@/pages/bakery/BakeryHome'))
const BakeryGallery = lazy(() => import('@/pages/bakery/Gallery'))
const BakeryContact = lazy(() => import('@/pages/bakery/BakeryContact'))
const BakeryRegionContact = lazy(() => import('@/pages/bakery/BakeryRegionContact'))
const OrderConfirmation = lazy(() => import('@/pages/bakery/OrderConfirmation'))
const Shop = lazy(() => import('@/pages/Shop'))
const ProductDetail = lazy(() => import('@/pages/ProductDetail'))
const Cart = lazy(() => import('@/pages/Cart'))
const Checkout = lazy(() => import('@/pages/Checkout'))

const RiceLanding = lazy(() =>
  import('@/pages/rice/RiceLanding').then((module) => ({ default: module.RiceLanding })),
)
const RiceProducts = lazy(() =>
  import('@/pages/rice/RiceProducts').then((module) => ({ default: module.RiceProducts })),
)
const RiceOrder = lazy(() =>
  import('@/pages/rice/RiceOrder').then((module) => ({ default: module.RiceOrder })),
)
const RiceCart = lazy(() =>
  import('@/pages/rice/RiceCart').then((module) => ({ default: module.RiceCart })),
)
const RiceCheckout = lazy(() =>
  import('@/pages/rice/RiceCheckout').then((module) => ({ default: module.RiceCheckout })),
)
const RiceContactPage = lazy(() =>
  import('@/pages/rice/RiceContact').then((module) => ({ default: module.RiceContact })),
)
const RiceRegionContactPage = lazy(() =>
  import('@/pages/rice/RiceRegionContact').then((module) => ({
    default: module.RiceRegionContact,
  })),
)

const BusinessLanding = lazy(() =>
  import('@/pages/BusinessLanding').then((module) => ({ default: module.BusinessLanding })),
)
const BusinessContact = lazy(() => import('@/pages/BusinessContact'))

function BusinessLandingRoute() {
  const { slug } = useParams()
  const business = getBusiness(slug)

  if (!business) return <NotFound />
  return <BusinessLanding business={business} />
}

/**
 * Full-page redirect to a path on another site (used for legacy
 * /businesses/<slug>/… URLs clicked inside the group SPA; direct hits are
 * 301ed server-side by functions/_middleware.ts).
 */
function HardRedirectTo({ site, path }: { site: SiteId; path: string }) {
  const { search, hash } = useLocation()

  useEffect(() => {
    const realHost = siteFromHostname(window.location.hostname)
    let url: string
    if (realHost) {
      url = `${SITE_ORIGINS[site]}${path}${search}${hash}`
    } else {
      const params = new URLSearchParams(search)
      params.set('site', site)
      url = `${path}?${params.toString()}${hash}`
    }
    window.location.replace(url)
  }, [site, path, search, hash])

  return <PageFallback />
}

function LegacyPrefixRedirect({ site }: { site: SiteId }) {
  const params = useParams()
  const rest = params['*'] ?? ''
  return <HardRedirectTo site={site} path={rest ? `/${rest}` : '/'} />
}

function LegacyProductHardRedirect() {
  const { slug } = useParams()
  return <HardRedirectTo site="bakery" path={`/shop/${slug ?? ''}`} />
}

function PageFallback() {
  return (
    <div className="grid min-h-[60svh] place-items-center">
      <span
        role="status"
        aria-label="Loading page"
        className="size-9 animate-spin rounded-full border-2 border-accent/20 border-t-accent"
      />
    </div>
  )
}

export default function App() {
  const location = useLocation()
  const site = getSite()

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-accent focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <Loader />
      <ScrollManager />

      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: easeOut }}
      >
        <Suspense fallback={<PageFallback />}>
          {site === 'bakery' ? (
            <Routes>
              <Route path="admin" element={<Navigate to="/admin/orders" replace />} />
              <Route path="admin/orders" element={<AdminOrders />} />
              <Route element={<BusinessLayout business={bakery} />}>
                <Route index element={<BakeryHome />} />
                <Route path="shop" element={<Shop />} />
                <Route path="shop/:slug" element={<ProductDetail />} />
                <Route path="cart" element={<Cart />} />
                <Route path="checkout" element={<Checkout />} />
                <Route path="order-confirmation" element={<OrderConfirmation />} />
                <Route path="gallery" element={<BakeryGallery />} />
                <Route path="contact" element={<BakeryContact />} />
                <Route path="contact/:region" element={<BakeryRegionContact />} />
                <Route
                  path="businesses/big-dad-bakery-warri/*"
                  element={<LegacyPrefixRedirect site="bakery" />}
                />
                <Route
                  path="businesses/big-dad-bakery-warri"
                  element={<HardRedirectTo site="bakery" path="/" />}
                />
                <Route
                  path="businesses/rice-wholesale-warri/*"
                  element={<LegacyPrefixRedirect site="rice" />}
                />
                <Route
                  path="businesses/rice-wholesale-warri"
                  element={<HardRedirectTo site="rice" path="/" />}
                />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          ) : site === 'rice' ? (
            <Routes>
              <Route path="admin" element={<Navigate to="/admin/rice" replace />} />
              <Route path="admin/rice" element={<RiceAdmin />} />
              <Route element={<BusinessLayout business={riceBusiness} />}>
                <Route index element={<RiceLanding business={riceBusiness} />} />
                <Route path="products" element={<RiceProducts business={riceBusiness} />} />
                <Route path="order" element={<RiceOrder business={riceBusiness} />} />
                <Route path="cart" element={<RiceCart business={riceBusiness} />} />
                <Route path="checkout" element={<RiceCheckout business={riceBusiness} />} />
                <Route path="request-quote" element={<Navigate to="/order" replace />} />
                <Route path="contact" element={<RiceContactPage business={riceBusiness} />} />
                <Route
                  path="contact/:region"
                  element={<RiceRegionContactPage business={riceBusiness} />}
                />
                <Route
                  path="businesses/rice-wholesale-warri/*"
                  element={<LegacyPrefixRedirect site="rice" />}
                />
                <Route
                  path="businesses/rice-wholesale-warri"
                  element={<HardRedirectTo site="rice" path="/" />}
                />
                <Route
                  path="businesses/big-dad-bakery-warri/*"
                  element={<LegacyPrefixRedirect site="bakery" />}
                />
                <Route
                  path="businesses/big-dad-bakery-warri"
                  element={<HardRedirectTo site="bakery" path="/" />}
                />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          ) : (
            <Routes>
              <Route element={<GroupLayout />}>
                <Route index element={<Home />} />
                <Route path="about" element={<About />} />
                <Route path="values" element={<Values />} />
                <Route
                  path="businesses"
                  element={<Navigate to="/#businesses" replace />}
                />
                <Route path="contact" element={<Contact />} />
                <Route path="privacy" element={<Privacy />} />
                <Route path="terms" element={<Terms />} />
                <Route path="shop" element={<HardRedirectTo site="bakery" path="/shop" />} />
                <Route path="product/:slug" element={<LegacyProductHardRedirect />} />
                <Route path="cart" element={<HardRedirectTo site="bakery" path="/cart" />} />
                <Route
                  path="checkout"
                  element={<HardRedirectTo site="bakery" path="/checkout" />}
                />
                <Route path="businesses/big-dad-bakery-warri">
                  <Route index element={<HardRedirectTo site="bakery" path="/" />} />
                  <Route path="shop" element={<HardRedirectTo site="bakery" path="/shop" />} />
                  <Route path="shop/:slug" element={<LegacyProductHardRedirect />} />
                  <Route path="cart" element={<HardRedirectTo site="bakery" path="/cart" />} />
                  <Route
                    path="checkout"
                    element={<HardRedirectTo site="bakery" path="/checkout" />}
                  />
                  <Route
                    path="order-confirmation"
                    element={<HardRedirectTo site="bakery" path="/order-confirmation" />}
                  />
                  <Route
                    path="gallery"
                    element={<HardRedirectTo site="bakery" path="/gallery" />}
                  />
                  <Route
                    path="contact"
                    element={<HardRedirectTo site="bakery" path="/contact" />}
                  />
                </Route>
                <Route path="businesses/rice-wholesale-warri">
                  <Route index element={<HardRedirectTo site="rice" path="/" />} />
                  <Route
                    path="products"
                    element={<HardRedirectTo site="rice" path="/products" />}
                  />
                  <Route
                    path="request-quote"
                    element={<HardRedirectTo site="rice" path="/request-quote" />}
                  />
                  <Route
                    path="contact"
                    element={<HardRedirectTo site="rice" path="/contact" />}
                  />
                </Route>
                <Route path="businesses/:slug/contact" element={<BusinessContact />} />
                <Route path="businesses/:slug" element={<BusinessLandingRoute />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          )}
        </Suspense>
      </motion.div>
    </MotionConfig>
  )
}
