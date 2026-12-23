import { useMemo } from 'react'
import { Outlet } from 'react-router-dom'
import { useJsonLd } from '@/hooks/useJsonLd'
import { Footer } from '@/components/layout/Footer'
import { GroupHeader } from '@/components/layout/GroupHeader'
import { WhatsAppButton } from '@/components/layout/WhatsAppButton'
import { ToastViewport } from '@/components/ui/Toast'
import { organizationJsonLd } from '@/lib/jsonld'

export function GroupLayout() {
  const structured = useMemo(() => organizationJsonLd(), [])
  useJsonLd(structured)

  return (
    <div className="gl-group flex min-h-svh flex-col">
      <GroupHeader />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
      <ToastViewport />
    </div>
  )
}
