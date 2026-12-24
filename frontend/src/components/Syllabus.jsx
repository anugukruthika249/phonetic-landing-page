import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Lines, Reveal } from '../lib/motion'
import { PILLARS } from '../lib/data'

const COLORS = ['#0976bb', '#396bb2', '#20abe2', '#062745']

/** Four cards that stack on top of each other as you scroll. */
export default function Syllabus() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  return (
    <section id="syllabus" className="syllabus">
      <div className="wrap syllabus-head">
        <Lines lines={['Four things', 'every drive tests.']} className="display" />
        <Reveal as="p" className="lede" delay={0.15}>
          Companies change. The rounds don&rsquo;t. This is what we train, in every college we work with.
        </Reveal>
      </div>
      <div className="stack-cards wrap" ref={ref}>
        {PILLARS.map((p, i) => (
          <PillarCard key={p.title} p={p} i={i} n={PILLARS.length} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  )
}

function PillarCard({ p, i, n, progress }) {
  const start = i / n
  const scale = useTransform(progress, [start, 1], [1, 1 - (n - 1 - i) * 0.05])
  const dim = useTransform(progress, [start + 0.1, 1], [0, i === n - 1 ? 0 : 0.35])
  return (
    <div className="pcard-slot" style={{ top: `calc(110px + ${i * 26}px)` }}>
      <motion.article className="pcard" style={{ scale, background: COLORS[i] }}>
        <div className="pcard-copy">
          <h3>{p.title}</h3>
          <p>{p.body}</p>
          <ul>
            {p.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div className="pcard-glyph" aria-hidden>
          {p.glyph}
        </div>
        <motion.div className="pcard-dim" style={{ opacity: dim }} />
      </motion.article>
    </div>
  )
}
