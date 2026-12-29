import { AnimatePresence, motion, useInView } from 'motion/react'
import { Bookmark, ChartNoAxesColumn, Heart, MessageCircle, Pause, Play, Repeat2, X as Close } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { BookingCalendar } from '@/components/BookingCalendar'
import { ClientLogo } from '@/components/ClientLogo'
import { brand, logoRow, posts, reach, type Post } from '@/content'
import { art } from '@/lib/paths'
import { scrollToHash } from '@/lib/scroll'
import { cn, isPaused, onPause, prefersReducedMotion, setPaused } from '@/lib/utils'

export const ease = [0.16, 1, 0.3, 1] as const
export const byViews = [...posts].sort((a, b) => b.views - a.views)
export const byDate = [...posts].sort((a, b) => b.date.localeCompare(a.date))
export const companies = new Set(posts.map((p) => p.brand)).size
const firms = ['Khosla Ventures', 'Lightspeed', 'Insight Partners', 'ICONIQ', 'Felicis', 'Y Combinator', 'Mayfield', 'Amplify Partners', 'Gradient Ventures']
export const when = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })

/** All shared copy. Short, direct, current. */
export const copy = {
  hero: 'Your launch should ruin a competitor’s morning.',
  sub: 'A product launch agency for AI startups. We get founders, engineers and creators posting about yours on X in the first hour.',
  call: 'Book a call',
  write: 'Write my launch post',
  clients: 'Trusted on launch day by',
  backers: 'Our clients are backed by',
  numbers: 'Over 100 million impressions, all from launch posts.',
  numbersNote: 'The combined views on our clients’ launches on X.',
  process: 'How we run your launch',
  processNote: 'One week of prep, then one very busy hour.',
  stages: [
    { title: 'First, the story.', body: 'We take the announcement you have and find the line people will want to repeat.' },
    { title: 'Then, the line-up.', body: 'Seven days to brief the right people and get every post ready.' },
    { title: 'Then everyone posts at once.', body: 'Founders, engineers and creators post, quote and reply in the first hour, so your launch reaches the people who matter while it is still news.' },
  ],
  films: 'Inside a launch',
  filmsNote: 'See how the week really goes, from the people in it.',
  desk: 'Write your launch post',
  deskNote: 'A few short answers. Three drafts, ready to post.',
  steps: [
    { n: 'T−7d', title: 'Brief', body: 'You share the news, the date and the people you want to reach. We turn it into one story worth passing on.' },
    { n: 'T−4d', title: 'Early access', body: 'The people posting get to try it first, so they have something real to say.' },
    { n: 'T−1d', title: 'Line-up', body: 'We confirm who is posting, what they are covering and when.' },
    { n: 'T−0', title: 'Launch', body: 'You hit post. Our people pile in within the hour, and you get a report by account and by post.' },
  ],
  book: 'Launching soon? Let’s talk.',
  bookNote: 'Tell us what you are launching and when. We will show you how we would run it.',
  bookSteps: ['Pick a time, shown in your time zone', 'Tell us the news', 'Leave with a launch plan'],
  footer: 'Go build. We’ll tell people.',
  tagline: 'Product launch agency for AI startups on X (Twitter)',
}

/* ---------------------------- small parts ---------------------------- */

export const XLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)

/** The name on its own. No logo for now. */
export const Wordmark = ({ className }: { className?: string }) => (
  <span translate="no" className={cn('font-semibold tracking-[-0.025em] whitespace-nowrap', className)}>
    {brand.name}
  </span>
)

/** Whether looping motion is paused (see setPaused in lib/utils). */
export const usePaused = () => useSyncExternalStore(onPause, isPaused, () => false)

/** Pauses and restarts everything on the page that moves by itself. Hidden when nothing moves. */
function PauseMotion() {
  const paused = usePaused()
  if (prefersReducedMotion()) return null
  const Icon = paused ? Play : Pause
  return (
    <button type="button" aria-pressed={paused} aria-label={paused ? 'Play moving content' : 'Pause moving content'} onClick={() => setPaused(!paused)} className="grid size-12 place-items-center rounded-full bg-white/[0.08] text-white/85 transition-colors hover:bg-white/[0.16] hover:text-white">
      <Icon size={16} aria-hidden fill="currentColor" strokeWidth={0} />
    </button>
  )
}

/** The one coloured button. */
export const solid = 'inline-flex h-12 items-center justify-center rounded-full bg-cobalt px-5 text-body sm:px-6 font-semibold whitespace-nowrap text-white transition-colors hover:bg-cobalt-up'

/** Scrolls to a section of the one page instead of jumping. */
export const go = (href: string) => (e: React.MouseEvent) => {
  e.preventDefault()
  // The launches are part of the hero, so that link shows the whole hero.
  scrollToHash(href === '#launches' ? '#top' : href)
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

/*
 * Section entrance, once per section and quick (about 0.8s in all):
 *   0.00s  heading, word by word out of a mask
 *   0.25s  the supporting line
 *   0.30s+ cards, 0.08s apart
 * Reduced motion: MotionConfig (App.tsx) drops the movement and keeps a plain fade.
 */
export const beat = { note: 0.25, cards: 0.3, step: 0.08 }

/** Fades up into place as it scrolls into view. Transform and opacity only. */
export function Rise({ children, className, delay = beat.cards }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.5, ease, delay }}>
      {children}
    </motion.div>
  )
}

// 135% clears the mask's 0.2em overflow margin, so a waiting word is fully out of sight.
const wordUp = { hidden: { y: '135%' }, shown: { y: '0%', transition: { duration: 0.5, ease } } }

/**
 * A line that rises word by word, each word out of its own mask. Screen readers get the
 * plain sentence; the split copy is hidden from them. `now` plays on load instead of on view.
 */
export function Reveal({ text, now, delay = 0 }: { text: string; now?: boolean; delay?: number }) {
  const lines = text.split('\n')
  const play = now ? { initial: 'hidden', animate: 'shown' } : { initial: 'hidden', whileInView: 'shown', viewport: { once: true, amount: 0.4 } }
  return (
    <>
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden {...play} variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.035, delayChildren: delay } } }}>
        {lines.map((line, l) => (
          <span key={l}>
            {l > 0 && <br />}
            {line.split(' ').map((w, k) => (
              <span key={k}>
                {k > 0 && ' '}
                <span className="word-mask">
                  <motion.span className="inline-block" variants={wordUp}>
                    {w}
                  </motion.span>
                </span>
              </span>
            ))}
          </span>
        ))}
      </motion.span>
    </>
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

/** Section heading: one statement, and at most one quiet line under it. */
export function Heading({ id, children, note }: { id: string; children: string; note?: string }) {
  return (
    <div className="grid-12 text-center">
      <h2 id={id} className="headline col-span-full text-section sm:col-span-6 sm:col-start-2 lg:col-span-10 lg:col-start-2">
        <Reveal text={children} />
      </h2>
      {note && (
        <motion.p initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.45, ease, delay: beat.note }} className="col-span-full mt-4 text-lead text-balance text-soft sm:col-span-6 sm:col-start-2 lg:col-span-6 lg:col-start-4">
          {note}
        </motion.p>
      )}
    </div>
  )
}

/* ------------------------------ dialogs ------------------------------ */

type Dialog = 'launch' | 'signin' | null
const DialogCtx = createContext<(d: Dialog) => void>(() => {})
export const useDialog = () => useContext(DialogCtx)

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const first = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const from = document.activeElement as HTMLElement | null
    first.current?.focus()
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', key)
      document.documentElement.style.overflow = ''
      from?.focus()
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
            className="relative max-h-[92svh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-[28px] bg-surface p-6 sm:p-8"
          >
            <button ref={first} type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-white/10 text-muted transition-colors hover:text-fg">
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
        <h2 className="headline pr-10 text-title">Book your launch slot.</h2>
        <p className="mt-2 text-body text-muted">30 minutes. Pick a time, bring your date.</p>
        <div className="mt-6">
          <BookPanel compact />
        </div>
      </Sheet>
      <Sheet open={open === 'signin'} onClose={close} title="Sign in">
        <h2 className="headline pr-10 text-title">Connect your X account.</h2>
        <p className="mt-2 text-body text-muted">Track your launches and see live reach in one view.</p>
        {brand.xAuthUrl ? (
          <a href={brand.xAuthUrl} className="mt-7 flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-white font-medium text-black transition-opacity hover:opacity-85">
            <XLogo className="size-4" /> Continue with X
          </a>
        ) : (
          <>
            <button type="button" disabled className="mt-7 flex h-12 w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-full bg-white/80 font-medium text-black opacity-60">
              <XLogo className="size-4" /> Continue with X
            </button>
            <p className="mt-3 text-center text-label text-muted">Sign-in opens soon. Until then, book a call to start a launch.</p>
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

/** The section the reader is in, for the header toggle. */
function useCurrent() {
  const [current, setCurrent] = useState('#launches')
  useEffect(() => {
    const read = () => {
      const mid = window.innerHeight * 0.45
      const top = (href: string) => document.querySelector(href)?.getBoundingClientRect().top ?? Infinity
      const clients = document.querySelector('#clients')?.getBoundingClientRect()
      if (top('#book') < mid) setCurrent('#book')
      else if (clients && clients.top < mid) setCurrent(clients.bottom > mid ? '#clients' : '')
      else setCurrent('#launches')
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => {
      window.removeEventListener('scroll', read)
      window.removeEventListener('resize', read)
    }
  }, [])
  return current
}

/** A small floating toggle, black and slightly see-through. The pane slides to the section in view, or to whatever is pointed at. */
export function TopBar() {
  const current = useCurrent()
  const [point, setPoint] = useState<string | null>(null)
  const on = point ?? current
  return (
    <header className="pointer-events-none fixed inset-x-0 top-[max(12px,env(safe-area-inset-top,0px))] z-50 flex justify-center px-3 sm:top-5">
      <nav aria-label="Main" onPointerLeave={() => setPoint(null)} className="bar pointer-events-auto flex h-[52px] items-center rounded-full p-1 max-[379px]:h-[56px] max-[379px]:[zoom:0.9] max-[349px]:h-[62px] max-[349px]:[zoom:0.8]">
        <a href="#top" onClick={go('#top')} aria-label={`${brand.name}, back to top`} className="flex h-11 items-center rounded-full pr-1 pl-3 text-label max-[379px]:h-[48.89px] max-[349px]:h-[55px] sm:pr-5 sm:pl-5 sm:text-body">
          <Wordmark />
        </a>
        {links.map((l) => {
          const cta = l.href === '#book'
          return (
            <a
              key={l.href}
              href={l.href}
              onClick={go(l.href)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setPoint(l.href)}
              aria-current={current === l.href ? 'true' : undefined}
              className={cn(
                'relative flex h-11 items-center rounded-full px-2 text-label max-[379px]:h-[48.89px] max-[349px]:h-[55px] font-medium whitespace-nowrap transition-colors duration-300 min-[420px]:px-3 sm:px-5 sm:text-body',
                cta ? 'bg-cobalt px-3 font-semibold text-white hover:bg-cobalt-up min-[420px]:ml-1 min-[420px]:px-4' : on === l.href ? 'text-white' : 'text-white/75',
              )}
            >
              {!cta && on === l.href && <motion.span layoutId="toggle" transition={{ type: 'spring', stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-full bg-white/[0.14]" />}
              <span className="relative">{l.label}</span>
            </a>
          )
        })}
      </nav>
    </header>
  )
}

export function Footer() {
  const open = useDialog()
  const x = brand.socials.find((s) => s.label === 'X')
  // Links are at least 26px tall on desktop and 44px on phones.
  const col = 'flex flex-col gap-1 text-label text-soft max-sm:gap-0 max-sm:text-body [&>a]:py-1 [&>button]:py-1 max-sm:[&>a]:py-2.5 max-sm:[&>button]:py-2.5'
  const head = 'mb-1 text-label font-semibold text-fg'
  return (
    <footer>
      <div className="shell grid-12 gap-y-10 py-14">
        <div className="col-span-full flex flex-col items-start gap-4 sm:col-span-8 lg:col-span-6">
          <Wordmark className="text-body" />
          <p className="headline text-subhead">{copy.footer}</p>
        </div>
        <div className={cn(col, 'col-span-2 sm:col-span-4 lg:col-span-3')}>
          <p className={head}>Site</p>
          {[{ href: '#top', label: 'Home' }, ...links].map((l) => (
            <a key={l.href} href={l.href} onClick={go(l.href)} className="w-fit hover:text-white hover:underline">
              {l.label}
            </a>
          ))}
          {/* Comes back by itself once X sign-in is connected (brand.xAuthUrl). */}
          {brand.xAuthUrl && (
            <button type="button" onClick={() => open('signin')} className="w-fit text-left hover:text-white hover:underline">
              Sign in
            </button>
          )}
        </div>
        <div className={cn(col, 'col-span-2 sm:col-span-4 lg:col-span-3')}>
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
      <div className="shell flex flex-wrap items-center justify-between gap-3 py-6 text-label text-muted">
        <span>
          Copyright © {new Date().getFullYear()} {brand.name}. All rights reserved.
        </span>
        <span>{copy.tagline}</span>
      </div>
    </footer>
  )
}

/* ------------------------------ hero ------------------------------ */

/** Selected launches first, in the order agreed with Abhay, then every other launch, newest first. */
const selected = ['2060015607928819876', '2070151536257503519', '2051662847130869780', '2069787264654156194', '2112552451547001218', '2100220712317329826', '2107848513967260107']
const stream = [...selected.map((id) => posts.find((p) => p.id === id)!), ...byDate.filter((p) => !selected.includes(p.id))]
/** The launches we have a clip for (public/art/clips). */
const clips = new Set(selected)

/** One line, then every launch running the full width of the screen. */
export function Hero() {
  const [all, setAll] = useState(false)
  const toggle = () => {
    setAll(!all)
    // They open below the screen, so go to them. Waits a moment for the list to be on the page.
    if (!all) window.setTimeout(() => scrollToHash('#all-launches'), 60)
  }
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden pb-8 sm:pb-12">
      <div className="flex min-h-[max(100svh,640px)] flex-col justify-center pt-[88px] pb-8 sm:pt-[104px] sm:[@media(max-height:880px)]:pt-[88px]">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.35 }} className="relative z-10 mb-7 flex justify-center sm:mb-10 sm:[@media(max-height:880px)]:mb-6 [@media(max-height:500px)]:hidden">
          <NewPosts onClick={toggle} open={all} />
        </motion.div>
        <div className="shell grid-12 relative z-10 text-center">
          <h1 id="hero-title" className="headline col-span-full text-hero lg:whitespace-nowrap">
            <Reveal text={copy.hero} now />
          </h1>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease, delay: beat.note }} className="col-span-full mt-4 text-lead text-balance text-soft sm:col-span-6 sm:col-start-2 lg:col-span-8 lg:col-start-3">
            {copy.sub}
          </motion.p>
        </div>
        <motion.div id="launches" className="max-sm:order-last [@media(max-height:500px)]:order-last" role="group" aria-label="Selected launches" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease, delay: beat.cards }}>
          <Stream list={stream} />
        </motion.div>
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-3 max-sm:mt-6 sm:gap-3 [@media(max-height:500px)]:mt-3">
          <a href="#book" onClick={go('#book')} className={solid}>
            {copy.call}
          </a>
          <a href="#write" onClick={go('#write')} className="inline-flex h-12 items-center rounded-full bg-white px-5 text-body font-semibold text-black transition-opacity sm:px-6 hover:opacity-85">
            {copy.write}
          </a>
          <button type="button" aria-expanded={all} aria-controls="all-launches" onClick={toggle} className="inline-flex h-12 items-center rounded-full px-4 text-body font-medium underline-offset-4 hover:underline">
            {all ? 'Hide all launches' : 'View all launches'}
          </button>
          <PauseMotion />
        </div>
      </div>
      <AnimatePresence initial={false}>
        {all && (
          <motion.div id="all-launches" key="all" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.7, ease }} className="overflow-hidden">
            <ul className="shell grid-12 gap-y-6 pt-14">
              {byViews.map((p) => (
                <li key={p.id} className="col-span-full sm:col-span-4 lg:col-span-4 xl:col-span-3">
                  <PostCard p={p} />
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

/** The first launches with a photo, for the "new posts" pill. */
const faces = stream.filter((p) => p.avatar !== false).slice(0, 3)

/**
 * Drawn like the blue "new posts" pill at the top of an X timeline: three faces and a count.
 * Opens the full list of launches, the same as "View all launches".
 */
function NewPosts({ onClick, open }: { onClick: () => void; open: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={open} aria-controls="all-launches" className="group inline-flex h-11 items-center gap-2 rounded-full bg-cobalt py-1 pr-4 pl-3 text-body font-semibold sm:h-10 text-white transition-colors hover:bg-cobalt-up">
      <svg viewBox="0 0 24 24" aria-hidden className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
      <span aria-hidden className="flex -space-x-2">
        {faces.map((p) => (
          <img key={p.id} src={art(`x/av-${p.handle}.webp`)} alt="" width={24} height={24} className="size-6 rounded-full bg-cobalt object-cover ring-2 ring-cobalt" />
        ))}
      </span>
      30+ launches
    </button>
  )
}

/** Phones show one whole card with the next peeking in; bigger screens size by height. */
const cell = 'w-[min(84vw,340px)] sm:w-[clamp(272px,45svh,410px)]'

/**
 * Every launch post in one endless row that curves around the reader, like standing inside
 * the feed: flat and easy to read in the middle, swinging closer at the edges.
 * Slows to a stop under the pointer, and can be dragged or swiped.
 */
function Stream({ list }: { list: Post[] }) {
  const box = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const el = box.current!
    const row = track.current!
    if (prefersReducedMotion()) return
    const items = [...row.children] as HTMLElement[]
    const clipsOf = items.map((li) => li.querySelector('video'))
    const shownAt = new Array<boolean>(items.length).fill(true)
    let lastPick = 0
    let at: number[] = []
    let loop = 1
    // Phones: one card at a time, stepping on every few seconds and snapping after a swipe.
    let narrow: boolean | null = null
    let step = 1
    let base = 0
    let target = 0
    let next = 0
    let x = 0
    let speed = 0
    let hover = false
    let drag: { from: number; x: number } | null = null
    let seen = true
    let last = performance.now()
    let raf = 0
    const measure = () => {
      at = items.map((li) => li.offsetLeft + li.offsetWidth / 2)
      loop = items[list.length].offsetLeft - items[0].offsetLeft
      step = items[1].offsetLeft - items[0].offsetLeft
      const now = el.clientWidth < 640
      if (now === narrow) return
      narrow = now
      // Open on the first selected launch: centred on big screens, near the left edge on phones
      // so the next card peeks in from the right.
      x = narrow ? at[list.length] - 10 - items[0].offsetWidth / 2 : at[list.length] - el.clientWidth / 2
      base = target = x
      next = performance.now() + 3200
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!seen) return
      if (narrow) {
        if (isPaused()) next = now + 3600
        else if (!drag && now > next) {
          target += step
          next = now + 3600
        }
        if (!drag) x += (target - x) * Math.min(1, dt * 6)
        // Keep inside one copy of the row; the target and snap points move with it.
        const d = x - (((x % loop) + loop) % loop)
        x -= d
        target -= d
        base -= d
        if (drag) drag.x -= d
      } else {
        speed += ((hover || drag || isPaused() ? 0 : 42) - speed) * Math.min(1, dt * 4)
        x += speed * dt
        x = ((x % loop) + loop) % loop
      }
      const half = el.clientWidth / 2
      // Big screens: scrolling down also carries the row along, half a pixel per pixel scrolled,
      // so the feed moves with the reader's hand and not only with the clock.
      const sx = narrow ? 0 : Math.min(window.scrollY, window.innerHeight) * 0.5
      const xr = (((x + sx) % loop) + loop) % loop
      // Radius of the curve. Phones show one post at a time, so they get a gentler bend.
      const r = Math.max(half * 1.75, 900)
      items.forEach((li, k) => {
        // The row is two copies long; whichever copy is nearer the middle is the one drawn.
        const s = at[k] - xr - half
        const show = Math.abs(s) < half + li.offsetWidth * 1.2
        if (show !== shownAt[k]) {
          shownAt[k] = show
          li.style.visibility = show ? 'visible' : 'hidden'
          // A hidden card drops its 3D transform, so it stops being its own compositor layer.
          if (!show) li.style.transform = 'none'
        }
        if (!show) return
        const a = s / r
        li.style.transform = `translate3d(${half + r * Math.sin(a) - at[k]}px,0,${r * (1 - Math.cos(a))}px) rotateY(${-a}rad)`
      })
      // One clip plays: the card nearest the middle, the one being read. The others show their
      // still frame. A second video on screen halved the frame rate in testing (qa/fps-clips.mjs). Checked four times a second.
      if (now - lastPick > 250) {
        lastPick = now
        const near = items
          .map((_, k) => ({ k, d: Math.abs(at[k] - xr - half) }))
          .filter(({ k, d }) => clipsOf[k] && shownAt[k] && d < half)
          .sort((p, q) => p.d - q.d)
          .slice(0, 1)
          .map(({ k }) => k)
        clipsOf.forEach((v, k) => {
          if (!v) return
          const on = near.includes(k) && !isPaused()
          if (on && v.paused) v.play().catch(() => {})
          else if (!on && !v.paused) v.pause()
        })
      }
    }
    const over = (e: PointerEvent) => e.pointerType === 'mouse' && (hover = true)
    const out = () => (hover = false)
    const down = (e: PointerEvent) => {
      drag = { from: e.clientX, x }
      el.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (drag) x = drag.x - (e.clientX - drag.from)
    }
    const up = () => {
      if (drag && narrow) {
        // Settle on the nearest card, a whole card further if the swipe was a quick flick.
        const moved = x - drag.x
        const n = Math.round((x - base) / step) + (Math.abs(moved) > 30 && Math.abs(moved) < step / 2 ? Math.sign(moved) : 0)
        target = base + n * step
        next = performance.now() + 5000
      }
      drag = null
    }
    measure()
    const size = new ResizeObserver(measure)
    size.observe(el)
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      // Scrolled away: every clip stops until the row is back.
      if (!seen) clipsOf.forEach((v) => v?.pause())
    })
    io.observe(el)
    // The pause button stops the playing clip at once, not at the next check.
    const offPause = onPause(() => isPaused() && clipsOf.forEach((v) => v?.pause()))
    el.addEventListener('pointerenter', over)
    el.addEventListener('pointerleave', out)
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      size.disconnect()
      io.disconnect()
      offPause()
      el.removeEventListener('pointerenter', over)
      el.removeEventListener('pointerleave', out)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [list])
  return (
    <div ref={box} className="relative touch-pan-y [overflow-x:clip] py-9 select-none [perspective:1500px] motion-safe:cursor-grab motion-safe:active:cursor-grabbing motion-reduce:overflow-x-auto sm:py-11 sm:[@media(max-height:880px)]:py-5">
      <ul ref={track} className="relative flex w-max [transform-style:preserve-3d] motion-safe:w-0">
        {[...list, ...list].map((p, k) => (
          <li key={`${p.id}-${k}`} aria-hidden={k >= list.length || undefined} className={cn('shrink-0 px-1.5', cell)}>
            <PostCard p={p} managed />
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------ sections ------------------------------ */

const figures: { v: number | null; f: (n: number) => string; k: string }[] = [
  { v: 200, f: (n) => `$${Math.round(n)}M+`, k: 'Raised by companies we launched' },
  { v: reach.followers, f: (n) => `${count(n)}+`, k: 'Followers across our network' },
  { v: reach.monthlyViews, f: (n) => `${count(n)}+`, k: 'Network views a month' },
  { v: 30, f: (n) => `${Math.round(n)}+`, k: 'Launches' },
  { v: 14, f: (n) => `${Math.round(n)}+`, k: 'AI companies' },
]
/** A figure without a number yet is left out. */
const shown = figures.filter((s): s is typeof s & { v: number } => s.v !== null)

/**
 * One plain claim, then the same figures laid out the way X lays out analytics: one pane,
 * a small label over each number, thin rules between them.
 */
export function Figures() {
  return (
    <section aria-labelledby="figures-title" className="pt-10 pb-10 sm:pt-14 sm:pb-14">
      <div className="shell">
        <Heading id="figures-title" note={copy.numbersNote}>
          {copy.numbers}
        </Heading>
        <div className="grid-12 mt-10 sm:mt-14">
        <Rise className="col-span-full">
          <div className="panel overflow-hidden rounded-[24px] sm:rounded-[32px]">
            <p className="flex items-center gap-2 border-b border-hairline px-5 py-4 text-label font-medium text-muted sm:px-8">
              <XLogo className="size-3" /> Launch analytics
            </p>
            {/* Big Garamond figures are the focal point; each label sits small above its figure, as on X. */}
            <dl className="grid sm:grid-cols-2">
              {shown.map((s, k) => (
                <div
                  key={s.k}
                  className={cn(
                    'flex flex-col gap-3 border-hairline px-5 py-7 sm:px-8 sm:py-10 lg:px-10',
                    k < shown.length - 1 && 'border-b',
                    k % 2 === 0 && 'sm:border-r',
                    k >= shown.length - (shown.length % 2 || 2) && 'sm:border-b-0',
                  )}
                >
                  <dt className="text-label text-soft">{s.k}</dt>
                  <dd className="headline num text-stat">
                    <Count to={s.v} format={s.f} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Rise>
        </div>
      </div>
    </section>
  )
}

/** Counts the way X shows them, always rounded down: 12.7M, 2.3K, 318. */
function count(n: number) {
  const [unit, mark] = n >= 1e6 ? [1e6, 'M'] : n >= 1e3 ? [1e3, 'K'] : [1, '']
  const v = n / unit
  return `${v >= 100 || unit === 1 ? Math.floor(v) : Math.floor(v * 10) / 10}${mark}`
}

/** X's blue tick. */
const Tick = () => (
  <svg viewBox="0 0 22 22" role="img" aria-label="Verified" className="size-[1.05em] shrink-0" fill="#1d9bf0">
    <path d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z" />
  </svg>
)

/**
 * One launch post, drawn like the post on X, with its launch clip playing silently
 * while on screen. Not a link. Fixed rhythm so every card in a row lines up.
 */
export function PostCard({ p, managed }: { p: Post; managed?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const seen = useInView(box, { margin: '120px 0px' })
  const paused = usePaused()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const v = video.current
    // In the hero row the row itself decides which clips play (see Stream).
    if (!v || managed || prefersReducedMotion()) return
    if (seen && !paused) v.play().catch(() => {})
    else v.pause()
  }, [seen, paused, managed])
  return (
    <article className="flex h-full flex-col rounded-[24px] bg-[#0b0c10] p-3">
      <div className="flex items-center gap-3 px-2 pt-2">
        <Avatar p={p} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-body leading-tight font-semibold">
            <span translate="no" className="truncate">{p.name}</span>
            {p.verified && <Tick />}
          </p>
          {/* The handle gives way first, so the date always shows in full. */}
          <p className="flex min-w-0 text-label whitespace-nowrap text-white/75">
            <span translate="no" className="truncate">@{p.handle}</span>
            <span className="shrink-0">&nbsp;· {when(p.date)}</span>
          </p>
        </div>
        <XLogo className="size-4 shrink-0 text-white/65" />
      </div>
      <p className="mt-3 line-clamp-3 min-h-[4.5em] px-2 text-body text-white/90">{p.text.replace(/\s*\n+\s*/g, ' ')}</p>
      <div ref={box} className="relative mt-3 aspect-video overflow-hidden rounded-[16px] bg-black/50">
        {p.poster !== false ? (
          <img src={art(`x/p-${p.id}.webp`)} alt="" width={640} height={360} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center">
            <ClientLogo name={p.brand} height={28} />
          </div>
        )}
        {clips.has(p.id) && (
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
        )}
      </div>
      <ul className="mt-auto flex items-center justify-between px-2 pt-3.5 pb-1.5 text-label text-white/85">
        {(
          [
            ['Replies', MessageCircle, p.replies],
            ['Reposts', Repeat2, p.reposts],
            ['Likes', Heart, p.likes],
            ['Views', ChartNoAxesColumn, p.views],
            ['Bookmarks', Bookmark, p.bookmarks],
          ] as const
        ).map(([name, Icon, n]) => n !== undefined && (
          <li key={name} className="flex items-center gap-1">
            <Icon size={15} strokeWidth={1.8} aria-hidden />
            <span className="sr-only">{name}</span>
            {count(n)}
          </li>
        ))}
      </ul>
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

/** A row of logos that drifts and fades out at both edges. */
export function LogoFade({ names, height, label, back }: { names: string[]; height: number; label: string; back?: boolean }) {
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {names.map((f) => (
        <li key={f} className="flex h-16 shrink-0 items-center px-8 text-white sm:px-11">
          <ClientLogo name={f} height={height} />
        </li>
      ))}
    </ul>
  )
  return (
    <div role="group" aria-label={label} data-back={back} className="logo-flow flex overflow-hidden">
      <ul className="flex w-max shrink-0">
        <li>{row()}</li>
        <li>{row(true)}</li>
      </ul>
    </div>
  )
}

/** Every client in one sliding row, then the investors behind them sliding the other way. */
export function ClientWall() {
  return (
    <section id="clients" aria-labelledby="clients-title" className="shell pt-16 pb-6 sm:pt-24 sm:pb-8">
      <Heading id="clients-title">{copy.clients}</Heading>
      <div className="grid-12">
        <Rise className="col-span-full mt-8 sm:mt-10">
          <LogoFade names={logoRow} height={34} label="Clients" />
        </Rise>
        <h3 className="col-span-full mt-14 text-center text-body text-muted sm:mt-16">{copy.backers}</h3>
        <Rise delay={beat.cards + beat.step} className="col-span-full mt-2 sm:mt-3">
          <LogoFade names={firms} height={26} label="Investors" back />
        </Rise>
      </div>
    </section>
  )
}

/** The close: "Your launch is next", then the calendar. */
export function Launch() {
  const [loaded, setLoaded] = useState(false)
  return (
    <section id="book" aria-labelledby="book-title" className="pt-8 pb-4 sm:pt-10 sm:pb-6">
      <div className="shell pt-16 pb-2.5 sm:pt-20 sm:pb-16">
        <Heading id="book-title" note={copy.bookNote}>
          {copy.book}
        </Heading>
        <ol className="grid-12 mt-12 gap-y-6 text-center sm:mt-14">
          {copy.bookSteps.map((t, k) => (
            <motion.li
              key={t}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease, delay: beat.cards + k * beat.step }}
              className="col-span-full flex flex-col items-center gap-1.5 sm:col-span-8 lg:col-span-4"
            >
              {/* Numbered like a thread on X: 1/3, 2/3, 3/3. */}
              <span className="headline num text-title">
                {k + 1}
                <span className="text-muted">/{copy.bookSteps.length}</span>
              </span>
              <span className="text-body text-balance text-soft">{t}</span>
            </motion.li>
          ))}
        </ol>
        <div className="grid-12 mt-14 sm:mt-16">
        <Rise delay={beat.cards + 3 * beat.step} className="col-span-full lg:col-span-10 lg:col-start-2">
          <div className="panel relative rounded-[28px] p-2">
            {brand.calendly && !loaded && <p role="status" className="absolute inset-2 z-10 grid place-items-center rounded-[26px] bg-surface text-body text-soft">Loading the calendar…</p>}
            {brand.calendly ? (
              <iframe
                title="Book a call on Calendly"
                src={`${brand.calendly}?hide_gdpr_banner=1&embed_type=Inline&embed_domain=${location.hostname}`}
                loading="lazy"
                onLoad={() => setLoaded(true)}
                // Calendly's free plan has no dark theme, so the frame is inverted and re-hued to sit dark on the page.
                className="block h-[660px] w-full rounded-[26px] bg-white [filter:invert(0.92)_hue-rotate(180deg)] sm:h-[700px]"
              />
            ) : (
              <BookingCalendar className="border border-line !shadow-none dark:!ring-0" />
            )}
          </div>
        </Rise>
        </div>
      </div>
    </section>
  )
}
