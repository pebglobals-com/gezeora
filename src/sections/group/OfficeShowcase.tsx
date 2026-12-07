import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DesignedVisual } from '@/components/ui/DesignedVisual'
import { businessHref, getBusiness, type Business } from '@/data/businesses'
import { getBusinessPhotos, type VisualAsset } from '@/data/images'
import { easeOut } from '@/lib/motion'
import { cn } from '@/lib/utils'

const officeSlugs = ['big-dad-bakery-warri', 'rice-wholesale-warri'] as const
const ROTATE_MS = 6000

interface Office {
  business: Business
  photos: VisualAsset[]
}

const offices: Office[] = officeSlugs
  .map((slug) => getBusiness(slug))
  .filter((business): business is Business => Boolean(business))
  .map((business) => ({
    business,
    photos: getBusinessPhotos(business.images.folder),
  }))

function OfficeTile({ office }: { office: Office }) {
  const { business, photos } = office
  const reduceMotion = useReducedMotion() ?? false
  const [photoIndex, setPhotoIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = photos.length
  const safeIndex = count > 0 ? photoIndex % count : 0
  const photo = count > 0 ? photos[safeIndex] : null

  useEffect(() => {
    if (reduceMotion || paused || count < 2) return
    const timer = window.setInterval(() => {
      if (document.hidden) return
      setPhotoIndex((value) => (value + 1) % count)
    }, ROTATE_MS)
    return () => window.clearInterval(timer)
  }, [count, paused, reduceMotion])

  useEffect(() => {
    if (count < 2) return
    const next = photos[(safeIndex + 1) % count]
    if (!next) return
    const image = new window.Image()
    image.src = next.src
  }, [count, photos, safeIndex])

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: easeOut, delay: 0.25 }}
      className="relative min-h-[15rem] overflow-hidden rounded-[1.75rem] border border-white/80 bg-white shadow-lifted sm:min-h-[30rem] lg:min-h-[34rem]"
    >
      <Link
        to={businessHref(business)}
        aria-label={`Visit ${business.name}`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className="group block size-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        <div className="relative size-full overflow-hidden bg-ink">
          <AnimatePresence initial={false}>
            {photo ? (
              <motion.img
                key={photo.src}
                src={photo.src}
                alt={`${business.name} office photo ${safeIndex + 1}${
                  count > 1 ? ` of ${count}` : ''
                }`}
                initial={{ opacity: 0, scale: reduceMotion ? 1 : 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.8, ease: easeOut }}
                loading="eager"
                decoding="async"
                className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            ) : (
              <DesignedVisual
                business={business}
                showPhoto={false}
                label={null}
                className="absolute inset-0 size-full"
              />
            )}
          </AnimatePresence>

          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent"
          />

          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-4 sm:p-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink backdrop-blur">
              <MapPin className="size-3 text-accent" aria-hidden />
              Warri
            </span>

            {count > 1 && (
              <span
                className="flex items-center gap-1 rounded-full bg-ink/35 p-1.5 backdrop-blur"
                aria-hidden
              >
                {photos.map((item, dot) => (
                  <span
                    key={item.src}
                    className={cn(
                      'h-1.5 rounded-full transition-all duration-300',
                      dot === safeIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/45',
                    )}
                  />
                ))}
              </span>
            )}
          </div>

          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/65">
              {business.category}
            </p>
            <div className="mt-1 flex items-end justify-between gap-3">
              <p className="font-display text-xl font-semibold leading-tight text-white sm:text-2xl">
                {business.shortName}
              </p>
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

export function OfficeShowcase() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.15fr_0.85fr]">
      {offices.map((office) => (
        <OfficeTile key={office.business.slug} office={office} />
      ))}
    </div>
  )
}
