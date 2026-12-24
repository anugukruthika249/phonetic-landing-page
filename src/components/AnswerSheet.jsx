import { motion, AnimatePresence } from 'framer-motion'
import { Bubble, EASE, anchorProps } from '../lib/motion'
import { useScore, ROUND_KEYS } from '../lib/score'

/** Floating answer sheet that follows the visitor through the three rounds. */
export default function AnswerSheet({ show }) {
  const { answers, done, right } = useScore()
  return (
    <AnimatePresence>
      {show && (
        <motion.a
          className="sheet-hud"
          {...anchorProps('score')}
          initial={{ y: 120, x: '-50%' }}
          animate={{ y: 0, x: '-50%' }}
          exit={{ y: 120, x: '-50%' }}
          transition={{ duration: 0.6, ease: EASE }}
          aria-label={`Your answer sheet: ${right} of ${done} correct. Go to your score.`}
        >
          <span className="hud-k">Your sheet</span>
          <span className="hud-bubbles">
            {ROUND_KEYS.map((k, i) => (
              <Bubble key={k} label={i + 1} size={30} state={!(k in answers) ? 'empty' : answers[k] ? 'correct' : 'wrong'} />
            ))}
          </span>
          <span className="hud-score tabular">
            <motion.b key={right} initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              {right}
            </motion.b>
            /3
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  )
}
