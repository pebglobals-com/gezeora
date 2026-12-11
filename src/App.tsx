import { lazy, Suspense } from 'react'
import { MotionConfig, motion } from 'framer-motion'
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { BusinessLayout } from '@/components/layout/BusinessLayout'
import { GroupLayout } from '@/components/layout/GroupLayout'
import { Loader } from '@/components/layout/Loader'
import { ScrollManager } from '@/components/layout/ScrollManager'
import { bakeryHref } from '@/data/bakery'
import { getBusiness } from '@/data/businesses'
import { riceBusiness } from '@/data/rice'
import { easeOut } from '@/lib/motion'

const Home = lazy(() => import('@/pages/Home'))
const About = lazy(() => import('@/pages/About'))
const Values = lazy(() => import('@/pages/Values'))
const BusinessesDirectory = lazy(() => import('@/pages/BusinessesDirectory'))
const ComingSoon = lazy(() => import('@/pages/ComingSoon'))
const Contact = lazy(() => import('@/pages/Contact'))
const Privacy = lazy(() => import('@/pages/Privacy'))
const Terms = lazy(() => import('@/pages/Terms'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const AdminOrders = lazy(() => import('@/pages/admin/AdminOrders'))
const RiceAdmin = lazy(() => import('@/pages/admin/RiceAdmin'))

const BakeryHome = lazy(() => import('@/pages/bakery/BakeryHome'))
const BakeryGallery = lazy(() => import('@/pages/bakery/Gallery'))
const BakeryContact = lazy(() => import('@/pages/bakery/BakeryContact'))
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
const RequestQuote = lazy(() =>
  import('@/pages/rice/RequestQuote').then((module) => ({ default: module.RequestQuote })),
)
const RiceContactPage = lazy(() =>
  import('@/pages/rice/RiceContact').then((module) => ({ default: module.RiceContact })),
)

const BusinessLanding = lazy(() =>
  import('@/pages/BusinessLanding').then((module) => ({ default: module.BusinessLanding })),
)
const BusinessContact = lazy(() => import('@/pages/BusinessContact'))

function BusinessLandingRoute() {
  const { slug } = useParams()
  const business = getBusiness(slug)

  if (!business) return <NotFound />
  if (business.status === 'coming-soon') return <ComingSoon />
  return <BusinessLanding business={business} />
}

function LegacyRedirect({ suffix }: { suffix: string }) {
  const { search } = useLocation()
  return <Navigate to={`${bakeryHref(suffix)}${search}`} replace />
}

function LegacyProductRedirect() {
  const { slug } = useParams()
  const { search } = useLocation()
  return <Navigate to={`${bakeryHref(`/shop/${slug ?? ''}`)}${search}`} replace />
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
          <Routes>
            <Route path="admin" element={<Navigate to="/admin/orders" replace />} />
            <Route path="admin/orders" element={<AdminOrders />} />
            <Route path="admin/rice" element={<RiceAdmin />} />

            <Route element={<GroupLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="values" element={<Values />} />
              <Route path="businesses" element={<BusinessesDirectory />} />
              <Route path="contact" element={<Contact />} />
              <Route path="privacy" element={<Privacy />} />
              <Route path="terms" element={<Terms />} />
              <Route path="shop" element={<LegacyRedirect suffix="/shop" />} />
              <Route path="product/:slug" element={<LegacyProductRedirect />} />
              <Route path="cart" element={<LegacyRedirect suffix="/cart" />} />
              <Route path="checkout" element={<LegacyRedirect suffix="/checkout" />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route element={<BusinessLayout />}>
              <Route path="businesses/big-dad-bakery-warri">
                <Route index element={<BakeryHome />} />
                <Route path="shop" element={<Shop />} />
                <Route path="shop/:slug" element={<ProductDetail />} />
                <Route path="cart" element={<Cart />} />
                <Route path="checkout" element={<Checkout />} />
                <Route path="order-confirmation" element={<OrderConfirmation />} />
                <Route path="gallery" element={<BakeryGallery />} />
                <Route path="contact" element={<BakeryContact />} />
              </Route>
              <Route path="businesses/rice-wholesale-warri">
                <Route index element={<RiceLanding business={riceBusiness} />} />
                <Route path="products" element={<RiceProducts business={riceBusiness} />} />
                <Route path="request-quote" element={<RequestQuote business={riceBusiness} />} />
                <Route path="contact" element={<RiceContactPage business={riceBusiness} />} />
              </Route>
              <Route path="businesses/:slug/contact" element={<BusinessContact />} />
              <Route path="businesses/:slug" element={<BusinessLandingRoute />} />
            </Route>
          </Routes>
        </Suspense>
      </motion.div>
    </MotionConfig>
  )
}
