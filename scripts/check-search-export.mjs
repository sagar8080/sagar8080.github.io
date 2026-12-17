// Run after npm run build. Check what crawlers receive without running client JS.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import matter from 'gray-matter'

const origin = 'https://sagardas.info'
const read = file => readFileSync('out/' + file, 'utf8')
const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1])
assert(read('robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'))
assert(urls.includes(origin + '/'))
assert.equal(new Set(urls).size, urls.length)
const titles = new Set()
const images = new Set()

for (const url of urls) {
  const { pathname } = new URL(url)
  assert.equal(url, origin + pathname)
  assert(pathname.endsWith('/'))
  const html = read(pathname.slice(1) + 'index.html')
  assert.equal(html.match(/rel="canonical"/g)?.length, 1, url)
  assert(html.includes('rel="canonical" href="' + url + '"'), url)
  assert(html.includes('property="og:url" content="' + url + '"'), url)
  assert(!html.includes('content="noindex'), url)
  const title = html.match(/<title>(.+?)<\/title>/)?.[1]
  assert(title && !titles.has(title), url)
  titles.add(title)
  assert(html.includes('property="og:title" content="' + title + '"'), url)
  assert(/name="description" content="[^"]+"/.test(html), url)
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1]
  assert(image?.startsWith(origin + '/social/') && !images.has(image), url)
  assert(html.includes('name="twitter:image" content="' + image + '"'), url)
  images.add(image)
  const png = readFileSync('out' + new URL(image).pathname)
  assert.equal(png.toString('ascii', 1, 4), 'PNG')
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630])
  if (pathname === '/' || /^\/writing\/.+/.test(pathname)) {
    const json = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1])
    assert.equal(json['@type'], pathname === '/' ? 'ProfilePage' : 'BlogPosting')
    assert.equal((json.mainEntity || json.author).name, 'Sagar Das')
  }
}

const unlisted = ['products/pulseql', 'projects/pulseql', 'downloads/buntini']
for (const name of readdirSync('content/writing').filter(name => name.endsWith('.mdx'))) {
  const route = 'writing/' + name.slice(0, -4)
  const { data } = matter.read('content/writing/' + name)
  if (data.status === 'published') assert(urls.includes(origin + '/' + route + '/'), name)
  else unlisted.push(route)
}
for (const path of unlisted) {
  assert(!urls.includes(origin + '/' + path + '/'), path)
  assert(read(path + '/index.html').includes('content="noindex'), path)
}
console.log('Verified', urls.length, 'canonical pages,', images.size, 'social images and', unlisted.length, 'noindex pages.')
