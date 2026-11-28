import { lazy, Suspense } from 'react'
import { MotionConfig, motion } from 'framer-motion'
import { Route, Routes, useLocation, useParams } from 'react-router-dom'
import { BusinessLayout } from '@/components/layout/BusinessLayout'
import { GroupLayout } from '@/components/layout/GroupLayout'
import { Loader } from '@/components/layout/Loader'
import { ScrollManager } from '@/components/layout/ScrollManager'
import { getBusiness } from '@/data/businesses'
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
const Shop = lazy(() => import('@/pages/Shop'))
const ProductDetail = lazy(() => import('@/pages/ProductDetail'))
const Cart = lazy(() => import('@/pages/Cart'))
const Checkout = lazy(() => import('@/pages/Checkout'))

const BusinessLanding = lazy(() =>
  import('@/pages/BusinessLanding').then((module) => ({ default: module.BusinessLanding })),
)

function BusinessLandingRoute() {
  const { slug } = useParams()
  const business = getBusiness(slug)

  if (!business) return <NotFound />
  if (business.status === 'coming-soon') return <ComingSoon />
  return <BusinessLanding business={business} />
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
            <Route element={<GroupLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="values" element={<Values />} />
              <Route path="businesses" element={<BusinessesDirectory />} />
              <Route path="contact" element={<Contact />} />
              <Route path="privacy" element={<Privacy />} />
              <Route path="terms" element={<Terms />} />
              <Route path="shop" element={<Shop />} />
              <Route path="product/:slug" element={<ProductDetail />} />
              <Route path="cart" element={<Cart />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route element={<BusinessLayout />}>
              <Route path="businesses/:slug" element={<BusinessLandingRoute />} />
            </Route>
          </Routes>
        </Suspense>
      </motion.div>
    </MotionConfig>
  )
}
