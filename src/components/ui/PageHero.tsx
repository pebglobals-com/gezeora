import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Breadcrumbs, type Crumb } from '@/components/layout/Breadcrumbs'
import { easeOut } from '@/lib/motion'

interface PageHeroProps {
  eyebrow: string
  title: ReactNode
  description?: string
  crumbs?: Crumb[]
  children?: ReactNode
}

export function PageHero({ eyebrow, title, description, crumbs, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-ink/5 bg-gradient-to-b from-white via-mist to-mist">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 size-[30rem] rounded-full bg-accent/[0.08] blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-24 size-[24rem] rounded-full bg-aqua/10 blur-3xl" />
      <div className="container-x relative py-12 sm:py-16 lg:py-20">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: easeOut }}
          className="mt-8 max-w-3xl"
        >
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-4 text-[clamp(2.4rem,5vw,4.2rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-ink">
            {title}
          </h1>
          {description && (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink/60 sm:text-lg">
              {description}
            </p>
          )}
          {children}
        </motion.div>
      </div>
    </section>
  )
}
