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
      <Mark className="size-7" />
      <span className="text-[0.95rem] font-bold tracking-[0.14em] whitespace-nowrap uppercase sm:text-[1rem]">{brand.name}</span>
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

/**
 * Section head, newspaper style: a full ink rule with the section number and name
 * above it, an optional action on the right of the rule, then the serif title.
 */
export function Heading({ id, children, note, label, n, action }: { id: string; children: React.ReactNode; note?: string; label?: string; n?: string; action?: React.ReactNode }) {
  return (
    <div>
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t-[1.5px] border-rule pt-2.5">
        <p className="mono-label !text-fg">
          {n && <span className="mr-2.5 text-accent">{n}</span>}
          {label}
        </p>
        {action}
      </div>
      <h2 id={id} className="display mt-6 text-[clamp(2.2rem,4.4vw,3.75rem)] sm:mt-8">
        {children}
      </h2>
      {note && <p className="mt-3 max-w-xl text-[1rem] text-muted text-pretty">{note}</p>}
    </div>
  )
}

/** Kept for sections that pass the title as a prop. */
export function SectionHead({ id, label, n, title, note, action }: { id: string; label?: string; n?: string; title: React.ReactNode; note?: string; action?: React.ReactNode }) {
  return (
    <Heading id={id} label={label} n={n} note={note} action={action}>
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
            className="relative max-h-[92svh] w-full max-w-lg overflow-y-auto border-[1.5px] border-rule bg-page p-6 shadow-[8px_8px_0_0_var(--rule)] sm:p-8"
          >
            <button type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 grid size-9 place-items-center text-muted hover:bg-fg/10 hover:text-fg">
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
        <h2 className="display mt-3 text-[2.2rem]">Book your launch slot</h2>
        <p className="mt-2 text-[0.95rem] text-muted">30 minutes. Pick a time, bring your date.</p>
        <div className="mt-6">
          <BookPanel compact />
        </div>
      </Sheet>
      <Sheet open={open === 'signin'} onClose={close} title="Sign in">
        <p className="mono-label">Sign in</p>
        <h2 className="display mt-3 text-[2.2rem]">Connect your X account</h2>
        <p className="mt-2 text-[0.95rem] text-muted">Track your launches and see live reach in one view.</p>
        {brand.xAuthUrl ? (
          <a href={brand.xAuthUrl} className="mt-7 flex h-12 w-full items-center justify-center gap-2.5 bg-fg font-semibold text-page transition-opacity hover:opacity-85">
            <XLogo className="size-4" /> Continue with X
          </a>
        ) : (
          <>
            <button type="button" disabled className="mt-7 flex h-12 w-full cursor-not-allowed items-center justify-center gap-2.5 bg-fg/80 font-semibold text-page opacity-60">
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

/** The paper bar with an ink rule under it, fixed at the top of the page. */
export function TopBar() {
  const open = useDialog()
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b-[1.5px] border-rule bg-page/95 text-fg backdrop-blur">
      <nav aria-label="Main" className="shell grid h-16 grid-cols-[1fr_auto] items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
        <a href="#top" onClick={go('#top')} aria-label={`${brand.name}, back to top`} className="justify-self-start">
          <Wordmark />
        </a>
        <ul className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={go(l.href)} className="mono text-[0.75rem] font-medium whitespace-nowrap uppercase transition-colors hover:text-accent">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1 justify-self-end">
          <ThemeToggle className="size-9 max-sm:hidden" />
          <button type="button" onClick={() => open('signin')} className="mono flex h-9 items-center gap-2 px-3 text-[0.75rem] font-medium uppercase transition-colors hover:text-accent">
            <XLogo className="size-3.5" />
            <span className="whitespace-nowrap max-lg:hidden">Sign in</span>
          </button>
          <button type="button" onClick={() => open('launch')} className="flex h-9 items-center bg-fill px-4 text-[0.86rem] font-semibold whitespace-nowrap text-white transition-colors hover:bg-fg hover:text-page">
            Create launch
          </button>
        </div>
      </nav>
      {/* Phone: the page links sit in a second row. */}
      <ul className="shell flex h-10 items-center gap-6 border-t border-line md:hidden">
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} onClick={go(l.href)} className="mono text-[0.72rem] font-medium uppercase">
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
  const col = 'flex flex-col gap-3 text-[0.92rem]'
  return (
    <footer className="overflow-hidden">
      <div className="shell">
        <div className="grid gap-12 border-t-[1.5px] border-rule py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="flex flex-col items-start gap-5">
            <Wordmark />
            <p className="max-w-xs text-[0.92rem] text-muted">{copy.hero}</p>
            <button type="button" onClick={() => open('launch')} className="h-10 bg-fill px-4 text-[0.88rem] font-semibold text-white transition-colors hover:bg-fg hover:text-page">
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
            <a href={`mailto:${brand.email}`} className="w-fit break-all hover:text-accent">
              {brand.email}
            </a>
          </div>
        </div>
        {/* The masthead again, set as the paper's last line. */}
        <p aria-hidden className="display -mb-[0.12em] border-t-[1.5px] border-rule pt-4 text-[22vw] leading-[0.85] tracking-[-0.035em] whitespace-nowrap sm:text-[min(20vw,18rem)]">
          New <em className="italic">Media</em>
        </p>
      </div>
      <div className="border-t-[1.5px] border-rule">
        <div className="shell mono flex flex-wrap items-center justify-between gap-3 py-4 text-[0.7rem] text-muted uppercase">
          <span>
            © {new Date().getFullYear()} {brand.name}
          </span>
          <span>Launch amplification on X</span>
        </div>
      </div>
    </footer>
  )
}

/* ------------------------------ masthead ------------------------------ */

const figures = [
  // All views across every launch campaign (Abhay's figure).
  { v: 100, f: (n: number) => `${Math.round(n)}M+`, k: 'Views across all launch campaigns' },
  { v: 200, f: (n: number) => `$${Math.round(n)}M+`, k: 'Raised by companies we have launched' },
  { v: 30, f: (n: number) => `${Math.round(n)}+`, k: 'Launches' },
  { v: 14, f: (n: number) => `${Math.round(n)}+`, k: 'AI companies' },
]

/**
 * The front page: a dateline, the name set as a newspaper masthead with the mark,
 * the headline and the four figures in ruled columns, then the clients on an ink ticker.
 */
export function Masthead({ children }: { children?: React.ReactNode }) {
  return (
    <section id="top" aria-labelledby="hero-title" className="pt-[106px] md:pt-[66px]">
      <div className="shell">
        <div className="mono flex justify-between gap-4 border-b border-rule py-2.5 text-[0.66rem] uppercase sm:text-[0.72rem] [@media(max-height:500px)]:hidden">
          <span>The launch desk for AI companies</span>
          <span className="max-sm:hidden">Distribution on X</span>
          <span className="max-lg:hidden">Hour one, measured to the impression</span>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease }}
          className="flex items-center justify-between gap-6 border-b-[1.5px] border-rule pt-3 pb-4 sm:pt-5 sm:pb-6 [@media(max-height:500px)]:!py-2"
        >
          <p aria-hidden className="display -ml-[0.04em] text-[min(24.5vw,17rem)] leading-[0.82] tracking-[-0.035em] whitespace-nowrap sm:text-[min(17vw,17rem)] [@media(max-height:500px)]:!text-[9vw]">
            New <em className="italic">Media</em>
          </p>
          <Mark className="aspect-square w-[min(12vw,11.5rem)] text-fill max-sm:hidden [@media(max-height:500px)]:!w-[6vw]" />
        </motion.div>
        <div className="grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.2 }} className="py-7 sm:py-9 lg:pr-12 [@media(max-height:500px)]:!py-4">
            <h1 id="hero-title" className="display text-[clamp(1.95rem,3.6vw,3.4rem)] leading-[1.02]">
              Launch amplification on X <em className="text-accent italic">for AI companies.</em>
            </h1>
            <p className="mt-4 max-w-[34rem] text-[0.95rem] leading-relaxed text-pretty text-muted sm:mt-5 sm:text-[1.06rem] [@media(max-height:500px)]:!mt-2 [@media(max-height:500px)]:max-w-none">{copy.sub}</p>
            {children && <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-8 [@media(max-height:500px)]:!mt-4">{children}</div>}
          </motion.div>
          <dl className="grid grid-cols-2 border-t border-rule lg:border-t-0 lg:border-l">
            {figures.map((s, k) => (
              <div key={s.k} className={cn('flex flex-col py-6 sm:py-8', k % 2 === 1 ? 'border-l border-line pl-5 sm:pl-7' : 'pr-5 sm:pr-7 lg:pl-7', k >= 2 && 'border-t border-line')}>
                <dt className="mono order-2 mt-2.5 text-[0.66rem] text-muted uppercase sm:text-[0.7rem]">{s.k}</dt>
                <dd className="num order-1 text-[clamp(2.6rem,5.2vw,4.75rem)] leading-[0.9]">
                  <Count to={s.v} format={s.f} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="flex items-center bg-deep text-on-deep">
        <span className="mono shrink-0 py-4 pr-2 pl-4 text-[0.66rem] font-medium text-soft uppercase sm:pl-8 lg:pl-12">Launched</span>
        <LogoFlow className="min-w-0 flex-1" />
      </div>
    </section>
  )
}

/* ------------------------------ sections ------------------------------ */

export function LogoFlow({ className }: { className?: string }) {
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {logoRow.map((n) => (
        <li key={n} className="flex h-12 shrink-0 items-center px-7 opacity-80 transition-opacity hover:opacity-100 sm:px-10">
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
    <article className="flex h-full flex-col border border-rule bg-surface p-5">
      <div className="flex items-center gap-3">
        <Avatar p={p} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[0.92rem] font-semibold">{p.name}</p>
          <p className="truncate text-[0.8rem] text-muted">
            @{p.handle} · {when(p.date)}
          </p>
        </div>
        <XLogo className="size-4 shrink-0 text-muted" />
      </div>
      <p className="mt-4 line-clamp-3 min-h-[4.35em] text-[0.92rem] leading-[1.45] text-fg/90">{p.text.replace(/\s*\n+\s*/g, ' ')}</p>
      <div ref={box} className="relative mt-4 aspect-video overflow-hidden border border-line bg-fg/5">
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
          <span className="num text-[2rem]">{roundDown(p.views)}</span>
          <span className="mono ml-2 text-[0.68rem] text-muted uppercase">views</span>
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
      className={cn('w-full border border-rule bg-white', small ? 'h-[560px]' : 'h-[700px]')}
    />
  ) : (
    <BookingCalendar className="border border-line !shadow-none dark:!ring-0" />
  )
}

/** A launch post in the scrolling wall: author, words, picture, views. Not a link. */
function PostTile({ p, fluid }: { p: Post; fluid?: boolean }) {
  return (
    <article className={cn('flex shrink-0 flex-col border border-rule bg-surface p-4', fluid ? 'h-full w-full' : 'w-[272px] sm:w-[340px]')}>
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
      <p className="mt-3 line-clamp-3 min-h-[4.2em] text-[0.88rem] leading-[1.4] text-fg/85">{p.text.replace(/\s*\n+\s*/g, ' ')}</p>
      <div className="mt-3 aspect-video overflow-hidden border border-line bg-fg/5">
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
          <span className="num text-[1.65rem]">{roundDown(p.views)}</span>
          <span className="mono ml-2 text-[0.66rem] text-muted uppercase">views</span>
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
    <section aria-labelledby="posts-title" className="overflow-hidden py-14 sm:py-20">
      <div className="shell">
        <Heading id="posts-title" n="03" label="The feed">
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
    <section id="launches" aria-labelledby="launches-title" className="overflow-hidden py-14 sm:py-20">
      <div className="shell">
        <Heading
          id="launches-title"
          n="01"
          label="Launches"
          action={
            <button
              type="button"
              aria-expanded={all}
              aria-controls="all-launches"
              onClick={() => setAll((v) => !v)}
              className="mono flex h-9 items-center gap-2 border-[1.5px] border-rule px-3.5 text-[0.72rem] font-medium uppercase transition-colors hover:bg-fg hover:text-page aria-expanded:bg-fg aria-expanded:text-page"
            >
              {all ? 'Hide all launches' : 'View all launches'}
              <span className="text-accent">{posts.length}</span>
            </button>
          }
        >
          Selected launches
        </Heading>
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
        <li key={f} className="flex h-16 shrink-0 items-center px-8 text-fg/75 transition-colors hover:text-fg sm:px-12">
          <ClientLogo name={f} height={26} />
        </li>
      ))}
    </ul>
  )
  return (
    <section aria-labelledby="backers-title" className="py-14 sm:py-20">
      <div className="shell">
        <Heading id="backers-title" n="04" label="Backers">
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
    <section id="clients" aria-labelledby="clients-title" className="overflow-hidden py-14 sm:py-20">
      <div className="shell">
        <Heading id="clients-title" n="05" label="Clients">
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
                stroke={hover === logoRow[k] ? 'var(--accent)' : 'color-mix(in srgb, var(--fg) 30%, transparent)'}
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
              className="net-pulse absolute size-2 -translate-x-1/2 -translate-y-1/2 bg-fill"
              style={{ '--x': `${x}%`, '--y': `${y}%`, animationDelay: `${k * 0.7}s` } as React.CSSProperties}
            />
          ))}
          <div className="absolute top-1/2 left-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center border-[1.5px] border-rule bg-page shadow-[6px_6px_0_0_var(--rule)] sm:size-28">
            <Mark className="size-12 text-fill sm:size-[4.5rem]" />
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
                <span className="flex h-10 w-[86px] items-center justify-center border border-rule bg-surface px-3 text-fg/80 transition-colors hover:bg-fg hover:text-page sm:h-12 sm:w-[140px] sm:px-5">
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

/** The close: "Your launch is next" and the booking calendar, on an ink band. */
export function Launch() {
  const steps = ['Pick a time, shown in your time zone', 'Bring your launch and your date', 'Leave with a plan for launch hour']
  return (
    <section id="book" aria-labelledby="book-title" className="bg-deep text-on-deep">
      <div className="shell grid items-start gap-12 py-16 sm:py-24 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
        <div>
          <div className="flex min-h-9 items-center border-t-[1.5px] border-on-deep pt-2.5">
            <p className="mono-label !text-on-deep">
              <span className="mr-2.5 text-soft">06</span>Book a call
            </p>
          </div>
          <h2 id="book-title" className="display mt-6 text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.95] sm:mt-8">
            Your launch <em className="text-soft italic">is next.</em>
          </h2>
          <p className="mt-5 text-[1rem] text-on-deep-muted sm:text-[1.08rem]">30 minutes. Your launch, your date, our plan.</p>
          <ol className="mt-10 border-t border-on-deep/25">
            {steps.map((t, k) => (
              <li key={t} className="flex items-baseline gap-5 border-b border-on-deep/25 py-4">
                <span className="mono shrink-0 text-[0.75rem] text-soft">0{k + 1}</span>
                <span className="text-[1rem]">{t}</span>
              </li>
            ))}
          </ol>
          <a href={`mailto:${brand.email}`} className="mono mt-8 inline-block text-[0.75rem] break-all text-on-deep-muted uppercase underline-offset-4 hover:text-on-deep hover:underline">
            {brand.email}
          </a>
        </div>
        <div className="border-[1.5px] border-on-deep bg-white shadow-[8px_8px_0_0_var(--fill)]">
          {brand.calendly ? (
            <iframe
              title="Book a call on Calendly"
              src={`${brand.calendly}?hide_gdpr_banner=1&embed_type=Inline&embed_domain=${location.hostname}`}
              loading="lazy"
              className="block h-[660px] w-full bg-white sm:h-[700px]"
            />
          ) : (
            <BookingCalendar className="border border-line !shadow-none dark:!ring-0" />
          )}
        </div>
      </div>
    </section>
  )
}
