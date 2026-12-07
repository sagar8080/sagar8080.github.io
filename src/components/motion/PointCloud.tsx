'use client'

// The hero's light: one of the owner's photographs read as a point cloud.
// Each sampled pixel becomes a point; darker structure and sharper edges stand
// further forward, so the bridge's steel comes out of the sky. Points only, no
// lines, no glow: coloured by height from --point-lo to --point-hi, a sweep
// passes every seven seconds and lifts what it touches toward white, and the
// tower the label points at is marked in the lime signal.
//
// Motion, after motion.dev: the pointer tilts the scene through physics springs
// (stiffness 200, damping 18, mass 1) and the hero's scroll progress fades it.
// It pauses off screen, on a hidden tab and when the site's motion is paused;
// under reduced motion it draws one still frame. Without scripting or WebGL the
// photograph itself is shown.

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { tokenRgb } from '@/lib/tokens'
import { useMotionPreference } from '@/components/site/SiteBackdrop'

const VERTEX = `
attribute vec3 a_pos;
attribute float a_found;
uniform float u_yaw;
uniform float u_pitch;
uniform float u_aspect;
uniform float u_scale;
uniform float u_sweep;
uniform float u_size;
uniform float u_imgAspect;
uniform vec3 u_lo;
uniform vec3 u_mid;
uniform vec3 u_hi;
uniform vec3 u_found;
varying vec3 v_color;
varying float v_alpha;
void main() {
  vec3 p = vec3(a_pos.xy, (a_pos.z - 0.35) * 0.62);
  float cy = cos(u_yaw); float sy = sin(u_yaw);
  p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
  float cp = cos(u_pitch); float sp = sin(u_pitch);
  p = vec3(p.x, cp * p.y - sp * p.z, sp * p.y + cp * p.z);
  float dist = 2.4 - p.z;
  vec2 proj = p.xy * (2.4 / dist);
  gl_Position = vec4(proj.x * u_scale / u_aspect, proj.y * u_scale, 0.0, 1.0);
  gl_PointSize = u_size * (2.4 / dist);
  float h = a_pos.z;
  vec3 c = h < 0.5 ? mix(u_lo, u_mid, h * 2.0) : mix(u_mid, u_hi, (h - 0.5) * 2.0);
  float band = exp(-pow((a_pos.y - u_sweep) * 16.0, 2.0));
  c = mix(c, u_hi, band * 0.9);
  c = mix(c, u_found, a_found);
  v_color = c;
  vec2 q = vec2(a_pos.x / (0.5 * u_imgAspect), a_pos.y / 0.5);
  float fade = smoothstep(1.12, 0.62, length(q * vec2(0.92, 1.0)));
  v_alpha = (0.12 + 0.88 * h * h + band * 0.5 + a_found) * fade;
}
`

const FRAGMENT = `
precision mediump float;
varying vec3 v_color;
varying float v_alpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = dot(c, c);
  if (d > 0.25) discard;
  gl_FragColor = vec4(v_color, clamp(v_alpha, 0.0, 1.0) * smoothstep(0.25, 0.12, d));
}
`

// Where the label points: the cap of the near tower, as a fraction of the photograph.
const ANCHOR = { x: 0.37, y: 0.14, r: 0.045 }
const SAMPLE_W = 168

type Cloud = { positions: Float32Array; found: Float32Array; count: number; aspect: number; anchor: [number, number, number] }

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildCloud(image: HTMLImageElement): Cloud {
  const aspect = image.naturalWidth / image.naturalHeight
  const w = SAMPLE_W
  const h = Math.round(w / aspect)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(image, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h).data
  const lum = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) {
    lum[i] = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255
  }
  const at = (x: number, y: number) => lum[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))]
  const random = mulberry32(5)
  const positions: number[] = []
  const found: number[] = []
  let anchorZ = 0.6
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const gx = -at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1) + at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)
      const gy = -at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1) + at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)
      const edge = Math.min(1, Math.hypot(gx, gy) * 1.6)
      const l = at(x, y)
      const keep = edge > 0.22 || l < 0.34 || random() < 0.025
      if (!keep) continue
      const z = Math.min(1, Math.max(0, 0.04 + (1 - l) * 0.7 + edge * 0.4))
      const u = (x + random() * 0.6) / w
      const v = (y + random() * 0.6) / h
      positions.push((u - 0.5) * aspect, 0.5 - v, z)
      const dx = (u - ANCHOR.x) / aspect
      const dy = v - ANCHOR.y
      const isFound = z > 0.55 && dx * dx + dy * dy < ANCHOR.r * ANCHOR.r ? 1 : 0
      if (isFound) anchorZ = Math.max(anchorZ, z)
      found.push(isFound)
    }
  }
  return {
    positions: new Float32Array(positions),
    found: new Float32Array(found),
    count: found.length,
    aspect,
    anchor: [(ANCHOR.x - 0.5) * aspect, 0.5 - ANCHOR.y, anchorZ],
  }
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export default function PointCloud({
  src,
  alt,
  label,
  figure,
}: {
  src: string
  alt: string
  label: string
  figure: string
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const callout = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState<number | null>(null)
  const { paused } = useMotionPreference()
  const reduced = useReducedMotion()
  const still = paused || !!reduced

  // Pointer tilt through Motion's physics springs.
  const tiltX = useSpring(0, { stiffness: 200, damping: 18, mass: 1 })
  const tiltY = useSpring(0, { stiffness: 200, damping: 18, mass: 1 })

  // The hero's scroll progress fades and lowers the scene.
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end start'] })
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.15])
  const y = useTransform(scrollYProgress, [0, 1], [0, 90])

  useEffect(() => {
    const canvas = canvasRef.current
    const box = wrap.current
    if (!canvas || !box) return
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false })
    if (!gl) return

    let cancelled = false
    let frame = 0
    let visible = true
    let cloud: Cloud | null = null
    let start = performance.now()
    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
    const program = gl.createProgram()
    if (!vs || !fs || !program) return
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

    const u = (name: string) => gl.getUniformLocation(program, name)
    const uniforms = {
      yaw: u('u_yaw'), pitch: u('u_pitch'), aspect: u('u_aspect'), scale: u('u_scale'), sweep: u('u_sweep'), size: u('u_size'), imgAspect: u('u_imgAspect'),
      lo: u('u_lo'), mid: u('u_mid'), hi: u('u_hi'), found: u('u_found'),
    }
    const rgb = (name: string) => tokenRgb(name).map((c) => c / 255) as [number, number, number]
    gl.uniform3fv(uniforms.lo, rgb('--point-lo'))
    gl.uniform3fv(uniforms.mid, rgb('--point-mid'))
    gl.uniform3fv(uniforms.hi, rgb('--point-hi'))
    gl.uniform3fv(uniforms.found, rgb('--color-accent'))

    let cssW = 1
    let cssH = 1
    let dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      cssW = box.clientWidth
      cssH = box.clientHeight
      canvas.width = Math.max(1, Math.round(cssW * dpr))
      canvas.height = Math.max(1, Math.round(cssH * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
      if (still) draw(performance.now())
    }

    function project(point: [number, number, number], yaw: number, pitch: number, scale: number) {
      let [px, py, pz] = [point[0], point[1], (point[2] - 0.35) * 0.62]
      ;[px, pz] = [Math.cos(yaw) * px + Math.sin(yaw) * pz, -Math.sin(yaw) * px + Math.cos(yaw) * pz]
      ;[py, pz] = [Math.cos(pitch) * py - Math.sin(pitch) * pz, Math.sin(pitch) * py + Math.cos(pitch) * pz]
      const k = 2.4 / (2.4 - pz)
      const aspect = cssW / cssH
      const nx = (px * k * scale) / aspect
      const ny = py * k * scale
      return [(nx * 0.5 + 0.5) * cssW, (0.5 - ny * 0.5) * cssH]
    }

    function draw(now: number) {
      if (!cloud) return
      const t = still ? 2.6 : (now - start) / 1000
      const yaw = Math.sin((t / 40) * Math.PI * 2) * 0.55 + tiltX.get() * 0.28
      const pitch = -0.08 + tiltY.get() * 0.16
      const cycle = (t % 7) / 7
      const sweep = cycle < 0.72 ? 0.62 - easeInOut(cycle / 0.72) * 1.24 : 2
      const scale = Math.min(1.6, (cssW / cssH) * 1.4 / cloud.aspect)
      gl!.clearColor(0, 0, 0, 0)
      gl!.clear(gl!.COLOR_BUFFER_BIT)
      gl!.uniform1f(uniforms.yaw, yaw)
      gl!.uniform1f(uniforms.pitch, pitch)
      gl!.uniform1f(uniforms.aspect, cssW / cssH)
      gl!.uniform1f(uniforms.scale, scale)
      gl!.uniform1f(uniforms.sweep, still ? 0.12 : sweep)
      gl!.uniform1f(uniforms.size, Math.max(1.4, (cssH / 600) * 1.8) * dpr)
      gl!.uniform1f(uniforms.imgAspect, cloud.aspect)
      gl!.drawArrays(gl!.POINTS, 0, cloud.count)
      const marker = callout.current
      if (marker) {
        const [x, y] = project(cloud.anchor, yaw, pitch, scale)
        marker.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
        // The label reads left of the anchor when it fits there with the full leader, otherwise on the
        // roomier side; the leader shortens to the room left over, so the label never leaves the stage.
        // 12px of slack keeps it from flickering as the cloud sways.
        const labelW = (marker.lastElementChild as HTMLElement | null)?.offsetWidth ?? 0
        const slack = marker.dataset.side === 'right' ? 12 : -12
        const side = x >= labelW + 88 + Math.max(0, slack) || x >= cssW - x + slack ? 'left' : 'right'
        const room = side === 'left' ? x : cssW - x
        const leader = `${Math.round(Math.max(16, Math.min(72, room - labelW - 16)))}px`
        if (marker.dataset.side !== side) marker.dataset.side = side
        if (marker.style.getPropertyValue('--leader') !== leader) marker.style.setProperty('--leader', leader)
      }
    }

    const loop = (now: number) => {
      frame = 0
      draw(now)
      if (!still && visible && !document.hidden) frame = requestAnimationFrame(loop)
    }
    const wake = () => { if (!frame && !still && visible && !document.hidden) frame = requestAnimationFrame(loop) }

    const image = new Image()
    image.decoding = 'async'
    image.src = src
    image.onload = () => {
      if (cancelled) return
      cloud = buildCloud(image)
      const buffer = (data: Float32Array, name: string, size: number) => {
        const b = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, b)
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
        const loc = gl.getAttribLocation(program, name)
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0)
      }
      buffer(cloud.positions, 'a_pos', 3)
      buffer(cloud.found, 'a_found', 1)
      setCount(cloud.count)
      start = performance.now()
      resize()
      box.dataset.ready = 'true'
      draw(performance.now())
      wake()
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      wake()
    })
    io.observe(box)
    const ro = new ResizeObserver(resize)
    ro.observe(box)
    document.addEventListener('visibilitychange', wake)
    const unsubX = tiltX.on('change', () => { if (still) draw(performance.now()) })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', wake)
      unsubX()
      delete box.dataset.ready
    }
  }, [src, still, tiltX, tiltY])

  return (
    <motion.div
      ref={wrap}
      className="cloud"
      style={still ? undefined : { opacity, y }}
      onPointerMove={(event) => {
        if (still || event.pointerType !== 'mouse') return
        const rect = event.currentTarget.getBoundingClientRect()
        tiltX.set(((event.clientX - rect.left) / rect.width) * 2 - 1)
        tiltY.set(((event.clientY - rect.top) / rect.height) * 2 - 1)
      }}
      onPointerLeave={() => { tiltX.set(0); tiltY.set(0) }}
    >
      {/* The photograph stands in until the points are drawn, and stays without WebGL. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cloud-fallback print-photo" src={src} alt={alt} width={665} height={1182} fetchPriority="high" />
      <canvas ref={canvasRef} className="cloud-canvas" aria-hidden="true" />
      <div ref={callout} className="cloud-callout" aria-hidden="true">
        <span className="cloud-callout-dot" />
        <span className="cloud-callout-leader" />
        <span className="cloud-callout-label">{label}</span>
      </div>
      <p className="cloud-figure ticks">
        <span className="cloud-figure-label">{figure}</span>
        <span className="num cloud-figure-value">
          {count === null ? 'Reading the photograph' : <>{count.toLocaleString('en-US')}<span className="u"> points</span></>}
        </span>
      </p>
    </motion.div>
  )
}
