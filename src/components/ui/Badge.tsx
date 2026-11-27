import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Tone = 'royal' | 'white' | 'ember' | 'aqua'

const tones: Record<Tone, string> = {
  royal: 'bg-royal-50/90 text-royal-800 backdrop-blur-sm',
  white: 'bg-white/90 text-ink/70 backdrop-blur',
  ember: 'bg-flame text-white',
  aqua: 'bg-aqua/15 text-royal-900',
}

export function Badge({
  children,
  tone = 'royal',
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
