import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CONTACT, LINKS } from '../lib/data'
import { Eyebrow, SplitWords, Reveal, Magnetic, LogoMark, EASE, anchorProps } from '../lib/motion'
import { Arrow } from './Nav'

const TOPICS = ['General enquiry', 'Admissions', 'College partnership', 'Support']

export function Contact() {
  const [f, setF] = useState({ name: '', email: '', phone: '', topic: TOPICS[0], msg: '' })
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const body = `Hi Phonetic, I'm ${f.name}.\nYou can reach me at ${f.email}${f.phone ? ` or ${f.phone}` : ''}.\n\nI want to talk about: ${f.topic}\n\n${f.msg}`
    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`${f.topic} — ${f.name}`)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  return (
    <section id="contact" className="section contact">
      <div className="container contact-grid">
        <div className="contact-left">
          <Eyebrow index="10">Talk to us</Eyebrow>
          <h2 className="h2">
            <SplitWords text="Say hello." />
            <br />
            <SplitWords text="We'll write back." className="serif-accent" delay={0.12} />
          </h2>
          <Reveal as="p" className="lede" delay={0.1}>
            Questions about programs, college tie-ups or your account? Write a few lines and we&rsquo;ll get back to
            you.
          </Reveal>

          <Reveal className="contact-info" delay={0.2}>
            <a href={`mailto:${CONTACT.email}`} className="ci">
              <span className="ci-k">Write to us</span>
              <span className="ci-v">{CONTACT.email}</span>
            </a>
            <a href={CONTACT.phoneHref} className="ci">
              <span className="ci-k">Call us</span>
              <span className="ci-v">{CONTACT.phone}</span>
            </a>
            <div className="ci">
              <span className="ci-k">Open</span>
              {CONTACT.hours.map(([d, h]) => (
                <span className="ci-v small" key={d}>
                  {d} · {h}
                </span>
              ))}
            </div>
            <div className="ci">
              <span className="ci-k">Visit</span>
              <span className="ci-v small">{CONTACT.city}</span>
            </div>
          </Reveal>
        </div>

        <Reveal className="letter-form-wrap" delay={0.15}>
          <AnimatePresence mode="wait">
            {!sent ? (
              <motion.form
                key="form"
                className="letter-form"
                onSubmit={submit}
                exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }}
                transition={{ duration: 0.4 }}
              >
                <p>
                  Hi Phonetic, I&rsquo;m <Field placeholder="your name" value={f.name} onChange={set('name')} required autoComplete="name" />.
                </p>
                <p>
                  You can reach me at{' '}
                  <Field type="email" placeholder="email address" value={f.email} onChange={set('email')} required autoComplete="email" /> or{' '}
                  <Field type="tel" placeholder="phone (optional)" value={f.phone} onChange={set('phone')} autoComplete="tel" />.
                </p>
                <p>
                  I want to talk about{' '}
                  <span className="select-wrap">
                    <select value={f.topic} onChange={set('topic')}>
                      {TOPICS.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </span>
                  .
                </p>
                <label className="msg">
                  <span>Here is my message</span>
                  <textarea rows={4} value={f.msg} onChange={set('msg')} placeholder="A few lines is plenty…" required />
                </label>
                <div className="form-foot">
                  <Magnetic strength={0.25}>
                    <button type="submit" className="btn btn-primary btn-lg">
                      Send message <Arrow />
                    </button>
                  </Magnetic>
                  <span className="form-note">Opens in your email app, addressed to {CONTACT.email}</span>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="done"
                className="letter-sent"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <motion.svg width="72" height="72" viewBox="0 0 72 72">
                  <motion.circle cx="36" cy="36" r="32" fill="none" stroke="#20abe2" strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: EASE }} />
                  <motion.path d="M23 37l9 9 17-19" fill="none" stroke="#0976bb" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.6, ease: EASE }} />
                </motion.svg>
                <h3 className="h3">Thanks, {f.name.split(' ')[0] || 'friend'}.</h3>
                <p>Your email app should be open with the message ready to send. We&rsquo;ll get back to you soon.</p>
                <button className="btn btn-ghost btn-sm" onClick={() => setSent(false)}>
                  Write another
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  )
}

function Field(props) {
  const chars = Math.max(props.placeholder.length * 0.72, (props.value || '').length * 0.6) + 1
  return <input className="inline-field" style={{ width: `${chars}ch` }} {...props} />
}

export function Footer() {
  const letters = 'phonetic'.split('')
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-cta">
          <h2 className="h2 is-light">
            <SplitWords text="Ready to start" />
            <br />
            <SplitWords text="practising?" className="serif-accent" delay={0.1} />
          </h2>
          <Magnetic>
            <a className="btn btn-light btn-lg" href={LINKS.register}>
              Start your journey <Arrow />
            </a>
          </Magnetic>
        </div>

        <div className="footer-cols">
          <div className="footer-brand">
            <div className="footer-logo">
              <LogoMark size={26} />
              <span className="wordmark">
                phonetic<span className="dot">.</span>
              </span>
            </div>
            <p>Empowering students with quality education and career guidance — from first lesson to offer letter.</p>
            <div className="socials">
              <a href={LINKS.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
              </a>
              <a href={LINKS.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.6 4.77 6V21h-4v-5.08c0-1.21-.02-2.77-1.7-2.77-1.7 0-1.95 1.32-1.95 2.68V21h-4V9.75Z" />
                </svg>
              </a>
            </div>
          </div>
          <FooterCol
            title="Programs"
            links={[
              ['Aptitude', 'https://www.phoneticedu.com/program/3'],
              ['Reasoning', 'https://www.phoneticedu.com/program/1'],
              ['Game based aptitude', LINKS.gameZone],
              ['Explore courses', LINKS.explore],
            ]}
          />
          <div className="footer-col">
            <span className="footer-k">Company</span>
            <a {...anchorProps('about')}>About</a>
            <a {...anchorProps('why')}>Why Phonetic</a>
            <a href={LINKS.pricing}>Pricing</a>
            <a href={LINKS.team}>Team</a>
            <a {...anchorProps('contact')}>Contact</a>
          </div>
          <div className="footer-col">
            <span className="footer-k">Reach us</span>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            <span>{CONTACT.city}</span>
          </div>
        </div>

        <div className="footer-giant" aria-hidden>
          {letters.map((l, i) => (
            <motion.span
              key={i}
              initial={{ y: '100%' }}
              whileInView={{ y: '0%' }}
              viewport={{ once: true, margin: '0px 0px -5% 0px' }}
              transition={{ duration: 1.2, ease: EASE, delay: i * 0.05 }}
            >
              {l}
            </motion.span>
          ))}
          <motion.span
            className="dot"
            initial={{ y: '-300%', opacity: 0 }}
            whileInView={{ y: '0%', opacity: 1 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.7 }}
          >
            .
          </motion.span>
        </div>

        <div className="footer-base">
          <span>© 2026 Phonetic Training Institute</span>
          <div>
            <a href={LINKS.privacy}>Privacy Policy</a>
            <a href={LINKS.terms}>Terms of Service</a>
            <a href={LINKS.dataRights}>Data Rights Portal</a>
          </div>
          <a href={LINKS.team}>Built by Team Phonetic</a>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }) {
  return (
    <div className="footer-col">
      <span className="footer-k">{title}</span>
      {links.map(([l, h]) => (
        <a key={l} href={h}>
          {l}
        </a>
      ))}
    </div>
  )
}
