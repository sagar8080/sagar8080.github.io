'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { LayoutGroup, motion } from 'framer-motion'
import { CommandMenuButton } from '@/components/motion/CommandMenu'

const NAV = [
  { href: '/projects', label: 'Work' },
  { href: '/writing', label: 'Writing' },
  { href: '/#photographs', label: 'Photos' },
  { href: '/resume', label: 'Résumé' },
  { href: '/contact', label: 'Contact' },
]

export default function SiteNav() {
  const pathname = usePathname() || '/'
  const isHome = pathname === '/'
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)

  const isCurrent = (href: string) =>
    pathname === href ||
    pathname.startsWith(`${href}/`) ||
    (href === '/projects' && pathname.startsWith('/products/'))
  const current = NAV.find((item) => isCurrent(item.href))?.href ?? null
  const marked = hovered ?? current

  return (
    <header
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          event.currentTarget.querySelector<HTMLButtonElement>('.nav-toggle')?.focus()
        }
      }}
      className="folio-nav"
    >
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <div className="container folio-nav-inner">
        <Link href="/" onClick={() => setOpen(false)} aria-label="Sagar Das, home" className="folio-wordmark">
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
                href={isHome && href === '/projects' ? '#selected-work' : href}
                aria-current={pathname === href ? 'page' : undefined}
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
