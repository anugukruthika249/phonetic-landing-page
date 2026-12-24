import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import Lenis from 'lenis'
import { CHAPTERS } from './lib/data'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import Nav from './components/Nav'
import JourneyMeter from './components/JourneyMeter'
import Hero from './components/Hero'
import Session from './components/Session'
import Stats from './components/Stats'
import Story from './components/Story'
import Programs from './components/Programs'
import Pillars from './components/Pillars'
import Journey from './components/Journey'
import { Campus, Companies } from './components/Campus'
import Gallery from './components/Gallery'
import AppPromo from './components/AppPromo'
import { Contact, Footer } from './components/Contact'

export default function App() {
  const [loading, setLoading] = useState(true)
  const [active, setActive] = useState('top')
  const done = useCallback(() => setLoading(false), [])

  // Smooth scrolling (skipped for reduced motion).
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 })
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

  // Which chapter is in view.
  useEffect(() => {
    let frame
    const check = () => {
      const line = window.innerHeight * 0.45
      let current = CHAPTERS[0].id
      for (const c of CHAPTERS) {
        const el = document.getElementById(c.id)
        if (el && el.getBoundingClientRect().top <= line) current = c.id
      }
      setActive(current)
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(check)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    check()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{loading && <Preloader key="pre" onDone={done} />}</AnimatePresence>
      <Cursor />
      <div className="grain" aria-hidden />
      <Nav active={active} />
      <JourneyMeter active={active} />
      <main>
        <Hero ready={!loading} />
        <Session />
        <Stats />
        <Story />
        <Programs />
        <Pillars />
        <Journey />
        <Campus />
        <Companies />
        <Gallery />
        <AppPromo />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  )
}
