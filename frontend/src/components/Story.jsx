import { useRef, useState } from 'react'
import { motion, useScroll, useTransform, useMotionTemplate } from 'framer-motion'

const STORY = [
  'In 2018, Santhosh Kumar Ananta saw capable students lose placements they should have won.',
  'Not for lack of talent. For lack of guidance and practice.',
  'So he built Phonetic: aptitude, reasoning and technical skills, trained together, against the clock.',
]

/** A single answer bubble grows until it becomes the whole screen. */
export default function Story() {
  const ref = useRef(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const r = useTransform(p, [0, 0.38], [5, 120])
  const clip = useMotionTemplate`circle(${r}% at 50% 50%)`
  const imgScale = useTransform(p, [0, 0.5], [1.5, 1])
  const yearScale = useTransform(p, [0, 0.38], [1, 2.6])
  const yearOpacity = useTransform(p, [0.2, 0.38], [1, 0])
  // After the reveal, the photo steps aside to make room for the story.
  const [narrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 860)
  const k = [0.4, 0.52]
  const it = useTransform(p, k, [0, narrow ? 50 : 10])
  const ir = useTransform(p, k, [0, 4])
  const ib = useTransform(p, k, [0, narrow ? 4 : 10])
  const il = useTransform(p, k, [0, narrow ? 4 : 52])
  const rad = useTransform(p, k, [0, 28])
  // Slide the photo with the frame so the founder stays centred inside it.
  const imgX = useTransform(p, k, ['0%', narrow ? '0%' : '28%'])
  const imgY = useTransform(p, k, ['0%', narrow ? '30%' : '9%'])
  const frame = useMotionTemplate`inset(${it}% ${ir}% ${ib}% ${il}% round ${rad}px)`

  return (
    <section id="story" className="story" ref={ref}>
      <div className="story-sticky">
        <motion.div className="story-year" style={{ scale: yearScale, opacity: yearOpacity }} aria-hidden>
          <span>20</span>
          <span>18</span>
        </motion.div>
        <motion.div className="story-frame" style={{ clipPath: frame }}>
          <motion.div className="story-photo" style={{ clipPath: clip }}>
            <motion.img src="/media/about.jpg" alt="Inside the Phonetic office in Hyderabad" style={{ x: imgX, y: imgY, scale: imgScale }} loading="lazy" />
          </motion.div>
        </motion.div>

        <div className="story-text wrap">
          {STORY.map((s, i) => (
            <StoryLine key={i} p={p} range={[0.48 + i * 0.13, 0.58 + i * 0.13]} big={i === 1}>
              {s}
            </StoryLine>
          ))}
          <StoryLine p={p} range={[0.86, 0.94]} className="story-founder">
            Santhosh Kumar Ananta, Founder and CEO
          </StoryLine>
        </div>
      </div>
    </section>
  )
}

function StoryLine({ p, range, children, big, className = '' }) {
  const opacity = useTransform(p, range, [0, 1])
  const y = useTransform(p, range, [50, 0])
  const blur = useTransform(p, range, [10, 0])
  const filter = useMotionTemplate`blur(${blur}px)`
  return (
    <motion.p className={`story-line ${big ? 'is-big' : ''} ${className}`} style={{ opacity, y, filter }}>
      {children}
    </motion.p>
  )
}
