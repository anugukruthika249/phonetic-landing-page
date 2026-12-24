import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, animate, useInView, useReducedMotion } from 'framer-motion'
import { Bubble, EASE, anchorProps } from '../lib/motion'
import { LINKS, ROUND_APTITUDE, ROUND_REASONING, ROUND_VERBAL } from '../lib/data'
import { ROUND_KEYS, useScore } from '../lib/score'
import YourKey from './YourKey'

const TOTAL = 120 // seconds, for all three rounds
const HOLD = 850 // how long the marked answer stays up before the working appears

const ROUNDS = [
  { name: 'Aptitude', topic: `${ROUND_APTITUDE.topic}, ${ROUND_APTITUDE.pattern}`, Ask: AskAptitude, Show: ShowAptitude },
  { name: 'Reasoning', topic: ROUND_REASONING.topic, Ask: AskReasoning, Show: ShowReasoning },
  { name: 'Verbal', topic: ROUND_VERBAL.topic, Ask: AskVerbal, Show: ShowVerbal },
]
const START = -1
const END = ROUNDS.length

/**
 * Three questions against one clock. Each right answer cuts a tooth in the visitor's key,
 * and three right answers make the key from the hero.
 */
export default function Test() {
  const { answers, record } = useScore()
  const [step, setStep] = useState(START)
  const [pick, setPick] = useState(null)
  const [solved, setSolved] = useState(false)
  const [left, setLeft] = useState(TOTAL)
  const section = useRef(null)
  const panel = useRef(null)
  const inView = useInView(section, { amount: 0.4 })
  const asking = step >= 0 && step < END && pick == null

  // The clock only runs while a question is open and on screen. At zero, whatever is left counts as missed.
  useEffect(() => {
    if (!asking || !inView) return
    const id = setTimeout(() => {
      setLeft(left - 1)
      if (left > 1) return
      for (const k of ROUND_KEYS.slice(step)) record(k, false)
      setStep(END)
    }, 1000)
    return () => clearTimeout(id)
  }, [asking, inView, left, step, record])

  useEffect(() => {
    if (pick == null) return
    const id = setTimeout(() => setSolved(true), HOLD)
    return () => clearTimeout(id)
  }, [pick])

  const choose = (value, ok) => {
    if (pick != null) return
    setPick(value)
    record(ROUND_KEYS[step], ok)
  }
  const go = (next) => {
    setPick(null)
    setSolved(false)
    setStep(next)
  }

  // Each new view takes focus, so keyboard and screen-reader users land on it.
  const land = useCallback(() => panel.current?.querySelector('[data-land]')?.focus({ preventScroll: true }), [])

  const cuts = useMemo(() => ROUND_KEYS.map((k) => answers[k] ?? null), [answers])
  const round = ROUNDS[step]
  const view = step === START ? 'start' : step === END ? 'end' : `${step}-${solved ? 'show' : 'ask'}`

  return (
    <section id="test" className="test" ref={section}>
      <div className="test-stage">
        <YourKey cuts={cuts} />

        <div className="test-panel" ref={panel}>
          {round && (
            <div className="test-bar">
              <p>
                <b>{round.name}</b>
                <span>{round.topic}</span>
              </p>
              <Clock left={left} running={asking} />
            </div>
          )}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={view}
              className="test-view"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } }}
              exit={{ opacity: 0, y: -16, transition: { duration: 0.2 } }}
              onAnimationStart={(def) => def?.y === 0 && land()}
            >
              {step === START && <Start onStart={() => go(0)} />}
              {round && !solved && <round.Ask pick={pick} choose={choose} />}
              {round && solved && (
                <Working ok={answers[ROUND_KEYS[step]]} last={step === END - 1} onNext={() => go(step + 1)}>
                  <round.Show pick={pick} />
                </Working>
              )}
              {step === END && <Result answers={answers} left={left} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

function Clock({ left, running }) {
  return (
    <div className={`clock tabular ${running ? '' : 'is-paused'} ${left <= 15 ? 'is-low' : ''}`} role="timer" aria-label={`${left} seconds left`}>
      {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
    </div>
  )
}

function Start({ onStart }) {
  return (
    <>
      <h2 className="test-title">Now cut your own.</h2>
      <p className="test-lede">
        Aptitude, reasoning, verbal: one question each, the kind placement tests ask. Every right answer cuts a tooth in
        your key. You have two minutes.
      </p>
      <button type="button" className="btn btn-light btn-lg" onClick={onStart}>
        Start the clock
      </button>
    </>
  )
}

function Working({ ok, last, onNext, children }) {
  return (
    <>
      <h2 className="test-verdict" tabIndex={-1} data-land>
        {ok ? 'Right. That’s a tooth cut.' : 'Not this time.'}
      </h2>
      {children}
      <button type="button" className="btn btn-light btn-lg" onClick={onNext}>
        {last ? 'See your key' : 'Next question'}
      </button>
    </>
  )
}

const HEADLINES = ['Still a blank.', 'Two teeth short.', 'One tooth short.', 'Your key is cut.']

function Result({ answers, left }) {
  const missed = ROUNDS.filter((_, i) => !answers[ROUND_KEYS[i]]).map((r) => r.name)
  const right = 3 - missed.length
  const list = missed.join(' and ').replace(' and ', missed.length === 3 ? ', ' : ' and ')
  return (
    <>
      <h2 className="test-title" tabIndex={-1} data-land>
        {HEADLINES[right]}
      </h2>
      <p className="test-lede">
        {left === 0 ? `${right} of 3 before the clock ran out. ` : `${right} of 3, in ${TOTAL - left} second${TOTAL - left === 1 ? '' : 's'}. `}
        {missed.length === 0
          ? 'A placement test asks for this again and again, against the clock. That is what we train.'
          : `${list} ${missed.length > 1 ? 'are' : 'is'} where you lost marks, and where practice will show first.`}
      </p>
      <div className="test-ctas">
        <a className="btn btn-light btn-lg" href={LINKS.register}>
          Start practising
        </a>
        <a className="btn btn-outline-light btn-lg" {...anchorProps('programs')}>
          See the programs
        </a>
      </div>
    </>
  )
}

/* ---------- shared: four options as answer bubbles ---------- */

function Options({ options, answer, pick, choose }) {
  return (
    <div className="omr">
      {options.map((o, i) => {
        let state = 'empty'
        if (pick != null) {
          if (o === pick) state = o === answer ? 'correct' : 'wrong'
          else if (o === answer) state = 'key'
        }
        return (
          <button key={o} type="button" className={`omr-opt is-${state}`} onClick={() => choose(o, o === answer)} disabled={pick != null}>
            <Bubble label={'ABCD'[i]} state={state} size={44} />
            <span className="tabular">{o}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ---------- aptitude: the job as 36 parts, filled in day by day ---------- */

const JOB = 36
const DAY = ['a', 'a', 'a', 'b', 'b'] // in a day A does 3 parts, B does 2

function AskAptitude({ pick, choose }) {
  const R = ROUND_APTITUDE
  return (
    <>
      <h2 className="test-q" tabIndex={-1} data-land>
        {R.q}
      </h2>
      <Options options={R.options} answer={R.options[R.answer]} pick={pick} choose={choose} />
    </>
  )
}

function ShowAptitude() {
  const still = useReducedMotion()
  const [day, setDay] = useState(still ? JOB / DAY.length : 0)
  useEffect(() => {
    if (still) return
    const run = animate(0, JOB / DAY.length, { duration: 3.2, delay: 0.5, ease: 'linear', onUpdate: setDay })
    return () => run.stop()
  }, [still])
  const filled = Math.floor(day * DAY.length + 0.001)
  return (
    <div className="show">
      <div className="job">
        <div className="job-dots" aria-hidden>
          {Array.from({ length: JOB }, (_, i) => (
            <i key={i} className={i < filled ? `is-${DAY[i % DAY.length]}` : ''} />
          ))}
        </div>
        <p className="job-day tabular" aria-hidden>
          {day.toFixed(1)}
          <span>days</span>
        </p>
      </div>
      <p className="show-text">
        Call the job 36 parts. <b className="swatch is-a">A does 3 a day</b>, <b className="swatch is-b">B does 2</b>. Together that
        is 5 a day, so 36 ÷ 5 = 7.2 days.
      </p>
      <p className="show-rule">The shortcut: {ROUND_APTITUDE.shortcut}</p>
    </div>
  )
}

/* ---------- reasoning: every number in the series is a rectangle ---------- */

function AskReasoning({ pick, choose }) {
  const R = ROUND_REASONING
  return (
    <>
      <h2 className="test-q" tabIndex={-1} data-land>
        {R.q}
      </h2>
      <p className="series tabular">
        {R.series.map((n) => (
          <span key={n}>{n}</span>
        ))}
        <span className="is-next">{pick ?? '?'}</span>
      </p>
      <Options options={R.options} answer={R.answer} pick={pick} choose={choose} />
    </>
  )
}

function ShowReasoning() {
  const all = [...ROUND_REASONING.series, ROUND_REASONING.answer]
  let x = 0
  return (
    <div className="show">
      <svg className="rects" viewBox="0 0 26 8.9" preserveAspectRatio="xMinYMid" aria-hidden>
        {all.map((n, i) => {
          const cols = i + 1
          const rows = i + 2
          const x0 = x
          x += cols + 1
          return (
            <motion.g
              key={n}
              className={i === all.length - 1 ? 'is-next' : ''}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 + i * 0.28, duration: 0.4 }}
            >
              {Array.from({ length: n }, (_, d) => (
                <circle key={d} cx={x0 + (d % cols) + 0.5} cy={7 - rows + Math.floor(d / cols) + 0.5} r="0.39" />
              ))}
              <text x={x0 + cols / 2} y="8.6" textAnchor="middle">
                {n}
              </text>
            </motion.g>
          )
        })}
      </svg>
      <p className="show-text">
        Every number is a rectangle: 1 × 2, then 2 × 3, then 3 × 4. Each one gains a row and a column, so the next is 6 × 7 =
        42.
      </p>
    </div>
  )
}

/* ---------- verbal: take out the words that hide the subject ---------- */

function AskVerbal({ pick, choose }) {
  const R = ROUND_VERBAL
  return (
    <>
      <h2 className="test-q" tabIndex={-1} data-land>
        {R.q}
      </h2>
      <p className="sentence">
        {R.words.map((w, i) => {
          const state = pick == null ? '' : i === R.wrong ? 'is-found' : i === pick ? 'is-missed' : ''
          return (
            <span key={i}>
              <button type="button" className={`word ${state}`} onClick={() => choose(i, i === R.wrong)} disabled={pick != null}>
                {w}
              </button>{' '}
            </span>
          )
        })}
      </p>
    </>
  )
}

function ShowVerbal() {
  const R = ROUND_VERBAL
  return (
    <div className="show">
      <p className="sentence">
        {R.words.map((w, i) => {
          const aside = R.aside.includes(i)
          return (
            <span key={i}>
              <motion.span
                className={`word ${i === R.wrong ? 'is-fixed' : ''}`}
                initial={{ opacity: 1 }}
                animate={{ opacity: aside ? 0.28 : 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
              >
                {i === R.wrong ? R.fix : w}
              </motion.span>{' '}
            </span>
          )
        })}
      </p>
      <p className="show-text">{R.why}</p>
    </div>
  )
}
