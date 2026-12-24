import { useRef } from 'react'
import {
  motion,
  useScroll,
  useVelocity,
  useSpring,
  useTransform,
  useMotionValue,
  useAnimationFrame,
} from 'framer-motion'
import { Counter, Reveal } from '../lib/motion'

const STATS = [
  { to: 1000, suffix: '+', label: 'Students placed' },
  { to: 50, suffix: '+', label: 'Hiring partners' },
  { to: 90, suffix: '%', label: 'Success rate' },
  { to: 25, suffix: '+', label: 'Expert mentors' },
]

export default function Stats() {
  return (
    <section className="stats" aria-label="Phonetic in numbers">
      <VelocityMarquee
        items={['Aptitude', 'Reasoning', 'Verbal', 'Technical', 'Mock tests', 'Interview prep', 'Game based aptitude']}
      />
      <div className="container stats-grid">
        {STATS.map((s, i) => (
          <Reveal key={s.label} className="stat" delay={i * 0.08}>
            <span className="stat-num">
              <Counter to={s.to} suffix={s.suffix} />
            </span>
            <span className="stat-label">{s.label}</span>
            <motion.span
              className="stat-bar"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.6, delay: 0.3 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
            />
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/** Marquee whose speed and skew react to how fast you scroll. */
export function VelocityMarquee({ items, base = 40, className = '' }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useVelocity(scrollY)
  const smooth = useSpring(vel, { damping: 50, stiffness: 400 })
  const factor = useTransform(smooth, [-2000, 0, 2000], [-4, 0, 4], { clamp: false })
  const skew = useTransform(smooth, [-3000, 3000], [8, -8])
  const dir = useRef(1)

  useAnimationFrame((_, delta) => {
    const f = factor.get()
    if (f < 0) dir.current = -1
    else if (f > 0) dir.current = 1
    let move = dir.current * base * (delta / 1000)
    move += dir.current * move * Math.abs(f)
    const w = ref.current ? ref.current.scrollWidth / 2 : 1000
    let next = x.get() - move
    if (next <= -w) next += w
    if (next > 0) next -= w
    x.set(next)
  })

  const row = [...items, ...items]
  return (
    <div className={`vmarquee ${className}`} aria-hidden>
      <motion.div className="vmarquee-track" ref={ref} style={{ x, skewX: skew }}>
        {[0, 1].map((k) => (
          <div className="vmarquee-group" key={k}>
            {row.map((t, i) => (
              <span key={i} className={i % 2 ? 'is-serif' : ''}>
                {t}
                <i>✦</i>
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  )
}
