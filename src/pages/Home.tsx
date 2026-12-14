import { group } from '@/data/group'
import { officePhotos } from '@/data/office'
import { useSeo } from '@/hooks/useSeo'
import { BusinessesGrid } from '@/sections/group/BusinessesGrid'
import { GroupHero } from '@/sections/group/GroupHero'
import { StatsStrip } from '@/sections/group/StatsStrip'

export default function Home() {
  useSeo({
    title: 'Gezeora Commercial Enterprises Nigeria — Bakery and rice sales in Warri',
    description: group.metaDescription,
  })

  const aboutPhoto = officePhotos[1] ?? officePhotos[0]

  return (
    <>
      <GroupHero />
      <StatsStrip />
      <BusinessesGrid />

      <section className="section-y bg-ivory" aria-labelledby="about-heading">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow-gold">About Gezeora</p>
            <h2
              id="about-heading"
              className="mt-4 text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-charcoal"
            >
              {group.name}
            </h2>
            <p className="mt-5 leading-relaxed text-charcoal/70">{group.description}</p>
            <p className="mt-4 font-display text-base font-semibold text-wine">
              {group.culture}
            </p>
          </div>

          {aboutPhoto && (
            <img
              src={aboutPhoto.src}
              srcSet={aboutPhoto.srcSet}
              sizes="(min-width: 1024px) 50vw, 100vw"
              width={aboutPhoto.width}
              height={aboutPhoto.height}
              alt={aboutPhoto.alt}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full rounded-[2rem] border border-gold/30 object-cover shadow-lifted"
            />
          )}
        </div>
      </section>
    </>
  )
}
