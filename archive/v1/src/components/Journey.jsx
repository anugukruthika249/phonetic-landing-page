import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useSpring, useMotionValueEvent } from 'framer-motion'
import { STAGES } from '../lib/data'
import { Eyebrow, LogoMark, EASE } from '../lib/motion'

export default function Journey() {
  const ref = useRef(null)
  const trackRef = useRef(null)
  const [dist, setDist] = useState(0)
  const [stage, setStage] = useState(-1)

  useLayoutEffect(() => {
    const measure = () => {
      if (!trackRef.current) return
      setDist(trackRef.current.scrollWidth - window.innerWidth)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(trackRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 })
  const x = useTransform(smooth, [0, 1], [0, -dist])
  const fill = useTransform(smooth, [0.08, 0.86], [0, 1])

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    // Intro panel ≈ first 12%, offer letter ≈ last 16%.
    const s = v < 0.1 ? -1 : v > 0.84 ? 4 : Math.min(3, Math.floor(((v - 0.1) / 0.74) * 4))
    setStage(s)
  })

  return (
    <section id="journey" className="journey" ref={ref}>
      <div className="journey-sticky">
        <div className="journey-rail container">
          <span className="rail-label">First lesson</span>
          <div className="rail-line">
            <motion.div className="rail-fill" style={{ scaleX: fill }} />
            {STAGES.map((s, i) => (
              <span key={s.verb} className={`rail-stop ${stage >= i ? 'is-on' : ''}`} style={{ left: `${(i + 0.5) * 22}%` }}>
                <i />
                <em>{s.verb}</em>
              </span>
            ))}
            <span className={`rail-stop rail-end ${stage >= 4 ? 'is-on' : ''}`} style={{ left: '100%' }}>
              <i />
            </span>
          </div>
          <span className="rail-label">Offer letter</span>
        </div>

        <motion.div className="journey-track" ref={trackRef} style={{ x }}>
          <div className="journey-intro">
            <Eyebrow index="05">The learning journey</Eyebrow>
            <h2 className="journey-title">
              From first lesson
              <br />
              <span className="serif-accent">to offer letter.</span>
            </h2>
            <p className="lede">
              Four stages, one plan. You always know what to practise next — and why.
            </p>
            <div className="journey-hint">
              <span>Keep scrolling</span>
              <motion.span animate={{ x: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}>
                →
              </motion.span>
            </div>
          </div>

          {STAGES.map((s, i) => (
            <article key={s.verb} className={`stage ${stage === i ? 'is-active' : ''} ${stage > i ? 'is-past' : ''}`}>
              <div className="stage-head">
                <span className="stage-num">0{i + 1}</span>
                <span className="stage-verb">{s.verb}</span>
              </div>
              <div className="stage-visual">{VISUALS[i](stage >= i - 1)}</div>
              <h3 className="h3">{s.title}</h3>
              <p>{s.body}</p>
            </article>
          ))}

          <OfferLetter open={stage >= 4} />
        </motion.div>
      </div>
    </section>
  )
}

/* ------------ stage visuals ------------ */

const VISUALS = [(on) => <LearnVis on={on} />, (on) => <PractiseVis on={on} />, (on) => <TestVis on={on} />, (on) => <InterviewVis on={on} />]

function LearnVis({ on }) {
  const lines = [
    ['A alone', '12 days'],
    ['B alone', '18 days'],
  ]
  return (
    <div className="vis vis-learn">
      {lines.map(([k, v], i) => (
        <motion.div key={k} className="vis-row" initial={{ opacity: 0, x: -20 }} animate={on ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.1 + i * 0.15, duration: 0.6, ease: EASE }}>
          <span>{k}</span>
          <b>{v}</b>
        </motion.div>
      ))}
      <motion.div className="vis-formula" initial={{ opacity: 0, y: 12 }} animate={on ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.45, duration: 0.6, ease: EASE }}>
        <span className="vis-k">Shortcut</span>
        <span className="vis-f">
          (a × b) ÷ (a + b)
          <motion.span className="vis-sweep" initial={{ scaleX: 0 }} animate={on ? { scaleX: 1 } : {}} transition={{ delay: 0.8, duration: 0.9, ease: EASE }} />
        </span>
        <motion.b initial={{ opacity: 0, scale: 0.6 }} animate={on ? { opacity: 1, scale: 1 } : {}} transition={{ delay: 1.4, type: 'spring', stiffness: 260, damping: 14 }}>
          = 7.2 days
        </motion.b>
      </motion.div>
    </div>
  )
}

function PractiseVis({ on }) {
  const days = 28
  const done = 12
  return (
    <div className="vis vis-practise">
      <div className="streak-grid">
        {Array.from({ length: days }, (_, i) => (
          <motion.span
            key={i}
            initial={{ scale: 0.4, opacity: 0.25 }}
            animate={on ? { scale: 1, opacity: 1 } : {}}
            transition={{ delay: i * 0.025, duration: 0.4, ease: EASE }}
            className={i < done ? `lvl${(i * 7) % 3}` : i === done ? 'today' : ''}
          />
        ))}
      </div>
      <div className="vis-row">
        <span>Current streak</span>
        <b>12 days 🔥</b>
      </div>
    </div>
  )
}

function TestVis({ on }) {
  const bars = [
    ['Quant', 0.9],
    ['Reasoning', 0.75],
    ['Verbal', 0.85],
  ]
  return (
    <div className="vis vis-test">
      <div className="vis-chips">
        {['Capgemini', 'Accenture', 'IBM'].map((c, i) => (
          <span key={c} className={i === 0 ? 'on' : ''}>
            {c}
          </span>
        ))}
      </div>
      {bars.map(([k, v], i) => (
        <div className="bar-row" key={k}>
          <span>{k}</span>
          <div className="bar">
            <motion.i initial={{ scaleX: 0 }} animate={on ? { scaleX: v } : {}} transition={{ delay: 0.2 + i * 0.15, duration: 1.1, ease: EASE }} />
          </div>
        </div>
      ))}
      <span className="vis-note">Sample mock result</span>
    </div>
  )
}

function InterviewVis({ on }) {
  return (
    <div className="vis vis-interview">
      <motion.div className="bubble them" initial={{ opacity: 0, y: 10 }} animate={on ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.1, duration: 0.5 }}>
        So, tell me about yourself.
      </motion.div>
      <motion.div className="bubble me" initial={{ opacity: 0, y: 10 }} animate={on ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.7, duration: 0.5 }}>
        <span className="typing">
          <i />
          <i />
          <i />
        </span>
      </motion.div>
      <div className="vis-chips">
        {['HR', 'Technical', 'Group discussion', 'Resume'].map((c) => (
          <span key={c}>{c}</span>
        ))}
      </div>
    </div>
  )
}

function OfferLetter({ open }) {
  return (
    <div className="offer">
      <div className="offer-copy">
        <span className="stage-num">05</span>
        <h3 className="offer-title">
          And then,
          <br />
          <span className="serif-accent">the letter.</span>
        </h3>
        <p>Every stage points here. This is the part we train for.</p>
      </div>
      <div className="envelope">
        <div className="env-back" />
        <motion.div
          className="letter"
          initial={false}
          animate={open ? { y: '-70%', rotate: -3 } : { y: '0%', rotate: 0 }}
          transition={{ duration: 1.2, ease: EASE, delay: open ? 0.3 : 0 }}
        >
          <div className="letter-head">
            <LogoMark size={16} />
            <span>OFFER LETTER</span>
          </div>
          <b>Congratulations!</b>
          <i style={{ width: '92%' }} />
          <i style={{ width: '78%' }} />
          <i style={{ width: '86%' }} />
          <i style={{ width: '54%' }} />
          <div className="letter-sign">Welcome aboard.</div>
        </motion.div>
        <div className="env-front" />
        <motion.div
          className="env-flap"
          initial={false}
          animate={{ rotateX: open ? 180 : 0, zIndex: open ? 0 : 4 }}
          transition={{ duration: 0.7, ease: EASE }}
        />
      </div>
    </div>
  )
}
