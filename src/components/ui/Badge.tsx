import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Tone = 'wine' | 'white' | 'ember' | 'gold'

const tones: Record<Tone, string> = {
  wine: 'bg-wine-50/90 text-wine-800 backdrop-blur-sm',
  white: 'bg-white/90 text-charcoal/70 backdrop-blur',
  ember: 'bg-flame text-white',
  gold: 'bg-gold-light/25 text-wine-800',
}

export function Badge({
  children,
  tone = 'wine',
  className,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em]',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
