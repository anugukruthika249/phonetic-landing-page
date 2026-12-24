import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useInView, useScroll, useTransform } from 'framer-motion'
import { QUESTIONS } from '../lib/data'
import { Eyebrow, SplitWords, Reveal, EASE } from '../lib/motion'
import { Arrow } from './Nav'

const LETTERS = ['A', 'B', 'C', 'D']
const SECONDS = 45

export default function Session() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const chipY1 = useTransform(scrollYProgress, [0, 1], [120, -120])
  const chipY2 = useTransform(scrollYProgress, [0, 1], [60, -200])
  const chipY3 = useTransform(scrollYProgress, [0, 1], [180, -60])
  const cardRotX = useTransform(scrollYProgress, [0, 0.35], [22, 0])
  const cardScale = useTransform(scrollYProgress, [0, 0.35], [0.88, 1])

  const [streak, setStreak] = useState(12)
  const [score, setScore] = useState(6)
  const [total, setTotal] = useState(6)

  return (
    <section id="session" className="section session" ref={ref}>
      <div className="container session-head">
        <Eyebrow index="01">Inside a Phonetic session</Eyebrow>
        <h2 className="h2">
          <SplitWords text="Don't take our word for it." />
          <br />
          <SplitWords text="Take question seven." className="serif-accent" delay={0.15} />
        </h2>
        <Reveal as="p" className="lede" delay={0.2}>
          This is what practice feels like at Phonetic — timed, pattern-matched to real placement tests, and with
          the shortcut right there when you need it. Go on, try one.
        </Reveal>
      </div>

      <div className="session-stage container">
        <motion.div className="float-chip chip-streak" style={{ y: chipY1 }}>
          <Flame />
          <div>
            <motion.b key={streak} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              {streak} day streak
            </motion.b>
            <span>keep it going</span>
          </div>
        </motion.div>
        <motion.div className="float-chip chip-score" style={{ y: chipY2 }}>
          <span className="chip-k">Score</span>
          <b className="tabular">
            {score}/{total}
          </b>
        </motion.div>
        <motion.div className="float-chip chip-web" style={{ y: chipY3 }}>
          <span className="live-dot" /> Web &amp; app · same streak
        </motion.div>

        <motion.div className="quiz-wrap" style={{ rotateX: cardRotX, scale: cardScale }}>
          <Quiz
            onResult={(ok) => {
              setTotal((t) => t + 1)
              if (ok) {
                setScore((s) => s + 1)
                setStreak((s) => s + 1)
              }
            }}
          />
        </motion.div>
      </div>
    </section>
  )
}

function Quiz({ onResult }) {
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '-20% 0px' })
  const [qi, setQi] = useState(0)
  const [picked, setPicked] = useState(null)
  const [time, setTime] = useState(SECONDS)
  const q = QUESTIONS[qi]
  const answered = picked !== null
  const timeUp = time === 0 && !answered

  useEffect(() => {
    if (!inView || answered || time === 0) return
    const id = setTimeout(() => setTime((t) => t - 1), 1000)
    return () => clearTimeout(id)
  }, [inView, answered, time])

  const pick = (i) => {
    if (answered) return
    setPicked(i)
    onResult(i === q.answer)
  }
  const next = () => {
    setQi((i) => (i + 1) % QUESTIONS.length)
    setPicked(null)
    setTime(SECONDS)
  }

  const pct = time / SECONDS
  const correct = answered && picked === q.answer

  return (
    <div className="quiz" ref={ref}>
      <div className="quiz-top">
        <div className="quiz-meta">
          <span className="quiz-tag">{q.pattern}</span>
          <span className="quiz-count">
            Question {q.no} of 20 · {q.topic}
          </span>
        </div>
        <div className={`quiz-timer ${time <= 10 && !answered ? 'is-low' : ''}`}>
          <svg viewBox="0 0 36 36" width="36" height="36">
            <circle cx="18" cy="18" r="15" className="t-bg" />
            <motion.circle
              cx="18"
              cy="18"
              r="15"
              className="t-fg"
              initial={false}
              animate={{ pathLength: pct }}
              transition={{ duration: 1, ease: 'linear' }}
            />
          </svg>
          <span className="tabular">00:{String(time).padStart(2, '0')}</span>
        </div>
      </div>

      <div className="quiz-progress">
        {Array.from({ length: 20 }, (_, i) => (
          <span key={i} className={i < q.no - 1 ? 'done' : i === q.no - 1 ? 'now' : ''} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={qi}
          initial={{ opacity: 0, x: 40, filter: 'blur(6px)' }}
          animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, x: -40, filter: 'blur(6px)' }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <p className="quiz-q">{q.q}</p>
          <div className="quiz-options">
            {q.options.map((o, i) => {
              const state = !answered ? '' : i === q.answer ? 'is-right' : i === picked ? 'is-wrong' : 'is-dim'
              return (
                <motion.button
                  key={o}
                  className={`quiz-opt ${state}`}
                  onClick={() => pick(i)}
                  disabled={answered || timeUp}
                  whileHover={!answered ? { x: 6 } : {}}
                  whileTap={!answered ? { scale: 0.98 } : {}}
                  animate={state === 'is-wrong' ? { x: [0, -8, 8, -5, 5, 0] } : {}}
                  transition={{ duration: 0.45 }}
                  data-cursor={!answered ? 'pick' : undefined}
                >
                  <span className="opt-letter">{LETTERS[i]}</span>
                  <span>{o}</span>
                  {state === 'is-right' && <Burst />}
                </motion.button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="quiz-foot">
        <AnimatePresence mode="wait">
          {answered || timeUp ? (
            <motion.div
              key="sol"
              className="quiz-solution"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <span className={`verdict ${correct ? 'ok' : 'no'}`}>
                {timeUp ? "Time's up." : correct ? 'Correct — streak extended.' : 'Not quite.'}
              </span>
              <span className="shortcut">
                <em>Shortcut</em> {q.shortcut}
              </span>
            </motion.div>
          ) : (
            <motion.span key="hint" className="quiz-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              Pick an answer before the timer runs out.
            </motion.span>
          )}
        </AnimatePresence>
        <button className="btn btn-dark btn-sm" onClick={next} data-cursor="next">
          Next <Arrow />
        </button>
      </div>
    </div>
  )
}

function Burst() {
  return (
    <span className="burst" aria-hidden>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2
        return (
          <motion.i
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(a) * 46, y: Math.sin(a) * 30, opacity: 0, scale: 0.3 }}
            transition={{ duration: 0.8, ease: EASE }}
            style={{ background: ['#20abe2', '#0976bb', '#396bb2'][i % 3] }}
          />
        )
      })}
    </span>
  )
}

function Flame() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <defs>
        <linearGradient id="fl" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#0976bb" />
          <stop offset="1" stopColor="#20abe2" />
        </linearGradient>
      </defs>
      <path
        fill="url(#fl)"
        d="M12 2c1 3.5 5 5.6 5 10.5A5 5 0 0 1 12 18a5 5 0 0 1-5-5.2c0-2 1-3.4 2.2-4.6.2 1.6 1 2.6 2 3 0-3.2.8-6.4.8-9.2Z"
      />
      <path fill="#fff" opacity=".5" d="M12 12c.6 1.4 2 2.2 2 4a2 2 0 0 1-4 0c0-1.4 1.2-2.4 2-4Z" />
    </svg>
  )
}
