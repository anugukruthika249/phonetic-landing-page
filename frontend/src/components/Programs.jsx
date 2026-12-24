import { useState } from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion'
import { Lines, Reveal, EASE } from '../lib/motion'
import { PROGRAMS } from '../lib/data'

export default function Programs() {
  const [open, setOpen] = useState(0)
  const [hover, setHover] = useState(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 180, damping: 22 })
  const sy = useSpring(my, { stiffness: 180, damping: 22 })

  return (
    <section
      id="programs"
      className="programs"
      onMouseMove={(e) => {
        mx.set(e.clientX)
        my.set(e.clientY)
      }}
    >
      <div className="wrap programs-head">
        <Lines lines={['Six ways', 'to prepare.']} className="display" />
        <Reveal as="p" className="lede" delay={0.15}>
          Every program is built around the rounds you will face in a placement drive. Pick one to see what it covers.
        </Reveal>
      </div>

      <ul className="wrap prog-list" onMouseLeave={() => setHover(null)}>
        {PROGRAMS.map((p, i) => {
          const isOpen = open === i
          return (
            <motion.li
              key={p.name}
              className={`prog ${isOpen ? 'is-open' : ''}`}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-5%' }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.05 }}
              onMouseEnter={() => setHover(i)}
            >
              <button type="button" className="prog-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)}>
                <span className="prog-name" data-text={p.name}>
                  {p.name}
                </span>
                <span className="prog-toggle" aria-hidden>
                  <i />
                  <i />
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    className="prog-body"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.55, ease: EASE }}
                  >
                    <div className="prog-body-in">
                      <p>{p.blurb}</p>
                      <ul className="prog-topics">
                        {p.topics.map((t, j) => (
                          <motion.li key={t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + j * 0.05 }}>
                            {t}
                          </motion.li>
                        ))}
                      </ul>
                      <a className="btn btn-solid" href={p.href}>
                        Open {p.name}
                      </a>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          )
        })}
      </ul>

      <motion.div className="prog-float" style={{ x: sx, y: sy }} aria-hidden>
        <motion.div className="prog-float-in" animate={{ scale: hover != null ? 1 : 0, rotate: hover != null ? 0 : -30 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
          <AnimatePresence mode="popLayout">
            <motion.span key={hover ?? 'x'} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ duration: 0.3 }}>
              {hover != null ? PROGRAMS[hover].glyph : ''}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </section>
  )
}
