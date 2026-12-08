import { posts } from '@/content'
import { LaunchCurve } from '@/site/charts'
import { BackersStrip, ClientNetwork, copy, Figures, Hero, Launch, LaunchReel, PostStream, Rise, SectionHead } from '@/site/ui'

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
  return (
    <>
      <Hero />
      <Figures />
      <LaunchReel list={selected} />

      <section aria-labelledby="process-title" className="bg-black py-28 sm:py-40">
        <div className="shell">
          <SectionHead id="process-title" label="Orchestration" title="One launch hour, engineered" note="Two weeks of preparation for the hour that sets your reach." />
          <Rise className="mx-auto mt-16 max-w-5xl sm:mt-24">
            <LaunchCurve phases={copy.steps} />
          </Rise>
        </div>
      </section>

      <PostStream />
      <BackersStrip />
      <ClientNetwork />
      <Launch />
    </>
  )
}
