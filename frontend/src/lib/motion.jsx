import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValue, useSpring, animate } from 'framer-motion'

export const EASE = [0.22, 1, 0.36, 1]
export const EASE_IN_OUT = [0.65, 0, 0.35, 1]

/** Smooth-scroll to an anchor through Lenis when available. */
export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: 0, duration: 1.6 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export function anchorProps(id) {
  return {
    href: `#${id}`,
    onClick: (e) => {
      e.preventDefault()
      scrollToId(id)
    },
  }
}

/** Lines rise out of a mask, one after another. Pass an array of lines. */
export function Lines({ lines, className = '', delay = 0, stagger = 0.08, as = 'h2', play }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' })
  const show = play ?? inView
  const Tag = as
  return (
    <Tag ref={ref} className={className} aria-label={lines.join(' ')}>
      {lines.map((l, i) => (
        <span className="line-mask" key={i} aria-hidden>
          <motion.span
            className="line-inner"
            initial={{ y: '105%' }}
            animate={show ? { y: '0%' } : { y: '105%' }}
            transition={{ duration: 1, ease: EASE, delay: delay + i * stagger }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

/** Fade + lift when entering the viewport. */
export function Reveal({ children, delay = 0, y = 28, className = '', as = 'div', ...rest }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** Pulls its child toward the cursor. */
export function Magnetic({ children, strength = 0.3, className = '' }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 })
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <motion.div ref={ref} className={`magnetic ${className}`} style={{ x: sx, y: sy }} onMouseMove={onMove} onMouseLeave={reset}>
      {children}
    </motion.div>
  )
}

/** Counts up to `to` once visible. */
export function Counter({ to, suffix = '', duration = 2, format = true }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setVal(v) })
    return () => c.stop()
  }, [inView, to, duration])
  const shown = Math.round(val)
  return (
    <span ref={ref} className="tabular">
      {format ? shown.toLocaleString('en-IN') : shown}
      {suffix}
    </span>
  )
}

/**
 * An OMR answer bubble. state: empty | marked | correct | wrong | key (the right answer, shown after a miss).
 * When marked, a pencil scribble draws itself in.
 */
export function Bubble({ label, state = 'empty', size = 40 }) {
  const filled = state !== 'empty' && state !== 'key'
  return (
    <span className={`bubble is-${state}`} style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden>
      <svg viewBox="0 0 40 40" width={size} height={size}>
        <circle cx="20" cy="20" r="17" className="bubble-ring" />
        <motion.path
          className="bubble-fill"
          d="M11 13 L29 11 M9 18 L31 16 M9 23 L31 21 M10 28 L30 26 M13 32 L27 31"
          initial={false}
          animate={{ pathLength: filled ? 1 : 0, opacity: filled ? 1 : 0 }}
          transition={{ duration: filled ? 0.38 : 0.2, ease: 'easeOut' }}
        />
      </svg>
      {label != null && <b>{label}</b>}
    </span>
  )
}

/* ---------- The Phonetic "P", in its three brand layers ---------- */

export const P_PATH =
  'M0 0H62C96.2 0 118 22.4 118 52S96.2 104 62 104H36V160H0Z M36 30V74H60C74 74 82 64.5 82 52S74 30 60 30Z'

export const LAYER_COLORS = ['#396bb2', '#20abe2', '#0976bb']

/** Flat logo mark: three offset layers, like the extruded P. */
export function LogoMark({ size = 28, className = '', mono }) {
  return (
    <svg className={className} width={size} height={size * 1.18} viewBox="-6 -6 136 176" aria-hidden>
      {LAYER_COLORS.map((c, i) => (
        <path
          key={i}
          d={P_PATH}
          fill={mono ? 'currentColor' : c}
          opacity={mono ? 0.45 + i * 0.27 : 1}
          fillRule="evenodd"
          transform={`translate(${-6 + i * 5} ${4 - i * 2})`}
        />
      ))}
    </svg>
  )
}
