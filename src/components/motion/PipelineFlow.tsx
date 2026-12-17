'use client'

// The demo is the work itself, drawn small. Events, documents and API
// calls come in at the top, each with its own packet shape. Validation runs
// three checks against the data contracts; about one record in seven fails one
// and is held in quarantine. The rest are cleaned, joined and embedded, and land
// as rows in a versioned lakehouse table, which commits in batches. The
// agent at the bottom answers a question about those rows by drawing a line to
// each row it used, in cobalt, and logs the answer. Press it
// to ask the next question.
//
// Motion, after motion.dev: one requestAnimationFrame loop moves the packets
// and lights the checks, citations draw in with pathLength, the dot grid lights
// under the pointer through springs (stiffness 200, damping 18). The loop
// pauses off screen, on a hidden tab and when the site's motion is paused.
// With reduced motion the demo shows six rows and cites three of them.

import { AnimatePresence, motion, useSpring } from 'framer-motion'
import { Check } from 'lucide-react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { useMotionPreference } from '@/components/site/SiteBackdrop'

// ── Geometry, in viewBox units. ─────────────────────────────────────────────
const TABLE_Y = 300
const MID = 250
const BUS_Y = 100
const HELD_Y = 156

type Kind = 0 | 1 | 2
const KIND_NAME = ['event', 'document', 'api'] as const

type Box = { label: string; sub?: string; x: number; y: number; w: number; h: number; tone: 'source' | 'stage' | 'held' | 'ref'; kind?: Kind }
const SOURCES: Box[] = [
  { label: 'Events', sub: 'Kafka stream', x: 0, y: 28, w: 144, h: 48, tone: 'source', kind: 0 },
  { label: 'Documents', sub: 'PDF and HTML', x: 178, y: 28, w: 144, h: 48, tone: 'source', kind: 1 },
  { label: 'APIs', sub: 'REST, webhooks', x: 356, y: 28, w: 144, h: 48, tone: 'source', kind: 2 },
]
const CONTRACTS: Box = { label: 'Contracts', sub: 'Rules per source', x: 0, y: 132, w: 128, h: 48, tone: 'ref' }
const VALIDATE: Box = { label: 'Validate', x: 160, y: 124, w: 180, h: 64, tone: 'stage' }
const QUARANTINE: Box = { label: 'Quarantine', x: 372, y: 132, w: 128, h: 48, tone: 'held' }
const TRANSFORM: Box = { label: 'Transform', sub: 'Clean, join, embed', x: 160, y: 216, w: 180, h: 48, tone: 'stage' }
// The boxes packets pass behind, in the order the loop checks them.
const HOT_BOXES = [...SOURCES, VALIDATE, QUARANTINE, TRANSFORM]

// Validation's three checks, left to right in the order a record meets them.
const CHECKS = [
  { label: 'Schema', x: 174, w: 52 },
  { label: 'PII', x: 232, w: 34 },
  { label: 'Dedupe', x: 272, w: 52 },
]
const CHIP = { y: VALIDATE.y + 36, h: 16 }

// Keep the row numbers, source and timestamp readable on phones. The agent,
// citation lines and viewBox follow the table when the rows grow taller.
const ROWS = 8
function layout(compact: boolean) {
  const HEAD_H = compact ? 32 : 20
  const ROW_H = compact ? 25 : 17
  const TABLE = { x: 40, y: TABLE_Y, w: 420, h: HEAD_H + ROW_H * ROWS + 4 }
  const rowY = (i: number) => TABLE.y + HEAD_H + i * ROW_H
  const COL = compact
    ? { id: 82, src: 108, srcText: 122, time: 264, payload: 0, vector: 386 }
    : { id: 68, src: 86, srcText: 96, time: 170, payload: 244, vector: 394 }
  const HEADINGS = [
    { label: '#', x: COL.id, end: true },
    { label: 'Source', x: COL.src - 4 },
    { label: 'Landed', x: COL.time },
    ...(compact ? [] : [{ label: 'Payload', x: COL.payload }]),
    { label: 'Vector', x: COL.vector - 2 },
  ]
  const bottom = TABLE.y + TABLE.h
  const AGENT = { x: 166, y: bottom + 46, w: 168, h: compact ? 64 : 44 }
  const RUN_LOG: Box = { label: 'Run log', x: 372, y: AGENT.y, w: 128, h: AGENT.h, tone: 'ref' }
  const QUERY = `M${MID} ${bottom} V${AGENT.y}`
  const LOG = `M${AGENT.x + AGENT.w} ${AGENT.y + AGENT.h / 2} H${RUN_LOG.x}`
  const VIEW = { x: -3, y: 24, w: 506, h: AGENT.y + AGENT.h - 18 }
  return { HEAD_H, ROW_H, TABLE, rowY, COL, HEADINGS, AGENT, RUN_LOG, QUERY, LOG, VIEW }
}
const wideLayout = layout(false)
const narrowLayout = layout(true)

// ── Routes: orthogonal wires with rounded corners, walked by distance. ──────
type Corner = readonly [x: number, y: number, radius?: number]
type Route = { d: string; pts: [number, number][]; cum: number[]; length: number; held: boolean }

function buildRoute(corners: Corner[], held = false): Route {
  const pts: [number, number][] = [[corners[0][0], corners[0][1]]]
  let d = `M${corners[0][0]} ${corners[0][1]}`
  for (let i = 1; i < corners.length; i++) {
    const [x, y, r = 0] = corners[i]
    const next = corners[i + 1]
    if (!next || !r) {
      d += ` L${x} ${y}`
      pts.push([x, y])
      continue
    }
    const [px, py] = corners[i - 1]
    const a: [number, number] = [x - Math.sign(x - px) * r, y - Math.sign(y - py) * r]
    const b: [number, number] = [x + Math.sign(next[0] - x) * r, y + Math.sign(next[1] - y) * r]
    d += ` L${a[0]} ${a[1]} Q${x} ${y} ${b[0]} ${b[1]}`
    pts.push(a)
    for (let s = 1; s <= 6; s++) {
      const t = s / 6
      const u = 1 - t
      pts.push([u * u * a[0] + 2 * u * t * x + t * t * b[0], u * u * a[1] + 2 * u * t * y + t * t * b[1]])
    }
  }
  const cum = [0]
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  return { d, pts, cum, length: cum[cum.length - 1], held }
}

function pointAt(route: Route, distance: number): [number, number] {
  const d = Math.min(route.length, Math.max(0, distance))
  let i = 1
  while (i < route.cum.length - 1 && route.cum[i] < d) i++
  const span = route.cum[i] - route.cum[i - 1] || 1
  const t = Math.min(1, Math.max(0, (d - route.cum[i - 1]) / span))
  const [ax, ay] = route.pts[i - 1]
  const [bx, by] = route.pts[i]
  return [ax + (bx - ax) * t, ay + (by - ay) * t]
}

// The wires as drawn: the bus joining the sources, the trunk down the middle,
// the hop to quarantine, the contracts feeding validation, the agent's line to
// the table and its line to the run log.
const BUS = buildRoute([[72, 76], [72, BUS_Y, 8], [428, BUS_Y, 8], [428, 76]]).d
const TRUNK = `M${MID} 76 V${TABLE_Y}`
const HELD = `M${VALIDATE.x + VALIDATE.w} ${HELD_Y} H${QUARANTINE.x}`
const REF = `M${CONTRACTS.x + CONTRACTS.w} ${HELD_Y} H${VALIDATE.x}`

// The paths packets ride: from each source to the table, or to quarantine.
// Route 2k carries kind k to the table; route 2k + 1 holds it.
const viaBus = (x: number): Corner[] => (x === MID ? [[MID, 52]] : [[x, 52], [x, BUS_Y, 8], [MID, BUS_Y, 8]])
const ROUTES: Route[] = [72, MID, 428].flatMap((x) => [
  buildRoute([...viaBus(x), [MID, TABLE_Y]]),
  buildRoute([...viaBus(x), [MID, HELD_Y, 6], [QUARANTINE.x + QUARANTINE.w / 2, HELD_Y]], true),
])

type Geometry = { x: number; y: number; tx: number; ty: number; opacity: number }
const TAIL = 16
const round = (n: number) => Math.round(n * 100) / 100

function packetGeometry(route: Route, d: number): Geometry {
  const [x, y] = pointAt(route, d)
  const [tx, ty] = pointAt(route, d - TAIL)
  return { x: round(x), y: round(y), tx: round(tx), ty: round(ty), opacity: round(Math.min(1, d / 14, (route.length - d) / 14)) }
}

function nearest(route: Route, x: number, y: number) {
  let best = 0
  let bestError = Infinity
  for (let d = 0; d <= route.length; d += 1) {
    const [px, py] = pointAt(route, d)
    const error = (px - x) ** 2 + (py - y) ** 2
    if (error < bestError) {
      bestError = error
      best = d
    }
  }
  return best
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ── Rows. ───────────────────────────────────────────────────────────────────
type Row = { kind: Kind; time: string; seed: number }

const clock = (at = Date.now()) => new Date(at).toLocaleTimeString('en-GB', { hour12: false })

// The payload and the embedding are drawn, not written: two bars and eight
// ticks, the same for a given row every time it is drawn.
function rowShape(seed: number) {
  const r = mulberry32(seed * 7919 + 13)
  return {
    w1: 56 + Math.round(r() * 40),
    w2: 14 + Math.round(r() * 22),
    ticks: Array.from({ length: 8 }, () => 3 + Math.round(r() * 8)),
  }
}

// ── The agent's questions. Each one picks rows by what is in them. ─────────
const list = (cells: number[]) => {
  const n = cells.map((c) => String(c + 1))
  return n.length === 1 ? n[0] : `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}`
}
const indexes = (rows: Row[], keep: (row: Row) => boolean) => rows.flatMap((row, i) => (keep(row) ? [i] : []))

type Answer = { cells: number[]; text: string }
const QUESTIONS = [
  { ask: 'First API calls?', kind: 2, first: true, empty: 'No API calls yet.' },
  { ask: 'Most recent documents?', kind: 1, empty: 'No documents yet.' },
  { ask: 'Which rows arrived last?', kind: null, empty: '' },
  { ask: 'Which events arrived first?', kind: 0, empty: 'No events yet.', first: true },
]

function answer(q: number, rows: Row[]): Answer {
  const { kind, first, empty } = QUESTIONS[q]
  const matches = indexes(rows, (row) => kind === null || row.kind === kind)
  const cells = first ? matches.slice(0, 3) : matches.slice(-3)
  const text = cells.length ? `${cells.length === 1 ? 'Row' : 'Rows'} ${list(cells)}.` : empty
  return { cells, text }
}

const PROMPT = 'Ask about this batch.'

type Citation = { key: number; q: number; cells: number[]; text: string; instant: boolean }

// Each citation climbs from the agent, along a lane, up a gutter left of the
// table and into its row. The topmost row takes the outermost gutter and the
// lowest lane, so no two lines cross.
function citePaths(cells: number[], { TABLE, rowY, AGENT, ROW_H }: ReturnType<typeof layout>) {
  const n = cells.length
  return cells.map((cell, j) => {
    const gutter = TABLE.x - 8 - (n - 1 - j) * 8
    const lane = AGENT.y - 12 - j * 10
    return `M${MID} ${AGENT.y} V${lane} H${gutter} V${rowY(cell) + ROW_H / 2} H${TABLE.x + 4}`
  })
}

// ── The still frame: four packets in flight, six rows in, three cited. ─────
const STILL_ROWS: Row[] = [
  { kind: 0, time: '09:41:02', seed: 1 },
  { kind: 2, time: '09:41:03', seed: 2 },
  { kind: 1, time: '09:41:03', seed: 3 },
  { kind: 2, time: '09:41:04', seed: 4 },
  { kind: 0, time: '09:41:05', seed: 5 },
  { kind: 2, time: '09:41:05', seed: 6 },
]
const STILL_PACKETS = (
  [
    [0, 160, BUS_Y],
    [2, MID, 204],
    [4, MID, 286],
    [3, 356, HELD_Y],
  ] as const
).map(([route, x, y]): { route: number; d: number } => ({ route, d: nearest(ROUTES[route], x, y) }))
const STILL_GEOMETRY = STILL_PACKETS.map((p) => packetGeometry(ROUTES[p.route], p.d))
const FIRST: Citation = { key: 0, q: 0, ...answer(0, STILL_ROWS), instant: true }
const START = { version: 3, records: 2 * ROWS + STILL_ROWS.length, held: 4, logged: 1 }

const POOL = 16
const SPEED = 150
const HOLD = 3000

function Glyph({ kind, x, y, className = 'flow-glyph' }: { kind: Kind; x: number; y: number; className?: string }) {
  if (kind === 0) return <circle cx={x} cy={y} r={3} className={className} />
  if (kind === 1) return <rect x={x - 2.75} y={y - 2.75} width={5.5} height={5.5} rx={1} className={className} />
  return <rect x={x - 2.5} y={y - 2.5} width={5} height={5} rx={0.5} transform={`rotate(45 ${x} ${y})`} className={className} />
}

function BoxNode({ box, sub, hotRef }: { box: Box; sub?: string; hotRef?: (el: SVGGElement | null) => void }) {
  const text = sub ?? box.sub
  const titleY = box.h === 64 ? 25 : 17
  return (
    <g ref={hotRef} className={`flow-node flow-node--${box.tone}`}>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={8} className="flow-node-box" />
      <text x={box.x + 14} y={box.y + titleY} className={`flow-node-title${text ? ' has-sub' : ''}`}>
        {box.label}
      </text>
      {text && (
        <text x={box.x + 14} y={box.y + 33} className="flow-node-sub flow-small">
          {text}
        </text>
      )}
      {box.kind !== undefined && <Glyph kind={box.kind} x={box.x + box.w - 16} y={box.y + 17} />}
    </g>
  )
}

function place(el: SVGGElement, g: Geometry) {
  el.setAttribute('opacity', String(g.opacity))
  const line = el.firstElementChild
  const head = el.lastElementChild
  line?.setAttribute('x1', String(g.tx))
  line?.setAttribute('y1', String(g.ty))
  line?.setAttribute('x2', String(g.x))
  line?.setAttribute('y2', String(g.y))
  head?.setAttribute('transform', `translate(${g.x} ${g.y})`)
}

export default function PipelineFlow({ showAgent }: { showAgent: boolean }) {
  const svg = useRef<SVGSVGElement>(null)
  const [compact, setCompact] = useState(false)
  const diagram = compact ? narrowLayout : wideLayout
  const { HEAD_H, ROW_H, TABLE, rowY, COL, HEADINGS, AGENT, RUN_LOG, QUERY, LOG, VIEW } = diagram
  const packetEls = useRef<(SVGGElement | null)[]>([])
  const boxEls = useRef<(SVGGElement | null)[]>([])
  const chipEls = useRef<(SVGGElement | null)[]>([])
  const refWire = useRef<SVGPathElement>(null)
  const live = useRef({ rows: STILL_ROWS, records: START.records, held: START.held, serial: STILL_ROWS.length, citing: true, key: 0, q: 1, stamped: false })
  const citeTimer = useRef(0)
  const lastRequest = useRef(0)
  const timers = useRef(new Set<number>())

  const { paused } = useMotionPreference()
  const reduced = usePrefersReducedMotion()
  const still = paused || reduced

  const [rows, setRows] = useState<Row[]>(STILL_ROWS)
  const [landed, setLanded] = useState(-1)
  const [version, setVersion] = useState(START.version)
  const [records, setRecords] = useState(START.records)
  const [held, setHeld] = useState(START.held)
  const [logged, setLogged] = useState(START.logged)
  const [running, setRunning] = useState(false)
  const [citation, setCitation] = useState<Citation | null>(FIRST)
  const [spoken, setSpoken] = useState('')

  // The dot grid lights under the pointer.
  const spotX = useSpring(MID, { stiffness: 200, damping: 18, mass: 1 })
  const spotY = useSpring(290, { stiffness: 200, damping: 18, mass: 1 })
  const spotOpacity = useSpring(0, { stiffness: 160, damping: 26 })

  const later = useCallback((fn: () => void, ms: number) => {
    const pending = timers.current
    const id = window.setTimeout(() => {
      pending.delete(id)
      fn()
    }, ms)
    pending.add(id)
  }, [])

  const endCitation = useCallback(() => {
    live.current.citing = false
    setCitation(null)
  }, [])

  const cite = useCallback(
    (byUser: boolean, question?: number) => {
      const s = live.current
      const q = question ?? s.q
      s.q = (q + 1) % QUESTIONS.length
      if (byUser) lastRequest.current = Date.now()
      const { cells, text } = answer(q, s.rows)
      s.key += 1
      const next: Citation = { key: s.key, q, cells, text, instant: still }
      if (byUser) setSpoken(`${QUESTIONS[q].ask} ${text}`)
      // The answer is logged once its lines are drawn.
      if (cells.length) {
        if (still) setLogged((n) => n + 1)
        else later(() => setLogged((n) => n + 1), 1300)
      }
      s.citing = true
      if (still) {
        setCitation(next)
        return
      }
      window.clearTimeout(citeTimer.current)
      setCitation(next)
      citeTimer.current = window.setTimeout(endCitation, cells.length ? HOLD : 1800)
    },
    [still, endCitation, later],
  )

  // Let a visitor finish reading their own answer before the next automatic query.
  useEffect(() => {
    if (!showAgent || still) return
    const timer = window.setTimeout(() => {
      if (Date.now() - lastRequest.current >= HOLD && !live.current.citing) cite(false, 2)
    }, 700)
    return () => window.clearTimeout(timer)
  }, [showAgent, still, cite])

  const arrive = useCallback(
    (kind: Kind) => {
      const s = live.current
      // Keep an answer tied to the rows on screen as new packets arrive.
      if (s.citing && (s.key > 0 || s.rows.length === ROWS)) return
      if (s.rows.length === ROWS) {
        setVersion((v) => v + 1)
        s.rows = []
      }
      s.serial += 1
      s.records += 1
      s.rows = [...s.rows, { kind, time: clock(), seed: s.serial }]
      setRows(s.rows)
      setRecords(s.records)
      setLanded(s.rows.length - 1)
      if (s.rows.length === ROWS && !s.citing) cite(false)
    },
    [cite],
  )

  const hold = useCallback(() => {
    live.current.held += 1
    setHeld(live.current.held)
  }, [])

  // Labels and hairlines keep their screen size whatever the figure's scale.
  useEffect(() => {
    const el = svg.current
    if (!el) return
    const fit = () => {
      const box = el.getBoundingClientRect()
      if (!box.width || !box.height) return
      setCompact(box.width < 395)
      const view = el.viewBox.baseVal
      const scale = Math.min(box.width / view.width, box.height / view.height)
      el.style.setProperty('--flow-k', (1 / scale).toFixed(3))
    }
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    fit()
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((id) => window.clearTimeout(id))
  }, [])

  // The loop.
  useEffect(() => {
    if (still) return
    const s = live.current
    // Whatever answer is showing stays up for one hold, then the loop takes over.
    if (s.citing) citeTimer.current = window.setTimeout(endCitation, HOLD)

    const packets = packetEls.current.map((el, i) => {
      const route = STILL_PACKETS[i]?.route ?? -1
      return { el, route, d: STILL_PACKETS[i]?.d ?? 0, check: 1, failed: false }
    })
    const hot = HOT_BOXES.map(() => 0)
    const chipOn = CHECKS.map(() => 0)
    const chipFail = CHECKS.map(() => 0)
    const rand = mulberry32(19)
    let last = performance.now()
    let spawnIn = 240
    let frame = 0
    let visible = true
    let started = false

    const spawn = () => {
      const p = packets.find((q) => q.route < 0 && q.el)
      if (!p || !p.el) return
      const kind = Math.floor(rand() * 3) as Kind
      p.route = kind * 2 + (rand() < 1 / 7 ? 1 : 0)
      p.d = 0
      // A held record fails a check it has reached: the schema or PII.
      p.check = rand() < 0.5 ? 0 : 1
      p.failed = false
      p.el.setAttribute('data-kind', String(kind))
    }

    const tick = (now: number) => {
      frame = 0
      if (!started) {
        started = true
        setRunning(true)
        // The still frame's rows take times from now, so the clock reads true.
        if (!s.stamped) {
          s.stamped = true
          const at = Date.now()
          s.rows = s.rows.map((row, i) => ({ ...row, time: clock(at - (s.rows.length - i) * 700) }))
          setRows(s.rows)
        }
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      spawnIn -= dt * 1000
      if (spawnIn <= 0) {
        spawn()
        spawnIn = 320 + rand() * 260
      }
      for (const p of packets) {
        if (p.route < 0 || !p.el) continue
        const route = ROUTES[p.route]
        p.d += SPEED * dt
        if (p.d >= route.length) {
          const kind = Math.floor(p.route / 2) as Kind
          p.route = -1
          p.el.setAttribute('opacity', '0')
          if (route.held) hold()
          else arrive(kind)
          continue
        }
        const g = packetGeometry(route, p.d)
        place(p.el, g)
        HOT_BOXES.forEach((b, i) => {
          if (g.x >= b.x && g.x <= b.x + b.w && g.y >= b.y && g.y <= b.y + b.h) hot[i] = now
        })
        // Inside Validate the checks light in turn; a held record marks the one it failed.
        if (Math.abs(g.x - MID) < 1 && g.y >= VALIDATE.y && g.y <= VALIDATE.y + VALIDATE.h) {
          chipOn[Math.min(2, Math.floor(((g.y - VALIDATE.y) / VALIDATE.h) * 3))] = now
        }
        if (route.held && !p.failed && g.x > MID + 12) {
          p.failed = true
          chipFail[p.check] = now
        }
      }
      boxEls.current.forEach((el, i) => {
        if (!el) return
        const on = now - hot[i] < 200
        if (on !== el.hasAttribute('data-hot')) el.toggleAttribute('data-hot', on)
      })
      chipEls.current.forEach((el, i) => {
        if (!el) return
        const on = now - chipOn[i] < 180
        const failed = now - chipFail[i] < 900
        if (on !== el.hasAttribute('data-on')) el.toggleAttribute('data-on', on)
        if (failed !== el.hasAttribute('data-failed')) el.toggleAttribute('data-failed', failed)
      })
      const checking = now - hot[HOT_BOXES.indexOf(VALIDATE)] < 200
      if (refWire.current && checking !== refWire.current.hasAttribute('data-hot')) refWire.current.toggleAttribute('data-hot', checking)
      if (visible && !document.hidden) frame = requestAnimationFrame(tick)
    }

    const wake = () => {
      if (frame || !visible || document.hidden) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      wake()
    })
    if (svg.current) io.observe(svg.current)
    document.addEventListener('visibilitychange', wake)
    wake()

    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      document.removeEventListener('visibilitychange', wake)
      window.clearTimeout(citeTimer.current)
      setRunning(false)
    }
  }, [still, arrive, hold, endCitation])

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (still || event.pointerType !== 'mouse') return
    const matrix = svg.current?.getScreenCTM()
    if (!matrix) return
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    spotX.set(p.x)
    spotY.set(p.y)
    spotOpacity.set(1)
  }

  const onKeyDown = (event: KeyboardEvent<SVGGElement>, question?: number) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    cite(true, question)
  }

  const shown = citation
  const paths = shown ? citePaths(shown.cells, diagram) : []
  const answering = !!shown && shown.cells.length > 0
  const ghosts = Math.min(2, version - 1)

  return (
    <figure className="flow" aria-label="Interactive data pipeline">
      <div className="flow-diagram">
        <svg
          ref={svg}
          className="flow-svg"
          viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
          role="group"
          aria-labelledby="flow-title"
          aria-describedby="flow-description"
          onPointerMove={onPointerMove}
          onPointerLeave={() => spotOpacity.set(0)}
        >
          <title id="flow-title">Data pipeline</title>
          <desc id="flow-description">
            Events from a Kafka stream, PDF and HTML documents, and REST API data pass
            schema, PII and duplicate checks set by data contracts, and about one record in seven fails a check and is
            held in quarantine for review. The rest are cleaned, joined and embedded, then written as rows to a
            versioned lakehouse table that commits a new version every {ROWS} rows. An AI agent answers questions about the
            table, shows which rows it used, and records each answer in a run log.
          </desc>
          <defs>
            <pattern id="flow-dots" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="8" cy="8" r="1" className="flow-dot" />
            </pattern>
            <pattern id="flow-dots-lit" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="8" cy="8" r="1.2" className="flow-dot-lit" />
            </pattern>
            <radialGradient id="flow-spot-fill">
              <stop offset="0" className="flow-stop" />
              <stop offset="1" className="flow-stop flow-stop--clear" />
            </radialGradient>
            <radialGradient id="flow-edge-fill" cx="50%" cy="46%" r="62%">
              <stop offset="0.55" className="flow-stop" />
              <stop offset="1" className="flow-stop flow-stop--clear" />
            </radialGradient>
            <mask id="flow-spot" maskUnits="userSpaceOnUse" x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h}>
              <motion.circle cx={spotX} cy={spotY} r={120} fill="url(#flow-spot-fill)" style={{ opacity: spotOpacity }} />
            </mask>
            <mask id="flow-edge" maskUnits="userSpaceOnUse" x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h}>
              <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill="url(#flow-edge-fill)" />
            </mask>
          </defs>

          <g mask="url(#flow-edge)" aria-hidden="true">
            <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill="url(#flow-dots)" />
            <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill="url(#flow-dots-lit)" mask="url(#flow-spot)" />
          </g>

          <g aria-hidden="true">
            <path d={BUS} className="flow-wire" />
            <path d={TRUNK} className="flow-wire" />
            <path d={HELD} className="flow-wire flow-wire--held" />
            <path ref={refWire} d={REF} className="flow-wire flow-wire--ref" />
            <path d={QUERY} className="flow-wire" />
            <path d={LOG} className="flow-wire" />
          </g>

          <g className="flow-trails" aria-hidden="true">
            {SOURCES.map((source, i) => (
              <path key={source.label} d={ROUTES[i * 2].d} pathLength={100} />
            ))}
          </g>

          {/* Remounted when motion stops or starts, so the still frame is always drawn fresh. */}
          <g key={still ? 'still' : 'live'} aria-hidden="true">
            {Array.from({ length: POOL }, (_, i) => {
              const g = STILL_GEOMETRY[i]
              const kind = STILL_PACKETS[i] ? Math.floor(STILL_PACKETS[i].route / 2) : 0
              return (
                <g
                  key={i}
                  ref={(el) => {
                    packetEls.current[i] = el
                  }}
                  className="flow-packet"
                  data-kind={kind}
                  opacity={g ? g.opacity : 0}
                >
                  <line x1={g?.tx ?? 0} y1={g?.ty ?? 0} x2={g?.x ?? 0} y2={g?.y ?? 0} />
                  <g transform={`translate(${g?.x ?? 0} ${g?.y ?? 0})`}>
                    <Glyph kind={0} x={0} y={0} className="flow-k0" />
                    <Glyph kind={1} x={0} y={0} className="flow-k1" />
                    <Glyph kind={2} x={0} y={0} className="flow-k2" />
                  </g>
                </g>
              )
            })}
            {HOT_BOXES.map((box, i) =>
              box === VALIDATE ? (
                <g
                  key={box.label}
                  ref={(el) => {
                    boxEls.current[i] = el
                  }}
                  className="flow-node flow-node--stage"
                >
                  <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={8} className="flow-node-box" />
                  <text x={box.x + 14} y={box.y + 18} className="flow-node-title flow-node-title--checks">
                    {box.label}
                  </text>
                  {CHECKS.map((c, ci) => (
                    <g
                      key={c.label}
                      ref={(el) => {
                        chipEls.current[ci] = el
                      }}
                      className="flow-chip"
                    >
                      <rect x={c.x} y={CHIP.y} width={c.w} height={CHIP.h} rx={3} />
                      <text x={c.x + c.w / 2} y={CHIP.y + CHIP.h / 2} className="flow-small">
                        {c.label}
                      </text>
                    </g>
                  ))}
                </g>
              ) : (
                <BoxNode
                  key={box.label}
                  box={box}
                  sub={box === QUARANTINE ? `${held} held` : undefined}
                  hotRef={(el) => {
                    boxEls.current[i] = el
                  }}
                />
              ),
            )}
          </g>
          <g aria-hidden="true">
            <BoxNode box={CONTRACTS} />
          </g>

          {SOURCES.map(({ kind, x, y, w, h, label }) => {
            const q = QUESTIONS.findIndex(item => item.kind === kind)
            return (
              <g key={label} className="flow-source" role="button" tabIndex={0}
                aria-label={`Trace ${label === "APIs" ? label : label.toLowerCase()}`} onKeyDown={event => onKeyDown(event, q)}
                onClick={() => cite(true, q)}>
                <title>{QUESTIONS[q].ask}</title>
                <rect x={x} y={y} width={w} height={h} rx={8} />
              </g>
            )
          })}
          <g className="flow-table" aria-hidden="true">
            <text x={TABLE.x} y={TABLE.y - 12} className="flow-table-label flow-small">
              Lakehouse · v{version}
            </text>
            <text x={TABLE.x + TABLE.w} y={TABLE.y - 12} className="flow-status flow-small" data-live={running && !still ? '' : undefined}>
              {records} records landed
            </text>
            {/* Earlier versions, stacked behind the current one. */}
            {Array.from({ length: ghosts }, (_, g) => ghosts - g).map((g) => (
              <rect key={g} x={TABLE.x + g * 6} y={TABLE.y + g * 4} width={TABLE.w} height={TABLE.h} rx={4} className="flow-table-ghost" />
            ))}
            <rect x={TABLE.x} y={TABLE.y} width={TABLE.w} height={TABLE.h} rx={4} className="flow-table-frame" />
            <g className="flow-table-head">
              {HEADINGS.map((h) => (
                <text key={h.label} x={h.x} y={TABLE.y + HEAD_H / 2 + 1} className="flow-small" textAnchor={h.end ? 'end' : undefined}>
                  {h.label}
                </text>
              ))}
            </g>
            <path
              className="flow-table-rules"
              d={Array.from({ length: ROWS }, (_, i) => `M${TABLE.x + 4} ${rowY(i)} H${TABLE.x + TABLE.w - 4}`).join(' ')}
            />
            {Array.from({ length: ROWS }, (_, i) => {
              const row = rows[i]
              const cited = shown ? shown.cells.indexOf(i) : -1
              const y = rowY(i)
              const cy = y + ROW_H / 2
              const shape = row ? rowShape(row.seed) : null
              const delay = cited >= 0 && shown && !shown.instant ? ({ '--cite-delay': `${0.55 + cited * 0.14}s` } as CSSProperties) : undefined
              return (
                <g
                  key={i}
                  className="flow-row"
                  data-filled={row ? '' : undefined}
                  data-landed={!still && row && i === landed ? '' : undefined}
                  data-cited={cited >= 0 ? '' : undefined}
                  style={delay}
                >
                  <rect x={TABLE.x + 4} y={y + 1} width={TABLE.w - 8} height={ROW_H - 2} rx={2} className="flow-row-bg" />
                  {row && shape && (
                    <>
                      <text x={COL.id} y={cy} textAnchor="end" className="flow-row-text flow-row-id flow-small">
                        {i + 1}
                      </text>
                      <Glyph kind={row.kind} x={COL.src} y={cy} className="flow-glyph flow-row-glyph" />
                      <text x={COL.srcText} y={cy} className="flow-row-text flow-small">
                        {KIND_NAME[row.kind]}
                      </text>
                      <text x={COL.time} y={cy} className="flow-row-text flow-row-time flow-small">
                        {row.time}
                      </text>
                      {!compact && <>
                        <rect x={COL.payload} y={cy - 2} width={shape.w1} height={4} rx={2} className="flow-row-bar" />
                        <rect x={COL.payload + shape.w1 + 6} y={cy - 2} width={shape.w2} height={4} rx={2} className="flow-row-bar" />
                      </>}
                      <path
                        className="flow-row-vector"
                        d={shape.ticks.map((h, t) => `M${COL.vector + t * 7} ${cy - h / 2} v${h}`).join(' ')}
                      />
                    </>
                  )}
                </g>
              )
            })}
          </g>

          <AnimatePresence>
            {shown && answering && (
              <motion.g key={shown.key} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: still ? 0 : 0.3 } }} aria-hidden="true">
                {paths.map((d, i) => (
                  <motion.path
                    key={d}
                    d={d}
                    className="flow-cite"
                    initial={shown.instant ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.7, delay: i * 0.14, ease: [0.16, 1, 0.3, 1] }}
                  />
                ))}
                {/* The answer travels to the run log once it is drawn. */}
                {!shown.instant && (
                  <motion.circle
                    cy={AGENT.y + AGENT.h / 2}
                    r={3}
                    className="flow-log-dot"
                    initial={{ cx: AGENT.x + AGENT.w, opacity: 0 }}
                    animate={{ cx: RUN_LOG.x, opacity: [0, 1, 1, 0] }}
                    transition={{ delay: 1, duration: 0.35, ease: 'easeInOut' }}
                  />
                )}
              </motion.g>
            )}
          </AnimatePresence>

          <g aria-hidden="true">
            <BoxNode box={RUN_LOG} sub={`${logged} ${logged === 1 ? 'answer' : 'answers'}`} />
          </g>

          <motion.g className="flow-agent" role="button" tabIndex={0} aria-label="Ask the agent" onClick={() => cite(true)} onKeyDown={event => onKeyDown(event)} whileTap={{ scale: 0.97 }}>
            <rect x={AGENT.x - 10} y={AGENT.y - 9} width={AGENT.w + 20} height={AGENT.h + 14} className="flow-agent-hit" />
            <rect x={AGENT.x - 5} y={AGENT.y - 5} width={AGENT.w + 10} height={AGENT.h + 10} rx={7} className="flow-agent-ring" />
            <rect x={AGENT.x} y={AGENT.y} width={AGENT.w} height={AGENT.h} rx={8} className="flow-node-box" />
            <text x={AGENT.x + AGENT.w / 2} y={AGENT.y + AGENT.h / 2} className="flow-agent-label">
              Ask the agent
            </text>
          </motion.g>
        </svg>
      </div>

      <figcaption className="flow-caption">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={shown ? `answer-${shown.key}` : 'prompt'}
            className="flow-caption-body"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: still ? 0 : 0.18 }}
          >
            {shown ? (
              <>
                <span className="flow-caption-q">{QUESTIONS[shown.q].ask}</span>
                <span className="flow-caption-a" data-answer={answering ? '' : undefined}>
                  {answering && <Check className="flow-caption-mark" size={16} strokeWidth={2} aria-hidden="true" />}
                  {shown.text}
                </span>
              </>
            ) : (
              <span className="flow-caption-q">{PROMPT}</span>
            )}
          </motion.span>
        </AnimatePresence>
      </figcaption>
      <p className="sr-only" aria-live="polite">
        {spoken}
      </p>
    </figure>
  )
}
