import { AnimatePresence, motion, useInView } from 'motion/react'
import { X as Close } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { BookingCalendar } from '@/components/BookingCalendar'
import markUrl from '@/assets/logos/nm-mark.webp'
import { ClientLogo } from '@/components/ClientLogo'
import { ThemeToggle } from '@/components/ThemeToggle'
import { backing, brand, logoRow, posts, type Post } from '@/content'
import { art } from '@/lib/paths'
import { scrollToHash } from '@/lib/scroll'
import { cn, prefersReducedMotion } from '@/lib/utils'
import { MiniBars } from './charts'
import { NetworkField } from './network'

export const ease = [0.16, 1, 0.3, 1] as const
export const byViews = [...posts].sort((a, b) => b.views - a.views)
export const byDate = [...posts].sort((a, b) => b.date.localeCompare(a.date))
export const companies = new Set(posts.map((p) => p.brand)).size
const firms = ['Khosla Ventures', 'Insight Partners', 'Felicis', 'Peak XV', 'Mayfield', 'Amplify Partners', 'Gradient Ventures']
const when = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })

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
  deliverables: [
    { k: 'Launch spec', v: 'Narrative, demo cut, ICP map' },
    { k: 'Operator graph', v: 'Seeded, briefed, scheduled' },
    { k: 'Hour-one execution', v: 'Coordinated native posts' },
    { k: 'Follow-on', v: '30 days of coverage' },
    { k: 'Attribution', v: 'By account and by post' },
  ],
  faqs: [
    { q: 'Which platforms?', a: 'X first. LinkedIn on request.' },
    { q: 'How much lead time?', a: 'Two weeks is ideal. Five days is possible.' },
    { q: 'Are posts disclosed?', a: 'Yes. Paid posts are disclosed in line with platform rules and FTC guidance.' },
    { q: 'How are results reported?', a: 'A live view during launch week, then a full report by account and post.' },
    { q: 'Who do you work with?', a: 'AI and technology companies, from seed to late stage.' },
  ],
}

/* ---------------------------- small parts ---------------------------- */

export const XLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)

/** The New Media mark: a lightning-stroke N cut out of a square. Drawn in the current text colour, so it works on any background. */
export function Mark({ className }: { className?: string }) {
  const url = `url(${markUrl})`
  return <span aria-hidden className={cn('inline-block shrink-0 bg-current', className)} style={{ WebkitMask: `${url} center / contain no-repeat`, mask: `${url} center / contain no-repeat` }} />
}

/** The name, capitalised, beside the mark. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <Mark className="size-7 sm:size-8" />
      <span className="num text-[1rem] font-semibold tracking-[0.04em] whitespace-nowrap uppercase min-[380px]:text-[1.12rem] sm:text-[1.25rem] sm:tracking-[0.05em]">{brand.name}</span>
    </span>
  )
}

/** Scrolls to a section of the one page instead of jumping. */
export const go = (href: string) => (e: React.MouseEvent) => {
  e.preventDefault()
  scrollToHash(href)
}

/** Moves the card's spotlight (see .spot in index.css) with the pointer. */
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
      const k = Math.min(1, (t - t0) / 1600)
      setN(to * (1 - Math.pow(1 - k, 4)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, to])
  return <span ref={ref}>{format(n)}</span>
}

function Avatar({ p }: { p: Post }) {
  if (p.avatar === false) {
    return (
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-fg/10 text-sm font-semibold">
        {p.name[0]}
      </span>
    )
  }
  return <img src={art(`x/av-${p.handle}.webp`)} alt="" width={36} height={36} loading="lazy" className="size-9 shrink-0 rounded-full bg-fg/10 object-cover" />
}

/** Section heading: a small label, the title, and an optional one-line note. All left-aligned on the grid. */
export function Heading({ id, children, note, label, center }: { id: string; children: React.ReactNode; note?: string; label?: string; center?: boolean }) {
  return (
    <div className={cn(center && 'flex flex-col items-center text-center')}>
      {label && <p className="mono-label mb-3">{label}</p>}
      <h2 id={id} className="display text-[clamp(1.55rem,2.4vw,2.1rem)] tracking-[-0.03em]">
        {children}
      </h2>
      {note && <p className="mt-2 max-w-xl text-[0.95rem] text-muted text-pretty">{note}</p>}
    </div>
  )
}

/** One header row used by every section: heading on the left, an action on the right, same baseline. */
export function SectionHead({ id, label, title, note, action }: { id: string; label?: string; title: React.ReactNode; note?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <Heading id={id} label={label} note={note}>
        {title}
      </Heading>
      {action && <div className="shrink-0">{action}</div>}
    </div>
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
          <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-sm" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.35, ease }}
            data-lenis-prevent
            className="relative max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-page p-6 shadow-2xl sm:p-8"
          >
            <button type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 grid size-9 place-items-center rounded-full text-muted hover:bg-fg/10 hover:text-fg">
              <Close size={18} />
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
        <p className="mono-label">Create launch</p>
        <h2 className="display mt-3 text-[1.6rem] tracking-[-0.03em]">Book your launch slot</h2>
        <p className="mt-2 text-[0.95rem] text-muted">30 minutes. Pick a time, bring your date.</p>
        <div className="mt-6">
          <BookPanel compact />
        </div>
      </Sheet>
      <Sheet open={open === 'signin'} onClose={close} title="Sign in">
        <p className="mono-label">Sign in</p>
        <h2 className="display mt-3 text-[1.6rem] tracking-[-0.03em]">Connect your X account</h2>
        <p className="mt-2 text-[0.95rem] text-muted">Track your launches and see live reach in one view.</p>
        {brand.xAuthUrl ? (
          <a href={brand.xAuthUrl} className="mt-7 flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-fg font-semibold text-page transition-opacity hover:opacity-85">
            <XLogo className="size-4" /> Continue with X
          </a>
        ) : (
          <>
            <button type="button" disabled className="mt-7 flex h-12 w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-full bg-fg/80 font-semibold text-page opacity-60">
              <XLogo className="size-4" /> Continue with X
            </button>
            <p className="mt-3 text-center text-[0.8rem] text-muted">Sign-in opens soon. Until then, book a call to start a launch.</p>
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

/** Sits light over each page's photograph, then turns solid once the page scrolls. */
export function TopBar() {
  const open = useDialog()
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300', solid ? 'border-line bg-page/80 text-fg backdrop-blur-xl' : 'border-transparent text-white')}>
      <nav aria-label="Main" className="shell grid h-16 grid-cols-[1fr_auto] items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
        <a href="#top" onClick={go('#top')} aria-label={`${brand.name}, back to top`} className="justify-self-start">
          <Wordmark />
        </a>
        <ul className="hidden items-center gap-1 rounded-full border border-current/15 p-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={go(l.href)} className="flex h-8 items-center rounded-full px-3.5 text-[0.86rem] font-medium whitespace-nowrap opacity-70 transition-opacity hover:opacity-100">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5 justify-self-end">
          <ThemeToggle className="size-9 max-sm:hidden" />
          <button type="button" onClick={() => open('signin')} className="flex h-9 items-center gap-2 rounded-full px-3 text-[0.86rem] font-medium opacity-80 transition-opacity hover:opacity-100">
            <XLogo className="size-3.5" />
            <span className="whitespace-nowrap max-lg:hidden">Sign in</span>
          </button>
          <button
            type="button"
            onClick={() => open('launch')}
            className={cn('flex h-9 items-center gap-1.5 rounded-full px-4 text-[0.86rem] font-semibold whitespace-nowrap transition-colors', solid ? 'bg-fg text-page hover:bg-fill hover:text-white' : 'bg-white text-black hover:bg-fill hover:text-white')}
          >
            Create launch
          </button>
        </div>
      </nav>
      {/* Phone: the page links sit in a second row. */}
      <ul className="shell flex h-10 items-center gap-6 text-[0.86rem] md:hidden">
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} onClick={go(l.href)} className="font-medium opacity-70">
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
  const col = 'flex flex-col gap-3 text-[0.9rem]'
  return (
    <footer className="border-t border-line">
      <div className="shell grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="flex flex-col items-start gap-5">
          <Wordmark />
          <p className="max-w-xs text-[0.9rem] text-muted">{copy.hero}</p>
          <button type="button" onClick={() => open('launch')} className="h-10 rounded-full bg-fg px-4 text-[0.88rem] font-semibold text-page transition-colors hover:bg-fill hover:text-white">
            Create launch
          </button>
        </div>
        <div className={col}>
          <p className="mono-label mb-1">Site</p>
          {[{ href: '#top', label: 'Home' }, ...links].map((l) => (
            <a key={l.href} href={l.href} onClick={go(l.href)} className="w-fit hover:text-accent">
              {l.label}
            </a>
          ))}
        </div>
        <div className={col}>
          <p className="mono-label mb-1">Work with us</p>
          <a href="#book" onClick={go('#book')} className="w-fit hover:text-accent">
            Book a call
          </a>
          <button type="button" onClick={() => open('signin')} className="w-fit text-left hover:text-accent">
            Sign in
          </button>
        </div>
        <div className={col}>
          <p className="mono-label mb-1">Contact</p>
          {x && (
            <a href={x.href} target="_blank" rel="noreferrer" className="flex w-fit items-center gap-2 hover:text-accent">
              <XLogo className="size-3.5" /> @newmediahq
            </a>
          )}
          <a href={`mailto:${brand.email}`} className="w-fit hover:text-accent">
            {brand.email}
          </a>
        </div>
      </div>
      <div className="shell flex flex-wrap items-center justify-between gap-3 border-t border-line py-5 text-[0.75rem] text-muted">
        <span>
          © {new Date().getFullYear()} {brand.name}
        </span>
        <span>Launch amplification on X</span>
      </div>
    </footer>
  )
}

/* ------------------------------ heroes ------------------------------ */

type HeroProps = {
  /** A background in public/art/bg. */
  img: string
  title: React.ReactNode
  sub?: React.ReactNode
  label?: React.ReactNode
  children?: React.ReactNode
  /** Which part of the picture stays in frame when the screen crops it. */
  pos?: string
  tall?: boolean
  /** Where the words sit, so the subject of the picture stays clear: high, centred or low. */
  align?: 'top' | 'center' | 'low'
  foot?: React.ReactNode
}

/**
 * Every page opens on a full-bleed launch or lunar scene with centred words. Only a light
 * wash at the top (for the menu) and the bottom (into the page) sits over the picture.
 */
export function PageHero({ img, title, sub, label, children, pos = '50% 50%', tall, align = 'center', foot }: HeroProps) {
  return (
    <section className={cn('relative isolate flex flex-col overflow-hidden bg-black text-white', tall ? 'min-h-[max(100svh,700px)] sm:min-h-[max(100svh,720px)]' : 'min-h-[82svh]')}>
      <motion.img
        src={art(`bg/${img}.webp`)}
        alt=""
        fetchPriority="high"
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 2.4, ease }}
        style={{ objectPosition: pos }}
        // Phones: the photo starts lower, fading in at its top edge, so the astronaut stands clear of the words.
        className="absolute inset-x-0 top-0 -z-20 h-full w-full object-cover max-sm:top-[14%] max-sm:[mask-image:linear-gradient(180deg,transparent,#000_14%)]"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/0.45)_0%,rgb(0_0_0/0.08)_26%,rgb(0_0_0/0.08)_60%,rgb(0_0_0/0.7)_100%)]" />
      <div className={cn('shell flex w-full flex-1 flex-col items-center pt-32 pb-16 text-center', { top: 'justify-start sm:pt-[max(17svh,7.5rem)]', center: 'justify-center', low: 'justify-end sm:pb-[9svh]' }[align])}>
        {label && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.2 }} className="mono-label mb-5 flex items-center gap-2 !text-white/75">
            {label}
          </motion.div>
        )}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease, delay: 0.15 }}
          className="display max-w-[18ch] text-[clamp(1.8rem,4vw,3.25rem)] leading-[1.06] 2xl:text-[3.9rem] tracking-[-0.04em] text-balance [text-shadow:0_2px_30px_rgb(0_0_0/0.35)]"
        >
          {title}
        </motion.h1>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.35 }} className="flex flex-col items-center">
          {sub && <p className="mt-4 max-w-[34rem] text-[0.92rem] leading-relaxed text-pretty text-white/80 [text-shadow:0_1px_20px_rgb(0_0_0/0.4)] sm:mt-5 sm:text-[1.04rem] 2xl:max-w-[40rem] 2xl:text-[1.15rem]">{sub}</p>}
          {children && <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:mt-8 sm:gap-3">{children}</div>}
        </motion.div>
      </div>
      {foot}
    </section>
  )
}

/* ------------------------------ sections ------------------------------ */

export function LogoFlow({ className }: { className?: string }) {
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {logoRow.map((n) => (
        <li key={n} className="flex h-12 shrink-0 items-center px-7 opacity-55 transition-opacity hover:opacity-100 sm:px-10">
          <ClientLogo name={n} height={22} />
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

/** Four figures, each with the data behind it drawn underneath. */
export function Figures() {
  const months = [...new Set(byDate.map((p) => p.date.slice(0, 7)))].sort()
  const perBrand = [...new Set(posts.map((p) => p.brand))].map((b) => ({ b, n: posts.filter((p) => p.brand === b).length })).sort((a, b) => b.n - a.n)
  const items = [
    // All views across every launch campaign (Abhay's figure), so no per-post chart under it.
    { v: 100, f: (n: number) => `${Math.round(n)}M+`, k: 'Views across all launch campaigns' },
    { v: 200, f: (n: number) => `$${Math.round(n)}M+`, k: 'Raised by companies we have launched', bars: backing.map((b) => b.amount), labels: backing.map((b) => b.client), fmt: (n: number) => `$${n}M` },
    {
      v: 30,
      f: (n: number) => `${Math.round(n)}+`,
      k: 'Launches',
      bars: months.map((m) => posts.filter((p) => p.date.startsWith(m)).length),
      labels: months.map((m) => new Date(`${m}-15`).toLocaleDateString('en', { month: 'short', year: '2-digit' })),
      fmt: (n: number) => `${n}`,
    },
    { v: 14, f: (n: number) => `${Math.round(n)}+`, k: 'AI companies', bars: perBrand.map((x) => x.n), labels: perBrand.map((x) => x.b), fmt: (n: number) => `${n} launch${n > 1 ? 'es' : ''}` },
  ]
  return (
    <section aria-label="Results" className="border-b border-line">
      <dl className="shell grid grid-cols-2 lg:grid-cols-4">
        {items.map((s, k) => (
          <div key={s.k} className={cn('flex flex-col border-line py-8', k % 2 === 1 ? 'border-l pl-5 sm:pl-8' : 'pr-5 sm:pr-8', k >= 2 && 'max-lg:border-t', k === 2 && 'lg:border-l lg:pl-8')}>
            <dt className="order-2 mt-2 text-[0.84rem] text-muted">{s.k}</dt>
            <dd className="num order-1 text-[clamp(1.6rem,2.6vw,2.2rem)] leading-none font-medium">
              <Count to={s.v} format={s.f} />
            </dd>
            {s.bars && <MiniBars className="order-3 mt-6" values={s.bars} labels={s.labels} format={s.fmt} />}
          </div>
        ))}
      </dl>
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
    <article onPointerMove={spotlight} className="spot flex h-full flex-col rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center gap-3">
        <Avatar p={p} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[0.92rem] font-semibold">{p.name}</p>
          <p className="truncate text-[0.8rem] text-muted">
            @{p.handle} · <span className="num">{when(p.date)}</span>
          </p>
        </div>
        <XLogo className="size-4 shrink-0 text-muted" />
      </div>
      <p className="mt-4 line-clamp-3 min-h-[4.35em] text-[0.92rem] leading-[1.45] text-fg/90">{p.text.replace(/\s*\n+\s*/g, ' ')}</p>
      <div ref={box} className="relative mt-4 aspect-video overflow-hidden rounded-xl border border-line bg-fg/5">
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
      <div className="mt-auto flex items-end justify-between pt-5">
        <p className="leading-none">
          <span className="num text-[1.45rem] font-medium">{roundDown(p.views)}</span>
          <span className="ml-1.5 text-[0.8rem] text-muted">views</span>
        </p>
        <span className="flex h-6 items-center text-fg/70">
          <ClientLogo name={p.brand} height={15} />
        </span>
      </div>
    </article>
  )
}

export function FaqList() {
  return (
    <ul className="border-t border-line">
      {copy.faqs.map((f) => (
        <li key={f.q} className="border-b border-line">
          <details className="group py-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[1rem] font-semibold transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
              {f.q}
              <span aria-hidden className="text-xl text-muted transition-transform duration-300 group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 max-w-xl text-muted">{f.a}</p>
          </details>
        </li>
      ))}
    </ul>
  )
}

export function BookPanel({ compact: small }: { compact?: boolean }) {
  return brand.calendly ? (
    <iframe
      title="Book a call on Calendly"
      src={`${brand.calendly}?hide_gdpr_banner=1&embed_type=Inline&embed_domain=${location.hostname}`}
      className={cn('w-full rounded-3xl border border-line bg-surface', small ? 'h-[560px]' : 'h-[700px]')}
    />
  ) : (
    <BookingCalendar className="border border-line !shadow-none dark:!ring-0" />
  )
}

/** A launch post in the scrolling wall: author, words, picture, views. Not a link. */
function PostTile({ p, fluid }: { p: Post; fluid?: boolean }) {
  return (
    <article className={cn('flex shrink-0 flex-col rounded-2xl border border-line bg-surface p-4', fluid ? 'h-full w-full' : 'w-[272px] sm:w-[340px]')}>
      <div className="flex items-center gap-3">
        <Avatar p={p} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[0.9rem] font-semibold">{p.name}</p>
          <p className="truncate text-[0.78rem] text-muted">
            @{p.handle} · <span className="num">{when(p.date)}</span>
          </p>
        </div>
        <XLogo className="size-4 shrink-0 text-muted" />
      </div>
      <p className="mt-3 line-clamp-3 min-h-[4.2em] text-[0.88rem] leading-[1.4] text-fg/85">{p.text.replace(/\s*\n+\s*/g, ' ')}</p>
      <div className="mt-3 aspect-video overflow-hidden rounded-xl border border-line bg-fg/5">
        {p.poster !== false ? (
          <img src={art(`x/p-${p.id}.webp`)} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-fg/70">
            <ClientLogo name={p.brand} height={26} />
          </div>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <p className="leading-none">
          <span className="num text-[1.2rem] font-medium">{roundDown(p.views)}</span>
          <span className="ml-1.5 text-[0.78rem] text-muted">views</span>
        </p>
        <span className="flex h-5 items-center text-fg/65">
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
    <section aria-labelledby="posts-title" className="overflow-hidden border-t border-line bg-[linear-gradient(180deg,var(--base),color-mix(in_srgb,var(--base)_70%,#000)_50%,var(--base))] py-20 sm:py-24">
      <div className="shell">
        <Heading id="posts-title" center>
          Every launch in the feed
        </Heading>
      </div>
      <div className="logo-flow mt-10 flex flex-col gap-4 sm:mt-12 sm:gap-5">
        {rows.map((row, r) => (
          <div key={r} className="flex overflow-hidden">
            <div className="post-row flex w-max shrink-0 gap-4 pr-4 sm:gap-5 sm:pr-5" data-reverse={r === 1} style={{ '--dur': `${row.length * 9}s` } as React.CSSProperties}>
              {[...row, ...row].map((p, k) => (
                <div key={`${p.id}-${k}`} aria-hidden={k >= row.length || undefined}>
                  <PostTile p={p} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}


/** The selected launches, in the order agreed with Abhay, as one moving strip of clips. Hover to pause. */
export function LaunchReel({ list }: { list: Post[] }) {
  const [all, setAll] = useState(false)
  return (
    <section id="launches" aria-labelledby="launches-title" className="overflow-hidden bg-[linear-gradient(180deg,var(--base),color-mix(in_srgb,var(--base)_70%,#000)_50%,var(--base))] py-20 sm:py-24">
      <div className="shell flex flex-wrap items-center justify-center gap-x-5 gap-y-4">
        <Heading id="launches-title" center>
          Selected launches
        </Heading>
        <button
          type="button"
          aria-expanded={all}
          aria-controls="all-launches"
          onClick={() => setAll((v) => !v)}
          className="flex h-9 items-center gap-2 rounded-full border border-line px-4 text-[0.86rem] font-semibold transition-colors hover:border-fg/40 aria-expanded:bg-fg aria-expanded:text-page"
        >
          {all ? 'Hide all launches' : `View all launches`}
          <span className="num text-muted">{posts.length}</span>
        </button>
      </div>
      <AnimatePresence initial={false}>
        {all && (
          <motion.div id="all-launches" key="all" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.6, ease }} className="overflow-hidden">
            <ul className="shell grid gap-4 pt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {byDate.map((p) => (
                <li key={p.id}>
                  <PostTile p={p} fluid />
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="logo-flow mt-10 flex overflow-hidden sm:mt-12">
        <div className="post-row flex w-max shrink-0 gap-4 pr-4 sm:gap-5 sm:pr-5" style={{ '--dur': `${list.length * 11}s` } as React.CSSProperties}>
          {[...list, ...list].map((p, k) => (
            <div key={`${p.id}-${k}`} aria-hidden={k >= list.length || undefined} className="w-[290px] shrink-0 sm:w-[360px]">
              <PostCard p={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/** "Our clients are backed by": investor logos drifting in a faded strip. */
export function BackersStrip() {
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {firms.map((f) => (
        <li key={f} className="flex h-16 shrink-0 items-center px-8 text-fg/60 transition-colors hover:text-fg sm:px-12">
          <ClientLogo name={f} height={26} />
        </li>
      ))}
    </ul>
  )
  return (
    <section aria-labelledby="backers-title" className="border-t border-line py-20 sm:py-24">
      <div className="shell">
        <Heading id="backers-title" center>
          Our clients are backed by
        </Heading>
      </div>
      <div className="logo-flow mt-10 flex overflow-hidden sm:mt-12">
        <ul className="flex w-max shrink-0 [animation-duration:40s]">
          <li>{row()}</li>
          <li>{row(true)}</li>
        </ul>
      </div>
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
 * "AI companies we have launched" as a network: each client is a node linked to the
 * New Media mark, and signals run out along the links. Every logo sits in the same
 * box, so none looks bigger than another. Hover a client to light its link.
 */
export function ClientNetwork() {
  const narrow = useNarrow()
  const pts = narrow ? tall : wide
  const [hover, setHover] = useState<string | null>(null)
  return (
    <section id="clients" aria-labelledby="clients-title" className="overflow-hidden border-t border-line py-20 sm:py-24">
      <div className="shell">
        <Heading id="clients-title" center>
          AI companies we have launched
        </Heading>
        <div className="relative mx-auto mt-10 aspect-[4/5] w-full max-w-[1000px] sm:mt-12 sm:aspect-[16/9]">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 h-full w-full">
            {pts.map(([x, y], k) => (
              <line
                key={k}
                x1="50"
                y1="50"
                x2={x}
                y2={y}
                stroke={hover === logoRow[k] ? 'var(--accent)' : 'var(--line)'}
                strokeWidth="1"
                strokeDasharray="3 5"
                vectorEffect="non-scaling-stroke"
                className="transition-[stroke] duration-300"
              />
            ))}
          </svg>
          {pts.map(([x, y], k) => (
            <span
              key={`pulse-${k}`}
              aria-hidden
              className="net-pulse absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_10px_2px_var(--accent)]"
              style={{ '--x': `${x}%`, '--y': `${y}%`, animationDelay: `${k * 0.7}s` } as React.CSSProperties}
            />
          ))}
          <div className="absolute top-1/2 left-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface shadow-[0_0_80px_10px_color-mix(in_srgb,var(--accent)_18%,transparent)] sm:size-28">
            <Mark className="size-9 text-fg sm:size-12" />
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
                <span className="flex h-10 w-[86px] items-center justify-center rounded-full border border-line bg-surface px-3 text-fg/75 transition-colors hover:border-fg/40 hover:text-fg sm:h-12 sm:w-[140px] sm:px-5">
                  {/* One box for every logo: wide marks fill the width, compact ones the height. */}
                  <span className="flex h-3.5 w-full items-center justify-center sm:h-5 [&>span]:!h-full [&>span]:!w-full">
                    <ClientLogo name={n} height={20} />
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/** The close: "Your launch is next" and the booking calendar in one section, over the live reach bars. */
export function Launch() {
  const steps = ['Pick a time, shown in your time zone', 'Bring your launch and your date', 'Leave with a plan for launch hour']
  return (
    <section id="book" aria-labelledby="book-title" className="relative isolate overflow-hidden bg-black text-white">
      <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(55%_45%_at_20%_15%,rgb(40_90_220/0.3),transparent_70%),radial-gradient(45%_40%_at_90%_90%,rgb(120_80_255/0.2),transparent_70%)]" />
      <NetworkField className="absolute inset-0 -z-10 h-full w-full" />
      <div className="shell grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="max-lg:text-center">
          <h2 id="book-title" className="display text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] tracking-[-0.04em] text-balance">
            Your launch is next.
          </h2>
          <p className="mt-4 text-[1rem] text-white/70 sm:text-[1.05rem]">30 minutes. Your launch, your date, our plan.</p>
          <ol className="mt-10 flex flex-col gap-3 max-lg:mx-auto max-lg:max-w-sm">
            {steps.map((t, k) => (
              <li key={t} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-left backdrop-blur">
                <span className="num grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-[0.8rem]">0{k + 1}</span>
                <span className="text-[0.95rem] text-white/85">{t}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-[1.75rem] border border-white/10 bg-[#0e0e10]/90 p-2 shadow-[0_40px_120px_-40px_rgb(40_90_220/0.6)] backdrop-blur">
          {brand.calendly ? (
            <iframe
              title="Book a call on Calendly"
              src={`${brand.calendly}?hide_gdpr_banner=1&embed_type=Inline&embed_domain=${location.hostname}`}
              loading="lazy"
              // Calendly's free plan has no dark theme, so the frame is inverted and re-hued to sit dark on the page.
              className="block h-[660px] w-full rounded-[1.4rem] bg-white [filter:invert(0.93)_hue-rotate(180deg)] sm:h-[700px]"
            />
          ) : (
            <BookingCalendar className="border border-line !shadow-none dark:!ring-0" />
          )}
        </div>
      </div>
    </section>
  )
}
