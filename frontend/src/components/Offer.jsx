import { useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { Lines, LogoMark, Magnetic } from '../lib/motion'
import { LINKS } from '../lib/data'
import { useScore } from '../lib/score'

const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

/** The last round: type your name and the letter writes itself to you. */
export default function Offer() {
  const [name, setName] = useState('')
  const { done, right } = useScore()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const letterY = useTransform(scrollYProgress, [0, 1], [180, 0])
  const letterRot = useTransform(scrollYProgress, [0, 1], [10, -2])

  const first = name.trim().split(/\s+/)[0]
  const signed = first.length >= 2

  return (
    <section id="offer" className="offer" ref={ref}>
      <div className="wrap offer-grid">
        <div className="offer-copy">
          <Lines lines={['One more round.', 'The best one.']} className="display is-light" />
          <p className="lede is-light">Type your name. This is the letter we train you to receive.</p>
          <label className="name-field">
            <span>Your name</span>
            <input value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} placeholder="Type it here" autoComplete="given-name" />
          </label>
          <Magnetic>
            <a className="btn btn-light btn-lg" href={LINKS.register}>
              Start practising
            </a>
          </Magnetic>
        </div>

        <motion.div className="letter-wrap" style={{ y: letterY, rotate: letterRot }}>
          <article className="letter" aria-live="polite">
            <header className="letter-head">
              <LogoMark size={22} />
              <div>
                <b>PHONETIC</b>
                <span>Hyderabad, Telangana</span>
              </div>
              <time>{today}</time>
            </header>
            <p className="letter-dear">
              Dear{' '}
              <span className="letter-name">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={first || 'blank'} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: 0.3 }}>
                    {first || '________'}
                  </motion.span>
                </AnimatePresence>
              </span>
              ,
            </p>
            <p>
              You cleared aptitude, reasoning, verbal and the interview. You practised until the shortcuts were
              second nature and the timer stopped feeling like a threat.
            </p>
            {done === 3 && (
              <p className="letter-ps">
                You also scored {right}/3 on this page. {right === 3 ? 'A strong start.' : 'We can work with that.'}
              </p>
            )}
            <p>We are pleased to tell you: you are ready.</p>
            <footer className="letter-foot">
              <span className="letter-sign">Team Phonetic</span>
              <span>A key to unlock your cherished dreams.</span>
            </footer>
            <motion.div
              className="stamp is-letter"
              initial={false}
              animate={signed ? { scale: 1, opacity: 1, rotate: -14 } : { scale: 2.4, opacity: 0, rotate: 4 }}
              transition={signed ? { type: 'spring', stiffness: 420, damping: 16, delay: 0.25 } : { duration: 0.2 }}
              aria-hidden
            >
              Selected
            </motion.div>
          </article>
        </motion.div>
      </div>
    </section>
  )
}
