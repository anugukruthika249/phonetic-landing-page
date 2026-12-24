import { useRef } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  useAnimationFrame,
} from 'framer-motion'
import { SplitWords, Magnetic, P_PATH, LAYER_COLORS, EASE, anchorProps } from '../lib/motion'
import { LINKS } from '../lib/data'
import { Arrow } from './Nav'

const GLYPHS = [
  { ch: '%', x: 8, y: 22, s: 54, d: 1.2 },
  { ch: '÷', x: 46, y: 12, s: 34, d: 0.6 },
  { ch: '∑', x: 90, y: 18, s: 46, d: 1.4 },
  { ch: 'π', x: 4, y: 72, s: 38, d: 0.8 },
  { ch: '√', x: 58, y: 86, s: 42, d: 1.1 },
  { ch: '∴', x: 94, y: 70, s: 36, d: 0.7 },
  { ch: '×', x: 30, y: 92, s: 28, d: 0.5 },
  { ch: 'Δ', x: 74, y: 8, s: 30, d: 0.9 },
  { ch: '∞', x: 22, y: 6, s: 30, d: 0.4 },
  { ch: '≈', x: 84, y: 92, s: 32, d: 1.3 },
]

const ORBIT = ['Aptitude', 'Reasoning', 'Verbal', 'Technical']

export default function Hero({ ready }) {
  const ref = useRef(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const smx = useSpring(mx, { stiffness: 60, damping: 18 })
  const smy = useSpring(my, { stiffness: 60, damping: 18 })

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -140])
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 160])
  const visualScale = useTransform(scrollYProgress, [0, 1], [1, 0.82])
  const visualRot = useTransform(scrollYProgress, [0, 1], [0, -18])

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  return (
    <section id="top" className="hero" ref={ref} onMouseMove={onMove} onMouseLeave={() => { mx.set(0); my.set(0) }}>
      <div className="hero-bg" aria-hidden>
        <div className="hero-grid" />
        <motion.div className="blob blob-a" style={{ x: useTransform(smx, (v) => v * -60), y: useTransform(smy, (v) => v * -40) }} />
        <motion.div className="blob blob-b" style={{ x: useTransform(smx, (v) => v * 50), y: useTransform(smy, (v) => v * 50) }} />
        {GLYPHS.map((g, i) => (
          <Glyph key={i} g={g} smx={smx} smy={smy} progress={scrollYProgress} ready={ready} i={i} />
        ))}
      </div>

      <div className="hero-inner container">
        <motion.div className="hero-copy" style={{ y: copyY, opacity: copyOpacity }}>
          <motion.div
            className="pill"
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
          >
            <span className="pill-dot" />
            Phonetic Training Institute · Hyderabad · Since 2018
          </motion.div>

          <h1 className="hero-title">
            <SplitWords text="Master Aptitude," play={ready} delay={0.2} className="line" />
            <SplitWords text="Reasoning &" play={ready} delay={0.32} className="line" />
            <SplitWords text="Technical Skills." play={ready} delay={0.44} className="line serif-accent" />
          </h1>

          <motion.p
            className="hero-sub"
            initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
            animate={ready ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
            transition={{ duration: 1, ease: EASE, delay: 0.85 }}
          >
            India&rsquo;s placement training institute for students who want the offer letter — with sharp courses,
            expert mentorship and placement assistance, from your first lesson onward.
          </motion.p>

          <motion.div
            className="hero-ctas"
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, ease: EASE, delay: 1 }}
          >
            <Magnetic>
              <a className="btn btn-primary btn-lg" href={LINKS.register}>
                <span>Start your journey</span>
                <Arrow />
              </a>
            </Magnetic>
            <Magnetic strength={0.2}>
              <a className="btn btn-ghost btn-lg" {...anchorProps('programs')}>
                See programs
              </a>
            </Magnetic>
          </motion.div>
        </motion.div>

        <motion.div
          className="hero-visual"
          style={{ y: visualY, scale: visualScale, rotate: visualRot }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={ready ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 1.6, ease: EASE, delay: 0.3 }}
        >
          <Prism smx={smx} smy={smy} ready={ready} />
        </motion.div>
      </div>

      <motion.div
        className="hero-foot container"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ duration: 1, delay: 1.3 }}
      >
        <div className="hero-facts">
          <span><b>10,000+</b> students trained</span>
          <span className="sep" />
          <span><b>50+</b> hiring partners</span>
          <span className="sep" />
          <span><b>7+</b> years</span>
        </div>
        <a className="scroll-cue" {...anchorProps('session')} data-cursor="scroll">
          <span>Scroll to begin</span>
          <span className="scroll-cue-line">
            <span />
          </span>
        </a>
      </motion.div>
    </section>
  )
}

function Glyph({ g, smx, smy, progress, ready, i }) {
  const x = useTransform(smx, (v) => v * g.d * -70)
  const y = useTransform([smy, progress], ([v, p]) => v * g.d * -70 - p * g.d * 260)
  return (
    <motion.span
      className="glyph"
      style={{ left: `${g.x}%`, top: `${g.y}%`, fontSize: g.s, x, y }}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={ready ? { opacity: 0.1 + g.d * 0.1, scale: 1 } : {}}
      transition={{ duration: 1.4, ease: EASE, delay: 0.6 + i * 0.07 }}
    >
      <span style={{ animationDelay: `${i * -1.3}s` }}>{g.ch}</span>
    </motion.span>
  )
}

/** The logo P, exploded into its three brand layers, floating in 3D. */
function Prism({ smx, smy, ready }) {
  // Rest at an angle so the three layers read as depth, then follow the cursor.
  const rotY = useTransform(smx, [-0.5, 0.5], [-48, 8])
  const rotX = useTransform(smy, [-0.5, 0.5], [22, -6])
  const spread = useTransform(smx, (v) => 1 + Math.abs(v) * 0.9)

  return (
    <div className="prism" data-cursor="move">
      <div className="prism-halo" />
      <motion.div className="prism-stage" style={{ rotateY: rotY, rotateX: rotX }}>
        {LAYER_COLORS.map((c, i) => (
          <Layer key={c} color={c} i={i} spread={spread} ready={ready} />
        ))}
        <div className="prism-shadow" />
      </motion.div>
      <Orbit />
    </div>
  )
}

function Layer({ color, i, spread, ready }) {
  const z = useTransform(spread, (s) => (i - 1) * 55 * s)
  return (
    <motion.div className="prism-layer" style={{ z }}>
      <motion.svg
        viewBox="0 0 118 160"
        initial={{ opacity: 0, y: 60 - i * 30 }}
        animate={ready ? { opacity: i === 2 ? 1 : 0.92, y: 0 } : {}}
        transition={{ duration: 1.6, ease: EASE, delay: 0.4 + i * 0.15 }}
      >
        <defs>
          <linearGradient id={`pg${i}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={i === 2 ? 0.28 : 0.18} />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={P_PATH} fill={color} fillRule="evenodd" />
        <path d={P_PATH} fill={`url(#pg${i})`} fillRule="evenodd" />
      </motion.svg>
    </motion.div>
  )
}

function Orbit() {
  const t = useMotionValue(0)
  useAnimationFrame((time) => t.set(time / 1000))
  return (
    <div className="orbit" aria-hidden>
      <svg className="orbit-ring" viewBox="0 0 400 140" preserveAspectRatio="none">
        <ellipse cx="200" cy="70" rx="198" ry="68" fill="none" stroke="currentColor" strokeDasharray="2 6" />
      </svg>
      {ORBIT.map((label, i) => (
        <OrbitChip key={label} label={label} t={t} offset={(i / ORBIT.length) * Math.PI * 2} />
      ))}
    </div>
  )
}

function OrbitChip({ label, t, offset }) {
  const a = useTransform(t, (v) => v * 0.32 + offset)
  const x = useTransform(a, (v) => `${Math.cos(v) * 50}%`)
  const y = useTransform(a, (v) => `${Math.sin(v) * 50}%`)
  const scale = useTransform(a, (v) => 0.82 + (Math.sin(v) + 1) * 0.12)
  const opacity = useTransform(a, (v) => 0.45 + (Math.sin(v) + 1) * 0.275)
  const zIndex = useTransform(a, (v) => (Math.sin(v) > 0 ? 5 : 0))
  return (
    <motion.div className="orbit-slot" style={{ x, y, zIndex }}>
      <motion.span className="orbit-chip" style={{ scale, opacity }}>
        {label}
      </motion.span>
    </motion.div>
  )
}
