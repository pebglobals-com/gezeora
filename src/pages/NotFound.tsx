import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { group } from '@/data/group'
import { useSeo } from '@/hooks/useSeo'
import { easeOut } from '@/lib/motion'
import { getSite } from '@/lib/site'

export default function NotFound() {
  const site = getSite()
  useSeo({
    title: `Page not found · ${group.name}`,
    description: 'The page you were looking for could not be found.',
  })

  return (
    <section
      className={
        site === 'bakery' || site === 'rice'
          ? 'relative overflow-hidden bg-ivory'
          : 'relative overflow-hidden bg-mist'
      }
    >
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl"
      />
      <div className="container-x relative flex min-h-[70svh] items-center justify-center py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: easeOut }}
          className="mx-auto max-w-xl text-center"
        >
          <p className="font-display text-[clamp(5rem,14vw,9rem)] font-semibold leading-none tracking-[-0.05em] text-accent/15">
            404
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking-[-0.03em] text-ink">
            We couldn&apos;t find that page.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink/60">
            The link may be broken, or the page may have moved. Let&apos;s get you back to
            Gezeora.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink
              to="/"
              variant={site === 'bakery' || site === 'rice' ? 'wine' : undefined}
              size="lg"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back to home
            </ButtonLink>
            {site === 'group' && (
              <ButtonLink to="/businesses" variant="secondary" size="lg">
                Our businesses
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
