import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import Lenis from 'lenis'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Shortcut from './components/Shortcut'
import Results from './components/Results'
import Programs from './components/Programs'
import Story from './components/Story'
import Method from './components/Method'
import Syllabus from './components/Syllabus'
import Campus from './components/Campus'
import Gallery from './components/Gallery'
import AppPromo from './components/AppPromo'
import Offer from './components/Offer'
import { Contact, Footer } from './components/Contact'

export default function App() {
  const [loading, setLoading] = useState(true)
  const done = useCallback(() => setLoading(false), [])

  // Smooth scrolling (skipped for reduced motion).
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.09 })
    window.__lenis = lenis
    let id
    const raf = (t) => {
      lenis.raf(t)
      id = requestAnimationFrame(raf)
    }
    id = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(id)
      lenis.destroy()
      window.__lenis = null
    }
  }, [])

  // Hold the page still while the preloader plays.
  useEffect(() => {
    window.scrollTo(0, 0)
    document.documentElement.classList.toggle('is-loading', loading)
    if (loading) window.__lenis?.stop()
    else window.__lenis?.start()
  }, [loading])

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{loading && <Preloader key="pre" onDone={done} />}</AnimatePresence>
      <Cursor />
      <Nav ready={!loading} />
      <main>
        <Hero ready={!loading} />
        <Shortcut />
        <Results />
        <Programs />
        <Story />
        <Method />
        <Syllabus />
        <Campus />
        <Gallery />
        <AppPromo />
        <Offer />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  )
}
