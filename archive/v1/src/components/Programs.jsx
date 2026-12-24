import { useRef, useState } from 'react'
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'framer-motion'
import { PROGRAMS } from '../lib/data'
import { Eyebrow, SplitWords, Reveal, LogoMark, EASE } from '../lib/motion'
import { Arrow } from './Nav'

const N = PROGRAMS.length
const STEP = 360 / N
// The selected program rests at the right-hand side of the ring.
const REST = 0

export default function Programs() {
  const [sel, setSel] = useState(0)
  const rot = useMotionValue(REST)
  const ringRef = useRef(null)
  const drag = useRef(null)

  const snapTo = (index, current = rot.get()) => {
    // Shortest rotation that brings `index` to the resting angle.
    const target = REST - index * STEP
    let delta = ((target - current) % 360 + 540) % 360 - 180
    animate(rot, current + delta, { type: 'spring', stiffness: 70, damping: 16 })
    setSel(index)
  }

  const angleAt = (e) => {
    const r = ringRef.current.getBoundingClientRect()
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI
  }

  const onDown = (e) => {
    drag.current = { moved: 0, last: angleAt(e), captured: false }
  }
  const onMove = (e) => {
    if (!drag.current) return
    const a = angleAt(e)
    let d = a - drag.current.last
    if (d > 180) d -= 360
    if (d < -180) d += 360
    drag.current.last = a
    drag.current.moved += Math.abs(d)
    if (drag.current.moved > 3 && !drag.current.captured) {
      drag.current.captured = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    rot.set(rot.get() + d)
  }
  const onUp = () => {
    if (!drag.current) return
    const moved = drag.current.moved
    drag.current = null
    if (moved < 3) return
    const r = rot.get()
    const idx = ((Math.round((REST - r) / STEP) % N) + N) % N
    snapTo(idx, r)
  }

  const counter = useTransform(rot, (r) => -r)
  const p = PROGRAMS[sel]

  return (
    <section id="programs" className="section programs">
      <div className="container">
        <div className="section-head split">
          <div>
            <Eyebrow index="03">Interactive hub</Eyebrow>
            <h2 className="h2">
              <SplitWords text="Every program," />
              <br />
              <SplitWords text="one orbit." className="serif-accent" delay={0.12} />
            </h2>
          </div>
          <Reveal as="p" className="lede" delay={0.15}>
            Aptitude, reasoning, verbal, games, mock tests — all in one place. Drag the hub, or tap a program to see
            what it covers.
          </Reveal>
        </div>

        <div className="hub">
          <div className="hub-ring-wrap">
            <div
              className="hub-ring"
              ref={ringRef}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              data-cursor="drag"
            >
              <div className="hub-circle c1" />
              <div className="hub-circle c2" />
              <div className="hub-circle c3" />
              <motion.div className="hub-spokes" style={{ rotate: rot }}>
                {PROGRAMS.map((prog, i) => (
                  <div key={prog.name} className="hub-spoke" style={{ transform: `rotate(${i * STEP}deg)` }}>
                    <HubNode prog={prog} i={i} active={sel === i} counter={counter} onPick={() => snapTo(i)} />
                  </div>
                ))}
              </motion.div>
              <div className="hub-core">
                <LogoMark size={46} />
                <span>
                  {String(sel + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}
                </span>
              </div>
              <div className="hub-pointer" aria-hidden />
            </div>
          </div>

          <div className="hub-panel">
            <AnimatePresence mode="wait">
              <motion.div
                key={p.name}
                initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -16, filter: 'blur(8px)' }}
                transition={{ duration: 0.55, ease: EASE }}
              >
                <span className="hub-panel-glyph">{p.glyph}</span>
                <h3 className="h3">{p.name}</h3>
                <p className="hub-panel-blurb">{p.blurb}</p>
                <ul className="tags">
                  {p.topics.map((t, i) => (
                    <motion.li
                      key={t}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.06, duration: 0.5, ease: EASE }}
                    >
                      {t}
                    </motion.li>
                  ))}
                </ul>
                <a className="link-arrow" href={p.href}>
                  Open program <Arrow />
                </a>
              </motion.div>
            </AnimatePresence>

            <div className="hub-list">
              {PROGRAMS.map((prog, i) => (
                <button key={prog.name} className={sel === i ? 'is-active' : ''} onClick={() => snapTo(i)}>
                  <span>{prog.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function HubNode({ prog, i, active, counter, onPick }) {
  const rotate = useTransform(counter, (c) => c - i * STEP)
  return (
    <motion.button
      className={`hub-node ${active ? 'is-active' : ''}`}
      style={{ rotate }}
      onClick={onPick}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      data-cursor="open"
    >
      <span className="hub-node-glyph">{prog.glyph}</span>
      <span className="hub-node-name">{prog.name}</span>
    </motion.button>
  )
}
