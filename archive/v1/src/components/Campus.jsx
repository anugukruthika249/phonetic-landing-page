import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from 'framer-motion'
import { COLLEGES, COMPANIES } from '../lib/data'
import { Eyebrow, SplitWords, Reveal, Counter, anchorProps, EASE } from '../lib/motion'
import { Arrow } from './Nav'

export function Campus() {
  return (
    <section id="campus" className="section campus">
      <div className="container">
        <div className="section-head split">
          <div>
            <Eyebrow index="06">Trained on campus</Eyebrow>
            <h2 className="h2">
              <SplitWords text="We come to" />
              <br />
              <SplitWords text="where you study." className="serif-accent" delay={0.12} />
            </h2>
          </div>
          <div className="campus-aside">
            <Reveal className="campus-count">
              <span className="campus-num">
                <Counter to={5} />
              </span>
              <span>partner colleges, and counting</span>
            </Reveal>
            <Reveal as="p" className="lede" delay={0.1}>
              Placement training runs inside our partner colleges, so students prepare right where they study.
            </Reveal>
          </div>
        </div>

        <div className="college-grid">
          {COLLEGES.map((c, i) => (
            <TiltCard key={c.name} delay={i * 0.06}>
              <div className="college-logo">
                <img src={c.logo} alt={`${c.name} logo`} loading="lazy" />
              </div>
              <div className="college-name">
                <b>{c.short ?? c.name}</b>
                {c.short && <span>{c.name}</span>}
                {!c.short && <span>Partner college</span>}
              </div>
            </TiltCard>
          ))}
          <TiltCard delay={0.3} className="is-paired">
            <div className="college-logo is-dark">
              <img src="/media/college/maslo.webp" alt="Maslo Consulting logo" loading="lazy" />
            </div>
            <div className="college-name">
              <b>Maslo Consulting</b>
              <span>Paired partner · Hyderabad</span>
            </div>
          </TiltCard>
          <motion.a
            className="college-card is-next"
            {...anchorProps('contact')}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.4 }}
            data-cursor="talk"
          >
            <span className="next-plus">+</span>
            <b>Your college next?</b>
            <span className="link-arrow">
              Bring Phonetic to your college <Arrow />
            </span>
          </motion.a>
        </div>
      </div>
    </section>
  )
}

function TiltCard({ children, delay = 0, className = '' }) {
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rx = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(mx, [0, 1], [-8, 8]), { stiffness: 200, damping: 20 })
  const gx = useTransform(mx, (v) => `${v * 100}%`)
  const gy = useTransform(my, (v) => `${v * 100}%`)
  const bg = useMotionTemplate`radial-gradient(240px circle at ${gx} ${gy}, rgba(32,171,226,0.16), transparent 70%)`
  return (
    <motion.div
      className={`college-card ${className}`}
      style={{ rotateX: rx, rotateY: ry }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width)
        my.set((e.clientY - r.top) / r.height)
      }}
      onMouseLeave={() => {
        mx.set(0.5)
        my.set(0.5)
      }}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      <motion.div className="college-glow" style={{ background: bg }} />
      {children}
    </motion.div>
  )
}

export function Companies() {
  const a = COMPANIES.slice(0, 8)
  const b = COMPANIES.slice(8)
  return (
    <section id="careers" className="section companies">
      <div className="container">
        <div className="companies-head">
          <Eyebrow index="07">Where our students work now</Eyebrow>
          <h2 className="h2 center">
            <SplitWords text="The board changes" />
            <br />
            <SplitWords text="every placement season." className="serif-accent" delay={0.12} />
          </h2>
        </div>
      </div>
      <div className="logo-marquee">
        <LogoRow items={a} />
        <LogoRow items={b} reverse />
      </div>
    </section>
  )
}

function LogoRow({ items, reverse }) {
  const row = [...items, ...items]
  return (
    <div className={`logo-row ${reverse ? 'is-reverse' : ''}`}>
      <div className="logo-track">
        {[0, 1].map((k) => (
          <div className="logo-group" key={k} aria-hidden={k === 1}>
            {row.map((c, i) => (
              <div className="logo-chip" key={`${c.name}-${i}`}>
                <img src={c.logo} alt="" loading="lazy" />
                <span>{c.name}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
