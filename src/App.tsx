import { MotionConfig } from 'motion/react'
import { useEffect } from 'react'
import { startSmoothScroll } from './lib/scroll'
import Site from './pages/Site'

// One page for now; more pages once there is content for them (agreed with Abhay).
export default function App() {
  useEffect(() => {
    document.title = 'New Media | Launch amplification on X for AI companies'
    return startSmoothScroll()
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      <Site />
    </MotionConfig>
  )
}
