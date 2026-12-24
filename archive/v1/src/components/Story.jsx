import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Eyebrow, ScrollText, Counter, Reveal, EASE } from '../lib/motion'

const STORY =
  'In 2018, Santhosh Kumar Ananta saw a gap. Students were capable, yet competitive exams, interviews and technical tests kept catching them off guard — not for lack of talent, but for lack of guidance and practice. So he built Phonetic: structured programs that bring aptitude, reasoning and technical skills together. Thousands of students later, the idea has not changed.'

export default function Story() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['-12%', '12%'])
  const clip = useTransform(scrollYProgress, [0.05, 0.35], ['inset(18% 14% 18% 14% round 28px)', 'inset(0% 0% 0% 0% round 28px)'])
  const yearX = useTransform(scrollYProgress, [0, 1], ['10%', '-30%'])

  return (
    <section id="about" className="section story" ref={ref}>
      <motion.div className="story-year" style={{ x: yearX }} aria-hidden>
        2018
      </motion.div>

      <div className="container story-grid">
        <div className="story-left">
          <Eyebrow index="02">About Phonetic</Eyebrow>
          <motion.figure className="story-photo" style={{ clipPath: clip }}>
            <motion.img src="/media/about.jpg" alt="A Phonetic training session" style={{ y: imgY }} loading="lazy" />
            <figcaption>
              <span>Since 2018</span>
              <span>Hyderabad</span>
            </figcaption>
          </motion.figure>
        </div>

        <div className="story-right">
          <ScrollText text={STORY} highlight={['guidance', 'practice.', 'Phonetic:', 'aptitude,', 'reasoning', 'technical']} />

          <Reveal className="founder">
            <div className="founder-avatar" aria-hidden>
              SK
            </div>
            <div>
              <b>Santhosh Kumar Ananta</b>
              <span>Founder &amp; CEO, Phonetic</span>
            </div>
          </Reveal>

          <div className="story-stats">
            {[
              { to: 7, s: '+', l: 'Years of excellence' },
              { to: 10000, s: '+', l: 'Students trained' },
              { to: 50, s: '+', l: 'Programs offered' },
            ].map((x, i) => (
              <motion.div
                key={x.l}
                className="story-stat"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 1, ease: EASE, delay: i * 0.12 }}
              >
                <span className="story-stat-num">
                  <Counter to={x.to} suffix={x.s} />
                </span>
                <span className="story-stat-label">{x.l}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
