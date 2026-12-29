import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { showVideoSlots, videos } from '@/content'
import { cn, prefersReducedMotion } from '@/lib/utils'
import { Globe } from '@/site/Globe'
import { beat, copy, ease, Heading, Rise, usePaused } from '@/site/ui'

/** Steps through `n` items while on screen. */
function useCycle(n: number, ms: number) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { margin: '-15% 0px' })
  const paused = usePaused()
  const [at, setAt] = useState(0)
  useEffect(() => {
    if (!seen || paused || prefersReducedMotion()) return
    const id = window.setTimeout(() => setAt((k) => (k + 1) % n), ms)
    return () => window.clearTimeout(id)
  }, [seen, paused, n, ms, at])
  return { ref, at, setAt }
}

/** Examples we made up, to show what the edit does. */
const edits = [
  ['We’re excited to announce our AI-powered support platform.', 'Your support queue is empty. You were asleep.'],
  ['Introducing our next-generation analytics solution.', 'We deleted the dashboard nobody opens.'],
  ['We’re thrilled to share our latest product update.', 'Your meetings now end when they’re over.'],
]

function Edit() {
  const { ref, at } = useCycle(edits.length, 4600)
  // A made-up announcement, the line crossed out, and the line we would post instead.
  return (
    <div ref={ref} className="flex h-full flex-col p-3 sm:p-5">
      <div className="flex flex-1 flex-col rounded-[20px] bg-inset p-5 sm:rounded-[26px] sm:p-7">
        <p className="flex items-center justify-between text-label text-muted">
          <span>Example</span>
          <span className="num">
            {at + 1}/{edits.length}
          </span>
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={at} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease }} className="flex flex-1 flex-col justify-center py-4">
            <p className="text-label text-muted">The announcement</p>
            <p className="mt-1.5 text-body text-white/65 sm:text-lead">
              <motion.span initial={{ backgroundSize: '0% 2px' }} animate={{ backgroundSize: '100% 2px' }} transition={{ duration: 0.8, delay: 0.5, ease: 'easeInOut' }} className="bg-linear-to-r from-white to-white bg-[position:0_58%] bg-no-repeat">
                {edits[at][0]}
              </motion.span>
            </p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 1.25, ease }} className="mt-6 sm:mt-8">
              <p className="text-label text-accent">The line people repeat</p>
              <p className="headline mt-1.5 text-subhead">{edits[at][1]}</p>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/**
 * The prep week, T−7d to T−0. Scrolling through the section walks the week: the bar fills and
 * the step under it opens. Tapping or pointing at a step opens that one instead.
 */
function Week() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.4'] })
  const [at, setAt] = useState(0)
  const n = copy.steps.length
  useMotionValueEvent(scrollYProgress, 'change', (v) => setAt(Math.min(n - 1, Math.floor(v * n))))
  return (
    <div ref={ref} className="flex h-full flex-col p-3 sm:p-5">
      <div className="flex flex-1 flex-col justify-center rounded-[20px] bg-inset p-2 sm:rounded-[26px] sm:p-3">
      <div aria-hidden className="relative mx-3 mb-3 h-1 overflow-hidden rounded-full bg-white/10 sm:mx-4">
        <motion.span style={{ scaleX: scrollYProgress }} className="absolute inset-0 origin-left rounded-full bg-accent" />
      </div>
      {copy.steps.map((s, k) => (
        <button key={s.n} type="button" aria-pressed={k === at} onClick={() => setAt(k)} onPointerEnter={(e) => e.pointerType === 'mouse' && setAt(k)} className={cn('grid grid-cols-[4rem_1fr] rounded-[18px] px-3 py-3 text-left transition-colors duration-500 sm:px-4', k === at && 'bg-raised')}>
          <span className={cn('num pt-0.5 text-label', k === at ? 'text-accent' : 'text-white/65')}>{s.n}</span>
          <span>
            <span className={cn('block text-body font-semibold transition-colors', k === at ? 'text-white' : 'text-white/75')}>{s.title}</span>
            <span className={cn('grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo', k === at ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
              <span className="overflow-hidden text-body text-soft">{s.body}</span>
            </span>
          </span>
        </button>
      ))}
      </div>
    </div>
  )
}

/**
 * The launch-hour clock over the globe, T+0m to T+60m. It runs with the scroll: the hour passes
 * as the reader moves down through the panel. Picks up where the week's T−0 leaves off.
 * An illustration, not live data.
 */
function HourClock({ progress }: { progress: MotionValue<number> }) {
  const minutes = useTransform(progress, [0.12, 0.62], [0, 60], { clamp: true })
  const [m, setM] = useState(0)
  useMotionValueEvent(minutes, 'change', (v) => setM(Math.round(v)))
  const fill = useTransform(minutes, (v) => v / 60)
  return (
    <div aria-hidden className="relative z-10 mt-5 flex justify-center px-4">
      <p className="flex h-10 items-center gap-3 rounded-full bg-white/[0.08] pr-4 pl-3.5 text-label text-soft">
        <span className="live-dot" />
        <span className="num w-[3.6em] text-body font-semibold text-white">T+{m}m</span>
        <span className="relative h-1 w-16 overflow-hidden rounded-full bg-white/15 sm:w-24">
          <motion.span style={{ scaleX: fill }} className="absolute inset-0 origin-left rounded-full bg-accent" />
        </span>
        <span>first hour</span>
      </p>
    </div>
  )
}

/** A card's heading and its one supporting line. */
const Words = ({ title, body, className }: { title: string; body: string; className?: string }) => (
  <div className={className}>
    <h3 className="headline text-subhead">{title}</h3>
    <p className="mt-3 text-body text-pretty text-soft">{body}</p>
  </div>
)

function HourPanel() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const [, , hour] = copy.stages
  return (
    <div ref={ref}>
      <Words {...hour} className="relative z-10 px-6 pt-7 text-center sm:pt-12 [&>p]:mx-auto [&>p]:max-w-[60ch]" />
      <HourClock progress={scrollYProgress} />
      <Globe progress={scrollYProgress} className="block h-[270px] w-full sm:h-[clamp(420px,42vw,620px)]" />
    </div>
  )
}

/** Story, line-up, launch hour. The third gets the whole width and the globe. */
export function Stages() {
  const [story, week] = copy.stages
  return (
    <section aria-labelledby="process-title" className="pt-12 pb-16 sm:pt-16 sm:pb-24">
      <div className="shell">
        <Heading id="process-title" note={copy.processNote}>
          {copy.process}
        </Heading>
        <div className="grid-12 mt-12 gap-y-4 sm:mt-16 sm:gap-y-6">
          <Rise className="panel col-span-full flex flex-col rounded-[28px] sm:rounded-[36px] lg:col-span-6">
            <Words {...story} className="px-6 pt-7 sm:px-9 sm:pt-9" />
            <div className="min-h-[330px] flex-1 sm:min-h-[380px]">
              <Edit />
            </div>
          </Rise>
          <Rise delay={beat.cards + beat.step} className="panel col-span-full flex flex-col rounded-[28px] sm:rounded-[36px] lg:col-span-6">
            <Words {...week} className="px-6 pt-7 sm:px-9 sm:pt-9" />
            <div className="min-h-[380px] flex-1">
              <Week />
            </div>
          </Rise>
          <Rise delay={beat.cards + 2 * beat.step} className="panel relative col-span-full overflow-hidden rounded-[28px] sm:rounded-[36px]">
            <HourPanel />
          </Rise>
        </div>
      </div>
    </section>
  )
}

/** Two films from Abhay. Until a film is in, its frame says what goes there. */
export function Films() {
  const shown = videos.filter((v) => v.src || (showVideoSlots && v.draft))
  if (!shown.length) return null
  return (
    <section aria-labelledby="films-title" className="py-16 sm:py-24">
      <div className="shell">
        <Heading id="films-title" note={copy.filmsNote}>
          {copy.films}
        </Heading>
        <div className="mt-12 grid gap-8 sm:mt-16 sm:gap-6 lg:grid-cols-[1.65fr_1fr]">
          {shown.map((v) => (
            <Rise key={v.title} className="flex flex-col">
              <div className="panel relative aspect-video overflow-hidden rounded-[24px] sm:rounded-[32px] lg:aspect-auto lg:h-[clamp(300px,31vw,460px)]">
                {v.src ? (
                  <video src={v.src} controls playsInline preload="metadata" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full place-items-center p-6 text-center">
                    <p className="max-w-[22rem] text-body text-balance text-white/80">
                      <span className="mb-2 block text-label font-semibold text-accent">Video to come</span>
                      {v.draft}
                    </p>
                  </div>
                )}
              </div>
              <h3 className="headline mt-5 text-title">{v.title}</h3>
              <p className="mt-1.5 text-body text-soft">{v.note}</p>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  )
}
