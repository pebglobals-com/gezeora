import { useMemo } from 'react'
import { Outlet } from 'react-router-dom'
import { useJsonLd } from '@/hooks/useJsonLd'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { WhatsAppButton } from '@/components/layout/WhatsAppButton'
import { ToastViewport } from '@/components/ui/Toast'
import { organizationJsonLd } from '@/lib/jsonld'

export function GroupLayout() {
  const structured = useMemo(() => organizationJsonLd(), [])
  useJsonLd(structured)

  return (
    <div className="gl-group flex min-h-svh flex-col">
      <Navbar />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
      <ToastViewport />
    </div>
  )
}
