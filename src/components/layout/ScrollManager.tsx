import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth'

    if (hash) {
      const tryScroll = () => {
        const element = document.getElementById(hash.slice(1))
        if (!element) return false
        const header = document.querySelector<HTMLElement>('header')
        const offset = header?.getBoundingClientRect().height ?? 80
        const top = element.getBoundingClientRect().top + window.scrollY - offset
        window.scrollTo({ top, behavior })
        return true
      }
      if (!tryScroll()) {
        const timer = window.setTimeout(tryScroll, 420)
        return () => window.clearTimeout(timer)
      }
      return
    }

    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  return null
}
