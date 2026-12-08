import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'motion/react'
import { ChevronRight, X as Close } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { BookingCalendar } from '@/components/BookingCalendar'
import markUrl from '@/assets/logos/nm-mark.webp'
import { ClientLogo } from '@/components/ClientLogo'
import { brand, logoRow, posts, type Post } from '@/content'
import { art } from '@/lib/paths'
import { scrollToHash } from '@/lib/scroll'
import { cn, prefersReducedMotion } from '@/lib/utils'

export const ease = [0.16, 1, 0.3, 1] as const
export const byViews = [...posts].sort((a, b) => b.views - a.views)
export const byDate = [...posts].sort((a, b) => b.date.localeCompare(a.date))
export const companies = new Set(posts.map((p) => p.brand)).size
const firms = ['Khosla Ventures', 'Insight Partners', 'Felicis', 'Peak XV', 'Mayfield', 'Amplify Partners', 'Gradient Ventures']
export const when = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })

/** All shared copy. Short, direct, current. */
export const copy = {
  hero: 'Launch amplification on X for AI companies.',
  sub: 'Launch-day distribution through the founder, engineer and creator graph your buyers already follow. Orchestrated in hour one. Measured to the impression.',
  steps: [
    { n: 'T−14d', title: 'Brief', body: 'Narrative, proof points and ICP compressed into one launch spec, with the accounts that move your buyers mapped against it.' },
    { n: 'T−7d', title: 'Seed', body: 'Early access for a vetted graph of operators, so every post on launch day is first-hand, not a repost of a press release.' },
    { n: 'T+1h', title: 'Launch', body: 'Quote posts, replies and native posts land inside the first-hour ranking window, when distribution compounds.' },
    { n: 'T+30d', title: 'Report', body: '30 days of follow-on coverage, then impression-level attribution by account and by post.' },
  ],
}

/* ---------------------------- small parts ---------------------------- */

export const XLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)

/** The New Media mark: a lightning-stroke N cut out of a square. Drawn in the current text colour. */
export function Mark({ className }: { className?: string }) {
  const url = `url(${markUrl})`
  return <span aria-hidden className={cn('inline-block shrink-0 bg-current', className)} style={{ WebkitMask: `${url} center / contain no-repeat`, mask: `${url} center / contain no-repeat` }} />
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <Mark className="size-[1.15rem]" />
      <span className="text-[0.92rem] font-semibold tracking-[-0.01em] whitespace-nowrap">{brand.name}</span>
    </span>
  )
}

/** Scrolls to a section of the one page instead of jumping. */
export const go = (href: string) => (e: React.MouseEvent) => {
  e.preventDefault()
  scrollToHash(href)
}

/** Moves a card's light (see .spot in index.css) with the pointer. */
export const spotlight = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

/** Counts up to `to` once it scrolls into view. */
export function Count({ to, format }: { to: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '-10% 0px' })
  const [n, setN] = useState(() => (prefersReducedMotion() ? to : 0))
  useEffect(() => {
    if (!seen || prefersReducedMotion()) return
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1800)
      setN(to * (1 - Math.pow(1 - k, 4)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, to])
  return <span ref={ref}>{format(n)}</span>
}

/** Rises out of a soft blur as it scrolls into view, the way Apple pages reveal a line. */
export function Rise({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 36, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1.1, ease, delay }}
    >
      {children}
    </motion.div>
  )
}

function Avatar({ p }: { p: Post }) {
  if (p.avatar === false) {
    return (
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-sm font-semibold">
        {p.name[0]}
      </span>
    )
  }
  return <img src={art(`x/av-${p.handle}.webp`)} alt="" width={36} height={36} loading="lazy" className="size-9 shrink-0 rounded-full bg-white/10 object-cover" />
}

/** Section heading, Apple style: a short gradient eyebrow, a large centred statement, a quiet line under it. */
export function Heading({ id, children, note, label, action }: { id: string; children: React.ReactNode; note?: string; label?: string; action?: React.ReactNode }) {
  return (
    <Rise className="flex flex-col items-center text-center">
      {label && <p className="ignite text-[1rem] font-semibold tracking-[-0.01em] sm:text-[1.15rem]">{label}</p>}
      <h2 id={id} className="headline mt-3 max-w-[16ch] text-[clamp(2.4rem,6vw,5rem)]">
        {children}
      </h2>
      {note && <p className="mt-5 max-w-xl text-[1.05rem] leading-snug font-medium text-pretty text-muted sm:text-[1.25rem]">{note}</p>}
      {action && <div className="mt-8">{action}</div>}
    </Rise>
  )
}

export function SectionHead({ id, label, title, note, action }: { id: string; label?: string; title: React.ReactNode; note?: string; action?: React.ReactNode }) {
  return (
    <Heading id={id} label={label} note={note} action={action}>
      {title}
    </Heading>
  )
}

/* ------------------------------ dialogs ------------------------------ */

type Dialog = 'launch' | 'signin' | null
const DialogCtx = createContext<(d: Dialog) => void>(() => {})
export const useDialog = () => useContext(DialogCtx)

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', key)
      document.documentElement.style.overflow = ''
    }
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[100] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-md" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.45, ease }}
            data-lenis-prevent
            className="relative max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-white/10 bg-[#0e0e10] p-6 shadow-[0_40px_120px_-30px_rgb(107_77_255/0.45)] sm:p-8"
          >
            <button type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-white/10 text-muted transition-colors hover:text-fg">
              <Close size={17} />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Holds the Create launch and Sign in dialogs so any button on the site can open them. */
export function Dialogs({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState<Dialog>(null)
  const close = useCallback(() => setOpen(null), [])
  return (
    <DialogCtx.Provider value={setOpen}>
      {children}
      <Sheet open={open === 'launch'} onClose={close} title="Create a launch">
        <p className="ignite text-[0.95rem] font-semibold">Create launch</p>
        <h2 className="headline mt-2 text-[2rem]">Book your launch slot.</h2>
        <p className="mt-2 text-[1rem] text-muted">30 minutes. Pick a time, bring your date.</p>
        <div className="mt-6">
          <BookPanel compact />
        </div>
      </Sheet>
      <Sheet open={open === 'signin'} onClose={close} title="Sign in">
        <p className="ignite text-[0.95rem] font-semibold">Sign in</p>
        <h2 className="headline mt-2 text-[2rem]">Connect your X account.</h2>
        <p className="mt-2 text-[1rem] text-muted">Track your launches and see live reach in one view.</p>
        {brand.xAuthUrl ? (
          <a href={brand.xAuthUrl} className="mt-7 flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-white font-medium text-black transition-opacity hover:opacity-85">
            <XLogo className="size-4" /> Continue with X
          </a>
        ) : (
          <>
            <button type="button" disabled className="mt-7 flex h-12 w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-full bg-white/80 font-medium text-black opacity-60">
              <XLogo className="size-4" /> Continue with X
            </button>
            <p className="mt-3 text-center text-[0.85rem] text-muted">Sign-in opens soon. Until then, book a call to start a launch.</p>
          </>
        )}
      </Sheet>
    </DialogCtx.Provider>
  )
}

/* ------------------------------ frame ------------------------------ */

const links = [
  { href: '#launches', label: 'Launches' },
  { href: '#clients', label: 'Clients' },
  { href: '#book', label: 'Book a call' },
]

/** A thin, translucent bar, the way Apple's global nav sits over the page. */
export function TopBar() {
  const open = useDialog()
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.08] bg-black/65 text-fg backdrop-blur-xl backdrop-saturate-150">
      <nav aria-label="Main" className="shell grid h-12 grid-cols-[1fr_auto] items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
        <a href="#top" onClick={go('#top')} aria-label={`${brand.name}, back to top`} className="justify-self-start">
          <Wordmark />
        </a>
        <ul className="hidden items-center gap-9 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={go(l.href)} className="text-[0.78rem] whitespace-nowrap text-white/75 transition-colors hover:text-white">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5 justify-self-end">
          <button type="button" onClick={() => open('signin')} className="flex h-8 items-center gap-1.5 px-2.5 text-[0.78rem] text-white/75 transition-colors hover:text-white">
            <XLogo className="size-3" />
            <span className="whitespace-nowrap max-lg:hidden">Sign in</span>
          </button>
          <button type="button" onClick={() => open('launch')} className="flex h-7 items-center rounded-full bg-white px-3.5 text-[0.76rem] font-medium whitespace-nowrap text-black transition-opacity hover:opacity-85">
            Create launch
          </button>
        </div>
      </nav>
      {/* Phone: the page links sit in a second row. */}
      <ul className="shell flex h-9 items-center gap-6 border-t border-white/[0.06] md:hidden">
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} onClick={go(l.href)} className="text-[0.78rem] text-white/75">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </header>
  )
}

export function Footer() {
  const open = useDialog()
  const x = brand.socials.find((s) => s.label === 'X')
  const col = 'flex flex-col gap-2.5 text-[0.8rem] text-white/70'
  const head = 'mb-1 text-[0.8rem] font-semibold text-fg'
  return (
    <footer className="border-t border-white/10 bg-black/70 backdrop-blur-xl">
      <div className="shell grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="flex flex-col items-start gap-4">
          <Wordmark />
          <p className="max-w-xs text-[0.8rem] text-muted">{copy.hero}</p>
        </div>
        <div className={col}>
          <p className={head}>Site</p>
          {[{ href: '#top', label: 'Home' }, ...links].map((l) => (
            <a key={l.href} href={l.href} onClick={go(l.href)} className="w-fit hover:text-white hover:underline">
              {l.label}
            </a>
          ))}
        </div>
        <div className={col}>
          <p className={head}>Work with us</p>
          <button type="button" onClick={() => open('launch')} className="w-fit text-left hover:text-white hover:underline">
            Create launch
          </button>
          <button type="button" onClick={() => open('signin')} className="w-fit text-left hover:text-white hover:underline">
            Sign in
          </button>
        </div>
        <div className={col}>
          <p className={head}>Contact</p>
          {x && (
            <a href={x.href} target="_blank" rel="noreferrer" className="flex w-fit items-center gap-2 hover:text-white hover:underline">
              <XLogo className="size-3" /> @newmediahq
            </a>
          )}
          <a href={`mailto:${brand.email}`} className="w-fit break-all hover:text-white hover:underline">
            {brand.email}
          </a>
        </div>
      </div>
      <div className="shell flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-5 text-[0.75rem] text-muted">
        <span>
          Copyright © {new Date().getFullYear()} {brand.name}. All rights reserved.
        </span>
        <span>Launch amplification on X</span>
      </div>
    </footer>
  )
}

/* ------------------------------ hero ------------------------------ */

/**
 * The opening: an abstract piece of space with a planet's rim rising at the bottom,
 * and one large statement over it. As the page scrolls, the words recede.
 */
export function Hero() {
  const open = useDialog()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.88])
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])
  const y = useTransform(scrollYProgress, [0, 1], [0, 90])
  return (
    <section ref={ref} id="top" aria-labelledby="hero-title" className="relative isolate flex min-h-[max(100svh,620px)] flex-col overflow-hidden">
      <motion.div style={{ scale, opacity, y }} className="shell flex w-full flex-1 flex-col items-center justify-center pt-24 pb-28 text-center sm:pt-24 sm:pb-36 [@media(max-height:520px)]:!pt-16 [@media(max-height:520px)]:!pb-20">
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease, delay: 0.1 }} className="ignite text-[1.05rem] font-semibold tracking-[-0.01em] sm:text-[1.25rem] [@media(max-height:520px)]:hidden">
          {brand.name}
        </motion.p>
        <motion.h1
          id="hero-title"
          initial={{ opacity: 0, y: 30, filter: 'blur(14px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.5, ease, delay: 0.2 }}
          className="headline mt-4 max-w-[13ch] text-[clamp(2.3rem,7.6vw,7rem)] leading-[1.0] [@media(max-height:520px)]:!mt-0 [@media(max-height:520px)]:max-w-[22ch] [@media(max-height:520px)]:!text-[2.4rem]"
        >
          Launch amplification on X <span className="ignite">for AI companies.</span>
        </motion.h1>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease, delay: 0.55 }} className="flex flex-col items-center">
          <p className="mt-5 max-w-[36rem] text-[0.95rem] leading-snug font-medium text-pretty text-white/70 sm:mt-7 sm:text-[1.25rem] [@media(max-height:520px)]:!mt-3 [@media(max-height:520px)]:!text-[0.95rem]">{copy.sub}</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-4 sm:mt-9 [@media(max-height:520px)]:!mt-5">
            <button type="button" onClick={() => open('launch')} className="h-12 rounded-full bg-white px-6 text-[1rem] font-medium text-black shadow-[0_0_0_1px_rgb(255_255_255/0.4),0_10px_50px_-6px_rgb(165_147_255/0.65)] transition-[transform,box-shadow] duration-500 hover:scale-[1.04] hover:shadow-[0_0_0_1px_rgb(255_255_255/0.6),0_14px_70px_-4px_rgb(255_138_92/0.7)]">
              Create launch
            </button>
            <a href="#launches" onClick={go('#launches')} className="group flex items-center gap-0.5 text-[1.05rem] text-accent hover:underline">
              See launches
              <ChevronRight size={18} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
            </a>
          </div>
        </motion.div>
      </motion.div>
      <div className="absolute inset-x-0 bottom-0 pb-5 sm:pb-7">
        <LogoFlow className="text-white" />
      </div>
    </section>
  )
}

/* ------------------------------ sections ------------------------------ */

export function LogoFlow({ className }: { className?: string }) {
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {logoRow.map((n) => (
        <li key={n} className="flex h-12 shrink-0 items-center px-7 opacity-50 transition-opacity hover:opacity-100 sm:px-10">
          <ClientLogo name={n} height={21} />
        </li>
      ))}
    </ul>
  )
  return (
    <div aria-label="Clients" role="group" className={cn('logo-flow flex overflow-hidden', className)}>
      <ul className="flex w-max shrink-0">
        <li>{row()}</li>
        <li>{row(true)}</li>
      </ul>
    </div>
  )
}

const figures = [
  // All views across every launch campaign (Abhay's figure).
  { v: 100, f: (n: number) => `${Math.round(n)}M+`, k: 'Views across all launch campaigns' },
  { v: 200, f: (n: number) => `$${Math.round(n)}M+`, k: 'Raised by companies we have launched' },
  { v: 30, f: (n: number) => `${Math.round(n)}+`, k: 'Launches' },
  { v: 14, f: (n: number) => `${Math.round(n)}+`, k: 'AI companies' },
]

/** The numbers, very large, with room around each. */
export function Figures() {
  return (
    <section aria-labelledby="figures-title" className="relative overflow-hidden py-28 sm:py-44">
      <div aria-hidden className="absolute top-1/2 left-1/2 h-[60%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(107_77_255/0.16),transparent)]" />
      <div className="shell relative">
        <Heading id="figures-title" label="By the numbers">
          Reach you can measure.
        </Heading>
        <dl className="mx-auto mt-20 grid max-w-5xl gap-x-10 gap-y-16 text-center sm:mt-28 sm:grid-cols-2 sm:gap-y-24">
          {figures.map((s, k) => (
            <Rise key={s.k} delay={(k % 2) * 0.12} className="flex flex-col">
              <dt className="order-2 mt-3 text-[1rem] font-medium text-muted sm:text-[1.15rem]">{s.k}</dt>
              <dd className="headline ignite num order-1 px-2 text-[clamp(3.4rem,8.4vw,7.6rem)] leading-[1]">
                <Count to={s.v} format={s.f} />
              </dd>
            </Rise>
          ))}
        </dl>
      </div>
    </section>
  )
}

/** Views rounded down to two significant figures, so the figure never overstates: 813,812 reads "810K+". */
export function roundDown(n: number) {
  const unit = n >= 1e6 ? 1e6 : 1e3
  const v = n / unit
  const digits = v >= 10 ? 0 : 1
  return `${Math.floor(v * 10 ** digits) / 10 ** digits}${unit === 1e6 ? 'M' : 'K'}+`
}

/**
 * One launch post, drawn like the post on X, with its launch clip playing silently
 * while on screen. Not a link. Fixed rhythm so every card in a row lines up.
 */
export function PostCard({ p }: { p: Post }) {
  const box = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const seen = useInView(box, { margin: '120px 0px' })
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const v = video.current
    if (!v || prefersReducedMotion()) return
    if (seen) v.play().catch(() => {})
    else v.pause()
  }, [seen])
  return (
    <article onPointerMove={spotlight} className="glass spot flex h-full flex-col rounded-[28px] p-6">
      <div className="flex items-center gap-3">
        <Avatar p={p} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[0.95rem] font-semibold">{p.name}</p>
          <p className="truncate text-[0.8rem] text-muted">
            @{p.handle} · {when(p.date)}
          </p>
        </div>
        <XLogo className="size-4 shrink-0 text-muted" />
      </div>
      <p className="mt-4 line-clamp-3 min-h-[4.35em] text-[0.93rem] leading-[1.45] text-white/85">{p.text.replace(/\s*\n+\s*/g, ' ')}</p>
      <div ref={box} className="relative mt-5 aspect-video overflow-hidden rounded-[18px] bg-white/5">
        <img src={art(`x/p-${p.id}.webp`)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <video
          ref={video}
          src={art(`clips/${p.id}.mp4`)}
          muted
          loop
          playsInline
          preload="none"
          onCanPlay={() => setReady(true)}
          className={cn('pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700', ready ? 'opacity-100' : 'opacity-0')}
        />
      </div>
      <div className="mt-auto flex items-end justify-between pt-6">
        <p className="leading-none">
          <span className="headline num text-[1.9rem]">{roundDown(p.views)}</span>
          <span className="ml-2 text-[0.85rem] text-muted">views</span>
        </p>
        <span className="flex h-6 items-center text-white/60">
          <ClientLogo name={p.brand} height={15} />
        </span>
      </div>
    </article>
  )
}

export function BookPanel({ compact: small }: { compact?: boolean }) {
  return brand.calendly ? (
    <iframe
      title="Book a call on Calendly"
      src={`${brand.calendly}?hide_gdpr_banner=1&embed_type=Inline&embed_domain=${location.hostname}`}
      // Calendly's free plan has no dark theme, so the frame is inverted and re-hued to sit dark.
      className={cn('w-full rounded-[20px] bg-white [filter:invert(0.92)_hue-rotate(180deg)]', small ? 'h-[560px]' : 'h-[700px]')}
    />
  ) : (
    <BookingCalendar className="border border-line !shadow-none dark:!ring-0" />
  )
}

/** A launch post in the scrolling wall: author, words, picture, views. Not a link. */
function PostTile({ p, fluid }: { p: Post; fluid?: boolean }) {
  return (
    <article onPointerMove={spotlight} className={cn('glass spot flex shrink-0 flex-col rounded-[24px] p-5', fluid ? 'h-full w-full' : 'w-[272px] sm:w-[340px]')}>
      <div className="flex items-center gap-3">
        <Avatar p={p} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[0.9rem] font-semibold">{p.name}</p>
          <p className="truncate text-[0.78rem] text-muted">
            @{p.handle} · {when(p.date)}
          </p>
        </div>
        <XLogo className="size-4 shrink-0 text-muted" />
      </div>
      <p className="mt-3 line-clamp-3 min-h-[4.2em] text-[0.88rem] leading-[1.4] text-white/80">{p.text.replace(/\s*\n+\s*/g, ' ')}</p>
      <div className="mt-4 aspect-video overflow-hidden rounded-[16px] bg-white/5">
        {p.poster !== false ? (
          <img src={art(`x/p-${p.id}.webp`)} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-white/70">
            <ClientLogo name={p.brand} height={26} />
          </div>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <p className="leading-none">
          <span className="headline num text-[1.5rem]">{roundDown(p.views)}</span>
          <span className="ml-2 text-[0.8rem] text-muted">views</span>
        </p>
        <span className="flex h-5 items-center text-white/55">
          <ClientLogo name={p.brand} height={14} />
        </span>
      </div>
    </article>
  )
}

/** Every launch post, in two rows drifting in opposite directions. Hover to pause and read. */
export function PostStream() {
  const rows = [byViews.filter((_, k) => k % 2 === 0), byViews.filter((_, k) => k % 2 === 1)]
  return (
    <section aria-labelledby="posts-title" className="overflow-hidden py-28 sm:py-40">
      <div className="shell">
        <Heading id="posts-title" label="The feed">
          Every launch in the feed
        </Heading>
      </div>
      <Rise className="logo-flow mt-16 flex flex-col gap-5 sm:mt-20">
        {rows.map((row, r) => (
          <div key={r} className="flex overflow-hidden">
            <div className="post-row flex w-max shrink-0 gap-5 pr-5" data-reverse={r === 1} style={{ '--dur': `${row.length * 9}s` } as React.CSSProperties}>
              {[...row, ...row].map((p, k) => (
                <div key={`${p.id}-${k}`} aria-hidden={k >= row.length || undefined}>
                  <PostTile p={p} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </Rise>
    </section>
  )
}

/** The selected launches, in the order agreed with Abhay, as one moving strip of clips. Hover to pause. */
export function LaunchReel({ list }: { list: Post[] }) {
  const [all, setAll] = useState(false)
  return (
    <section id="launches" aria-labelledby="launches-title" className="overflow-hidden py-28 sm:py-40">
      <div className="shell">
        <Heading
          id="launches-title"
          label="Launches"
          action={
            <button
              type="button"
              aria-expanded={all}
              aria-controls="all-launches"
              onClick={() => setAll((v) => !v)}
              className="glass flex h-11 items-center gap-2 rounded-full px-5 text-[0.95rem] font-medium transition-colors hover:bg-white/15 aria-expanded:bg-white aria-expanded:text-black"
            >
              {all ? 'Hide all launches' : 'View all launches'}
              <span className="num opacity-60">{posts.length}</span>
            </button>
          }
        >
          Selected launches
        </Heading>
      </div>
      <AnimatePresence initial={false}>
        {all && (
          <motion.div id="all-launches" key="all" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.7, ease }} className="overflow-hidden">
            <ul className="shell grid gap-5 pt-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {byDate.map((p) => (
                <li key={p.id}>
                  <PostTile p={p} fluid />
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
      <Rise className="logo-flow mt-16 flex overflow-hidden sm:mt-20">
        <div className="post-row flex w-max shrink-0 gap-5 pr-5" style={{ '--dur': `${list.length * 11}s` } as React.CSSProperties}>
          {[...list, ...list].map((p, k) => (
            <div key={`${p.id}-${k}`} aria-hidden={k >= list.length || undefined} className="w-[300px] shrink-0 sm:w-[380px]">
              <PostCard p={p} />
            </div>
          ))}
        </div>
      </Rise>
    </section>
  )
}

/** "Our clients are backed by": investor logos drifting in a faded strip. */
export function BackersStrip() {
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {firms.map((f) => (
        <li key={f} className="flex h-16 shrink-0 items-center px-9 text-white/55 transition-colors hover:text-white sm:px-14">
          <ClientLogo name={f} height={26} />
        </li>
      ))}
    </ul>
  )
  return (
    <section aria-labelledby="backers-title" className="bg-black py-28 sm:py-40">
      <div className="shell">
        <Heading id="backers-title" label="Backers">
          Our clients are backed by
        </Heading>
      </div>
      <Rise className="logo-flow mt-14 flex overflow-hidden sm:mt-16">
        <ul className="flex w-max shrink-0 [animation-duration:40s]">
          <li>{row()}</li>
          <li>{row(true)}</li>
        </ul>
      </Rise>
    </section>
  )
}

/** True on phone-width screens; follows resizes. */
function useNarrow() {
  const query = '(max-width: 639px)'
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setNarrow(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return narrow
}

// Node positions in percent of the stage: wide on desktop, tall on phones.
const wide: [number, number][] = [[17, 20], [8, 50], [17, 80], [83, 20], [92, 50], [83, 80], [30, 8], [50, 8], [70, 8], [37, 92], [63, 92]]
const tall: [number, number][] = [[27, 7], [73, 7], [14, 27], [86, 27], [14, 50], [86, 50], [14, 73], [86, 73], [18, 94], [50, 94], [82, 94]]

/**
 * "AI companies we have launched" as a constellation: each client is a glass node
 * linked to the New Media mark, and light runs out along the links. Every logo sits
 * in the same box, so none looks bigger than another. Hover a client to light its link.
 */
export function ClientNetwork() {
  const narrow = useNarrow()
  const pts = narrow ? tall : wide
  const [hover, setHover] = useState<string | null>(null)
  return (
    <section id="clients" aria-labelledby="clients-title" className="relative overflow-hidden py-28 sm:py-40">
      <div className="shell">
        <Heading id="clients-title" label="Clients">
          AI companies we have launched
        </Heading>
        <Rise>
          <div className="relative mx-auto mt-14 aspect-[4/5] w-full max-w-[1000px] sm:mt-20 sm:aspect-[16/9]">
            <span aria-hidden className="hub-glow absolute top-1/2 left-1/2 h-[70%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(107_77_255/0.35),rgb(255_138_92/0.08)_60%,transparent)] blur-2xl" />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 h-full w-full">
              <defs>
                <linearGradient id="net-line" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#6ea8ff" />
                  <stop offset="0.5" stopColor="#a593ff" />
                  <stop offset="1" stopColor="#ff8a5c" />
                </linearGradient>
              </defs>
              {pts.map(([x, y], k) => (
                <line
                  key={k}
                  x1="50"
                  y1="50"
                  x2={x}
                  y2={y}
                  stroke={hover === logoRow[k] ? 'url(#net-line)' : 'rgb(255 255 255 / 0.14)'}
                  strokeWidth={hover === logoRow[k] ? 1.5 : 1}
                  vectorEffect="non-scaling-stroke"
                  className="transition-[stroke] duration-300"
                />
              ))}
            </svg>
            {pts.map(([x, y], k) => (
              <span
                key={`pulse-${k}`}
                aria-hidden
                className="net-pulse absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_3px_rgb(165_147_255/0.9)]"
                style={{ '--x': `${x}%`, '--y': `${y}%`, animationDelay: `${k * 0.7}s` } as React.CSSProperties}
              />
            ))}
            <div className="absolute top-1/2 left-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[conic-gradient(from_200deg,#6ea8ff,#a593ff,#ff8a5c,#6ea8ff)] p-[1.5px] shadow-[0_0_90px_10px_rgb(107_77_255/0.35)] sm:size-28">
              <span className="grid size-full place-items-center rounded-full bg-black">
                <Mark className="size-8 text-white sm:size-11" />
              </span>
            </div>
            <ul>
              {logoRow.map((n, k) => (
                <li
                  key={n}
                  onPointerEnter={() => setHover(n)}
                  onPointerLeave={() => setHover(null)}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${pts[k][0]}%`, top: `${pts[k][1]}%` }}
                >
                  <span className="flex h-10 w-[86px] items-center justify-center rounded-full border border-white/10 bg-white/[0.05] px-3 text-white/75 backdrop-blur-md transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white sm:h-12 sm:w-[140px] sm:px-5">
                    {/* One box for every logo: wide marks fill the width, compact ones the height. */}
                    <span className="flex h-3.5 w-full items-center justify-center sm:h-5 [&>span]:!h-full [&>span]:!w-full">
                      <ClientLogo name={n} height={20} />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Rise>
      </div>
    </section>
  )
}

/** The close: "Your launch is next" under a planet's rim seen from above, then the calendar. */
export function Launch() {
  const steps = ['Pick a time, shown in your time zone', 'Bring your launch and your date', 'Leave with a plan for launch hour']
  return (
    <section id="book" aria-labelledby="book-title" className="relative isolate overflow-hidden pt-60 pb-24 sm:pt-48 sm:pb-36">
      <div className="shell">
        <Rise className="flex flex-col items-center text-center">
          <p className="ignite text-[1rem] font-semibold sm:text-[1.15rem]">Book a call</p>
          <h2 id="book-title" className="headline mt-3 text-[clamp(2.8rem,8vw,7rem)] leading-[0.98]">
            Your launch <span className="ignite">is next.</span>
          </h2>
          <p className="mt-6 text-[1.05rem] font-medium text-white/70 sm:text-[1.3rem]">30 minutes. Your launch, your date, our plan.</p>
        </Rise>
        <Rise delay={0.1}>
          <ol className="mx-auto mt-14 grid max-w-4xl gap-6 text-center sm:grid-cols-3">
            {steps.map((t, k) => (
              <li key={t} className="flex flex-col items-center gap-2">
                <span className="headline ignite num text-[1.6rem]">0{k + 1}</span>
                <span className="max-w-[16rem] text-[0.98rem] text-white/75">{t}</span>
              </li>
            ))}
          </ol>
        </Rise>
        <Rise delay={0.15} className="mx-auto mt-16 max-w-[1040px]">
          <div className="glass rounded-[32px] p-2 shadow-[0_60px_160px_-40px_rgb(107_77_255/0.55)]">
            {brand.calendly ? (
              <iframe
                title="Book a call on Calendly"
                src={`${brand.calendly}?hide_gdpr_banner=1&embed_type=Inline&embed_domain=${location.hostname}`}
                loading="lazy"
                // Calendly's free plan has no dark theme, so the frame is inverted and re-hued to sit dark on the page.
                className="block h-[660px] w-full rounded-[26px] bg-white [filter:invert(0.92)_hue-rotate(180deg)] sm:h-[700px]"
              />
            ) : (
              <BookingCalendar className="border border-line !shadow-none dark:!ring-0" />
            )}
          </div>
        </Rise>
      </div>
    </section>
  )
}
