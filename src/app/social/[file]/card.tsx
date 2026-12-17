import { readFile } from 'node:fs/promises'

const ink = '#101b35'
const blue = '#234edb'

// These files are embedded at export time. Social crawlers only request the PNG.
async function icon(path: string) {
  const asset = path.endsWith('/buntini/') ? 'buntini/icon.svg' : path.endsWith('/stashed/') ? 'stashed/icon.png' : null
  if (!asset) return null
  const file = await readFile(process.cwd() + '/public/' + asset)
  const mime = asset.endsWith('.svg') ? 'svg+xml' : 'png'
  return 'data:image/' + mime + ';base64,' + file.toString('base64')
}

export async function card({ path, title }: { path: string; title: string }) {
  const src = await icon(path)
  const heading = path === '/' ? 'Data pipelines, AI agents and apps' : title.replace(/ \| (Sagar Das|Apps by Sagar Das)$/, '').replace(' | ', ' · ')
  const section = path === '/' ? 'Portfolio' : path.split('/')[1]
  return (
    <div style={{ display: 'flex', flexDirection: 'column', background: '#f5f7fb', width: '100%', height: '100%', padding: '60px 76px', color: ink }}>
      <div style={{ display: 'flex', alignItems: 'center', fontSize: 34 }}>
        <svg width={54} height={54} viewBox="0 0 36 36">
          <path fill={blue} d="M1 10 18 1l17 9-17 9zM1 18l5-2.65L18 21.7l12-6.35L35 18l-17 9zM1 26l5-2.65L18 29.7l12-6.35L35 26l-17 9z"/>
        </svg>
        <div style={{ marginLeft: 18 }}>Sagar Das</div>
        <div style={{ marginLeft: 'auto', color: blue, fontSize: 28 }}>{section[0].toUpperCase() + section.slice(1)}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
        <div style={{ display: 'flex', width: src ? 805 : 1048, fontWeight: 700, fontSize: heading.length > 60 ? 64 : 78, lineHeight: 1.1, letterSpacing: '-3px' }}>{heading}</div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src && <img alt="" width={230} height={230} src={src} />}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '3px solid #c7d0df', paddingTop: 28, fontSize: 29 }}>
        <span>Senior Data Engineer</span>
        <span style={{ color: blue }}>sagardas.info</span>
      </div>
    </div>
  )
}
