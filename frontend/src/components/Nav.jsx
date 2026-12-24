import { useCallback, useEffect, useRef, useState } from 'react'
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  useAnimationFrame,
  useReducedMotion,
} from 'framer-motion'
import { Bubble, LogoMark, anchorProps, scrollToId, EASE } from '../lib/motion'
import { LINKS } from '../lib/data'
import NavPreview from './NavPreview'

// Each item owns every section up to the next item, so its bubble shades across all of them.
const ITEMS = [
  { id: 'shortcut', label: 'The shortcut' },
  { id: 'programs', label: 'Programs' },
  { id: 'method', label: 'Method' },
  { id: 'campus', label: 'Campus' },
  { id: 'contact', label: 'Contact' },
]
const LETTERS = 'ABCDE'

// One continuous pencil stroke, in a 40 x 40 box, so the pencil tip can trace it exactly.
const SCRIBBLE = 'M11 12 L29 9 L8 18 L32 14 L7 24 L33 20 L9 30 L31 26 L14 33 L27 32'
const BUBBLE = 26
const K = BUBBLE / 40

const clamp01 = (v) => Math.min(1, Math.max(0, v))

/** How far the reader is through each item's stretch of the page, 0 to 1. */
function readProgress() {
  const line = window.innerHeight * 0.5
  const tops = ITEMS.map(({ id }) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity)
  const pageEnd = document.documentElement.getBoundingClientRect().bottom - window.innerHeight + line
  return tops.map((top, i) => clamp01((line - top) / Math.max(1, (tops[i + 1] ?? pageEnd) - top)))
}

export default function Nav({ ready = true }) {
  const { scrollY } = useScroll()
  const reduced = useReducedMotion()
  const [compact, setCompact] = useState(false)
  const [current, setCurrent] = useState(-1)
  const [preview, setPreview] = useState(-1)
  const [dir, setDir] = useState(1)
  const [open, setOpen] = useState(false)
  const closeTimer = useRef(0)
  const headerRef = useRef(null)
  const menuRef = useRef(null)

  /* ---- scroll: where we are, and whether to fold the strip up ---- */
  const progress = useRef(ITEMS.map(() => 0))
  const sync = useCallback(() => {
    progress.current = readProgress()
    setCurrent(progress.current.findLastIndex((p) => p > 0))
  }, [])
  useMotionValueEvent(scrollY, 'change', (v) => {
    const prev = scrollY.getPrevious() ?? 0
    sync()
    if (Math.abs(v - prev) > 1) setCompact(v > prev && v > 300)
  })
  useEffect(() => {
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [sync])

  /* ---- previews ---- */
  const show = (i) => {
    clearTimeout(closeTimer.current)
    if (preview >= 0 && i !== preview) setDir(i > preview ? 1 : -1)
    setPreview(i)
  }
  const hide = useCallback(() => {
    clearTimeout(closeTimer.current)
    setPreview(-1)
  }, [])
  const hideSoon = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setPreview(-1), 160)
  }
  useEffect(() => () => clearTimeout(closeTimer.current), [])

  /* ---- the pencil: one loop shades the bubbles and moves the tip along the stroke ---- */
  const fills = [useMotionValue(0), useMotionValue(0), useMotionValue(0), useMotionValue(0), useMotionValue(0)]
  const slots = useRef([])
  const traceRef = useRef(null)
  const pencilX = useMotionValue(0)
  const pencilY = useMotionValue(0)
  const base = useRef(null)
  const lift = useRef(1)
  const target = preview >= 0 ? preview : Math.max(0, current)

  useAnimationFrame((_, delta) => {
    const slot = slots.current[target]
    // offsetParent is null while the links are hidden on small screens.
    if (!slot?.offsetParent || !traceRef.current) return
    const ease = reduced ? 1 : 1 - Math.exp(-delta / 110)

    fills.forEach((f, i) => {
      const goal = preview === i ? 1 : progress.current[i]
      const next = f.get() + (goal - f.get()) * ease
      f.set(Math.abs(goal - next) < 0.002 ? goal : next)
    })

    const goalX = slot.offsetLeft
    if (base.current == null) base.current = goalX
    base.current += (goalX - base.current) * ease

    // Paper contact while shading or travelling, lifted while at rest.
    const goal = preview === target ? 1 : progress.current[target]
    const drawing = Math.abs(goal - fills[target].get()) > 0.004
    lift.current += ((drawing ? 0 : 1) - lift.current) * ease

    const path = traceRef.current
    const tip = path.getPointAtLength(path.getTotalLength() * fills[target].get())
    pencilX.set(base.current + tip.x * K - lift.current * 2)
    pencilY.set(slot.offsetTop + tip.y * K - lift.current * 4)
  })

  /* ---- small-screen menu ---- */
  useEffect(() => {
    if (!open) return
    const page = [...document.querySelectorAll('main, footer')]
    const wide = window.matchMedia('(min-width: 1201px)')
    const close = () => setOpen(false)
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      close()
      menuRef.current?.focus()
    }
    page.forEach((el) => (el.inert = true))
    window.__lenis?.stop()
    document.documentElement.classList.add('menu-open')
    wide.addEventListener('change', close)
    window.addEventListener('keydown', onKey)
    return () => {
      page.forEach((el) => (el.inert = false))
      window.__lenis?.start()
      document.documentElement.classList.remove('menu-open')
      wide.removeEventListener('change', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const onKeyDown = (e) => {
    if (preview < 0) return
    if (e.key === 'Escape') {
      slots.current[preview]?.closest('a')?.focus()
      hide()
    }
    if (e.key === 'ArrowDown' && e.target.closest('.strip-links')) {
      e.preventDefault()
      headerRef.current.querySelector('.fold a')?.focus()
    }
  }

  return (
    <>
      <motion.header
        ref={headerRef}
        className={`strip ${compact ? 'is-compact' : ''} ${preview >= 0 ? 'has-fold' : ''}`}
        initial={{ y: -110, x: '-50%' }}
        animate={{ y: ready ? 0 : -110, x: '-50%' }}
        transition={{ duration: 0.9, ease: EASE, delay: ready ? 0.35 : 0 }}
        onPointerEnter={() => clearTimeout(closeTimer.current)}
        onPointerLeave={hideSoon}
        onKeyDown={onKeyDown}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) hide()
        }}
      >
        <div className="strip-bar">
          <a className="strip-brand" {...anchorProps('top')} aria-label="PHONETIC, back to top">
            <LogoMark size={22} />
            <Fold open={!compact || open}>
              <span className="wordmark">PHONETIC</span>
            </Fold>
          </a>

          <nav className="strip-links" aria-label="Main">
            {ITEMS.map((item, i) => {
              const jump = anchorProps(item.id)
              return (
                <a
                  key={item.id}
                  href={jump.href}
                  aria-current={current === i ? 'true' : undefined}
                  aria-label={item.label}
                  onClick={(e) => {
                    jump.onClick(e)
                    hide()
                  }}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && show(i)}
                  onFocus={(e) => e.target.matches(':focus-visible') && show(i)}
                >
                  <NavBubble letter={LETTERS[i]} fill={fills[i]} slotRef={(el) => (slots.current[i] = el)} />
                  <Fold open={!compact || current === i}>
                    <span className="strip-label">{item.label}</span>
                  </Fold>
                </a>
              )
            })}
            <svg className="strip-trace" width="0" height="0" aria-hidden>
              <path ref={traceRef} d={SCRIBBLE} />
            </svg>
            <motion.span className="pencil" style={{ x: pencilX, y: pencilY }} aria-hidden>
              <Pencil />
            </motion.span>
          </nav>

          <div className="strip-stub">
            <Fold open={!compact} className="strip-login-fold">
              <a className="strip-login" href={LINKS.login} tabIndex={compact ? -1 : undefined}>
                Log in
              </a>
            </Fold>
            <a className="btn btn-sm btn-solid strip-cta" href={LINKS.register}>
              Start practising
            </a>
            <button
              ref={menuRef}
              type="button"
              className="strip-menu"
              aria-expanded={open}
              aria-controls="menu-sheet"
              onClick={() => setOpen((o) => !o)}
            >
              <Bubble label={open ? null : LETTERS[Math.max(0, current)]} state={open ? 'marked' : 'empty'} size={26} />
              {open ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>

        <NavPreview index={preview} dir={dir} onGo={hide} />
      </motion.header>

      <AnimatePresence>{open && <MenuSheet current={current} onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  )
}

/** Collapses its content sideways, so the strip can shorten without the bubbles jumping. */
function Fold({ open, className = '', children }) {
  return (
    <motion.span
      className={`strip-fold ${className}`}
      initial={false}
      animate={{ width: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      {children}
    </motion.span>
  )
}

function NavBubble({ letter, fill, slotRef }) {
  const color = useTransform(fill, [0.35, 0.6], ['#396bb2', '#ffffff'])
  const opacity = useTransform(fill, [0, 0.01], [0, 1])
  return (
    <span className="strip-bubble" ref={slotRef} aria-hidden>
      <svg viewBox="0 0 40 40" width={BUBBLE} height={BUBBLE}>
        <circle cx="20" cy="20" r="18" />
        <motion.path d={SCRIBBLE} style={{ pathLength: fill, opacity }} />
      </svg>
      <motion.b style={{ color }}>{letter}</motion.b>
    </span>
  )
}

/** Drawn with the tip at 0,0 so moving the element moves the point. */
function Pencil() {
  return (
    <svg width="1" height="1" overflow="visible">
      <g transform="rotate(-24)">
        <path d="M0 0 L-4.5 -11 H4.5 Z" fill="#f3d9b1" />
        <path d="M0 0 L-1.7 -4.2 H1.7 Z" fill="#062745" />
        <rect x="-4.5" y="-34" width="3" height="23" fill="#0976bb" />
        <rect x="-1.5" y="-34" width="3" height="23" fill="#20abe2" />
        <rect x="1.5" y="-34" width="3" height="23" fill="#396bb2" />
        <rect x="-4.5" y="-37" width="9" height="3" fill="#c9d6e3" />
        <path d="M-4.5 -37 V-39.5 Q-4.5 -42 -2 -42 H2 Q4.5 -42 4.5 -39.5 V-37 Z" fill="#ea5a4a" />
      </g>
    </svg>
  )
}

/** Small screens: the strip unfolds into a full answer sheet. Tapping shades the bubble, then goes there. */
function MenuSheet({ current, onClose }) {
  const [picked, setPicked] = useState(-1)
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const pick = (i) => {
    if (picked >= 0) return
    setPicked(i)
    timers.current.push(
      setTimeout(() => {
        onClose()
        // Wait for the page to be scrollable again; the sheet lifts away meanwhile.
        requestAnimationFrame(() => requestAnimationFrame(() => scrollToId(ITEMS[i].id)))
      }, 420),
    )
  }

  return (
    <motion.div
      id="menu-sheet"
      className="menu-sheet"
      data-lenis-prevent
      initial={{ clipPath: 'inset(0 0 100% 0)' }}
      animate={{ clipPath: 'inset(0 0 0% 0)' }}
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <nav aria-label="Main">
        <ul>
          {ITEMS.map((item, i) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={current === i ? 'true' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  pick(i)
                }}
              >
                <Bubble label={LETTERS[i]} size={44} state={(picked >= 0 ? picked : current) === i ? 'marked' : 'empty'} />
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="menu-sheet-foot">
        <a className="btn btn-solid" href={LINKS.register}>
          Start practising
        </a>
        <a className="btn btn-ghost" href={LINKS.login}>
          Log in
        </a>
      </div>
    </motion.div>
  )
}
