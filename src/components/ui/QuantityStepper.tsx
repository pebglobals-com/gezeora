import { useEffect, useRef, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface QuantityStepperProps {
  value: number
  onChange: (quantity: number) => void
  /** Product/line name used in aria labels, e.g. "Decrease quantity of Big Dad Bread". */
  label: string
  size?: 'sm' | 'md' | 'lg'
}

/**
 * Plus/minus quantity control with a typable field.
 * Whole numbers only (minimum 1); the field may be empty while typing
 * and restores the last valid number on blur. No client-side maximum
 * is applied (server-side limits still exist — see report).
 */
export function QuantityStepper({ value, onChange, label, size = 'md' }: QuantityStepperProps) {
  const [text, setText] = useState(String(value))
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (document.activeElement !== inputRef.current) {
      setText(String(value))
    }
  }, [value])

  const commit = () => {
    const parsed = Number.parseInt(text, 10)
    if (!Number.isFinite(parsed) || parsed < 1) {
      setText(String(value))
      return
    }
    setText(String(parsed))
    if (parsed !== value) onChange(parsed)
  }

  const decreaseLabel = `Decrease quantity of ${label}`
  const increaseLabel = `Increase quantity of ${label}`

  if (size === 'sm') {
    return (
      <span className="inline-flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(value - 1)}
          disabled={value <= 1}
          aria-label={decreaseLabel}
          className="grid size-8 shrink-0 place-items-center rounded-full border border-charcoal/15 text-charcoal/60 transition-colors hover:text-charcoal disabled:opacity-40 disabled:hover:text-charcoal/60"
        >
          <Minus className="size-3.5" aria-hidden />
        </button>
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          aria-label={`Quantity of ${label}`}
          value={text}
          onChange={(event) => setText(event.target.value.replace(/[^0-9]/g, ''))}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              commit()
              event.currentTarget.blur()
            }
          }}
          className="h-8 w-11 rounded-lg border border-charcoal/15 bg-white text-center text-sm font-semibold text-charcoal outline-none focus:border-wine focus:ring-2 focus:ring-wine/15"
        />
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          aria-label={increaseLabel}
          className="grid size-8 shrink-0 place-items-center rounded-full border border-charcoal/15 text-charcoal/60 transition-colors hover:text-charcoal"
        >
          <Plus className="size-3.5" aria-hidden />
        </button>
      </span>
    )
  }

  const isLarge = size === 'lg'
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full border border-charcoal/15 bg-white',
        isLarge && 'h-14',
      )}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label={decreaseLabel}
        className={cn(
          'grid place-items-center rounded-full text-charcoal/60 transition-colors hover:text-charcoal disabled:opacity-40 disabled:hover:text-charcoal/60',
          isLarge ? 'h-14 w-12' : 'size-9',
        )}
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        aria-label={`Quantity of ${label}`}
        value={text}
        onChange={(event) => setText(event.target.value.replace(/[^0-9]/g, ''))}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            commit()
            event.currentTarget.blur()
          }
        }}
        className={cn(
          'bg-transparent text-center font-semibold text-charcoal outline-none focus:ring-2 focus:ring-inset focus:ring-wine/30',
          isLarge ? 'h-14 w-14 text-base' : 'w-8 text-sm',
        )}
      />
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        aria-label={increaseLabel}
        className={cn(
          'grid place-items-center rounded-full text-charcoal/60 transition-colors hover:text-charcoal',
          isLarge ? 'h-14 w-12' : 'size-9',
        )}
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </span>
  )
}
