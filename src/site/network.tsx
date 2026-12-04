import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/utils'

type Node = { x: number; y: number; vx: number; vy: number; r: number }
type Pulse = { a: number; b: number; t: number }

/**
 * A quiet constellation: faint stars, and a few dozen points that drift and link
 * up when they come close, like a network forming. Now and then a signal runs
 * along a link. Points near the pointer join in. Pauses off screen.
 */
export function NetworkField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const still = prefersReducedMotion()
    let w = 0
    let h = 0
    let raf = 0
    let visible = true
    let nodes: Node[] = []
    let stars: { x: number; y: number; a: number }[] = []
    const pulses: Pulse[] = []
    const pointer = { x: -1e4, y: -1e4 }
    // How close two points must be to link; scales with the width of the section.
    let link = 140

    const rand = (a: number, b: number) => a + Math.random() * (b - a)
    const setup = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      link = Math.min(170, Math.max(110, Math.min(w, 1400) / 9))
      const count = Math.round(Math.min(70, Math.max(26, (w * h) / 16000)))
      nodes = Array.from({ length: count }, () => ({ x: rand(0, w), y: rand(0, h), vx: rand(-0.12, 0.12), vy: rand(-0.12, 0.12), r: rand(0.8, 1.8) }))
      stars = Array.from({ length: Math.round((w * h) / 2600) }, () => ({ x: rand(0, w), y: rand(0, h), a: rand(0.08, 0.45) }))
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) {
        ctx.fillStyle = `rgba(255,255,255,${s.a})`
        ctx.fillRect(s.x, s.y, 1, 1)
      }
      const all = [...nodes, { x: pointer.x, y: pointer.y, vx: 0, vy: 0, r: 0 }]
      for (let i = 0; i < all.length; i++) {
        for (let j = i + 1; j < all.length; j++) {
          const dx = all[i].x - all[j].x
          const dy = all[i].y - all[j].y
          const d = Math.hypot(dx, dy)
          if (d > link) continue
          const a = (1 - d / link) * (j === all.length - 1 ? 0.5 : 0.28)
          ctx.strokeStyle = `rgba(150,185,255,${a})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(all[i].x, all[i].y)
          ctx.lineTo(all[j].x, all[j].y)
          ctx.stroke()
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = 'rgba(220,232,255,0.85)'
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fill()
      }
      // Signals: a bright point travelling along a live link.
      for (const p of pulses) {
        const A = nodes[p.a]
        const B = nodes[p.b]
        const x = A.x + (B.x - A.x) * p.t
        const y = A.y + (B.y - A.y) * p.t
        const g = ctx.createRadialGradient(x, y, 0, x, y, 6)
        g.addColorStop(0, 'rgba(160,200,255,0.95)')
        g.addColorStop(1, 'rgba(160,200,255,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(x, y, 6, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const step = () => {
      for (const n of nodes) {
        n.x += n.vx
        n.y += n.vy
        if (n.x < -20) n.x = w + 20
        if (n.x > w + 20) n.x = -20
        if (n.y < -20) n.y = h + 20
        if (n.y > h + 20) n.y = -20
      }
      for (let k = pulses.length - 1; k >= 0; k--) {
        pulses[k].t += 0.012
        const A = nodes[pulses[k].a]
        const B = nodes[pulses[k].b]
        if (pulses[k].t >= 1 || Math.hypot(A.x - B.x, A.y - B.y) > link) pulses.splice(k, 1)
      }
      if (pulses.length < 4 && Math.random() < 0.03) {
        const a = Math.floor(Math.random() * nodes.length)
        const b = nodes.findIndex((n, k) => k !== a && Math.hypot(n.x - nodes[a].x, n.y - nodes[a].y) < link * 0.8)
        if (b > -1) pulses.push({ a, b, t: 0 })
      }
    }

    const loop = () => {
      if (visible) {
        step()
        draw()
      }
      raf = requestAnimationFrame(loop)
    }

    setup()
    if (still) draw()
    else raf = requestAnimationFrame(loop)

    const ro = new ResizeObserver(() => {
      setup()
      if (still) draw()
    })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
      pointer.x = inside ? e.clientX - r.left : -1e4
      pointer.y = inside ? e.clientY - r.top : -1e4
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', move)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className={className} />
}
