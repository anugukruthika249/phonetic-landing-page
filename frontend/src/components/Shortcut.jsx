import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { LONG_WAY, QUESTION } from '../lib/data'

const CLOCK_END = 104 // seconds on the clock when the paper covers it

/**
 * One question, solved twice. The long way buries the screen in paper; the key clears it off and
 * leaves the shortcut, which the visitor can then try with any numbers. See hero/longway.js.
 */
export default function Shortcut() {
  const section = useRef(null)
  const canvas = useRef(null)
  const long = useRef(null)
  const short = useRef(null)
  const clock = useRef(null)
  const still = useReducedMotion()
  const [failed, setFailed] = useState(false)
  const plain = still || failed

  useEffect(() => {
    if (plain) return
    let cancelled = false
    let cleanup = () => {}
    // The pages are painted onto canvases, so the handwriting has to be there first.
    const fonts = Promise.all([document.fonts.load('56px Kalam'), document.fonts.load("700 58px 'Bricolage Grotesque'")]).catch(() => {})
    Promise.all([import('../hero/longway'), fonts])
      .then(([{ createLongWay, BEATS }]) => {
        if (cancelled) return
        const s = createLongWay(canvas.current, {
          onFrame: (p) => {
            const covered = p >= BEATS.covered
            long.current.style.visibility = covered ? 'hidden' : ''
            short.current.style.visibility = covered ? '' : 'hidden'
            const t = Math.round(Math.min(1, Math.max(0, (p - BEATS.write[0]) / (BEATS.covered - BEATS.write[0]))) * CLOCK_END)
            clock.current.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
          },
        })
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
        cleanup = () => {
          seen.disconnect()
          window.removeEventListener('scroll', measure)
          window.removeEventListener('resize', measure)
          window.removeEventListener('pointermove', move)
          s.dispose()
        }
      })
      .catch((err) => {
        console.warn('Paper scene unavailable, showing both solutions as text.', err)
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
      cleanup()
    }
  }, [plain])

  return (
    <section id="shortcut" className={`shortcut ${plain ? 'is-plain' : ''}`} ref={section}>
      <div className="shortcut-stage">
        <div className="long" ref={long}>
          <h2 className="shortcut-title">The long way.</h2>
          {!plain && (
            <p className="long-clock tabular" ref={clock} aria-hidden>
              0:00
            </p>
          )}
          {/* On screen this is the handwriting; here it is for screen readers and for the plain version. */}
          <div className="long-text">
            <p>{QUESTION}</p>
            <ol>
              {LONG_WAY.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ol>
          </div>
        </div>

        <div className="short" ref={short} style={plain ? undefined : { visibility: 'hidden' }}>
          <h2 className="shortcut-title">Same question. One line.</h2>
          <Formula />
        </div>

        {!plain && <canvas className="shortcut-canvas" ref={canvas} aria-hidden />}
      </div>
    </section>
  )
}

/** The shortcut, live: move A or B and the line solves itself again. */
function Formula() {
  const [a, setA] = useState(12)
  const [b, setB] = useState(18)
  const exact = (a * b) / (a + b)
  const days = Math.round(exact * 10) / 10
  const sign = Math.abs(days - exact) < 1e-9 ? '=' : '≈'
  return (
    <>
      <output className="line tabular" aria-label={`${a} times ${b}, divided by ${a + b}, is ${sign === '≈' ? 'about ' : ''}${days} days`}>
        <span>
          {a} × {b}
        </span>
        <span>
          ÷ {a + b} {sign} <b>{days}</b>
        </span>
      </output>
      <div className="try">
        <p>Multiply the days, divide by their sum. Change the question and it still takes one line.</p>
        <Days who="A" value={a} onChange={setA} />
        <Days who="B" value={b} onChange={setB} />
      </div>
    </>
  )
}

const MIN = 2
const MAX = 40

function Days({ who, value, onChange }) {
  return (
    <label className="days" style={{ '--at': (value - MIN) / (MAX - MIN) }}>
      <span>
        {who} alone takes <b className="tabular">{value} days</b>
      </span>
      <input type="range" min={MIN} max={MAX} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}
