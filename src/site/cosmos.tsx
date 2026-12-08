import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/utils'

/*
 * An abstract piece of space, drawn on the GPU: slow plumes of blue, violet and
 * ember light, faint stars, and the glowing rim of a planet seen from orbit.
 * No photographs. `horizon` puts the rim at the bottom (rising) or the top.
 */

const vert = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`

const frag = `
precision highp float;
uniform vec2 r;
uniform float t;
uniform float top;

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

void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * r) / r.y;
  if (top > 0.5) p.y = -p.y;
  float s = t * 0.035;

  vec3 blue = vec3(0.20, 0.42, 1.0);
  vec3 violet = vec3(0.56, 0.36, 1.0);
  vec3 ember = vec3(1.0, 0.46, 0.26);

  // Plumes: domain-warped noise, drifting.
  vec2 q = vec2(fbm(p * 1.3 + vec2(s, -s)), fbm(p * 1.3 + vec2(5.2, 1.3) - s));
  float n = fbm(p * 1.6 + 2.2 * q + s * 0.6);
  vec3 neb = mix(blue, violet, smoothstep(0.25, 0.75, q.x));
  neb = mix(neb, ember, smoothstep(0.55, 0.95, q.y) * 0.8);
  float plume = smoothstep(0.42, 0.95, n) * smoothstep(-0.55, 0.15, p.y);
  vec3 col = neb * plume * 0.5;

  // Planet: a wide circle below the frame, its rim catching the light.
  vec2 c = vec2(0.0, -1.42);
  float R = 1.12;
  float d = length(p - c) - R;
  float side = smoothstep(-0.9, 0.9, p.x);
  vec3 rimCol = mix(ember, mix(violet, blue, 0.4), side);
  float rim = exp(-abs(d) * 46.0) * 1.35 + exp(-max(d, 0.0) * 5.5) * 0.42;
  col += rimCol * rim;
  float inside = smoothstep(0.004, -0.004, d);
  vec3 ground = mix(vec3(0.0), rimCol * 0.12, exp(d * 9.0));
  col = mix(col, ground, inside);

  // Stars, fewer near the glow, with a slow twinkle.
  vec2 g = floor(gl_FragCoord.xy);
  float h = hash(g);
  float star = step(0.9985, h) * (0.35 + 0.45 * sin(t * (0.6 + h * 2.0) + h * 40.0)) * fract(h * 97.0);
  col += vec3(star) * (1.0 - inside) * (1.0 - clamp(plume * 1.4, 0.0, 1.0));

  // Vignette.
  col *= 1.0 - 0.35 * dot(p * vec2(0.6, 0.9), p * vec2(0.6, 0.9));
  gl_FragColor = vec4(col, 1.0);
}`

export function Cosmos({ className, horizon = 'bottom' }: { className?: string; horizon?: 'bottom' | 'top' }) {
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
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uR = gl.getUniformLocation(prog, 'r')
    const uT = gl.getUniformLocation(prog, 't')
    gl.uniform1f(gl.getUniformLocation(prog, 'top'), horizon === 'top' ? 1 : 0)

    const still = prefersReducedMotion()
    let raf = 0
    let visible = true
    const t0 = performance.now() - 20000
    const size = () => {
      // Soft imagery, so a lower resolution costs nothing visible and saves the GPU.
      const k = Math.min(1.25, window.devicePixelRatio || 1) * 0.75
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * k))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * k))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uR, canvas.width, canvas.height)
    }
    const draw = (now: number) => {
      gl.uniform1f(uT, (now - t0) / 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const loop = (now: number) => {
      if (visible) draw(now)
      raf = requestAnimationFrame(loop)
    }
    size()
    if (still) draw(performance.now())
    else raf = requestAnimationFrame(loop)
    const ro = new ResizeObserver(() => {
      size()
      if (still) draw(performance.now())
    })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [horizon])

  return <canvas ref={ref} aria-hidden className={className} style={{ background: 'radial-gradient(80% 50% at 50% 100%, #2a1a4a, #000 70%)' }} />
}
