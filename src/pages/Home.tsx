import { Button } from '@/components/Button'
import { Reveal } from '@/components/Reveal'
import { posts } from '@/content'
import { LaunchCurve } from '@/site/charts'
import { Book, ClientWall, copy, CtaBand, Figures, LogoFlow, PageHero, PostStream, PostWall, SectionHead, Trust, useDialog } from '@/site/ui'

/** Selected launches, in the order agreed with Abhay. */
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
      <PageHero tall align="top" img="moon" pos="50% 60%" title={copy.hero} sub={copy.sub} foot={<LogoFlow className="pb-4 text-white" />}>
        <button type="button" onClick={() => open('launch')} className="h-11 rounded-full bg-white px-5 text-[0.95rem] font-semibold text-black transition-colors hover:bg-fill hover:text-white">
          Create launch
        </button>
        <Button href="#launches" variant="outlineDark" size="md" arrow={false} className="text-white ring-white/30 hover:bg-white hover:text-black">
          See launches
        </Button>
      </PageHero>

      <Figures />

      <section id="launches" aria-labelledby="work-title" className="py-20 sm:py-24">
        <div className="shell">
          <Reveal>
            <SectionHead id="work-title" label="Proof of reach" title="Selected launches" note="Launch posts on X, with views as reported by X." />
          </Reveal>
          <div className="mt-12">
            <PostWall list={selected} />
          </div>
        </div>
      </section>

      <PostStream />

      <section aria-labelledby="process-title" className="border-t border-line py-20 sm:py-24">
        <div className="shell grid gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
          <Reveal>
            <SectionHead id="process-title" label="Orchestration" title="One launch hour, engineered" note="Two weeks of preparation for the hour that sets your reach." />
          </Reveal>
          <LaunchCurve phases={copy.steps} />
        </div>
      </section>

      <Trust />
      <ClientWall />
      <CtaBand />
      <Book />
    </>
  )
}
