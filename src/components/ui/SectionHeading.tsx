import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { fadeUp, stagger, viewportOnce } from '@/lib/motion'

interface SectionHeadingProps {
  eyebrow?: string
  title: ReactNode
  description?: string
  align?: 'left' | 'center'
  action?: ReactNode
  light?: boolean
  tone?: 'default' | 'heritage'
  className?: string
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  action,
  light = false,
  tone = 'default',
  className,
}: SectionHeadingProps) {
  const heritage = tone === 'heritage'

  return (
    <div
      className={cn(
        'flex flex-col gap-6 md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
        className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center')}
      >
        {eyebrow && (
          <motion.p
            variants={fadeUp}
            className={cn(
              heritage ? (light ? 'eyebrow-gold-light' : 'eyebrow-gold') : 'eyebrow',
              light && !heritage && 'eyebrow-light',
            )}
          >
            {eyebrow}
          </motion.p>
        )}
        <motion.h2
          variants={fadeUp}
          className={cn(
            'mt-3 text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-[1.05] tracking-[-0.02em]',
            light ? 'text-white' : heritage ? 'text-charcoal' : 'text-ink',
          )}
        >
          {title}
        </motion.h2>
        {description && (
          <motion.p
            variants={fadeUp}
            className={cn(
              'mt-4 text-base leading-relaxed sm:text-lg',
              light ? 'text-white/60' : heritage ? 'text-charcoal/65' : 'text-ink/60',
            )}
          >
            {description}
          </motion.p>
        )}
      </motion.div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
