import { CalendarClock, Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { copy, go, Heading, Rise, solid, XLogo } from '@/site/ui'

/*
 * "Write my launch post": a few short answers in, three draft posts out, plus the prep dates.
 * Everything happens in the visitor's browser. Nothing is sent or saved.
 */
const kinds = ['Funding round', 'New product', 'Out of stealth'] as const
type Kind = (typeof kinds)[number]
type Answers = { kind: Kind; name: string; does: string; who: string; pain: string; amount: string; date: string }

/** Shown until the visitor types their own. The company is made up. */
const sample = { name: 'Northdesk', does: 'answers support tickets before a human opens them', who: 'support teams', pain: 'copying the same reply all day', amount: '$8M' }

const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const tidy = (s: string) => s.trim().replace(/[.\s]+$/, '')

function drafts(a: Answers) {
  const v = (k: keyof typeof sample) => tidy(a[k]) || sample[k]
  const name = v('name')
  // "Northdesk answers…" and "answers…" should both read right.
  const typed = v('does')
  const does = typed.toLowerCase().startsWith(`${name.toLowerCase()} `) ? typed.slice(name.length + 1) : typed
  const who = v('who')
  const pain = v('pain')
  const amount = v('amount')
  const news = {
    'Funding round': `We raised ${amount} so ${who} can stop ${pain}.`,
    'New product': `Today we’re launching ${name}.`,
    'Out of stealth': 'We’ve been quiet for a while. Today we can say why.',
  }[a.kind]
  const sign = {
    'Funding round': `We just raised ${amount} to build it faster.`,
    'New product': 'It’s live today.',
    'Out of stealth': 'Today we’re coming out of stealth.',
  }[a.kind]
  return [
    { angle: 'Lead with the news', text: `${news}\n\n${name} ${does}.\n\nIt’s built for ${who}, and you can try it today.` },
    { angle: 'Lead with the pain', text: `${up(who)} are still stuck ${pain}.\n\nWe got tired of watching it, so we built ${name}.\n\nIt ${does}.\n\n${sign}` },
    { angle: 'Lead with a dare', text: `Give ${name} one day.\n\nIt ${does}.\n\nIf you still want to go back to ${pain}, tell us we’re wrong.\n\n${sign}` },
  ]
}

const day = (from: string, back: number) => {
  const d = new Date(`${from}T12:00:00`)
  d.setDate(d.getDate() - back)
  return d.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })
}
const plan = [
  ['Brief', 7],
  ['Early access', 4],
  ['Line-up', 1],
  ['Launch', 0],
] as const

/** "Northdesk AI" becomes @northdeskai. */
const handle = (name: string) => name.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 15) || 'yourcompany'

/**
 * The little ring X draws as you type: it fills towards 280 characters, turns amber in the last
 * 20 and red past the limit, and shows what is left once you are close.
 */
function Ring({ n }: { n: number }) {
  const max = 280
  const left = max - n
  const r = 9
  const c = 2 * Math.PI * r
  // One accent only: blue while there is room, white once close or over, and the words say which.
  const near = left <= 20
  const tone = near ? '#ffffff' : 'var(--color-cobalt-soft)'
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 24 24" className="size-6 -rotate-90" aria-hidden>
        <circle cx="12" cy="12" r={r} fill="none" stroke="rgb(255 255 255 / 0.16)" strokeWidth="2.2" />
        <circle cx="12" cy="12" r={r} fill="none" stroke={tone} strokeWidth="2.2" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, n / max))} className="transition-[stroke-dashoffset] duration-500 ease-out-expo" />
      </svg>
      <span className={cn(near && 'font-semibold text-white')}>{left >= 0 ? `${left} of ${max} left` : `${-left} over the ${max} limit`}</span>
    </span>
  )
}

const box ='mt-1.5 h-12 w-full rounded-[14px] bg-white/[0.09] px-4 text-body text-white placeholder:text-white/50 transition-colors hover:bg-white/[0.12] focus:bg-white/[0.14]'

export function Desk() {
  const [a, set] = useState<Answers>({ kind: 'Funding round', name: '', does: '', who: '', pain: '', amount: '', date: '' })
  const [at, setAt] = useState(0)
  const [copied, setCopied] = useState(false)
  const list = drafts(a)
  const post = list[at]
  const name = tidy(a.name) || sample.name
  const own = !!(tidy(a.name) && tidy(a.does))
  const field = (k: keyof typeof sample, label: string, wide?: boolean) => (
    <label className={cn('block text-label text-soft', wide && 'sm:col-span-2')}>
      {label}
      {k === 'does' ? (
        // Two lines on phones so the long example is never cut off; one line once there is room.
        <textarea
          value={a[k]}
          maxLength={90}
          name={k}
          rows={2}
          autoComplete="off"
          onChange={(e) => set({ ...a, [k]: e.target.value.replace(/\n/g, ' ') })}
          onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
          placeholder={sample[k]}
          className={cn(box, 'block h-[4.75rem] resize-none py-3 leading-snug sm:h-12')}
        />
      ) : (
        <input name={k} spellCheck={k !== 'name'} value={a[k]} maxLength={90} autoComplete="off" onChange={(e) => set({ ...a, [k]: e.target.value })} placeholder={sample[k]} className={box} />
      )}
    </label>
  )
  const take = () =>
    navigator.clipboard.writeText(post.text).then(
      () => {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1800)
      },
      () => {},
    )
  return (
    <section id="write" aria-labelledby="write-title" className="py-16 sm:py-24">
      <div className="shell">
        <Heading id="write-title" note={copy.deskNote}>
          {copy.desk}
        </Heading>
        <div className="grid-12 mt-12 sm:mt-16">
        <Rise className="col-span-full">
          <div className="panel grid gap-10 rounded-[28px] p-5 sm:rounded-[36px] sm:p-10 lg:grid-cols-2 lg:gap-14">
            <form onSubmit={(e) => e.preventDefault()} className="grid content-start gap-5 sm:grid-cols-2">
              <fieldset className="sm:col-span-2">
                <legend className="text-label text-soft">What’s the news?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {kinds.map((k) => (
                    <button key={k} type="button" aria-pressed={a.kind === k} onClick={() => set({ ...a, kind: k })} className={cn('h-11 rounded-full px-4 text-body font-medium transition-colors', a.kind === k ? 'bg-white text-black' : 'bg-white/[0.09] text-white/85 hover:bg-white/[0.15]')}>
                      {k}
                    </button>
                  ))}
                </div>
              </fieldset>
              {field('name', 'Company', a.kind !== 'Funding round')}
              {a.kind === 'Funding round' && field('amount', 'How much did you raise?')}
              {field('does', `What does it do? “${name}…”`, true)}
              {field('who', 'Who is it for?', true)}
              {field('pain', 'What are they stuck doing today?', true)}
              <label className="block text-label text-soft sm:col-span-2">
                Launch date, if you have one
                <input type="date" name="date" value={a.date} onChange={(e) => set({ ...a, date: e.target.value })} className={cn(box, '[color-scheme:dark]')} />
              </label>
            </form>
            <div className="flex min-w-0 flex-col">
              <div role="group" aria-label="Three angles" className="flex flex-wrap gap-x-5 gap-y-1">
                {list.map((d, k) => (
                  <button key={d.angle} type="button" aria-pressed={k === at} onClick={() => setAt(k)} className={cn('min-h-11 text-body font-medium transition-colors', k === at ? 'text-white underline decoration-2 underline-offset-8' : 'text-white/65 hover:text-white')}>
                    {d.angle}
                  </button>
                ))}
              </div>
              <article className="mt-3 flex min-h-[340px] flex-1 flex-col rounded-[24px] bg-black p-5 sm:p-7">
                <div className="flex items-center gap-3">
                  <span aria-hidden className="grid size-10 place-items-center rounded-full bg-cobalt font-semibold">
                    {up(name)[0]}
                  </span>
                  <p className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate font-semibold">{name}</span>
                    <span className="block truncate text-label text-muted">
                      @{handle(name)} · {own ? 'Your draft' : 'Example'}
                    </span>
                  </p>
                  <XLogo className="size-4 text-white/65" />
                </div>
                {a.date && (
                  <p className="mt-4 flex items-center gap-2 text-label text-accent">
                    <CalendarClock size={15} aria-hidden /> Will post on {day(a.date, 0)}
                  </p>
                )}
                <p aria-live="polite" className="mt-5 text-lead break-words whitespace-pre-line">
                  {post.text}
                </p>
                <div className="num mt-auto flex items-center justify-between pt-6 text-label text-muted">
                  <Ring n={post.text.length} />
                  <button type="button" onClick={take} className="flex h-11 items-center gap-2 rounded-full bg-white/10 px-4 font-medium text-white transition-colors hover:bg-white/20">
                    {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />} {copied ? 'Copied' : 'Copy'}
                  </button>
                  <span role="status" className="sr-only">
                    {copied ? 'Draft copied to the clipboard' : ''}
                  </span>
                </div>
              </article>
              {a.date && (
                <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {plan.map(([n, back]) => (
                    <div key={n}>
                      <dt className="text-label text-muted">{n}</dt>
                      <dd className="mt-0.5 text-body font-medium">{day(a.date, back)}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a href="#book" onClick={go('#book')} className={solid}>
                  Sharpen it with us
                </a>
                <p className="text-label text-soft">Your answers stay in this browser.</p>
              </div>
            </div>
          </div>
        </Rise>
        </div>
      </div>
    </section>
  )
}
