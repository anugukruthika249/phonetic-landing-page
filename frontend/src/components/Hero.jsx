import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { LogoMark, anchorProps } from '../lib/motion'
import { COMPANIES, LINKS } from '../lib/data'

const LINE = 'A key to unlock your cherished dreams.'
const LOGOS = ['Microsoft', 'Amazon', 'Adobe', 'Accenture', 'Capgemini', 'Deloitte', 'Cisco', 'Oracle', 'TCS', 'Goldman Sachs'].map(
  (name) => COMPANIES.find((c) => c.name === name).logo,
)

const fade = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)))

/** Shows or hides a layer of copy; while hidden it can't be clicked or tabbed to. */
function setLayer(el, opacity, y = 0) {
  if (!el) return
  el.style.opacity = opacity
  el.style.transform = `translateY(${y}px)`
  el.inert = opacity < 0.5
}

/**
 * The headline is a wall, and the "o" in "unlock" is a real lock in it.
 * Scrolling puts the key in, turns it, and goes through. See hero/scene.js.
 */
export default function Hero({ ready }) {
  const section = useRef(null)
  const canvas = useRef(null)
  const scene = useRef(null)
  const front = useRef(null)
  const back = useRef(null)
  const keyButton = useRef(null)
  const readyRef = useRef(ready)
  const [failed, setFailed] = useState(false)
  const still = useReducedMotion()

  useEffect(() => {
    let cancelled = false
    let cleanup = () => {}
    import('../hero/scene')
      .then(({ createScene }) => {
        if (cancelled) return
        const s = createScene(canvas.current, {
          logos: LOGOS,
          still,
          onFrame: (p) => {
            setLayer(front.current, 1 - fade(p, 0.03, 0.1), -30 * fade(p, 0.03, 0.1))
            const arrived = fade(p, 0.84, 0.93)
            setLayer(back.current, arrived, 30 * (1 - arrived))
            if (keyButton.current) keyButton.current.hidden = still || p > 0.05
          },
        })
        scene.current = s
        const measure = () => {
          const r = section.current.getBoundingClientRect()
          s.setProgress(Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight))))
        }
        const move = (e) => {
          if (e.pointerType === 'mouse') s.setMouse((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
        }
        const seen = new IntersectionObserver(([e]) => {
          measure()
          s.setRunning(e.isIntersecting)
        })
        seen.observe(section.current)
        window.addEventListener('scroll', measure, { passive: true })
        window.addEventListener('resize', measure)
        window.addEventListener('pointermove', move, { passive: true })
        if (readyRef.current) s.begin()
        cleanup = () => {
          seen.disconnect()
          window.removeEventListener('scroll', measure)
          window.removeEventListener('resize', measure)
          window.removeEventListener('pointermove', move)
          scene.current = null
          s.dispose()
        }
      })
      .catch((err) => {
        console.warn('Hero scene unavailable, showing the plain headline.', err)
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
      cleanup()
    }
  }, [still])

  useEffect(() => {
    readyRef.current = ready
    if (ready) scene.current?.begin()
  }, [ready])

  const unlock = () => {
    const el = section.current
    const end = el.offsetTop + el.offsetHeight - window.innerHeight
    if (window.__lenis) window.__lenis.scrollTo(end, { duration: 6, easing: (t) => t * t * (3 - 2 * t) })
    else window.scrollTo({ top: end, behavior: 'smooth' })
  }

  return (
    <section id="top" className={`hero ${failed ? 'is-plain' : ''} ${still ? 'is-still' : ''}`} ref={section}>
      <div className="hero-stage">
        {!failed && <canvas className="hero-canvas" ref={canvas} aria-hidden />}
        <h1 className="hero-title">{LINE}</h1>
        {failed && <LogoMark size={220} className="hero-plain-mark" />}

        {!failed && (
          <button ref={keyButton} type="button" className="hero-key" data-cursor="unlock" aria-label="Turn the key" onClick={unlock} />
        )}

        <div className="hero-front wrap" ref={front}>
          <p className="hero-sub">
            Aptitude, reasoning, verbal and interview training for engineering students, built around the placement
            tests you’ll sit.
          </p>
          <div className="hero-ctas">
            <a className="btn btn-solid btn-lg" href={LINKS.register}>
              Start practising
            </a>
            <a className="btn btn-ghost btn-lg" {...anchorProps('shortcut')}>
              See the shortcut
            </a>
          </div>
        </div>

        {!failed && !still && (
          <div className="hero-back wrap" ref={back} style={{ opacity: 0 }}>
            <p className="hero-arrive">Your first offer is on this side.</p>
            <p className="hero-sub">50+ hiring partners. 10,000+ students trained since 2018.</p>
          </div>
        )}
      </div>
    </section>
  )
}
