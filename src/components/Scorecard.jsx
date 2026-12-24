import { useRef } from 'react'
import {
  motion,
  AnimatePresence,
  useScroll,
  useVelocity,
  useSpring,
  useTransform,
  useMotionValue,
  useAnimationFrame,
} from 'framer-motion'
import { Counter, Lines, Reveal, anchorProps, EASE } from '../lib/motion'
import { useScore } from '../lib/score'
import { COMPANIES } from '../lib/data'

const VERDICTS = [
  'Everyone starts somewhere. Most of our students started right here.',
  'A start. Shortcuts like these are the first thing we teach.',
  'Close. One shortcut away from full marks.',
  'Full marks. Now imagine doing that twenty times, against the clock, every day.',
]

const RESULTS = [
  { to: 1000, s: '+', l: 'students placed' },
  { to: 50, s: '+', l: 'hiring partners' },
  { to: 90, s: '%', l: 'success rate' },
  { to: 25, s: '+', l: 'expert mentors' },
]

export default function Scorecard() {
  const { done, right } = useScore()
  const finished = done === 3

  return (
    <section id="score" className="score">
      <div className="wrap score-grid">
        <div className="score-you">
          <p className="score-k">Your score</p>
          <div className="score-big tabular" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={done ? right : 'none'} initial={{ y: '-40%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '40%', opacity: 0 }} transition={{ duration: 0.6, ease: EASE }}>
                {done ? right : '?'}
              </motion.span>
            </AnimatePresence>
            <span className="score-of">/3</span>
          </div>
          <p className="score-verdict">
            {finished ? (
              VERDICTS[right]
            ) : done ? (
              <>
                {3 - done} round{3 - done > 1 ? 's' : ''} left. <a {...anchorProps('test')}>Finish the test</a>
              </>
            ) : (
              <>
                You haven&rsquo;t answered yet. <a {...anchorProps('test')}>Take the test</a>, it takes two minutes.
              </>
            )}
          </p>
        </div>

        <div className="score-ours">
          <Lines lines={['Our results,', 'since 2018.']} className="display is-light" />
          <dl className="results">
            {RESULTS.map((r, i) => (
              <Reveal key={r.l} className="result" delay={i * 0.08}>
                <dt className="tabular">
                  <Counter to={r.to} suffix={r.s} />
                </dt>
                <dd>{r.l}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>

      <div className="logos">
        <p className="wrap logos-k">Where our students work now</p>
        <LogoRow items={COMPANIES.slice(0, 8)} dir={1} />
        <LogoRow items={COMPANIES.slice(8)} dir={-1} />
      </div>
    </section>
  )
}

/** Logo row that drifts on its own and speeds up with scroll. */
function LogoRow({ items, dir }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 })
  const boost = useTransform(vel, [-2000, 0, 2000], [-6, 0, 6], { clamp: false })
  const skew = useTransform(vel, [-2000, 2000], [8, -8])

  useAnimationFrame((_, delta) => {
    const half = ref.current ? ref.current.scrollWidth / 2 : 1
    const move = dir * -0.04 * delta * (1 + Math.abs(boost.get()))
    let next = x.get() + move
    if (next <= -half) next += half
    if (next > 0) next -= half
    x.set(next)
  })

  return (
    <div className="logo-row">
      <motion.div className="logo-track" ref={ref} style={{ x, skewX: skew }}>
        {[...items, ...items].map((c, i) => (
          <span className="logo-chip" key={i} aria-hidden={i >= items.length}>
            <img src={c.logo} alt={c.name} loading="lazy" />
          </span>
        ))}
      </motion.div>
    </div>
  )
}
