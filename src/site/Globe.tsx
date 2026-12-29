import type { MotionValue } from 'motion/react'
import { useEffect, useRef } from 'react'
import { isPaused, prefersReducedMotion } from '@/lib/utils'
import land from './land.json'

/*
 * A turning globe of dots. Someone posts in one city, a line of light runs to the next, and the
 * people there pick it up. An illustration of how a launch spreads, not live data.
 */
const rad = Math.PI / 180
const cities = [
  [37.8, -122.4], [47.6, -122.3], [34.1, -118.2], [30.3, -97.7], [41.9, -87.6], [40.7, -74], [43.7, -79.4], [25.8, -80.2], [19.4, -99.1], [-23.5, -46.6], [4.7, -74.1],
  [51.5, -0.1], [48.9, 2.4], [52.5, 13.4], [59.3, 18.1], [40.4, -3.7], [38.7, -9.1], [32.1, 34.8], [25.2, 55.3], [6.5, 3.4], [-1.3, 36.8],
  [12.97, 77.6], [19.1, 72.9], [28.6, 77.2], [1.35, 103.8], [22.3, 114.2], [31.2, 121.5], [37.6, 127], [35.7, 139.7], [-33.9, 151.2],
]
const says = ['Founder posted', 'Engineer replied', 'Creator quoted', 'Founder reposted', 'Engineer posted', 'Creator replied']

type V = [number, number, number]
const vec = (lat: number, lng: number): V => [Math.cos(lat * rad) * Math.sin(lng * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lng * rad)]
const dots: V[] = Array.from({ length: land.length / 2 }, (_, k) => vec(land[k * 2], land[k * 2 + 1]))
const spots = cities.map(([a, b]) => vec(a, b))

type Arc = { a: V; b: V; born: number; say: string; lift: number }

/** `progress`: the panel's scroll progress, 0 to 1. Scrolling turns the globe as well as time. */
export function Globe({ className, progress }: { className?: string; progress?: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current!
    const g = el.getContext('2d')!
    const still = prefersReducedMotion()
    let w = 0
    let h = 0
    let R = 0
    let raf = 0
    let seen = false
    let next = 0
    let said = 0
    let drift = 0
    let spin = 40 * rad // opens on the Atlantic, America to Europe
    const turnTo = () => (spin = 40 * rad + drift - (progress?.get() ?? 0.5) * 0.9 + 0.45)
    let last = performance.now()
    let arcs: Arc[] = []
    const tilt = 32 * rad
    const ct = Math.cos(tilt)
    const st = Math.sin(tilt)
    const size = () => {
      const k = Math.min(2, window.devicePixelRatio || 1)
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * k
      el.height = h * k
      g.setTransform(k, 0, 0, k, 0, 0)
      // The top of a big globe, rising from the floor of the panel.
      R = Math.min(w * 0.62, h * 0.9)
    }
    /** Turned and tilted: x right, y down, z towards the reader. */
    const turn = ([x, y, z]: V): V => {
      const c = Math.cos(spin)
      const s = Math.sin(spin)
      const X = x * c + z * s
      const Z = -x * s + z * c
      return [X, -(y * ct - Z * st), y * st + Z * ct]
    }
    const px = (p: V, k = 1): [number, number] => [w / 2 + p[0] * R * k, h * 0.98 + p[1] * R * k]
    const along = ({ a, b, lift }: Arc, t: number): [V, number] => {
      const d = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
      const s = Math.sin(d) || 1
      const u = Math.sin((1 - t) * d) / s
      const v = Math.sin(t * d) / s
      return [[a[0] * u + b[0] * v, a[1] * u + b[1] * v, a[2] * u + b[2] * v], 1 + lift * Math.sin(Math.PI * t)]
    }
    const launch = (now: number) => {
      // Only between cities the reader can see.
      const open = spots.filter((c) => {
        const p = turn(c)
        return p[2] > 0.2 && px(p)[1] < h * 0.9 && Math.abs(p[0]) * R < w * 0.44
      })
      if (open.length < 2) return
      const a = open[Math.floor(Math.random() * open.length)]
      const b = open[Math.floor(Math.random() * open.length)]
      const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
      if (d < 0.3) return
      arcs.push({ a, b, born: now, say: says[said++ % says.length], lift: 0.06 + d * 0.13 })
    }
    const draw = (now: number) => {
      g.clearRect(0, 0, w, h)
      const cx = w / 2
      const cy = h * 0.98
      const body = g.createRadialGradient(cx, cy, R * 0.55, cx, cy, R)
      body.addColorStop(0, 'rgba(10,30,110,0.5)')
      body.addColorStop(0.8, 'rgba(14,44,160,0.55)')
      body.addColorStop(1, 'rgba(66,118,255,0.75)')
      g.fillStyle = body
      g.beginPath()
      g.arc(cx, cy, R, 0, 7)
      g.fill()
      const dot = Math.max(1.4, R / 290)
      g.fillStyle = '#d3e1ff'
      for (const d of dots) {
        const p = turn(d)
        if (p[2] < 0.02) continue
        const [x, y] = px(p)
        if (y > h) continue
        g.globalAlpha = 0.25 + p[2] * 0.7
        g.fillRect(x - dot / 2, y - dot / 2, dot, dot)
      }
      g.globalAlpha = 1
      arcs = arcs.filter((a) => now - a.born < 4200)
      const chips: { x: number; y: number; say: string; k: number }[] = []
      for (const a of arcs) {
        const age = Math.max(0, (now - a.born) / 1000)
        const head = Math.min(1, age / 1.3)
        const eased = 1 - Math.pow(1 - head, 3)
        const fade = Math.max(0, Math.min(1, (4.2 - age) / 0.9))
        g.lineWidth = Math.max(1.5, R / 300)
        g.lineCap = 'round'
        let prev: [number, number] | null = null
        for (let k = 0; k <= 40; k++) {
          const [p, up] = along(a, (k / 40) * eased)
          const at = px(turn(p), up)
          if (prev) {
            g.strokeStyle = `rgba(160,198,255,${fade * (0.25 + 0.75 * (k / 40))})`
            g.beginPath()
            g.moveTo(prev[0], prev[1])
            g.lineTo(at[0], at[1])
            g.stroke()
          }
          prev = at
        }
        const spot = ([x, y]: [number, number], r: number) => {
          g.beginPath()
          g.arc(x, y, r, 0, 7)
          g.fill()
        }
        const to = px(turn(a.b))
        g.fillStyle = `rgba(255,255,255,${fade})`
        spot(px(turn(a.a)), dot * 1.6)
        if (prev && head < 1) spot(prev, dot * 1.7)
        if (head === 1) {
          const ring = (age - 1.3) / 1.4
          if (ring < 1) {
            g.strokeStyle = `rgba(190,214,255,${1 - ring})`
            g.beginPath()
            g.arc(to[0], to[1], dot * 2 + ring * R * 0.06, 0, 7)
            g.stroke()
          }
          spot(to, dot * 2)
          // Chips pop in and out quickly, so they never sit half-faded and grey over the globe.
          const show = Math.min(1, (age - 1.3) / 0.18) * Math.max(0, Math.min(1, (3.6 - age) / 0.2))
          if (show > 0) chips.push({ x: to[0], y: to[1], say: a.say, k: show })
        }
      }
      g.font = "500 13px 'BDO Grotesk', Helvetica, Arial, sans-serif"
      g.textBaseline = 'middle'
      const placed: { x: number; y: number; wide: number }[] = []
      for (const c of chips) {
        const wide = g.measureText(c.say).width + 24
        const x = Math.max(8, Math.min(w - wide - 8, c.x + 10))
        const y = Math.max(4, c.y - 36 + (1 - c.k) * 8)
        // Two labels never sit on top of each other.
        if (placed.some((p) => Math.abs(p.y - y) < 34 && x < p.x + p.wide + 6 && p.x < x + wide + 6)) continue
        placed.push({ x, y, wide })
        g.globalAlpha = c.k
        g.fillStyle = '#fff'
        g.beginPath()
        g.roundRect(x, y, wide, 28, 14)
        g.fill()
        g.fillStyle = '#071033'
        g.fillText(c.say, x + 12, y + 14.5)
        g.globalAlpha = 1
      }
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (!seen) {
        last = now
        return
      }
      // Paused: no turning by time and no new posts; scrolling still turns it.
      if (!isPaused()) drift -= Math.min(0.05, (now - last) / 1000) * 0.06
      turnTo()
      last = now
      if (now > next && !isPaused()) {
        launch(now)
        next = now + 620
      }
      draw(now)
    }
    turnTo()
    size()
    if (still) {
      const now = performance.now()
      for (let k = 0; k < 8; k++) launch(now - 2600)
      draw(now)
    }
    const ro = new ResizeObserver(() => {
      size()
      if (still) arcs = arcs.map((a) => ({ ...a, born: performance.now() - 2600 }))
      draw(performance.now())
    })
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting))
    io.observe(el)
    if (!still) raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [progress])
  return <canvas ref={ref} role="img" aria-label="A globe: a post goes out from one city and people in other cities reply, quote and repost it." className={className} />
}
