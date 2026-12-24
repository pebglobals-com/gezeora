import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Button } from '@/components/ui/Button'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { ORDER_REGIONS, type OrderRegion } from '@/data/regions'
import { cn } from '@/lib/utils'

interface RegionDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: (region: OrderRegion) => void
  initialSelectedId?: string | null
}

export function RegionDialog({ open, onClose, onConfirm, initialSelectedId }: RegionDialogProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  useFocusTrap(open, panelRef, onClose)

  useEffect(() => {
    if (open) setSelectedId(initialSelectedId ?? null)
  }, [open, initialSelectedId])

  const selected = ORDER_REGIONS.find((region) => region.id === selectedId) ?? null

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[120] flex items-end justify-center bg-wine-900/60 p-4 backdrop-blur-sm sm:items-center"
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="region-dialog-title"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-md rounded-[2rem] bg-ivory p-6 shadow-lifted sm:p-8"
          >
            <h2
              id="region-dialog-title"
              className="font-display text-2xl font-semibold tracking-tight text-wine-900"
            >
              Select your region
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-charcoal/65">
              Choose your region, then submit to send your order on WhatsApp.
            </p>

            <fieldset className="mt-6">
              <legend className="sr-only">Region</legend>
              <div className="space-y-3">
                {ORDER_REGIONS.map((region) => {
                  const isSelected = selectedId === region.id
                  return (
                    <label
                      key={region.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-colors',
                        isSelected
                          ? 'border-wine bg-wine/[0.05]'
                          : 'border-charcoal/15 bg-white hover:border-wine/40',
                      )}
                    >
                      <input
                        type="radio"
                        name="order-region"
                        value={region.id}
                        checked={isSelected}
                        onChange={() => setSelectedId(region.id)}
                        className="size-4 shrink-0 accent-wine"
                      />
                      <span className="text-sm font-semibold text-charcoal">{region.label}</span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <div className="mt-6 flex items-center justify-between gap-3">
              <Button type="button" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="wine"
                disabled={!selected}
                onClick={() => {
                  if (selected) onConfirm(selected)
                }}
              >
                Submit
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
