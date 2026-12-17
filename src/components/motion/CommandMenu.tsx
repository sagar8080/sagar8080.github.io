'use client'

// A command menu for the whole site: ⌘K, Ctrl+K or / opens it from anywhere.
// Pages, projects, essays and a few actions, filtered as you type. The active
// row is marked by one highlight that slides between rows (Motion's layoutId),
// and the panel enters and leaves through AnimatePresence.

import { AnimatePresence, motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { useMotionPreference } from '@/components/site/SiteBackdrop'

export type CommandPost = { slug: string; title: string; date: string }

type Command = {
  id: string
  group: 'Pages' | 'Products' | 'Projects' | 'Writing' | 'Actions'
  label: string
  hint?: string
  keywords?: string
  href?: string
  external?: boolean
  run?: () => void
}

const EMAIL = 'sagardas.work@gmail.com'

const PAGES: Command[] = [
  { id: 'home', group: 'Pages', label: 'Home', href: '/' },
  { id: 'products', group: 'Pages', label: 'Products', hint: 'Product portfolio', keywords: 'showcase apps', href: '/products' },
  { id: 'work', group: 'Pages', label: 'Projects', keywords: 'work', hint: 'Case studies and older projects', href: '/projects' },
  { id: 'writing', group: 'Pages', label: 'Writing', hint: 'All essays', href: '/writing' },
  { id: 'photos', group: 'Pages', label: 'Photos', hint: 'On the home page', href: '/#photographs' },
  { id: 'resume', group: 'Pages', label: 'Résumé', keywords: 'resume cv experience', href: '/resume' },
  { id: 'contact', group: 'Pages', label: 'Contact', href: '/contact' },
]

const PROJECTS: Command[] = [
  { id: 'kivi', group: 'Products', label: 'Kivi', hint: 'Hand data work to an agent', href: '/products/kivi' },
  { id: 'buntini', group: 'Products', label: 'Buntini', hint: 'A desktop cat for the Mac', href: '/products/buntini' },
  { id: 'stashed', group: 'Products', label: 'Stashed', hint: 'Personal finance for Mac', keywords: 'money spending savings budget walkthrough', href: '/products/stashed' },
  { id: 'atrium', group: 'Projects', label: 'Atrium', hint: 'Answers from company documents', href: '/projects/atrium' },
  { id: 'relay', group: 'Projects', label: 'Relay', hint: 'Code review for AI-written code', href: '/projects/relay' },
]

export default function CommandMenu({ posts }: { posts: CommandPost[] }) {
  const router = useRouter()
  const { paused, toggle } = useMotionPreference()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [copied, setCopied] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const listId = useId()

  const commands = useMemo<Command[]>(() => [
    ...PAGES,
    ...PROJECTS,
    ...posts.map((post) => ({
      id: `post-${post.slug}`,
      group: 'Writing' as const,
      label: post.title,
      hint: new Date(`${post.date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }),
      href: `/writing/${post.slug}`,
    })),
    { id: 'email', group: 'Actions', label: 'Email me', hint: EMAIL, href: `mailto:${EMAIL}`, external: true },
    {
      id: 'copy',
      group: 'Actions',
      label: copied ? 'Email address copied' : 'Copy email address',
      keywords: 'clipboard',
      run: () => {
        navigator.clipboard?.writeText(EMAIL).then(() => setCopied(true), () => {})
      },
    },
    { id: 'github', group: 'Actions', label: 'Open GitHub', hint: 'github.com/sagar8080', href: 'https://github.com/sagar8080', external: true },
    { id: 'linkedin', group: 'Actions', label: 'Open LinkedIn', hint: 'linkedin.com/in/sagardas08', href: 'https://linkedin.com/in/sagardas08', external: true },
    { id: 'motion', group: 'Actions', label: paused ? 'Play motion' : 'Pause motion', keywords: 'animation reduce', run: toggle },
  ], [posts, paused, toggle, copied])

  const results = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (!terms.length) return commands.filter((c) => c.group !== 'Writing').concat(commands.filter((c) => c.group === 'Writing').slice(0, 4))
    return commands.filter((c) => {
      const text = `${c.label} ${c.hint ?? ''} ${c.keywords ?? ''} ${c.group}`.toLowerCase()
      return terms.every((term) => text.includes(term))
    })
  }, [commands, query])

  const show = useCallback(() => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setQuery('')
    setActive(0)
    setCopied(false)
    setOpen(true)
  }, [])

  const close = useCallback(() => {
    setOpen(false)
    requestAnimationFrame(() => returnFocus.current?.focus({ preventScroll: true }))
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return
      const typing = event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable="true"]')
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (open) close()
        else show()
      } else if (event.key === '/' && !typing && !open) {
        event.preventDefault()
        show()
      }
    }
    const onOpen = () => show()
    window.addEventListener('keydown', onKey)
    window.addEventListener('command-menu:open', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('command-menu:open', onOpen)
    }
  }, [open, show, close])

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = 'hidden'
    input.current?.focus()
    return () => { root.style.overflow = overflow }
  }, [open])

  useEffect(() => { setActive(0) }, [query])

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  function choose(command: Command | undefined) {
    if (!command) return
    if (command.run) {
      command.run()
      if (command.id !== 'copy') close()
      return
    }
    close()
    if (!command.href) return
    if (command.external) window.open(command.href, command.href.startsWith('mailto:') ? '_self' : '_blank', 'noopener,noreferrer')
    else router.push(command.href)
  }

  let lastGroup = ''
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmdk-scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}
        >
          <motion.div
            className="cmdk"
            role="dialog"
            aria-modal="true"
            aria-label="Go to a page, project or essay"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') { event.preventDefault(); close() }
              else if (event.key === 'ArrowDown') { event.preventDefault(); setActive((i) => (i + 1) % Math.max(1, results.length)) }
              else if (event.key === 'ArrowUp') { event.preventDefault(); setActive((i) => (i - 1 + results.length) % Math.max(1, results.length)) }
              else if (event.key === 'Enter') { event.preventDefault(); choose(results[active]) }
              else if (event.key === 'Tab') event.preventDefault()
            }}
          >
            <div className="cmdk-field">
              <Search size={18} aria-hidden="true" />
              <input
                ref={input}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Go to a page, project or essay"
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={results[active] ? `${listId}-${results[active].id}` : undefined}
                aria-autocomplete="list"
                spellCheck={false}
              />
              <kbd className="cmdk-kbd">Esc</kbd>
            </div>
            <ul ref={list} id={listId} role="listbox" className="cmdk-list" aria-label="Results">
              {results.length === 0 && <li className="cmdk-empty" role="presentation">Nothing matches “{query.trim()}”.</li>}
              {results.map((command, index) => {
                const heading = command.group !== lastGroup ? command.group : null
                lastGroup = command.group
                return (
                  <li key={command.id} role="presentation">
                    {heading && <p className="cmdk-group" aria-hidden="true">{heading}</p>}
                    <div
                      id={`${listId}-${command.id}`}
                      role="option"
                      aria-selected={index === active}
                      data-index={index}
                      className="cmdk-option"
                      onMouseMove={() => { if (index !== active) setActive(index) }}
                      onClick={() => choose(command)}
                    >
                      {index === active && (
                        <motion.span layoutId="cmdk-active" className="cmdk-highlight" transition={{ type: 'spring', stiffness: 520, damping: 40 }} />
                      )}
                      <span className="cmdk-label">{command.label}</span>
                      {command.hint && <span className="cmdk-hint">{command.hint}</span>}
                    </div>
                  </li>
                )
              })}
            </ul>
            <p className="cmdk-foot" aria-hidden="true">
              <span><kbd className="cmdk-kbd">↑</kbd> <kbd className="cmdk-kbd">↓</kbd> to move</span>
              <span><kbd className="cmdk-kbd">Enter</kbd> to open</span>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** The nav's trigger. Opens the menu through a window event so it needs no shared state. */
// The footer's quiet way in: a text button that names the shortcut.
export function CommandMenuHint({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event('command-menu:open'))}
      aria-keyshortcuts="Meta+K Control+K /"
    >
      Search the site <kbd className="cmdk-kbd">⌘K</kbd>
    </button>
  )
}

export function CommandMenuButton({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      className={`cmdk-trigger ${className}`.trim()}
      onClick={() => window.dispatchEvent(new Event('command-menu:open'))}
      aria-label="Search the site"
      aria-keyshortcuts="Meta+K Control+K /"
    >
      <Search size={18} aria-hidden="true" />
      <kbd className="cmdk-kbd">⌘K</kbd>
    </button>
  )
}
