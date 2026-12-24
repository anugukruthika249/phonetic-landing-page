import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import { Bubble, Lines, Reveal, EASE } from '../lib/motion'
import { ROUND_APTITUDE, ROUND_REASONING, ROUND_VERBAL } from '../lib/data'
import { useScore } from '../lib/score'

export default function Test() {
  return (
    <section id="test" className="test">
      <div className="wrap test-intro">
        <Lines lines={['Three rounds.', 'Two minutes.', 'See where you stand.']} className="display" />
        <Reveal as="p" className="lede" delay={0.2}>
          The same kinds of questions placement drives ask: one aptitude, one reasoning, one verbal. Your first answer
          to each counts.
        </Reveal>
      </div>

      <Round n={1} name="Aptitude" note={`${ROUND_APTITUDE.topic}, ${ROUND_APTITUDE.pattern}`}>
        <AptitudeRound />
      </Round>
      <Round n={2} name="Reasoning" note={ROUND_REASONING.topic} tint>
        <ReasoningRound />
      </Round>
      <Round n={3} name="Verbal" note={ROUND_VERBAL.topic}>
        <VerbalRound />
      </Round>
    </section>
  )
}

function Round({ n, name, note, tint, children }) {
  return (
    <div className={`round ${tint ? 'is-tint' : ''}`}>
      <div className="wrap round-grid">
        <div className="round-side">
          <div className="round-num" aria-hidden>
            {n}
          </div>
          <div className="round-label">
            <span>Round {n} of 3</span>
            <b>{name}</b>
            <em>{note}</em>
          </div>
        </div>
        <div className="round-body">{children}</div>
      </div>
    </div>
  )
}

function Verdict({ ok, children }) {
  return (
    <motion.p
      className={`verdict ${ok ? 'is-ok' : 'is-miss'}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <b>{ok ? 'Correct.' : 'Not this time.'}</b> {children}
    </motion.p>
  )
}

/* ---------- Round 1: timed aptitude question ---------- */

function AptitudeRound() {
  const R = ROUND_APTITUDE
  const { record } = useScore()
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '-25% 0px -25% 0px' })
  const [left, setLeft] = useState(R.seconds)
  const [pick, setPick] = useState(null)
  const [shake, setShake] = useState(0)
  const timedOut = left <= 0 && pick == null
  const over = pick != null || timedOut

  useEffect(() => {
    if (!inView || over) return
    const id = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000)
    return () => clearInterval(id)
  }, [inView, over])

  useEffect(() => {
    if (timedOut) record('aptitude', false)
  }, [timedOut, record])

  const choose = (i) => {
    if (over) return
    setPick(i)
    record('aptitude', i === R.answer)
    if (i !== R.answer) setShake((s) => s + 1)
  }

  const pct = left / R.seconds
  return (
    <div className="apt" ref={ref}>
      <div className="apt-top">
        <p className="round-q">{R.q}</p>
        <div className={`clock ${left <= 10 && !over ? 'is-low' : ''}`} aria-label={`${left} seconds left`}>
          <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden>
            <circle cx="32" cy="32" r="28" className="clock-track" />
            <motion.circle
              cx="32"
              cy="32"
              r="28"
              className="clock-arc"
              initial={false}
              animate={{ pathLength: pct }}
              transition={{ duration: 0.9, ease: 'linear' }}
            />
          </svg>
          <span className="tabular">{left}</span>
        </div>
      </div>

      <motion.ul className="omr" key={shake} animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : {}} transition={{ duration: 0.45 }}>
        {R.options.map((o, i) => {
          let state = 'empty'
          if (over) {
            if (i === pick) state = i === R.answer ? 'correct' : 'wrong'
            else if (i === R.answer) state = 'key'
          }
          return (
            <li key={o}>
              <button type="button" className={`omr-opt is-${state}`} onClick={() => choose(i)} disabled={over}>
                <Bubble label={'ABCD'[i]} state={state} size={44} />
                <span>{o}</span>
              </button>
            </li>
          )
        })}
      </motion.ul>

      <AnimatePresence>
        {over && (
          <motion.div className="apt-after" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.6, ease: EASE }}>
            <Verdict ok={pick === R.answer}>
              {timedOut ? 'The clock ran out. ' : pick === R.answer ? `Answered in ${R.seconds - left} second${R.seconds - left === 1 ? '' : 's'}. ` : ''}
              Here is the shortcut we teach:
            </Verdict>
            <ol className="steps">
              {R.shortcut.map((s, i) => (
                <motion.li key={s} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.25, duration: 0.6, ease: EASE }}>
                  {s}
                </motion.li>
              ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- Round 2: number series ---------- */

function ReasoningRound() {
  const R = ROUND_REASONING
  const { record } = useScore()
  const [pick, setPick] = useState(null)
  const done = pick != null
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-15% 0px' })

  const choose = (v) => {
    if (done) return
    setPick(v)
    record('reasoning', v === R.answer)
  }
  const tiles = [...R.series, done ? R.answer : '?']

  return (
    <div className="rsn" ref={ref}>
      <p className="round-q">{R.q}</p>
      <div className="series">
        {tiles.map((t, i) => {
          const last = i === tiles.length - 1
          return (
            <motion.div
              key={i}
              className={`tile ${last ? 'is-last' : ''} ${last && done ? 'is-solved' : ''}`}
              initial={{ opacity: 0, y: 40, rotate: -6 }}
              animate={inView ? { opacity: 1, y: 0, rotate: 0 } : {}}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 260, damping: 20 }}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={String(t)} initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} exit={{ rotateX: -90, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                  {t}
                </motion.span>
              </AnimatePresence>
              {i > 0 && done && (
                <motion.em className="gap" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.12 }}>
                  +{R.gaps[i - 1]}
                </motion.em>
              )}
            </motion.div>
          )
        })}
      </div>

      <div className="omr is-row">
        {R.options.map((v, i) => {
          let state = 'empty'
          if (done) {
            if (v === pick) state = v === R.answer ? 'correct' : 'wrong'
            else if (v === R.answer) state = 'key'
          }
          return (
            <button key={v} type="button" className={`omr-opt is-${state}`} onClick={() => choose(v)} disabled={done}>
              <Bubble label={'ABCD'[i]} state={state} size={44} />
              <span className="tabular">{v}</span>
            </button>
          )
        })}
      </div>

      {done && (
        <Verdict ok={pick === R.answer}>
          The gaps grow by two each time: +4, +6, +8, +10, so the next gap is +12. 30 + 12 = 42.
        </Verdict>
      )}
    </div>
  )
}

/* ---------- Round 3: spot the error ---------- */

function VerbalRound() {
  const R = ROUND_VERBAL
  const { record } = useScore()
  const [pick, setPick] = useState(null)
  const done = pick != null

  const choose = (i) => {
    if (done) return
    setPick(i)
    record('verbal', i === R.wrong)
  }

  return (
    <div className="vrb">
      <p className="round-q">{R.q}</p>
      <p className="sentence">
        {R.words.map((w, i) => {
          const isWrong = i === R.wrong
          const missed = done && i === pick && !isWrong
          return (
            <span key={i}>
              <motion.button
                type="button"
                className={`word ${done && isWrong ? 'is-fixed' : ''} ${missed ? 'is-missed' : ''}`}
                onClick={() => choose(i)}
                disabled={done}
                animate={missed ? { x: [0, -8, 8, -4, 4, 0] } : {}}
                transition={{ duration: 0.4 }}
              >
                {w}
                {done && isWrong && (
                  <>
                    <motion.i className="strike" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.4, ease: EASE, delay: missed ? 0.4 : 0 }} />
                    <motion.em className="fix" initial={{ opacity: 0, y: 14, rotate: -8 }} animate={{ opacity: 1, y: 0, rotate: -4 }} transition={{ delay: 0.45, type: 'spring', stiffness: 300, damping: 14 }}>
                      {R.fix}
                    </motion.em>
                  </>
                )}
              </motion.button>{' '}
            </span>
          )
        })}
      </p>
      {done && <Verdict ok={pick === R.wrong}>{R.why}</Verdict>}
    </div>
  )
}
