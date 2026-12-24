import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  animate,
} from 'framer-motion'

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

/** Words rise out of a mask, one after another. */
export function SplitWords({ text, className = '', delay = 0, stagger = 0.06, as = 'span', once = true, play }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once, margin: '0px 0px -10% 0px' })
  const show = play ?? inView
  const Tag = motion[as]
  const words = text.split(' ')
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span className="mask" key={i} aria-hidden>
          <motion.span
            className="mask-inner"
            initial={{ y: '110%', rotate: 4 }}
            animate={show ? { y: '0%', rotate: 0 } : { y: '110%', rotate: 4 }}
            transition={{ duration: 1.1, ease: EASE, delay: delay + i * stagger }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  )
}

/** Fade + lift when entering the viewport. */
export function Reveal({ children, delay = 0, y = 32, className = '', as = 'div', blur = true, ...rest }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y, filter: blur ? 'blur(8px)' : 'none' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 1, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** Section eyebrow: index + label, with a line that draws in. */
export function Eyebrow({ index, children, light = false }) {
  return (
    <Reveal className={`eyebrow ${light ? 'is-light' : ''}`} y={12} blur={false}>
      <span className="eyebrow-index">{index}</span>
      <motion.span
        className="eyebrow-line"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.2 }}
      />
      <span>{children}</span>
    </Reveal>
  )
}

/** Pulls its child toward the cursor. */
export function Magnetic({ children, strength = 0.35, className = '' }) {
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

/** Paragraph whose words light up as it scrolls through the viewport. */
export function ScrollText({ text, className = '', highlight = [] }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = text.split(' ')
  return (
    <p ref={ref} className={`scroll-text ${className}`}>
      {words.map((w, i) => {
        const start = i / words.length
        const end = start + 1 / words.length
        const hl = highlight.some((h) => w.toLowerCase().startsWith(h.toLowerCase()))
        return (
          <Word key={i} progress={scrollYProgress} range={[start, end]} hl={hl}>
            {w}
          </Word>
        )
      })}
    </p>
  )
}

function Word({ children, progress, range, hl }) {
  const opacity = useTransform(progress, range, [0.14, 1])
  const y = useTransform(progress, range, [6, 0])
  return (
    <span className={`sw ${hl ? 'is-hl' : ''}`}>
      <motion.span style={{ opacity, y, display: 'inline-block' }}>{children}</motion.span>{' '}
    </span>
  )
}

/** Counts up to `to` once visible. */
export function Counter({ to, suffix = '', duration = 2.2, format = true }) {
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

/* ---------- The Phonetic "P", in its three brand layers ---------- */

export const P_PATH =
  'M0 0H62C96.2 0 118 22.4 118 52S96.2 104 62 104H36V160H0Z M36 30V74H60C74 74 82 64.5 82 52S74 30 60 30Z'

export const LAYER_COLORS = ['#396bb2', '#20abe2', '#0976bb']

/** Flat logo mark: three offset layers, like the extruded P. */
export function LogoMark({ size = 28, className = '' }) {
  return (
    <svg className={className} width={size} height={size * 1.18} viewBox="-6 -6 136 176" aria-hidden>
      <path d={P_PATH} fill={LAYER_COLORS[0]} fillRule="evenodd" transform="translate(-6 4)" />
      <path d={P_PATH} fill={LAYER_COLORS[1]} fillRule="evenodd" transform="translate(-1 2)" />
      <path d={P_PATH} fill={LAYER_COLORS[2]} fillRule="evenodd" transform="translate(4 0)" />
    </svg>
  )
}
