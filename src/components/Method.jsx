import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useSpring, useMotionValueEvent } from 'framer-motion'
import { STAGES } from '../lib/data'
import { Bubble, EASE } from '../lib/motion'

export default function Method() {
  const ref = useRef(null)
  const trackRef = useRef(null)
  const [dist, setDist] = useState(0)
  const [stage, setStage] = useState(-1)

  useLayoutEffect(() => {
    const measure = () => trackRef.current && setDist(trackRef.current.scrollWidth - window.innerWidth)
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
  const bg = useTransform(scrollYProgress, [0, 0.5, 0.85, 1], ['#ffffff', '#e6f2fb', '#20abe2', '#0976bb'])
  const fill = useTransform(smooth, [0.06, 0.9], [0, 1])

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setStage(v < 0.1 ? -1 : v > 0.86 ? 4 : Math.min(3, Math.floor(((v - 0.1) / 0.76) * 4)))
  })

  return (
    <section id="method" className="method" ref={ref}>
      <motion.div className={`method-sticky ${stage >= 4 ? 'is-final' : ''}`} style={{ background: bg }}>
        <div className="method-rail wrap" aria-hidden>
          <div className="rail-line">
            <motion.i style={{ scaleX: fill }} />
          </div>
          {[...STAGES.map((s) => s.verb), 'Selected'].map((v, i) => (
            <span key={v} className={`rail-stop ${stage >= i ? 'is-on' : ''}`}>
              <Bubble size={22} state={stage >= i ? 'marked' : 'empty'} />
              <em>{v}</em>
            </span>
          ))}
        </div>

        <motion.div className="method-track" ref={trackRef} style={{ x }}>
          <div className="method-intro">
            <h2 className="display">
              From first lesson
              <br />
              to selected.
            </h2>
            <p className="lede">Four stages, one plan. You always know what to practise next, and why. Keep scrolling.</p>
          </div>

          {STAGES.map((s, i) => (
            <article key={s.verb} className={`stage ${stage === i ? 'is-active' : ''} ${stage > i ? 'is-past' : ''}`}>
              <div className="stage-head">
                <span className="stage-num">{i + 1}</span>
                <span className="stage-verb">{s.verb}</span>
              </div>
              <div className="stage-visual">{VISUALS[i](stage >= i - 1)}</div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </article>
          ))}

          <div className="selected">
            <p className="selected-pre">And then, the list goes up on the notice board.</p>
            <div className="notice">
              <div className="notice-head">Campus drive results</div>
              {['Candidate 014', 'Candidate 027', 'Candidate 052', 'You'].map((r, i) => (
                <div className={`notice-row ${i === 3 ? 'is-you' : ''}`} key={r}>
                  <span>{r}</span>
                  <i />
                </div>
              ))}
              <motion.div
                className="stamp"
                initial={false}
                animate={stage >= 4 ? { scale: 1, opacity: 1, rotate: -12 } : { scale: 2.6, opacity: 0, rotate: 6 }}
                transition={stage >= 4 ? { type: 'spring', stiffness: 400, damping: 18, delay: 0.35 } : { duration: 0.2 }}
              >
                Selected
              </motion.div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}

/* ------------ stage visuals ------------ */

const VISUALS = [(on) => <LearnVis on={on} />, (on) => <PractiseVis on={on} />, (on) => <TestVis on={on} />, (on) => <InterviewVis on={on} />]

function LearnVis({ on }) {
  return (
    <div className="vis vis-learn">
      {[
        ['A alone', '12 days'],
        ['B alone', '18 days'],
      ].map(([k, v], i) => (
        <motion.div key={k} className="vis-row" initial={{ opacity: 0, x: -20 }} animate={on ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.1 + i * 0.15, duration: 0.6, ease: EASE }}>
          <span>{k}</span>
          <b>{v}</b>
        </motion.div>
      ))}
      <motion.div className="vis-formula" initial={{ opacity: 0, y: 12 }} animate={on ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.45, duration: 0.6, ease: EASE }}>
        <span>(a × b) ÷ (a + b)</span>
        <motion.b initial={{ opacity: 0, scale: 0.6 }} animate={on ? { opacity: 1, scale: 1 } : {}} transition={{ delay: 1.1, type: 'spring', stiffness: 260, damping: 14 }}>
          7.2 days
        </motion.b>
      </motion.div>
    </div>
  )
}

function PractiseVis({ on }) {
  return (
    <div className="vis vis-practise">
      <div className="streak-grid">
        {Array.from({ length: 28 }, (_, i) => (
          <motion.span
            key={i}
            initial={{ scale: 0.3, opacity: 0.2 }}
            animate={on ? { scale: 1, opacity: 1 } : {}}
            transition={{ delay: i * 0.025, duration: 0.4, ease: EASE }}
            className={i < 12 ? `lvl${(i * 7) % 3}` : i === 12 ? 'today' : ''}
          />
        ))}
      </div>
      <div className="vis-row">
        <span>Current streak</span>
        <b>12 days</b>
      </div>
    </div>
  )
}

function TestVis({ on }) {
  return (
    <div className="vis vis-test">
      <div className="vis-chips">
        {['Capgemini', 'Accenture', 'IBM'].map((c, i) => (
          <span key={c} className={i === 0 ? 'on' : ''}>
            {c}
          </span>
        ))}
      </div>
      {[
        ['Quant', 0.9],
        ['Reasoning', 0.75],
        ['Verbal', 0.85],
      ].map(([k, v], i) => (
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
      <motion.div className="bubble-chat them" initial={{ opacity: 0, y: 10 }} animate={on ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.1, duration: 0.5 }}>
        So, tell me about yourself.
      </motion.div>
      <motion.div className="bubble-chat me" initial={{ opacity: 0, y: 10 }} animate={on ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.7, duration: 0.5 }}>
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
