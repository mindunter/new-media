import { Desk } from '@/site/Desk'
import { Films, Stages } from '@/site/Stages'
import { ClientWall, Figures, Hero, Launch } from '@/site/ui'

export default function Home() {
  return (
    <>
      <Hero />
      <ClientWall />
      <Figures />
      <Stages />
      <Films />
      <Desk />
      <Launch />
    </>
  )
}
