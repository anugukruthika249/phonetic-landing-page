import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { Lines, Reveal, LogoMark } from '../lib/motion'
import { SITE } from '../lib/data'

const FEATURES = [
  { k: 'Daily practice', d: 'A short timed set every day, and a streak to keep.', icon: '◔' },
  { k: 'Live quizzes', d: 'Join the quiz your trainer starts in class, right from your phone.', icon: '◉' },
  { k: 'QR attendance', d: 'Mark attendance with one scan. No registers, no queues.', icon: '▦' },
]

const TOASTS = [
  { t: 'Marked present', s: 'Today, 9:02 AM', i: '✓' },
  { t: 'Live quiz started', s: 'Aptitude · Room 204', i: '◉' },
  { t: '12 day streak', s: 'Keep it going', i: '🔥' },
]

export default function AppPromo() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const phoneY = useTransform(scrollYProgress, [0, 1], [140, -140])
  const phoneRotX = useTransform(scrollYProgress, [0.1, 0.45], [28, 0])
  const mx = useMotionValue(0)
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), { stiffness: 80, damping: 18 })

  return (
    <section
      id="app"
      className="section app"
      ref={ref}
      onMouseMove={(e) => mx.set(e.clientX / window.innerWidth - 0.5)}
      onMouseLeave={() => mx.set(0)}
    >
      <div className="app-glow" aria-hidden />
      <div className="app-ring" aria-hidden />
      <div className="wrap app-grid">
        <div className="app-copy">
          <Lines lines={['Practice fits', 'in your pocket.']} className="display is-light" />
          <Reveal as="p" className="lede is-light" delay={0.1}>
            The streak you keep in class carries on in the app: on the bus, between lectures, the night before a drive.
          </Reveal>

          <ul className="app-features">
            {FEATURES.map((f, i) => (
              <Reveal as="li" key={f.k} delay={0.1 + i * 0.1}>
                <span className="app-icon">{f.icon}</span>
                <div>
                  <b>{f.k}</b>
                  <span>{f.d}</span>
                </div>
              </Reveal>
            ))}
          </ul>

          <Reveal className="app-stores" delay={0.3}>
            <StoreBadge store="Google Play" />
            <StoreBadge store="App Store" />
          </Reveal>

          <Reveal className="app-qr" delay={0.4}>
            <div className="qr-box">
              <QRCodeSVG value={SITE} size={84} bgColor="transparent" fgColor="#ffffff" level="M" />
              <motion.span className="qr-scan" animate={{ y: [0, 80, 0] }} transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }} />
            </div>
            <div>
              <b>Scan to open Phonetic on your phone</b>
              <span>phoneticedu.com</span>
            </div>
          </Reveal>
        </div>

        <div className="app-visual">
          <motion.div className="phone" style={{ y: phoneY, rotateX: phoneRotX, rotateY: rotY }}>
            <PhoneScreen />
          </motion.div>
          <div className="phone-shadow" />
        </div>
      </div>
    </section>
  )
}

function PhoneScreen() {
  const [n, setN] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setN((v) => v + 1), 2800)
    return () => clearInterval(id)
  }, [])
  const toast = TOASTS[n % TOASTS.length]
  const week = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

  return (
    <div className="screen">
      <div className="screen-notch" />
      <div className="screen-status">
        <span>9:41</span>
        <span className="status-icons">
          <i />
          <i />
          <i />
        </span>
      </div>

      <AnimatePresence mode="popLayout">
        <motion.div
          key={n}
          className="toast"
          initial={{ y: -60, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -40, opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        >
          <span className="toast-icon">{toast.i}</span>
          <div>
            <b>{toast.t}</b>
            <span>{toast.s}</span>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="screen-body">
        <div className="screen-hello">
          <LogoMark size={18} />
          <span>Good morning</span>
        </div>

        <div className="screen-card streak-card">
          <div>
            <span className="sc-k">Your streak</span>
            <b>12 days</b>
          </div>
          <div className="week">
            {week.map((d, i) => (
              <span key={i} className={i < 5 ? 'on' : i === 5 ? 'today' : ''}>
                {d}
              </span>
            ))}
          </div>
        </div>

        <div className="screen-card">
          <span className="sc-k">Today&rsquo;s set · Time &amp; Work</span>
          <div className="sc-progress">
            <motion.i animate={{ width: ['20%', '70%', '20%'] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} />
          </div>
          <span className="sc-sub">Question 7 of 20</span>
        </div>

        <div className="screen-row">
          <div className="screen-card mini">
            <span className="sc-k">Live quiz</span>
            <b>Join</b>
          </div>
          <div className="screen-card mini">
            <span className="sc-k">Attendance</span>
            <b>Scan</b>
          </div>
        </div>
      </div>
      <div className="screen-home" />
    </div>
  )
}

function StoreBadge({ store }) {
  return (
    <div className="store" aria-disabled>
      <span className="store-icon">
        {store === 'App Store' ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M16.4 12.6c0-2.5 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.8-1.1-2.9-4.2ZM14 5.1c.7-.9 1.2-2 1-3.2-1 .1-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.2-.6 2.9-1.4Z" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M4 2.6v18.8c0 .5.6.8 1 .5l16.2-9.4c.4-.2.4-.8 0-1L5 2.1c-.4-.3-1 0-1 .5Z" />
          </svg>
        )}
      </span>
      <div>
        <span>Coming soon on</span>
        <b>{store}</b>
      </div>
    </div>
  )
}
