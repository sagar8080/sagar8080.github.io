'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { LayoutGroup, motion } from 'framer-motion'
import { CommandMenuButton } from '@/components/motion/CommandMenu'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Products' },
  { href: '/projects', label: 'Projects' },
  { href: '/writing', label: 'Writing' },
  { href: '/#photographs', label: 'Photos' },
  { href: '/resume', label: 'Résumé' },
  { href: '/contact', label: 'Contact' },
]

export default function SiteNav() {
  const pathname = usePathname()?.replace(/\/$/, '') || '/'
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)

  const header = useRef<HTMLElement>(null)
  const [section, setSection] = useState<string | null>(null)

  useEffect(() => {
    if (pathname !== '/') return
    const sections = new Map([
      ['selected-work', '/products'],
      ['impact', '/resume'],
      ['notes-title', '/writing'],
      ['photographs', '/#photographs'],
    ])
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const id = entry.target.id || entry.target.getAttribute('aria-labelledby') || ''
        const link = sections.get(id)
        if (!link) continue
        setSection(current => entry.isIntersecting ? link : current === link ? null : current)
      }
    }, { rootMargin: '-32% 0px -67% 0px' })
    sections.forEach((_, id) => {
      const target = document.getElementById(id)?.closest('section')
      if (target) observer.observe(target)
    })
    return () => observer.disconnect()
  }, [pathname])

  useEffect(() => {
    if (!open) return
    header.current?.querySelector<HTMLAnchorElement>('nav a')?.focus()
    function dismiss(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  const active = pathname === '/' && section ? section : pathname
  const isCurrent = (href: string) => active === href || active.startsWith(`${href}/`)
  const current = NAV.find((item) => isCurrent(item.href))?.href ?? null
  const marked = hovered ?? current

  return (
    <header
      ref={header}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          event.currentTarget.querySelector<HTMLButtonElement>('.nav-toggle')?.focus()
        }
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      className="folio-nav"
    >
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <div className="container folio-nav-inner">
        <Link href="/" onClick={() => setOpen(false)} aria-label="Sagar Das, home" className="folio-wordmark">
          <Image src="/profile_picture.png" width={40} height={40} alt="" className="nav-portrait" />
          Sagar Das
        </Link>

        <nav
          aria-label="Primary"
          id="primary-navigation"
          className={`folio-nav-links ${open ? 'is-open' : ''}`}
          onMouseLeave={() => setHovered(null)}
        >
          <LayoutGroup id="nav">
            {NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={href === '/contact' ? 'nav-mobile-contact' : undefined}
                aria-current={active === href ? (pathname === href ? 'page' : 'location') : undefined}
                data-active={isCurrent(href) && pathname !== href ? '' : undefined}
                onClick={() => setOpen(false)}
                onMouseEnter={() => setHovered(href)}
                onFocus={() => setHovered(href)}
                onBlur={() => setHovered(null)}
              >
                {marked === href && (
                  <motion.span
                    layoutId="nav-pill"
                    className="nav-pill"
                    transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                  />
                )}
                <span className="nav-label">{label}</span>
              </Link>
            ))}
          </LayoutGroup>
        </nav>

        <div className="folio-nav-tools">
          <CommandMenuButton />
          <Link href="/contact" className="nav-contact" aria-current={pathname === '/contact' ? 'page' : undefined}>
            Contact <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="primary-navigation"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  )
}
