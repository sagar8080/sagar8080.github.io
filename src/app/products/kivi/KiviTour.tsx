'use client'

import { useRef, useState } from 'react'

const chapters = [
  { start: 0, title: 'Pipeline', detail: 'From 3,475,226 NYC taxi records to 31 daily pickup totals.' },
  { start: 8, title: 'Analytics', detail: 'Ask a question about orders, chart regions and test a metric.' },
  { start: 18, title: 'Quality', detail: 'Trace a repeated region to the rule that caught it.' },
  { start: 21.5, title: 'ML & AI', detail: 'Inspect predictions in SQL and test a document assistant.' },
  { start: 32, title: 'Cloud', detail: 'Generate Terraform for Google Cloud and check the run history.' },
]

export default function KiviTour() {
  const video = useRef<HTMLVideoElement>(null)
  const [active, setActive] = useState(0)

  function playChapter(start: number) {
    const player = video.current
    if (!player) return
    player.currentTime = start
    // Native controls remain available when the browser restricts playback.
    void player.play().catch(() => player.focus())
  }

  return (
    <figure id="demo" className="kivi-tour rise-load">
      <video ref={video} controls playsInline preload="metadata" width={1920} height={1080}
        src="/kivi/brag.mp4" poster="/kivi/brag.jpg" aria-label="Kivi desktop tour, 41 seconds"
        onTimeUpdate={event => {
          const time = event.currentTarget.currentTime
          setActive(chapters.reduce((current, chapter, i) => time >= chapter.start ? i : current, 0))
        }}>
        <track kind="captions" srcLang="en" label="English" src="/kivi/tour.vtt" />
        <a href="/kivi/brag.mp4">Watch the Kivi desktop tour</a>
      </video>
      <div role="group" aria-label="Play a chapter" className="kivi-chapters">
        {chapters.map(({ title, start }, index) => (
          <button key={title} type="button" aria-current={active === index ? 'true' : undefined}
            aria-label={`Play ${title} from ${start} seconds`} onClick={() => playChapter(start)}>
            {title}
          </button>
        ))}
      </div>
      <figcaption><span>0:41</span> {chapters[active].detail}</figcaption>
    </figure>
  )
}
