import imageData from '@/data/image-data.json'

interface Variant {
  w: number
  h: number
  src: string
}

interface ImageRecord {
  width: number
  height: number
  variants: Variant[]
}

const images = imageData as Record<string, ImageRecord>

export function preloadImage(imageKey: string, targetWidth = 960) {
  const data = images[imageKey]
  if (!data || typeof window === 'undefined') return
  const variant =
    data.variants.find((item) => item.w >= targetWidth) ??
    data.variants[data.variants.length - 1]
  if (!variant) return
  const image = new window.Image()
  image.src = variant.src
}

interface SmartImageProps {
  imageKey: string
  alt: string
  className?: string
  sizes?: string
  priority?: boolean
}

export function SmartImage({
  imageKey,
  alt,
  className,
  sizes = '100vw',
  priority = false,
}: SmartImageProps) {
  const data = images[imageKey]
  if (!data) {
    if (import.meta.env.DEV) {
      console.warn(`SmartImage: missing image key "${imageKey}"`)
    }
    return null
  }

  const largest = data.variants[data.variants.length - 1]

  return (
    <img
      src={largest.src}
      srcSet={data.variants.map((variant) => `${variant.src} ${variant.w}w`).join(', ')}
      sizes={sizes}
      width={data.width}
      height={data.height}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding={priority ? 'sync' : 'async'}
      className={className}
    />
  )
}
