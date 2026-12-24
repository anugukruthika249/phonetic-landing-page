import { useState } from 'react'
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion'
import { LogoMark, anchorProps, scrollToId, EASE } from '../lib/motion'
import { LINKS } from '../lib/data'

const ITEMS = [
  ['test', 'Take the test'],
  ['programs', 'Programs'],
  ['method', 'Method'],
  ['campus', 'Campus'],
  ['contact', 'Contact'],
]

// Sections with a dark or blue background, where the bar switches to light text.
const DARK = ['top', 'score', 'story', 'app', 'offer']

export default function Nav({ active }) {
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)

  useMotionValueEvent(scrollY, 'change', (v) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(v > prev && v > 300 && !open)
  })

  const dark = DARK.includes(active)

  return (
    <>
      <motion.header
        className={`nav ${dark ? 'on-dark' : 'on-light'} ${open ? 'is-open' : ''}`}
        initial={{ y: -100 }}
        animate={{ y: hidden ? -100 : 0 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <a className="nav-brand" {...anchorProps('top')} aria-label="PHONETIC, back to top">
          <LogoMark size={22} />
          <span className="wordmark">PHONETIC</span>
        </a>

        <nav className="nav-links">
          {ITEMS.map(([id, label]) => (
            <a key={id} {...anchorProps(id)} className={active === id ? 'is-active' : ''}>
              {label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <a className="nav-login" href={LINKS.login}>
            Log in
          </a>
          <a className="btn btn-sm btn-solid" href={LINKS.register}>
            Start practising
          </a>
          <button className="nav-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span />
            <span />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <ul>
              {ITEMS.map(([id, label], i) => (
                <li key={id} className="line-mask">
                  <motion.a
                    href={`#${id}`}
                    className="line-inner"
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.12 + i * 0.05 }}
                    onClick={(e) => {
                      e.preventDefault()
                      setOpen(false)
                      setTimeout(() => scrollToId(id), 300)
                    }}
                  >
                    {label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <div className="mobile-menu-foot">
              <a className="btn btn-light" href={LINKS.register}>
                Start practising
              </a>
              <a className="btn btn-outline-light" href={LINKS.login}>
                Log in
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
