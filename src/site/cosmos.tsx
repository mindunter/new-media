import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/utils'

/*
 * One piece of abstract space behind the whole page, drawn on the GPU. No photographs.
 *
 * It answers the visitor:
 * - a soft light follows the pointer (or finger), and the plumes and stars lean toward it;
 * - stars drift at two depths as the page scrolls, and the plumes quicken while it moves;
 * - the colour slides from blue toward ember on the way down the page;
 * - two planet rims stay locked to the page: one rising at the foot of the hero (#top),
 *   one curving over the booking section (#book). The plumes glow brightest near them.
 */

const vert = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`

const frag = `
precision highp float;
uniform vec2 r;        // canvas size, px
uniform float t;       // time, quickened by scrolling
uniform vec2 ptr;      // smoothed pointer, canvas px (GL origin)
uniform float scroll;  // page scroll, canvas px
uniform float hue;     // 0 at the top of the page, 1 at the end
uniform float glow;    // plume strength: high near the hero and the booking section
uniform vec4 rimA;     // centre y, radius, clip y, strength (hero: valid above clip)
uniform vec4 rimB;     // same, for booking (valid below clip)

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int k = 0; k < 5; k++) { v += a * noise(p); p = p * 2.02 + 7.1; a *= 0.5; }
  return v;
}

vec3 blue = vec3(0.20, 0.42, 1.0);
vec3 violet = vec3(0.56, 0.36, 1.0);
vec3 ember = vec3(1.0, 0.46, 0.26);

// A planet's rim: bright on the edge, a soft halo outside, the dark body inside.
vec3 planet(vec3 col, vec2 fc, vec4 rim, float side, float valid){
  if (rim.w <= 0.0) return col;
  float d = (length(fc - vec2(0.5 * r.x, rim.x)) - rim.y) / r.y;
  vec3 rc = mix(ember, mix(violet, blue, 0.4), side);
  float edge = exp(-abs(d) * 46.0) * 1.35 + exp(-max(d, 0.0) * 5.5) * 0.42;
  float inside = smoothstep(0.004, -0.004, d);
  vec3 ground = rc * 0.12 * exp(d * 9.0);
  vec3 lit = mix(col + rc * edge, ground, inside);
  return mix(col, lit, valid * rim.w);
}

void main(){
  vec2 fc = gl_FragCoord.xy;
  vec2 p = (fc - 0.5 * r) / r.y;
  vec2 m = (ptr - 0.5 * r) / r.y;
  float s = t * 0.035;

  // Plumes, with parallax: they move slower than the page and lean toward the pointer.
  vec2 np = p + vec2(0.0, -scroll / r.y * 0.18) + m * 0.08;
  vec2 q = vec2(fbm(np * 1.3 + vec2(s, -s)), fbm(np * 1.3 + vec2(5.2, 1.3) - s));
  float n = fbm(np * 1.6 + 2.2 * q + s * 0.6);
  vec3 neb = mix(blue, violet, smoothstep(0.25, 0.75, q.x));
  neb = mix(neb, ember, smoothstep(0.55, 0.95, q.y) * 0.8);
  neb = mix(neb, mix(violet, ember, 0.55), hue * 0.45);
  float plume = smoothstep(0.42, 0.95, n);

  // The pointer's light: plumes brighten under it, and a faint halo sits around it.
  float pd = length(p - m);
  float light = exp(-pd * pd * 7.0);
  vec3 col = neb * plume * (0.16 + 0.42 * glow + 0.4 * light);
  col += mix(violet, blue, 0.4) * exp(-pd * pd * 30.0) * 0.07;

  // Rims, locked to their sections.
  float side = smoothstep(-0.9, 0.9, p.x);
  col = planet(col, fc, rimA, side, smoothstep(rimA.z - 0.06 * r.y, rimA.z + 0.12 * r.y, fc.y));
  col = planet(col, fc, rimB, side, smoothstep(rimB.z + 0.06 * r.y, rimB.z - 0.08 * r.y, fc.y));

  // Stars in two layers: the far one barely moves, the near one drifts with scroll and pointer.
  for (int k = 0; k < 2; k++) {
    float depth = float(k);
    vec2 sp = fc + vec2(0.0, scroll * (0.06 + 0.12 * depth)) + (ptr - 0.5 * r) * (0.008 + 0.02 * depth);
    vec2 g = floor(sp / (1.0 + depth));
    float h = hash(g + depth * 31.0);
    float star = step(0.9986 - depth * 0.0004, h) * (0.35 + 0.45 * sin(t * (0.6 + h * 2.0) + h * 40.0)) * fract(h * 97.0);
    col += vec3(star) * (0.55 + 0.45 * depth) * (1.0 - clamp(plume * 1.3, 0.0, 1.0));
  }

  col *= 1.0 - 0.32 * dot(p * vec2(0.6, 0.9), p * vec2(0.6, 0.9));
  gl_FragColor = vec4(col, 1.0);
}`

/** The page-wide space behind everything. Mount once. */
export function Sky() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!canvas || !gl) return
    const make = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      return sh
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, make(gl.VERTEX_SHADER, vert))
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, frag))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = (n: string) => gl.getUniformLocation(prog, n)
    const U = { r: u('r'), t: u('t'), ptr: u('ptr'), scroll: u('scroll'), hue: u('hue'), glow: u('glow'), rimA: u('rimA'), rimB: u('rimB') }

    const still = prefersReducedMotion()
    let k = 1 // canvas px per CSS px
    let raf = 0
    let time = 20
    let last = performance.now()
    let lastScroll = window.scrollY
    let boost = 0
    const target = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 }
    const ptr = { ...target }

    const size = () => {
      // Soft imagery: a lower resolution costs nothing visible and spares the GPU, most of all on phones.
      const phone = window.innerWidth < 768
      k = Math.min(1.25, window.devicePixelRatio || 1) * (phone ? 0.55 : 0.75)
      canvas.width = Math.max(1, Math.round(window.innerWidth * k))
      canvas.height = Math.max(1, Math.round(window.innerHeight * k))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(U.r, canvas.width, canvas.height)
    }

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const vh = window.innerHeight
      const vw = window.innerWidth
      const y = window.scrollY

      // Scrolling quickens the plumes for a moment.
      boost = Math.max(boost * 0.92, Math.min(6, Math.abs(y - lastScroll) / 40))
      lastScroll = y
      time += still ? 0 : dt * (1 + boost)

      ptr.x += (target.x - ptr.x) * 0.06
      ptr.y += (target.y - ptr.y) * 0.06
      const H = vh * k

      // Hero rim: rises 20% above the hero's foot, radius 1.12 hero heights.
      let glowA = 0
      const hero = document.getElementById('top')
      if (hero) {
        const b = hero.getBoundingClientRect()
        const R = 1.12 * b.height
        const cy = b.bottom - 0.2 * b.height + R
        glowA = Math.max(0, Math.min(1, b.bottom / vh))
        gl.uniform4f(U.rimA, (vh - cy) * k, R * k, (vh - b.bottom) * k, b.bottom > -vh ? 1 : 0)
      } else gl.uniform4f(U.rimA, 0, 0, 0, 0)

      // Booking rim: curves down from above, its lowest point a fixed distance into the section.
      let glowB = 0
      const book = document.getElementById('book')
      if (book) {
        const b = book.getBoundingClientRect()
        const box = vw < 640 ? 900 : 1500
        const R = 1.12 * box
        const cy = b.top + 0.2 * box - R
        glowB = Math.max(0, Math.min(1, (vh - b.top) / vh))
        gl.uniform4f(U.rimB, (vh - cy) * k, R * k, (vh - b.top) * k, b.top < vh * 2 ? 1 : 0)
      } else gl.uniform4f(U.rimB, 0, 0, 0, 0)

      const max = Math.max(1, document.documentElement.scrollHeight - vh)
      gl.uniform1f(U.t, time)
      gl.uniform2f(U.ptr, ptr.x * k, H - ptr.y * k)
      gl.uniform1f(U.scroll, y * k)
      gl.uniform1f(U.hue, Math.min(1, y / max))
      gl.uniform1f(U.glow, Math.max(glowA, glowB))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const loop = (now: number) => {
      if (!document.hidden) draw(now)
      raf = requestAnimationFrame(loop)
    }

    size()
    // Reduced motion: no drifting or twinkling, but the rims still follow the page.
    const redraw = () => requestAnimationFrame((n) => draw(n))
    if (still) {
      redraw()
      window.addEventListener('scroll', redraw, { passive: true })
    } else raf = requestAnimationFrame(loop)

    const onResize = () => {
      size()
      if (still) redraw()
    }
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX
      target.y = e.clientY
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      window.removeEventListener('scroll', redraw)
    }
  }, [])

  return (
    <>
      <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-20 h-full w-full" style={{ background: 'radial-gradient(80% 50% at 50% 100%, #2a1a4a, #000 70%)' }} />
      {/* Fine film grain over the sky only, for depth. */}
      <div aria-hidden className="grain pointer-events-none fixed inset-0 -z-10" />
    </>
  )
}
