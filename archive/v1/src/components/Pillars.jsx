import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PILLARS } from '../lib/data'
import { Eyebrow, SplitWords, Reveal, EASE } from '../lib/motion'

export default function Pillars() {
  const [open, setOpen] = useState(0)

  return (
    <section id="why" className="section pillars">
      <div className="container">
        <div className="section-head split">
          <div>
            <Eyebrow index="04">Why choose Phonetic?</Eyebrow>
            <h2 className="h2">
              <SplitWords text="Four pillars." />
              <br />
              <SplitWords text="One industry-ready you." className="serif-accent" delay={0.12} />
            </h2>
          </div>
          <Reveal as="p" className="lede" delay={0.15}>
            A complete ecosystem that turns students into industry-ready professionals — through rigorous training
            and mentorship.
          </Reveal>
        </div>

        <div className="pillar-row">
          {PILLARS.map((p, i) => {
            const active = open === i
            return (
              <motion.article
                key={p.title}
                layout
                className={`pillar ${active ? 'is-open' : ''}`}
                onMouseEnter={() => setOpen(i)}
                onClick={() => setOpen(i)}
                onFocus={() => setOpen(i)}
                tabIndex={0}
                transition={{ layout: { duration: 0.8, ease: EASE } }}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10%' }}
                data-cursor={active ? undefined : 'open'}
              >
                <motion.div layout="position" className="pillar-top">
                  <span className="pillar-num">0{i + 1}</span>
                  <span className="pillar-glyph">{p.glyph}</span>
                </motion.div>

                <motion.h3 layout="position" className="pillar-title">
                  {p.title}
                </motion.h3>

                <AnimatePresence mode="popLayout">
                  {active && (
                    <motion.div
                      key="body"
                      className="pillar-body"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0, transition: { delay: 0.3, duration: 0.6, ease: EASE } }}
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    >
                      <p>{p.body}</p>
                      <ul className="tags is-light">
                        {p.tags.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="pillar-sheen" aria-hidden />
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
