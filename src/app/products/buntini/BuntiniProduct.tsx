'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimate, useInView } from 'framer-motion'
import { Check, Heart, Pause, Play } from 'lucide-react'
import Cat, { palettes, type CatAccessory, type CatCoat } from '@/components/buntini/Cat'
import SplitText from '@/components/motion/SplitText'
import Reveal from '@/components/motion/Reveal'
import { useMotionPreference } from '@/components/site/SiteBackdrop'
import { usePrefersReducedMotion } from '@/components/motion/usePrefersReducedMotion'
import { buntini, buntiniHomeLook } from '@/lib/buntini'
import './buntini.css'

// The swatches take their colours from the cat's own palette, so a swatch is the coat it picks.
const coats: { id: CatCoat; name: string }[] = [
  { id: 'white', name: 'Snowbell' },
  { id: 'gray', name: 'Silver' },
  { id: 'tuxedo', name: 'Tuxedo' },
  { id: 'calico', name: 'Calico' },
]
const swatch = (coat: CatCoat) => {
  const p = palettes[coat]
  return p.patchA && p.patchB
    ? `linear-gradient(135deg, ${p.base} 35%, ${p.patchA} 35% 65%, ${p.patchB} 65%)`
    : p.base
}
const accessories: { id: CatAccessory; name: string }[] = [
  { id: 'bell', name: 'Bell' }, { id: 'bow', name: 'Bow' },
  { id: 'flowers', name: 'Flowers' }, { id: 'none', name: 'Just me' },
]
const purrs = ['Prrr. An excellent use of your time.', 'More of that, please.', 'Officially your desk buddy.']

const scenes = [
  { label: 'Timer', prompt: 'Set a timer for 25 minutes.', answer: 'Done. Your timer is set for 25 minutes.', detail: 'Focus timer', value: '25:00', footer: 'Timers keep running even if you restart the app.' },
  { label: 'Summary', prompt: 'Give me the gist of this page.', answer: 'Here’s the short version: start small, take a proper break, and leave yourself a clear next step.', detail: 'Page summary', value: 'From the tab you have open', footer: 'Buntini can only read the page if you allow it.' },
  { label: 'Reminder', prompt: 'Remind me to water the plants tomorrow at 9.', answer: 'Sure. Want me to add this reminder?', detail: 'Water the plants', value: 'Tomorrow, 9:00 AM', footer: 'You check the details before the reminder is created.' },
]
const brains = [
  { name: 'Apple Intelligence', tag: 'On your Mac', title: 'Everything stays on your Mac', body: 'Works on a supported Mac with macOS 26 and Apple Intelligence turned on. The model runs on the device.', note: 'Needs macOS 26 with Apple Intelligence turned on.' },
  { name: 'Local models', tag: 'On your Mac', title: 'A local model on your own hardware', body: 'Run a Qwen or Gemma model through MLX. Buntini suggests one that fits your Mac’s chip and memory and walks you through setup.', note: 'You’ll need to set up a model, and what runs depends on your hardware.' },
  { name: 'Cloud models', tag: 'Cloud', title: 'A cloud model you already use', body: 'Use Anthropic, OpenAI or Gemini with your own API key and a spending cap, or sign in with your ChatGPT plan. Sharing local data with the model is off until you turn it on.', note: 'You’ll need a provider account or an API key.' },
]
const privacy = [
  'Conversations and memories stay on your Mac.',
  'Keys stay in the macOS Keychain.',
  'Cloud models only see local context if you turn that on.',
  'You allow apps one at a time, and you check reminders, events, notes and drafts before they’re created.',
  'No analytics or telemetry.',
]

const spring = { type: 'spring', stiffness: 460, damping: 36 } as const
const ease = [0.16, 1, 0.3, 1] as const

function FocusTimer({ running }: { running: boolean }) {
  const [left, setLeft] = useState(25 * 60)
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 25 * 60)), 1000)
    return () => window.clearInterval(timer)
  }, [running])
  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')
  return (
    <strong className="bun-timer-face num">
      <span aria-hidden="true">{mm}:{ss}</span>
      <span className="visually-hidden">25:00</span>
    </strong>
  )
}

export default function BuntiniProduct() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const [coat, setCoat] = useState<CatCoat>('white')
  const [accessory, setAccessory] = useState<CatAccessory>('bell')
  const [pets, setPets] = useState(0)
  const [hearts, setHearts] = useState<number[]>([])
  const [still, setStill] = useState(false)
  const [scene, setScene] = useState(0)
  const [approved, setApproved] = useState(false)
  const [brain, setBrain] = useState(0)
  const { paused } = useMotionPreference()
  // Hydration-safe: the stage's class and its pause button are built from this.
  const reduced = usePrefersReducedMotion()
  const [catScope, animateCat] = useAnimate()
  const conversation = useRef<HTMLDivElement>(null)
  const conversationVisible = useInView(conversation, { amount: 0.4 })
  const selectedScene = scenes[scene]
  const quiet = paused || reduced || still

  function pet() {
    setPets((count) => count + 1)
    if (quiet) return
    animateCat(catScope.current, { y: [0, -14, 0], rotate: [0, -4, 0] }, { duration: 0.55, ease })
    const heart = performance.now()
    setHearts((list) => [...list.slice(-4), heart])
    window.setTimeout(() => setHearts((list) => list.filter((h) => h !== heart)), 1300)
  }

  const speech = pets === 0 ? 'Oh, hi. I saved you a little space.' : purrs[(pets - 1) % purrs.length]

  return (
    <div className={`buntini ${quiet ? 'buntini-still' : ''}`}>
      <section className="bun-hero" aria-labelledby="bun-title">
        <div className="container bun-hero-grid">
          <div className="bun-intro">
            <nav className="product-crumb" aria-label="Breadcrumb">
              <Link href="/products">Products</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Buntini</span>
            </nav>
            <SplitText as="h1" id="bun-title" trigger="load">A cat that lives on your Mac.</SplitText>
            <div className="bun-intro-rest rise-load">
              <p className="lead">It hangs out on your desktop, chats when you click it, and helps with timers, reminders and summaries.</p>
              <div className="bun-actions">
                <a className="btn" href={buntini.downloadUrl}>Get Buntini for Mac</a>
                <a className="btn btn--line" href="#walkthrough">Watch the 30-second video</a>
              </div>
              <p className="bun-requirements">{buntini.requirements}. Open source.</p>
            </div>
          </div>

          <div id="playground" className="bun-playground ticks rise-load">
            <div className="bun-stage-top">
              <span>Pet it, or change its look</span>
              <button
                type="button"
                className="bun-icon-button"
                onClick={() => setStill(!still)}
                disabled={paused || !!reduced}
                aria-pressed={quiet}
                aria-label={paused || reduced ? 'Character animation paused' : still ? 'Resume character animation' : 'Pause character animation'}
              >
                {quiet ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
              </button>
            </div>

            <div className="bun-stage">
              <div className="bun-speech-slot" aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={speech}
                    className="bun-speech"
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease }}
                  >
                    {speech}
                  </motion.p>
                </AnimatePresence>
              </div>

              <button className="bun-cat-button" type="button" onClick={pet} aria-label="Pet Buntini">
                <span className="bun-hearts" aria-hidden="true">
                  <AnimatePresence>
                    {hearts.map((heart, index) => (
                      <motion.span
                        key={heart}
                        className="bun-heart"
                        initial={{ opacity: 0, y: 0, x: 0, scale: 0.5 }}
                        animate={{ opacity: [0, 1, 0], y: -90, x: (index % 2 ? 1 : -1) * (14 + (index % 3) * 10), scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.2, ease: 'easeOut' }}
                      >
                        <Heart size={16} fill="currentColor" />
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </span>
                <motion.span ref={catScope} className="bun-cat-art" whileHover={quiet ? undefined : { rotate: -2 }} whileTap={quiet ? undefined : { scale: 0.95 }}>
                  <Cat id={`hero${id}`} alive={false} look={{ coat, accessory, eyes: 'green', motion: 'calm', accent: buntiniHomeLook.accent }} />
                </motion.span>
                <span className="bun-pet-hint">{pets ? 'A happy little purr. Pet again?' : 'Go on, give me a pet.'}</span>
              </button>
            </div>

            <div className="bun-customize">
              <fieldset>
                <legend>Pick a coat</legend>
                <div className="bun-swatches">
                  {coats.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      title={item.name}
                      aria-label={`${item.name} coat`}
                      aria-pressed={coat === item.id}
                      onClick={() => setCoat(item.id)}
                      style={{ background: swatch(item.id) }}
                    >
                      {coat === item.id && <motion.span layoutId="bun-coat-ring" className="bun-coat-ring" transition={spring} />}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>Accessory</legend>
                <div className="bun-segments">
                  {accessories.map((item) => (
                    <button type="button" key={item.id} aria-pressed={accessory === item.id} onClick={() => setAccessory(item.id)}>
                      {accessory === item.id && <motion.span layoutId="bun-accessory-pill" className="bun-segment-pill" transition={spring} />}
                      <span className="bun-label">{item.name}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          </div>
        </div>

        <div className="container">
          <ul className="bun-values" aria-label="Buntini at a glance">
            <li>An animated cat you can customize</li>
            <li>Conversations stay on your Mac</li>
            <li>Works with the AI model you pick</li>
          </ul>
        </div>
      </section>

      <section id="everyday" className="bun-section" aria-labelledby="everyday-title">
        <div className="container bun-split">
          <div className="bun-section-intro">
            <SplitText id="everyday-title">What it helps with</SplitText>
            <p>Ask it to play a song, sum up a page or remind you about something. It works with the apps already on your Mac.</p>
            <div className="bun-scene-tabs" role="group" aria-label="Example conversations">
              {scenes.map((item, index) => (
                <button type="button" key={item.label} aria-pressed={scene === index} onClick={() => { setScene(index); setApproved(false) }}>
                  {scene === index && <motion.span layoutId="bun-scene-mark" className="bun-scene-mark" transition={spring} />}
                  <span className="bun-label">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div ref={conversation} className="bun-conversation ticks">
            <div className="bun-conversation-bar">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/buntini/icon.svg" alt="" width="28" height="28" />
              <strong>Buntini</strong>
              <span>Demo</span>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={scene}
                className="bun-messages"
                initial="hidden"
                animate="shown"
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.22 } } }}
              >
                {[
                  <p key="ask" className="bun-user-message">{selectedScene.prompt}</p>,
                  <div key="reply" className="bun-reply">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/buntini/icon.svg" alt="" width="24" height="24" />
                    <p>{selectedScene.answer}</p>
                  </div>,
                  <div key="result" className="bun-result">
                    <span>{selectedScene.detail}</span>
                    {scene === 0 ? <FocusTimer running={conversationVisible && !paused} /> : <strong>{selectedScene.value}</strong>}
                    {scene === 2 && (
                      <button type="button" className="btn btn--line btn--sm" onClick={() => setApproved(!approved)}>
                        {approved ? <><Check size={14} aria-hidden /> Approved, undo</> : 'Try the approval step'}
                      </button>
                    )}
                  </div>,
                  <p key="note" className="bun-preview-note">{selectedScene.footer}</p>,
                ].map((child) => (
                  <motion.div
                    key={child.key}
                    variants={{ hidden: { opacity: 0, y: 10 }, shown: { opacity: 1, y: 0, transition: { duration: 0.4, ease } } }}
                  >
                    {child}
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
            <p className="bun-demo-caption">Example conversations. This demo doesn’t touch your apps or run any AI.</p>
          </div>
        </div>
      </section>

      <section id="walkthrough" className="bun-section" aria-labelledby="walkthrough-title">
        <div className="container">
          <div className="bun-head">
            <SplitText id="walkthrough-title">A 30-second walkthrough</SplitText>
            <p>The real app, running on a Mac.</p>
          </div>
          <Reveal className="bun-film ticks">
            <video controls playsInline preload="metadata" width="3840" height="2160" aria-labelledby="walkthrough-title">
              <source src="/buntini/walkthrough.webm" type="video/webm" />
              Your browser can’t play this video. <a href="/buntini/walkthrough.webm">Download it</a> to watch.
            </video>
          </Reveal>
        </div>
      </section>

      <section className="bun-section" aria-labelledby="brain-title">
        <div className="container bun-split">
          <div className="bun-section-intro">
            <SplitText id="brain-title">Pick the AI model</SplitText>
            <p>Run it on your Mac or use a cloud model. You can switch any time, and the cat stays the same.</p>
          </div>
          <div className="bun-brain-picker ticks">
            <div className="bun-segments bun-brain-tabs" role="group" aria-label="AI model options">
              {brains.map((item, index) => (
                <button type="button" key={item.name} aria-pressed={brain === index} onClick={() => setBrain(index)}>
                  {brain === index && <motion.span layoutId="bun-brain-pill" className="bun-segment-pill" transition={spring} />}
                  <span className="bun-label">{item.name}</span>
                </button>
              ))}
            </div>
            <div className="bun-brain-detail" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={brain}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.3, ease }}
                >
                  <span className="pill">{brains[brain].tag}</span>
                  <h3>{brains[brain].title}</h3>
                  <p>{brains[brain].body}</p>
                  <p className="bun-brain-note">{brains[brain].note}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      <section className="bun-section" aria-labelledby="privacy-title">
        <div className="container bun-split bun-privacy">
          <div className="bun-section-intro">
            <SplitText id="privacy-title">Privacy</SplitText>
            <a href={buntini.privacyUrl} className="btn--text-inline" target="_blank" rel="noopener noreferrer">
              Read the privacy policy<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </div>
          <Reveal as="ul" className="bun-privacy-list" stagger>
            {privacy.map((line) => <li key={line} data-reveal-item>{line}</li>)}
          </Reveal>
        </div>
      </section>

      <section id="download" className="bun-section bun-download" aria-labelledby="download-title">
        <div className="container bun-split">
          <div className="bun-section-intro">
            <SplitText id="download-title">Download Buntini</SplitText>
            <p>Open source, with a signed and notarized installer.</p>
            <a className="btn" href={buntini.downloadUrl}>Download for macOS</a>
            <p className="bun-download-meta">{buntini.requirements}, as a .dmg installer.</p>
          </div>
          <div className="bun-install">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/buntini/icon.svg" alt="Buntini app icon" width="72" height="72" />
            <Reveal as="ol" stagger>
              <li data-reveal-item><strong>Download and open</strong><span>Open the macOS disk image.</span></li>
              <li data-reveal-item><strong>Move it to Applications</strong><span>Drag Buntini into your Applications folder.</span></li>
              <li data-reveal-item><strong>Open it</strong><span>Open Buntini and follow the short setup.</span></li>
            </Reveal>
            <p className="bun-install-note">Apple Intelligence needs macOS 26. Local and cloud models each have their own setup.</p>
          </div>
        </div>

        <div className="container">
          <ul className="bun-bottom-links">
            <li><Link className="btn--text-inline" href="/projects/buntini">Read the case study</Link></li>
            <li><a className="btn--text-inline" href={buntini.repository} target="_blank" rel="noopener noreferrer">Source on GitHub<span className="visually-hidden"> (opens in a new tab)</span></a></li>
            <li><a className="btn--text-inline" href={buntini.releasesUrl} target="_blank" rel="noopener noreferrer">Release notes<span className="visually-hidden"> (opens in a new tab)</span></a></li>
            <li className="bun-signoff">Made by Sagar Das, who likes cats.</li>
          </ul>
        </div>
      </section>
    </div>
  )
}
