import { motion, AnimatePresence } from 'framer-motion'
import { Bubble, EASE, anchorProps } from '../lib/motion'
import { useScore, ROUND_KEYS } from '../lib/score'
import {
  COLLEGES,
  CONTACT,
  GALLERY,
  PROGRAMS,
  ROUND_APTITUDE,
  ROUND_REASONING,
  ROUND_VERBAL,
  STAGES,
} from '../lib/data'

const PANELS = [TestPanel, ProgramsPanel, MethodPanel, CampusPanel, ContactPanel]

/** The slip that folds down from the strip. Same order as the nav items. */
export default function NavPreview({ index, dir, onGo }) {
  const Panel = PANELS[index]
  return (
    <AnimatePresence>
      {Panel && (
        <motion.div
          key="fold"
          className="fold"
          style={{ transformPerspective: 1100, x: '-50%' }}
          initial={{ rotateX: -88, opacity: 0.4 }}
          animate={{ rotateX: 0, opacity: 1 }}
          exit={{ rotateX: -88, opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <AnimatePresence initial={false} custom={dir}>
            <motion.div
              key={index}
              className="fold-page"
              custom={dir}
              variants={{
                enter: (d) => ({ x: d * 70, opacity: 0 }),
                rest: { x: 0, opacity: 1 },
                leave: (d) => ({ x: d * -70, opacity: 0 }),
              }}
              initial="enter"
              animate="rest"
              exit="leave"
              transition={{ duration: 0.4, ease: EASE }}
            >
              <Panel onGo={onGo} />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function jumpTo(id, onGo) {
  const { href, onClick } = anchorProps(id)
  return {
    href,
    onClick: (e) => {
      onClick(e)
      onGo()
    },
  }
}

function TestPanel({ onGo }) {
  const { answers, done, right } = useScore()
  const rounds = [
    ['Aptitude', ROUND_APTITUDE.topic],
    ['Reasoning', ROUND_REASONING.topic],
    ['Verbal', ROUND_VERBAL.topic],
  ]
  return (
    <>
      <p className="fold-lead">
        {done ? `${right} right out of ${done} answered.` : 'Three questions. About two minutes.'}
      </p>
      <ul className="fold-list is-three">
        {rounds.map(([name, topic], i) => {
          const key = ROUND_KEYS[i]
          const state = !(key in answers) ? 'empty' : answers[key] ? 'correct' : 'wrong'
          return (
            <li key={key}>
              <a {...jumpTo('test', onGo)}>
                <Bubble label={i + 1} size={40} state={state} />
                <span>
                  <b>{name}</b>
                  {topic}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </>
  )
}

function ProgramsPanel() {
  return (
    <>
      <p className="fold-lead">Six ways to practise.</p>
      <ul className="fold-list is-three">
        {PROGRAMS.map((p) => (
          <li key={p.name}>
            <a href={p.href}>
              <i aria-hidden>{p.glyph}</i>
              <b>{p.name}</b>
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}

function MethodPanel({ onGo }) {
  return (
    <>
      <p className="fold-lead">From first concept to final interview.</p>
      <ol className="fold-list is-steps">
        {STAGES.map((s, i) => (
          <li key={s.verb}>
            <a {...jumpTo('method', onGo)}>
              <em className="tabular">{i + 1}</em>
              <b>{s.verb}</b>
            </a>
          </li>
        ))}
      </ol>
    </>
  )
}

function CampusPanel({ onGo }) {
  return (
    <>
      <p className="fold-lead">We teach in your classroom.</p>
      <div className="fold-campus">
        <a className="fold-photo" {...jumpTo('gallery', onGo)}>
          <img src={GALLERY[0]} alt="" />
          <b>See our sessions</b>
        </a>
        <a className="fold-colleges" {...jumpTo('campus', onGo)} aria-label="Colleges we work with">
          {COLLEGES.map((c) => (
            <img key={c.name} src={c.logo} alt={c.short ?? c.name} />
          ))}
        </a>
      </div>
    </>
  )
}

function ContactPanel() {
  return (
    <>
      <p className="fold-lead">Talk to us in Hyderabad.</p>
      <div className="fold-contact">
        <div>
          <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </div>
        <dl>
          {CONTACT.hours.map(([d, h]) => (
            <div key={d}>
              <dt>{d}</dt>
              <dd>{h}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  )
}
