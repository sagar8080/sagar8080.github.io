// Reads colour tokens from :root for canvas, WebGL and Mermaid, which cannot use CSS variables.
// Each token is painted once on a 1px canvas so any CSS colour (oklch included) comes back as sRGB.

let probe: CanvasRenderingContext2D | null = null

function getProbe() {
  if (!probe) probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  return probe
}

export function tokenValue(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

/** The token as 0–255 sRGB channels. */
export function tokenRgb(name: string): [number, number, number] {
  const ctx = getProbe()
  if (!ctx) return [0, 0, 0]
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = tokenValue(name) || 'transparent'
  ctx.fillRect(0, 0, 1, 1)
  const data = ctx.getImageData(0, 0, 1, 1).data
  return [data[0], data[1], data[2]]
}

/** The token as an rgb() string, for libraries that parse only hex or rgb. */
export function tokenRgbString(name: string) {
  const [r, g, b] = tokenRgb(name)
  return `rgb(${r}, ${g}, ${b})`
}

/** The token as 0–1 linear-light channels, for shaders. */
export function tokenLinear(name: string): [number, number, number] {
  return tokenRgb(name).map((c) => Math.pow(c / 255, 2.2)) as [number, number, number]
}
