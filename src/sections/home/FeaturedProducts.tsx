import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ProductCard } from '@/components/product/ProductCard'
import { bakeryHref } from '@/data/bakery'
import { featuredProducts } from '@/data/products'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

export function FeaturedProducts() {
  return (
    <section className="section-y bg-white">
      <div className="container-x">
        <SectionHeading
          eyebrow="Featured"
          title={
            <>
              Bakery favourites,{' '}
              <span className="text-gradient">ready for your table.</span>
            </>
          }
          description="A closer look at the Big Dad, D-Boss, Gezeora and 12 Hours breads we bake in Warri."
          action={
            <ButtonLink to={bakeryHref('/shop')} variant="secondary">
              View all products
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          }
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {featuredProducts.map((product) => (
            <motion.div key={product.id} variants={fadeUp} className="h-full">
              <ProductCard product={product} />
            </motion.div>
          ))}
        </motion.div>

        <p className="mt-6 text-center text-xs text-ink/40">
          Pack sizes and pricing are confirmed when you order.
        </p>
      </div>
    </section>
  )
}
