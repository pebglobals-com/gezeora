import { useEffect } from 'react'

interface SeoOptions {
  title: string
  description: string
}

function setMeta(selector: string, attribute: string, key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function setCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }
  link.href = href
}

export function useSeo({ title, description }: SeoOptions) {
  useEffect(() => {
    // Canonical URL is always this host + path, so each subdomain points at
    // itself rather than at the group site.
    const canonical = `${window.location.origin}${window.location.pathname}`
    document.title = title
    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', title)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonical)
    setCanonical(canonical)
  }, [title, description])
}
