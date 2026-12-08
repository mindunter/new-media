import { MotionConfig } from 'motion/react'
import { useEffect } from 'react'
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router'
import { basename, useHashRouting } from './lib/paths'
import { startSmoothScroll } from './lib/scroll'
import Home from './pages/Home'
import { Sky } from './site/cosmos'
import { Dialogs, Footer, TopBar } from './site/ui'

// One page for now; more pages once there is content for them (agreed with Abhay).
function Shell() {
  return (
    <>
      <a href="#main" className="sr-only z-[200] rounded-full bg-deep px-4 py-2 text-on-deep focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        Skip to content
      </a>
      <Sky />
      <TopBar />
      <main id="main">
        <Routes>
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  useEffect(() => {
    document.title = 'New Media | Launch amplification on X for AI companies'
    return startSmoothScroll()
  }, [])
  const Router = useHashRouting ? HashRouter : BrowserRouter
  return (
    <MotionConfig reducedMotion="user">
      <Router basename={useHashRouting ? undefined : basename}>
        <Dialogs>
          <Shell />
        </Dialogs>
      </Router>
    </MotionConfig>
  )
}
