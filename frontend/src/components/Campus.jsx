import { motion } from 'framer-motion'
import { COLLEGES } from '../lib/data'
import { Lines, Reveal, Counter, anchorProps, EASE } from '../lib/motion'

const ALL = [
  ...COLLEGES.map((c) => ({ ...c, sub: c.short ? c.name : 'Partner college' })),
  { name: 'Maslo Consulting', logo: '/media/college/maslo.webp', sub: 'Paired partner, Hyderabad', dark: true },
]

export default function Campus() {
  return (
    <section id="campus" className="campus">
      <div className="wrap campus-head">
        <Lines lines={['We come to', 'your campus.']} className="display" />
        <Reveal className="campus-count">
          <span className="campus-num">
            <Counter to={5} />
          </span>
          <span>partner colleges in and around Hyderabad, where training runs inside the timetable.</span>
        </Reveal>
      </div>

      <div className="wrap college-grid">
        {ALL.map((c, i) => (
          <motion.div
            key={c.name}
            className="college"
            initial={{ opacity: 0, y: 40, rotate: i % 2 ? 3 : -3 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, margin: '-5%' }}
            transition={{ duration: 0.9, ease: EASE, delay: i * 0.06 }}
            whileHover={{ y: -8 }}
          >
            <div className={`college-logo ${c.dark ? 'is-dark' : ''}`}>
              <img src={c.logo} alt={`${c.name} logo`} loading="lazy" />
            </div>
            <b>{c.short ?? c.name}</b>
            <span>{c.sub}</span>
          </motion.div>
        ))}
        <motion.a
          className="college is-next"
          {...anchorProps('contact')}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.4 }}
          data-cursor="talk"
        >
          <span className="next-plus" aria-hidden>
            +
          </span>
          <b>Your college next?</b>
          <span>Bring Phonetic to your placement cell</span>
        </motion.a>
      </div>
    </section>
  )
}
