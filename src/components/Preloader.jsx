import { useEffect, useState } from 'react'
import { motion, animate } from 'framer-motion'
import { Bubble, LogoMark, EASE_IN_OUT } from '../lib/motion'

// An answer sheet fills itself in while the page loads.
const KEY = [1, 3, 0, 2, 1, 2, 0, 3, 1, 0]
const ROWS = KEY.length

export default function Preloader({ onDone }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const ctrl = animate(0, 100, {
      duration: 2,
      ease: EASE_IN_OUT,
      onUpdate: (v) => setCount(Math.round(v)),
      onComplete: () => setTimeout(onDone, 300),
    })
    return () => ctrl.stop()
  }, [onDone])

  const filled = Math.floor((count / 100) * ROWS)

  return (
    <motion.div
      className="preloader"
      exit={{ y: '-100%' }}
      transition={{ duration: 0.9, ease: EASE_IN_OUT }}
    >
      <div className="pre-sheet">
        <div className="pre-head">
          <LogoMark size={22} mono />
          <span>Answer sheet</span>
          <span className="pre-count tabular">{count}%</span>
        </div>
        <div className="pre-grid">
          {KEY.map((k, r) => (
            <div className="pre-row" key={r}>
              <span className="pre-q tabular">{r + 1}</span>
              {['A', 'B', 'C', 'D'].map((l, c) => (
                <Bubble key={l} label={l} size={26} state={r < filled && c === k ? 'marked' : 'empty'} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="pre-line">A key to unlock your cherished dreams.</p>
    </motion.div>
  )
}
