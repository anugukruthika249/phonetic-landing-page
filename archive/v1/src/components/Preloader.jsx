import { useEffect, useState } from 'react'
import { motion, animate } from 'framer-motion'
import { P_PATH, LAYER_COLORS, EASE, EASE_IN_OUT } from '../lib/motion'

const WORDS = ['Learn', 'Practise', 'Test', 'Interview', 'Offer']

export default function Preloader({ onDone }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const ctrl = animate(0, 100, {
      duration: 2.4,
      ease: EASE_IN_OUT,
      onUpdate: (v) => setCount(Math.round(v)),
      onComplete: () => setTimeout(onDone, 350),
    })
    return () => ctrl.stop()
  }, [onDone])

  const word = WORDS[Math.min(WORDS.length - 1, Math.floor((count / 100) * WORDS.length))]

  return (
    <motion.div
      className="preloader"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
      transition={{ duration: 1.1, ease: EASE_IN_OUT }}
    >
      <div className="preloader-mark">
        <svg viewBox="-30 -30 190 230" width="120">
          {LAYER_COLORS.map((c, i) => (
            <motion.path
              key={c}
              d={P_PATH}
              fill={c}
              fillRule="evenodd"
              initial={{ x: (i - 1) * 60, y: (1 - i) * 40, opacity: 0 }}
              animate={{ x: (i - 1) * 5 - 2, y: (1 - i) * 2.5, opacity: 1 }}
              transition={{ duration: 1.4, ease: EASE, delay: 0.15 + i * 0.12 }}
            />
          ))}
        </svg>
      </div>

      <div className="preloader-word">
        <span className="preloader-label">From first lesson to</span>
        <span className="preloader-swap">
          <motion.span
            key={word}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {word === 'Offer' ? 'offer letter.' : `${word.toLowerCase()}…`}
          </motion.span>
        </span>
      </div>

      <div className="preloader-count tabular">
        {String(count).padStart(3, '0')}
        <span>%</span>
      </div>
      <motion.div className="preloader-bar" style={{ scaleX: count / 100 }} />
    </motion.div>
  )
}
