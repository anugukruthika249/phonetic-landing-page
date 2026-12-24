import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useInView } from 'framer-motion'
import { Bubble, Magnetic, EASE, anchorProps } from '../lib/motion'
import { LINKS, QUESTIONS } from '../lib/data'

const TITLE = ['A key to unlock', 'your cherished', 'dreams.']

export default function Hero({ ready }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -160])
  const timerScale = useTransform(scrollYProgress, [0, 1], [1, 1.5])
  const timerOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  const stackY = useTransform(scrollYProgress, [0, 1], [0, 220])
  const stackRot = useTransform(scrollYProgress, [0, 1], [0, 10])

  return (
    <section id="top" className="hero" ref={ref}>
      <div className="hero-ruled" aria-hidden />
      <motion.div className="hero-timer-wrap" style={{ scale: timerScale, opacity: timerOpacity }} aria-hidden>
        <HeroTimer run={ready} />
      </motion.div>

      <div className="hero-inner wrap">
        <motion.div className="hero-copy" style={{ y: copyY }}>
          <motion.p
            className="hero-kicker"
            initial={{ opacity: 0, y: 12 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
          >
            <span className="live-dot" /> PHONETIC, Hyderabad
          </motion.p>

          <KineticTitle lines={TITLE} ready={ready} />

          <motion.p
            className="hero-sub"
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, ease: EASE, delay: 0.55 }}
          >
            Placement tests are timed, so we train you against the clock. Aptitude, reasoning, verbal and interview
            training for engineering students, in your classroom, on the web and in the app.
          </motion.p>

          <motion.div
            className="hero-ctas"
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, ease: EASE, delay: 0.7 }}
          >
            <Magnetic>
              <a className="btn btn-light btn-lg" href={LINKS.register}>
                Start practising
              </a>
            </Magnetic>
            <a className="btn btn-outline-light btn-lg" {...anchorProps('test')}>
              Take the 2-minute test
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          className="hero-stack-wrap"
          style={{ y: stackY, rotate: stackRot }}
          initial={{ opacity: 0, y: 80, rotate: 8 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ duration: 1.1, ease: EASE, delay: 0.5 }}
        >
          <CardStack />
        </motion.div>
      </div>

      <motion.dl
        className="hero-facts wrap"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ duration: 1, delay: 1 }}
      >
        <div>
          <dt>10,000+</dt>
          <dd>students trained</dd>
        </div>
        <div>
          <dt>50+</dt>
          <dd>hiring partners</dd>
        </div>
        <div>
          <dt>2018</dt>
          <dd>training since</dd>
        </div>
      </motion.dl>
    </section>
  )
}

/* ---------- Title whose letters swell toward the cursor ---------- */

const BASE = { wght: 620, wdth: 78 }
const PEAK = { wght: 800, wdth: 100 }

function KineticTitle({ lines, ready }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current
    const letters = [...el.querySelectorAll('.kl')]
    const cur = letters.map(() => 0)
    let mouse = null
    let raf = 0
    let idle = 0

    const tick = () => {
      const centers = letters.map((l) => {
        const r = l.getBoundingClientRect()
        return [r.left + r.width / 2, r.top + r.height / 2]
      })
      let moving = false
      letters.forEach((l, i) => {
        let target = 0
        if (mouse) {
          const d = Math.hypot(centers[i][0] - mouse[0], (centers[i][1] - mouse[1]) * 1.4)
          target = Math.max(0, 1 - d / 280) ** 1.6
        }
        const next = cur[i] + (target - cur[i]) * 0.16
        if (Math.abs(next - cur[i]) > 0.001) moving = true
        cur[i] = next
        const w = BASE.wght + (PEAK.wght - BASE.wght) * next
        const d = BASE.wdth + (PEAK.wdth - BASE.wdth) * next
        l.style.fontVariationSettings = `'wght' ${w.toFixed(0)}, 'wdth' ${d.toFixed(1)}, 'opsz' 96`
      })
      idle = moving ? 0 : idle + 1
      raf = idle > 30 && !mouse ? 0 : requestAnimationFrame(tick)
    }
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const hero = el.closest('section')
    const move = (e) => {
      mouse = [e.clientX, e.clientY]
      start()
    }
    const leave = () => {
      mouse = null
      start()
    }
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <h1 className="hero-title" ref={ref} aria-label={lines.join(' ')}>
      {lines.map((line, i) => (
        <span className="line-mask" key={i} aria-hidden>
          <motion.span
            className="line-inner"
            initial={{ y: '110%' }}
            animate={ready ? { y: '0%' } : {}}
            transition={{ duration: 1.1, ease: EASE, delay: 0.15 + i * 0.1 }}
          >
            {line.split('').map((ch, j) => (
              <span className="kl" key={j}>
                {ch === ' ' ? ' ' : ch}
              </span>
            ))}
          </motion.span>
        </span>
      ))}
    </h1>
  )
}

/* ---------- Giant countdown behind the hero ---------- */

const START = 45

function HeroTimer({ run }) {
  const ref = useRef(null)
  const inView = useInView(ref)
  const [t, setT] = useState(START)
  useEffect(() => {
    if (!run || !inView) return
    const id = setInterval(() => setT((v) => (v <= -2 ? START : v - 1)), 1000)
    return () => clearInterval(id)
  }, [run, inView])

  const shown = Math.max(0, t)
  const digits = `0${Math.floor(shown / 60)}:${String(shown % 60).padStart(2, '0')}`.slice(1)
  return (
    <div className={`hero-timer ${t <= 5 ? 'is-low' : ''}`} ref={ref}>
      {digits.split('').map((d, i) => (
        <span className="ht-slot" key={i}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={d + i}
              initial={{ y: '-60%', opacity: 0, filter: 'blur(8px)' }}
              animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
              exit={{ y: '60%', opacity: 0, filter: 'blur(8px)' }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              {d}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </div>
  )
}

/* ---------- Draggable stack of question cards ---------- */

const CARDS = QUESTIONS.slice(1)

function CardStack() {
  const [order, setOrder] = useState(CARDS.map((_, i) => i))
  const [picks, setPicks] = useState({})
  const cycle = () => setOrder((o) => [...o.slice(1), o[0]])

  return (
    <div className="stack">
      {order
        .map((cardIdx, pos) => ({ cardIdx, pos }))
        .reverse()
        .map(({ cardIdx, pos }) => {
          const q = CARDS[cardIdx]
          const top = pos === 0
          const pick = picks[cardIdx]
          return (
            <motion.article
              key={cardIdx}
              className={`qcard ${top ? 'is-top' : ''}`}
              style={{ zIndex: 10 - pos }}
              animate={{ y: pos * 18, x: pos * 14, rotate: pos * 4 - 3, scale: 1 - pos * 0.05 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              drag={top ? 'x' : false}
              dragSnapToOrigin
              dragElastic={0.6}
              whileDrag={{ rotate: 0, scale: 1.03, cursor: 'grabbing' }}
              onDragEnd={(_, info) => {
                if (Math.abs(info.offset.x) > 110 || Math.abs(info.velocity.x) > 600) cycle()
              }}
              aria-hidden={!top}
              data-cursor={top ? 'drag' : undefined}
            >
              <header className="qcard-head">
                <span className="qcard-no">Q{q.no}</span>
                <span>
                  {q.topic}
                  <em>{q.pattern}</em>
                </span>
              </header>
              <p className="qcard-q">{q.q}</p>
              <ul className="qcard-opts">
                {q.options.map((o, i) => {
                  let state = 'empty'
                  if (pick != null) {
                    if (i === pick) state = i === q.answer ? 'correct' : 'wrong'
                    else if (i === q.answer) state = 'key'
                  }
                  return (
                    <li key={o}>
                      <button
                        type="button"
                        tabIndex={top ? 0 : -1}
                        disabled={pick != null}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => setPicks((p) => ({ ...p, [cardIdx]: i }))}
                      >
                        <Bubble label={'ABCD'[i]} state={state} size={30} />
                        <span>{o}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <div className="qcard-foot">
                <AnimatePresence mode="wait" initial={false}>
                  {pick != null ? (
                    <motion.p key="s" className="qcard-short" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                      {pick === q.answer ? 'Correct. ' : 'Not quite. '}
                      <span>{q.shortcut}</span>
                    </motion.p>
                  ) : (
                    <motion.p key="h" className="qcard-hint" exit={{ opacity: 0 }}>
                      Pick an answer, or drag the card away
                    </motion.p>
                  )}
                </AnimatePresence>
                <button type="button" className="qcard-next" tabIndex={top ? 0 : -1} onClick={cycle} aria-label="Next question">
                  Next
                </button>
              </div>
            </motion.article>
          )
        })}
    </div>
  )
}
