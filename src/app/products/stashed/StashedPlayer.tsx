'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { stashed } from '@/lib/products'

const films = [
  { label: 'Trailer', duration: '0:25', src: '/stashed/brag.mp4', href: stashed.trailerHref },
  { label: 'Walkthrough', duration: '1:19', src: '/stashed/walkthrough.mp4', href: stashed.walkthroughHref },
]

export default function StashedPlayer() {
  return (
    <section id="video" className="stashed-player rise-load" aria-label="Stashed videos">
      <Suspense fallback={<Player />}>
        <PlayerFromUrl />
      </Suspense>
    </section>
  )
}

function PlayerFromUrl() {
  const params = useSearchParams()
  return <Player selected={params.get('video') === 'walkthrough' ? 1 : 0} />
}

function Player({ selected }: { selected?: number }) {
  const film = films[selected ?? 0]
  return (
    <>
      <video key={film.src} controls playsInline preload="none" width={1920} height={1080}
        aria-label={`Stashed ${film.label}`} src={film.src} poster="/stashed/brag.jpg" />
      <div className="stashed-films">
        {films.map(item => (
          <Link key={item.src} href={selected === undefined ? item.src : item.href} prefetch={false}
            aria-current={item === film ? 'true' : undefined} replace scroll={false}>
            {item.label} <span>{item.duration}</span>
          </Link>
        ))}
      </div>
    </>
  )
}
