import { Reveal } from '@/components/Reveal'
import { posts } from '@/content'
import { LaunchCurve } from '@/site/charts'
import { BackersStrip, ClientNetwork, copy, go, Launch, LaunchReel, Masthead, PostStream, SectionHead, useDialog } from '@/site/ui'

/** Selected launches, in the order of the links Abhay shared. */
const selected = [
  '2060015607928819876', // Reactor, out of stealth
  '2070151536257503519', // Sazabi, $8M seed
  '2051662847130869780', // Interact AI
  '2069787264654156194', // Runlayer, $30M Series A
  '2112552451547001218', // Beacon, $5.5M seed
  '2100220712317329826', // BackOps, $42M Series B
  '2107848513967260107', // Charming
].map((id) => posts.find((p) => p.id === id)!)

export default function Home() {
  const open = useDialog()
  return (
    <>
      <Masthead>
        <button type="button" onClick={() => open('launch')} className="h-12 bg-fill px-5 text-[0.95rem] font-semibold text-white transition-colors hover:bg-fg hover:text-page">
          Create launch
        </button>
        <a href="#launches" onClick={go('#launches')} className="flex h-12 items-center border-[1.5px] border-rule px-5 text-[0.95rem] font-semibold transition-colors hover:bg-fg hover:text-page">
          See launches
        </a>
      </Masthead>

      <LaunchReel list={selected} />

      <section aria-labelledby="process-title" className="py-14 sm:py-20">
        <div className="shell grid gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
          <Reveal>
            <SectionHead id="process-title" n="02" label="Orchestration" title="One launch hour, engineered" note="Two weeks of preparation for the hour that sets your reach." />
          </Reveal>
          <LaunchCurve phases={copy.steps} />
        </div>
      </section>

      <PostStream />
      <BackersStrip />
      <ClientNetwork />
      <Launch />
    </>
  )
}
