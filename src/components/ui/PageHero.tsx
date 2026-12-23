import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Breadcrumbs, type Crumb } from '@/components/layout/Breadcrumbs'
import { easeOut } from '@/lib/motion'
import { cn } from '@/lib/utils'

interface PageHeroProps {
  eyebrow: string
  title: ReactNode
  description?: string
  crumbs?: Crumb[]
  children?: ReactNode
  tone?: 'default' | 'heritage'
  omitHomeCrumb?: boolean
}

export function PageHero({
  eyebrow,
  title,
  description,
  crumbs,
  children,
  tone = 'default',
  omitHomeCrumb = false,
}: PageHeroProps) {
  const heritage = tone === 'heritage'
  return (
    <section
      className={cn(
        'relative overflow-hidden border-b',
        heritage
          ? 'border-gold/30 bg-ivory'
          : 'border-ink/5 bg-gradient-to-b from-white via-mist to-mist',
      )}
    >
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute -right-32 -top-32 size-[30rem] rounded-full',
          heritage ? 'bg-wine/[0.06] blur-3xl' : 'bg-accent/[0.08] blur-3xl',
        )}
      />
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute -bottom-40 -left-24 size-[24rem] rounded-full',
          heritage ? 'bg-gold/15 blur-3xl' : 'bg-aqua/10 blur-3xl',
        )}
      />
      <div className="container-x relative py-12 sm:py-16 lg:py-20">
        {crumbs && <Breadcrumbs items={crumbs} omitHome={omitHomeCrumb} />}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: easeOut }}
          className="mt-8 max-w-3xl"
        >
          <p className={heritage ? 'eyebrow-gold' : 'eyebrow'}>{eyebrow}</p>
          <h1
            className={cn(
              'mt-4 text-[clamp(2.4rem,5vw,4.2rem)] font-semibold leading-[1.02] tracking-[-0.04em]',
              heritage ? 'text-wine-900' : 'text-ink',
            )}
          >
            {title}
          </h1>
          {description && (
            <p
              className={cn(
                'mt-5 max-w-2xl text-base leading-relaxed sm:text-lg',
                heritage ? 'text-charcoal/70' : 'text-ink/60',
              )}
            >
              {description}
            </p>
          )}
          {children}
        </motion.div>
      </div>
    </section>
  )
}
