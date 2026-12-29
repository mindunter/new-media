import { useEffect, useRef } from 'react'
import { isPaused, prefersReducedMotion } from '@/lib/utils'

/*
 * The page's background: slow folds of blue light with a little grain, on black. One fixed
 * canvas behind everything. The folds slide with the scroll, so each section sits in different light.
 * In the hero the light is tied to the headline: on load a soft pool of blue rises and settles
 * behind it, leans a little towards the pointer, and fades as the reader scrolls past the hero.
 */
const frag = `precision highp float;
uniform vec2 r; uniform float t; uniform float s; uniform vec2 m; uniform float i;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){
  vec2 uv = gl_FragCoord.xy / r;
  float a = max(r.x / r.y, .8);
  vec2 p = vec2((uv.x-.5)*a, uv.y - s*.9) + m*vec2(.05,.03);
  vec2 q = p;
  for(float i=1.;i<4.;i++){
    q.x += .42/i*sin(i*1.9*q.y + t*.11 + i*1.7);
    q.y += .34/i*cos(i*1.5*q.x - t*.08 + i*2.3);
  }
  float f = .5+.5*sin(q.x*2.6 + q.y*3.4);
  float fold = pow(f, 2.6);
  float edge = pow(f, 15.);
  vec3 c = mix(vec3(.0,.004,.016), vec3(.035,.13,.62), fold);
  c += vec3(.20,.42,1.)*edge*.62;
  c += vec3(.75,.86,1.)*pow(f,60.)*.22;
  // Quiet behind the words, brighter towards the sides and the foot of the screen.
  vec2 m = (uv-vec2(.5,.62))*vec2(1.25,1.15);
  float quiet = smoothstep(.12,.78,length(m));
  c *= mix(.16,.82,quiet);
  // The hero's pool of light: rises into place behind the headline (i: 0 to 1 on load),
  // leans towards the pointer (m) and is gone once the hero has scrolled away (s).
  vec2 at = vec2(.5 + m.x*.05, mix(.46, .7, i) + m.y*.03);
  vec2 d = (uv - at)*vec2(a*.9, 1.6);
  float pool = exp(-dot(d,d)*3.2) * i * (1. - smoothstep(.15, .85, s));
  c += vec3(.05,.17,.72)*pool*.55;
  // Grain lives in the light and disappears in the black. Kept low.
  float g = h(gl_FragCoord.xy)-.5;
  c += c*g*.2 + g*.006;
  gl_FragColor = vec4(max(c,0.),1.);
}`

export function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current!
    const gl = el.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
    if (!gl) return
    const make = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      return sh
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, make(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }'))
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, frag))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const at = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
    const [ur, ut, us, um, ui] = ['r', 't', 's', 'm', 'i'].map((n) => gl.getUniformLocation(prog, n))
    const still = prefersReducedMotion()
    let raf = 0
    let last = -1e9
    let y = window.scrollY
    // Pointer, -1 to 1 from the centre, eased; only a fine pointer (mouse or pen) moves it.
    const aim = { x: 0, y: 0 }
    const mx = { x: 0, y: 0 }
    const born = performance.now()
    const point = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      aim.x = (e.clientX / window.innerWidth) * 2 - 1
      aim.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    // Light drift clock: stops while the visitor has paused motion.
    let clock = 0
    let prev = performance.now()
    const draw = (now: number) => {
      if (!isPaused()) clock += Math.min(0.1, (now - prev) / 1000)
      prev = now
      gl.uniform1f(ut, still ? 20 : 20 + clock)
      gl.uniform1f(us, y / Math.max(1, window.innerHeight))
      gl.uniform2f(um, mx.x, mx.y)
      // Settles in 1.6s with an ease-out; a still frame shows it settled.
      const k = still ? 1 : Math.min(1, (now - born) / 1600)
      gl.uniform1f(ui, 1 - Math.pow(1 - k, 3))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const size = () => {
      // One canvas pixel per CSS pixel at most: it is soft light, sharper would only cost battery.
      const k = Math.min(1, 1500 / window.innerWidth)
      el.width = Math.round(window.innerWidth * k)
      el.height = Math.round(el.clientHeight * k)
      gl.viewport(0, 0, el.width, el.height)
      gl.uniform2f(ur, el.width, el.height)
      draw(performance.now())
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const to = window.scrollY
      const aiming = Math.abs(aim.x - mx.x) + Math.abs(aim.y - mx.y) > 0.002
      const settling = now - born < 1700
      const moving = Math.abs(to - y) > 0.5 || aiming || settling
      // Full speed while scrolling, pointing or settling; 30 frames a second while the light only drifts.
      if (!moving && now - last < 32) return
      last = now
      y += (to - y) * 0.2
      mx.x += (aim.x - mx.x) * 0.06
      mx.y += (aim.y - mx.y) * 0.06
      draw(now)
    }
    size()
    window.addEventListener('resize', size)
    if (!still) {
      window.addEventListener('pointermove', point, { passive: true })
      raf = requestAnimationFrame(tick)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', point)
      window.removeEventListener('resize', size)
    }
  }, [])
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full" style={{ background: 'radial-gradient(120% 90% at 50% 110%, #0b2a9c, #030819 55%, #000)' }} />
}
