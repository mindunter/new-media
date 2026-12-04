import { motion, useInView } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ClientLogo } from '@/components/ClientLogo'
import { Reveal } from '@/components/Reveal'
import { brand, logoRow, posts, type Post } from '@/content'
import { art } from '@/lib/paths'
import { scrollToHash } from '@/lib/scroll'
import { cn, prefersReducedMotion } from '@/lib/utils'

const ease = [0.16, 1, 0.3, 1] as const

/** All copy on the page. Short and direct. */
const copy = {
  hero: 'We put AI launches at the top of X.',
  sub: 'Launch-day distribution through the founders, engineers and creators your buyers already follow. Orchestrated in hour one.',
  faqs: [
    { q: 'Which platforms?', a: 'X first. LinkedIn on request.' },
    { q: 'How much lead time?', a: 'Two weeks is ideal. Five days is possible.' },
    { q: 'Are posts disclosed?', a: 'Yes. Paid posts are disclosed in line with platform rules and FTC guidance.' },
    { q: 'How are results reported?', a: 'A live view during launch week, then a full report by account and post.' },
    { q: 'Who do you work with?', a: 'AI and technology companies, from seed to late stage.' },
  ],
}

/**
 * Selected launches, in the order agreed with Abhay. The clips are short silent
 * loops cut from each launch video; the cards do not link out.
 */
const selected = [
  '2060015607928819876', // Reactor, out of stealth
  '2070151536257503519', // Sazabi, $8M seed
  '2051662847130869780', // Interact AI
  '2069787264654156194', // Runlayer, $30M Series A
  '2112552451547001218', // Beacon, $5.5M seed
  '2100220712317329826', // BackOps, $42M Series B
  '2107848513967260107', // Charming
].map((id) => posts.find((p) => p.id === id)!)

/**
 * Headline figures. Funding is the sum of rounds announced by companies we have launched,
 * each checked against its announcement: Reactor 59, BackOps 42, Runlayer 30, Composio 29,
 * Mem0 24, Sazabi 8, Beacon 5.5, Entelligence 5 ($202.5M). Launch count is Abhay's figure.
 */
const stats = [
  { v: '30+', k: 'Launches on X' },
  { v: '$200M+', k: 'Raised by companies we have launched' },
  { v: '26M+', k: 'Views on client launch posts' },
]

const investors = ['Khosla Ventures', 'Insight Partners', 'Felicis', 'Peak XV', 'Mayfield', 'Amplify Partners', 'Gradient Ventures']

/** Views rounded down to two significant figures, so the figure never overstates: 813,812 reads "810K+". */
function roundDown(n: number) {
  const unit = n >= 1e6 ? 1e6 : 1e3
  const v = n / unit
  const digits = v >= 10 ? 0 : 1
  const f = Math.floor(v * 10 ** digits) / 10 ** digits
  return `${f}${unit === 1e6 ? 'M' : 'K'}+`
}

const go = (href: string) => (e: React.MouseEvent) => {
  e.preventDefault()
  scrollToHash(href)
}

/* ------------------------------------------------------------------ */

/** DRAFT mark while the identity is reworked: an N cut like the stroke weights of the X logo, thick diagonal and thin uprights. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <g fill="var(--mark-ink, #000)">
        <rect x="8" y="8" width="2.6" height="16" />
        <rect x="21.4" y="8" width="2.6" height="16" />
        <polygon points="8,8 13.4,8 24,24 18.6,24" />
      </g>
    </svg>
  )
}

function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <Mark className="size-8" />
      <span className="num text-[1.3rem] font-semibold tracking-[0.05em] uppercase">{brand.name}</span>
    </span>
  )
}

function Cta({ className, children = 'Book a call' }: { className?: string; children?: React.ReactNode }) {
  return (
    <a href="#book" onClick={go('#book')} className={cn('inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-[0.95rem] font-semibold text-black transition-colors hover:bg-fill hover:text-white', className)}>
      {children}
    </a>
  )
}

function TopBar() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const links = [
    { href: '#launches', label: 'Launches' },
    { href: '#clients', label: 'Clients' },
    { href: '#faq', label: 'FAQ' },
  ]
  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300', solid ? 'border-white/10 bg-black/75 backdrop-blur-xl' : 'border-transparent')}>
      <nav aria-label="Main" className="shell grid h-16 grid-cols-[1fr_auto] items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
        <a href="#top" onClick={go('#top')} aria-label={`${brand.name}, back to top`} className="justify-self-start">
          <Wordmark />
        </a>
        <ul className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={go(l.href)} className="text-[0.9rem] font-medium text-white/65 transition-colors hover:text-white">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <Cta className="h-9 justify-self-end px-4 text-[0.88rem]" />
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <motion.img
        src={art('bg/moon.webp')}
        alt=""
        fetchPriority="high"
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 2.4, ease }}
        className="absolute inset-x-0 top-[12%] -z-20 h-full w-full object-cover object-[50%_60%]"
        style={{ maskImage: 'linear-gradient(180deg, transparent 0%, #000 14%)', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 14%)' }}
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/0.45)_0%,rgb(0_0_0/0.08)_26%,rgb(0_0_0/0.08)_60%,rgb(0_0_0/0.75)_100%)]" />
      {/* Words sit in the starfield, above the astronaut. */}
      <div className="shell flex flex-1 flex-col items-center justify-start pt-28 pb-16 text-center sm:pt-[15svh]">
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[0.8rem] text-white/75">
          <span aria-hidden className="live-dot !size-1.5" /> Launch amplification on X for AI companies
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease, delay: 0.1 }}
          className="display mt-7 max-w-[16ch] text-[clamp(2.3rem,5.2vw,4.4rem)] leading-[1.02] tracking-[-0.045em] text-balance"
        >
          {copy.hero}
        </motion.h1>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.3 }} className="flex flex-col items-center">
          <p className="mt-6 max-w-[34rem] text-[1rem] leading-relaxed text-pretty text-white/65 sm:text-[1.06rem]">{copy.sub}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Cta />
            <a href="#launches" onClick={go('#launches')} className="inline-flex h-11 items-center rounded-full px-5 text-[0.95rem] font-semibold text-white ring-1 ring-white/25 transition-colors ring-inset hover:bg-white hover:text-black">
              See launches
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

function Title({ id, label, children, note, center }: { id: string; label: string; children: React.ReactNode; note?: string; center?: boolean }) {
  return (
    <div className={cn(center && 'flex flex-col items-center text-center')}>
      <p className="mono-label">{label}</p>
      <h2 id={id} className="display mt-3 text-[clamp(1.7rem,3vw,2.6rem)] tracking-[-0.035em] text-balance">
        {children}
      </h2>
      {note && <p className="mt-3 max-w-xl text-[0.98rem] text-muted">{note}</p>}
    </div>
  )
}

/** One uniform wall of logos: same cell, same height, one colour. */
function LogoWall({ names, height = 32 }: { names: string[]; height?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 lg:grid-cols-5">
      {names.map((n) => (
        <li key={n} className="group grid h-32 place-items-center bg-page px-6 sm:h-36">
          <span className="text-fg/70 transition-colors duration-300 group-hover:text-fg">
            <ClientLogo name={n} height={height} />
          </span>
        </li>
      ))}
    </ul>
  )
}

function Clients() {
  return (
    <section id="clients" aria-labelledby="clients-title" className="py-20 sm:py-28">
      <div className="shell">
        <Reveal>
          <Title id="clients-title" label="Clients" center>
            AI companies we have launched
          </Title>
        </Reveal>
        <Reveal className="mt-12">
          <LogoWall names={logoRow} />
        </Reveal>
      </div>
    </section>
  )
}

function Stats() {
  return (
    <section aria-label="Results" className="border-y border-line">
      <dl className="shell grid sm:grid-cols-3">
        {stats.map((s, k) => (
          <Reveal key={s.k} delay={k * 0.06} className={cn('flex flex-col items-center py-12 text-center sm:py-16', k > 0 && 'border-line max-sm:border-t sm:border-l')}>
            <dd className="num text-[clamp(2.6rem,5vw,4rem)] leading-none font-medium">{s.v}</dd>
            <dt className="mt-3 text-[0.92rem] text-muted">{s.k}</dt>
          </Reveal>
        ))}
      </dl>
    </section>
  )
}

/** A launch as its clip: plays silently while on screen. Not a link. */
function LaunchCard({ p, index }: { p: Post; index: number }) {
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
    <motion.li initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.7, ease, delay: (index % 4) * 0.06 }}>
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <div ref={box} className="relative aspect-video overflow-hidden bg-black">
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
        <div className="flex flex-1 flex-col p-5">
          <span className="flex h-6 items-center text-fg/80">
            <ClientLogo name={p.brand} height={20} />
          </span>
          <p className="mt-3 text-[0.95rem] font-medium">{p.title}</p>
          <p className="mt-auto pt-5 leading-none">
            <span className="num text-[1.6rem] font-medium">{roundDown(p.views)}</span>
            <span className="ml-1.5 text-[0.84rem] text-muted">views on X</span>
          </p>
        </div>
      </article>
    </motion.li>
  )
}

function Launches() {
  return (
    <section id="launches" aria-labelledby="launches-title" className="py-20 sm:py-28">
      <div className="shell">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <Title id="launches-title" label="Selected launches" note="Launch posts on X, with views as reported by X.">
            Launches that took over the timeline
          </Title>
          <Cta className="bg-fg text-page hover:bg-fill hover:text-white">Plan your launch</Cta>
        </Reveal>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {selected.map((p, k) => (
            <LaunchCard key={p.id} p={p} index={k} />
          ))}
          <motion.li initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            <a href="#book" onClick={go('#book')} className="group flex h-full min-h-[260px] flex-col justify-between rounded-2xl border border-dashed border-fg/25 p-6 transition-colors hover:border-fg/60">
              <span className="num text-[0.8rem] text-muted">Next</span>
              <span>
                <span className="display block text-[1.4rem]">Your launch</span>
                <span className="mt-2 block font-semibold text-muted transition-colors group-hover:text-fg">Book a call →</span>
              </span>
            </a>
          </motion.li>
        </ul>
      </div>
    </section>
  )
}

/** Client logos, drifting right to left under the hero. Pauses on hover. */
function LogoStrip() {
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {logoRow.map((n) => (
        <li key={n} className="flex h-14 shrink-0 items-center px-8 text-fg/55 sm:px-12">
          <ClientLogo name={n} height={26} />
        </li>
      ))}
    </ul>
  )
  return (
    <section aria-label="Clients" className="border-b border-line py-8">
      <div className="logo-flow flex overflow-hidden">
        <ul className="flex w-max shrink-0">
          <li>{row()}</li>
          <li>{row(true)}</li>
        </ul>
      </div>
    </section>
  )
}

const when = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })

/** One launch post as it looks on X: author, words, picture, views. Not a link. */
function PostTile({ p }: { p: Post }) {
  return (
    <article className="flex w-[300px] shrink-0 flex-col rounded-2xl border border-line bg-surface p-4 sm:w-[340px]">
      <div className="flex items-center gap-3">
        {p.avatar === false ? (
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-fg/10 text-sm font-semibold">
            {p.name[0]}
          </span>
        ) : (
          <img src={art(`x/av-${p.handle}.webp`)} alt="" width={36} height={36} loading="lazy" className="size-9 shrink-0 rounded-full bg-fg/10 object-cover" />
        )}
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[0.9rem] font-semibold">{p.name}</p>
          <p className="truncate text-[0.78rem] text-muted">
            @{p.handle} · <span className="num">{when(p.date)}</span>
          </p>
        </div>
        <svg viewBox="0 0 24 24" aria-hidden className="size-4 shrink-0 text-muted" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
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
function PostStream() {
  const sorted = [...posts].sort((a, b) => b.views - a.views)
  const rows = [sorted.filter((_, k) => k % 2 === 0), sorted.filter((_, k) => k % 2 === 1)]
  return (
    <section aria-labelledby="posts-title" className="overflow-hidden border-t border-line py-20 sm:py-28">
      <div className="shell">
        <Reveal>
          <Title id="posts-title" label="On the timeline" center note="Every launch post we have run for clients, as it appeared on X.">
            Every launch, in the feed
          </Title>
        </Reveal>
      </div>
      <div className="logo-flow mt-12 flex flex-col gap-5">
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
      </div>
    </section>
  )
}

function Backers() {
  return (
    <section aria-labelledby="backers-title" className="border-t border-line bg-surface py-20 sm:py-28">
      <div className="shell">
        <Reveal>
          <Title id="backers-title" label="Capital" center note={`Investors in the companies we have launched. They are not investors in ${brand.name}.`}>
            Our clients are backed by
          </Title>
        </Reveal>
        <Reveal className="mt-12">
          <ul className="flex flex-wrap items-center justify-center gap-x-14 gap-y-10">
            {investors.map((n) => (
              <li key={n} className="flex h-12 items-center text-fg/65 transition-colors hover:text-fg">
                <ClientLogo name={n} height={30} />
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="border-t border-line py-20 sm:py-28">
      <div className="shell grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <Reveal>
          <Title id="faq-title" label="Questions">
            FAQ
          </Title>
        </Reveal>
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
      </div>
    </section>
  )
}

/** Calendly shows times in the visitor's own time zone and books into Abhay's calendar. */
function Book() {
  const params = new URLSearchParams({ hide_gdpr_banner: '1', embed_type: 'Inline', embed_domain: location.hostname, background_color: '111113', text_color: 'f4f4f2', primary_color: '1668e8' })
  return (
    <section id="book" aria-labelledby="book-title" className="border-t border-line py-20 sm:py-28">
      <div className="shell">
        <Reveal>
          <Title id="book-title" label="Book a call" center note="30 minutes. Your launch, your date, our plan.">
            Ready to launch?
          </Title>
        </Reveal>
        <Reveal className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-3xl border border-line bg-surface">
          <iframe title="Book a call on Calendly" src={`${brand.calendly}?${params}`} loading="lazy" className="block h-[720px] w-full" />
        </Reveal>
        <p className="mt-6 text-center text-[0.92rem] text-muted">
          Prefer email?{' '}
          <a href={`mailto:${brand.email}`} className="font-semibold text-fg underline decoration-line underline-offset-4 hover:decoration-fg">
            {brand.email}
          </a>
        </p>
      </div>
    </section>
  )
}

function Footer() {
  const x = brand.socials.find((s) => s.label === 'X')
  return (
    <footer className="border-t border-line">
      <div className="shell flex flex-wrap items-center justify-between gap-6 py-10 text-[0.88rem]">
        <Wordmark />
        <div className="flex flex-wrap items-center gap-6 text-muted">
          {x && (
            <a href={x.href} target="_blank" rel="noreferrer" className="hover:text-fg">
              @newmediahq
            </a>
          )}
          <a href={`mailto:${brand.email}`} className="hover:text-fg">
            {brand.email}
          </a>
          <span>
            © {new Date().getFullYear()} {brand.name}
          </span>
        </div>
      </div>
    </footer>
  )
}

/** The whole site: one page. */
export default function Site() {
  return (
    <>
      <a href="#main" className="sr-only z-[200] rounded-full bg-white px-4 py-2 text-black focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        Skip to content
      </a>
      <TopBar />
      <main id="main">
        <Hero />
        <LogoStrip />
        <Stats />
        <Launches />
        <PostStream />
        <Clients />
        <Backers />
        <Faq />
        <Book />
      </main>
      <Footer />
    </>
  )
}
