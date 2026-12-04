import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/utils'

/**
 * The hero background: a field of thin bars along the bottom of the screen, like
 * a live reach chart. A slow swell runs through it, a launch spike travels across
 * every few seconds, and the bars rise under the pointer. Pauses off screen.
 */
export function SignalField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const still = prefersReducedMotion()
    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let visible = true
    let px = -1e4
    let pointerLevel = 0

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    // A fixed random roughness per bar, so the field reads as data, not a sine wave.
    const seed = Array.from({ length: 400 }, (_, k) => {
      const x = Math.sin(k * 127.1) * 43758.5453
      return x - Math.floor(x)
    })

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      const gap = w < 640 ? 7 : 9
      const n = Math.ceil(w / gap)
      const base = h * 0.5
      // The launch spike crosses the screen every 9 seconds.
      const spike = ((t / 9000) % 1) * (w + 400) - 200
      pointerLevel += ((px > -1e3 ? 1 : 0) - pointerLevel) * 0.05
      for (let i = 0; i < n; i++) {
        const x = i * gap + gap / 2
        const r = seed[i % seed.length]
        const swell = 0.5 + 0.5 * Math.sin(x * 0.006 + t * 0.0006) * Math.sin(x * 0.0021 - t * 0.0004)
        const launch = Math.exp(-(((x - spike) / 140) ** 2))
        const hover = pointerLevel * Math.exp(-(((x - px) / 110) ** 2))
        const level = Math.min(1, 0.08 + 0.22 * swell + 0.12 * r + 0.75 * launch + 0.6 * hover)
        const bh = level * base
        const lift = launch + hover
        // Ink fades in from transparent at the floor; bars near the spike turn brand blue.
        const g = ctx.createLinearGradient(0, h, 0, h - bh)
        const a = 0.1 + 0.35 * level
        g.addColorStop(0, `rgba(${Math.round(255 - 160 * lift)}, ${Math.round(255 - 110 * lift)}, 255, 0)`)
        g.addColorStop(1, `rgba(${Math.round(255 - 160 * lift)}, ${Math.round(255 - 110 * lift)}, 255, ${a})`)
        ctx.fillStyle = g
        ctx.fillRect(x - 1, h - bh, 2, bh)
        ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + 0.6 * lift})`
        ctx.fillRect(x - 1, h - bh - 2, 2, 2)
      }
    }

    const loop = (t: number) => {
      if (visible) draw(t)
      raf = requestAnimationFrame(loop)
    }

    resize()
    if (still) draw(4000)
    else raf = requestAnimationFrame(loop)

    const ro = new ResizeObserver(() => {
      resize()
      if (still) draw(4000)
    })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      px = e.clientY > r.top && e.clientY < r.bottom ? e.clientX - r.left : -1e4
    }
    const leave = () => (px = -1e4)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className={className} />
}
