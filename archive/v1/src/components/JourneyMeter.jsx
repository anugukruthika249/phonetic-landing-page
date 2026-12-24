import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion'
import { CHAPTERS } from '../lib/data'
import { EASE } from '../lib/motion'

/** Fixed, quiet indicator: where the visitor is on the page-long journey. */
export default function JourneyMeter({ active }) {
  const { scrollYProgress } = useScroll()
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  const idx = Math.max(0, CHAPTERS.findIndex((c) => c.id === active))
  const chapter = CHAPTERS[idx]

  return (
    <>
      <motion.div className="top-progress" style={{ scaleX: scaleY }} />
      <aside className={`meter ${['journey', 'gallery', 'app'].includes(active) ? 'is-hidden' : ''}`} aria-hidden>
        <div className="meter-ends">
          <span>First lesson</span>
        </div>
        <div className="meter-track">
          <motion.div className="meter-fill" style={{ scaleY }} />
          {CHAPTERS.map((c, i) => (
            <span key={c.id} className={`meter-tick ${i <= idx ? 'is-on' : ''}`} style={{ top: `${(i / (CHAPTERS.length - 1)) * 100}%` }} />
          ))}
        </div>
        <div className="meter-ends">
          <span>Offer letter</span>
        </div>
        <div className="meter-now">
          <span className="meter-num tabular">{String(idx + 1).padStart(2, '0')}</span>
          <span className="meter-swap">
            <AnimatePresence mode="wait">
              <motion.span
                key={chapter.id}
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -14, opacity: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                {chapter.label}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>
      </aside>
    </>
  )
}
