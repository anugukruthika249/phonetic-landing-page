import { useState } from 'react'
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion'
import { LogoMark, anchorProps, scrollToId, Magnetic, EASE } from '../lib/motion'
import { LINKS } from '../lib/data'

const ITEMS = [
  ['programs', 'Programs'],
  ['why', 'Why Phonetic'],
  ['journey', 'Journey'],
  ['campus', 'Campus'],
  ['contact', 'Contact'],
]

export default function Nav({ active }) {
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState(null)

  useMotionValueEvent(scrollY, 'change', (v) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(v > 30)
    setHidden(v > prev && v > 400 && !open)
  })

  return (
    <>
      <motion.header
        className={`nav ${scrolled ? 'is-scrolled' : ''}`}
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: hidden ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <a className="nav-brand" {...anchorProps('top')} aria-label="Phonetic — back to top">
          <LogoMark size={22} />
          <span className="wordmark">
            phonetic<span className="dot">.</span>
          </span>
        </a>

        <nav className="nav-links" onMouseLeave={() => setHovered(null)}>
          {ITEMS.map(([id, label]) => (
            <a key={id} {...anchorProps(id)} onMouseEnter={() => setHovered(id)} className={active === id ? 'is-active' : ''}>
              {(hovered ?? active) === id && (
                <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
              )}
              <span>{label}</span>
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <a className="nav-login" href={LINKS.login}>
            Log in
          </a>
          <Magnetic strength={0.25}>
            <a className="btn btn-primary btn-sm" href={LINKS.register}>
              <span>Start your journey</span>
              <Arrow />
            </a>
          </Magnetic>
          <button className={`nav-burger ${open ? 'is-open' : ''}`} aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span />
            <span />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            initial={{ clipPath: 'circle(0% at 92% 4%)' }}
            animate={{ clipPath: 'circle(150% at 92% 4%)' }}
            exit={{ clipPath: 'circle(0% at 92% 4%)' }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <ul>
              {ITEMS.map(([id, label], i) => (
                <li key={id} className="mask">
                  <motion.a
                    href={`#${id}`}
                    className="mask-inner"
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.06 }}
                    onClick={(e) => {
                      e.preventDefault()
                      setOpen(false)
                      setTimeout(() => scrollToId(id), 300)
                    }}
                  >
                    <span className="mobile-menu-index">0{i + 1}</span>
                    {label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div className="mobile-menu-foot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
              <a className="btn btn-primary" href={LINKS.register}>
                Start your journey <Arrow />
              </a>
              <a className="btn btn-ghost" href={LINKS.login}>
                Log in
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export function Arrow({ className = '' }) {
  return (
    <svg className={`arrow ${className}`} width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M1 7h12M8 2l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
