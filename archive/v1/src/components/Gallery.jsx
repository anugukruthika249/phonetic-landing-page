import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { GALLERY } from '../lib/data'
import { Eyebrow, SplitWords } from '../lib/motion'

// Each photo sits in the frame, then everything zooms past you into the centre image.
const LAYOUT = [
  { s: 4, style: { width: '26vw', height: '26vh' } },
  { s: 5, style: { top: '-30vh', left: '5vw', width: '35vw', height: '30vh' } },
  { s: 6, style: { top: '-10vh', left: '-25vw', width: '20vw', height: '45vh' } },
  { s: 5, style: { left: '27.5vw', width: '25vw', height: '25vh' } },
  { s: 6, style: { top: '27.5vh', left: '5vw', width: '20vw', height: '25vh' } },
  { s: 8, style: { top: '27.5vh', left: '-22.5vw', width: '30vw', height: '25vh' } },
  { s: 9, style: { top: '22.5vh', left: '25vw', width: '15vw', height: '15vh' } },
  { s: 9, style: { top: '-28vh', left: '-31vw', width: '14vw', height: '16vh' } },
]

export default function Gallery() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const captionOpacity = useTransform(scrollYProgress, [0.62, 0.8], [0, 1])
  const captionY = useTransform(scrollYProgress, [0.62, 0.8], [40, 0])
  const veil = useTransform(scrollYProgress, [0.55, 0.8], [0, 0.55])

  return (
    <section id="gallery" className="gallery">
      <div className="container gallery-head">
        <Eyebrow index="08">Inside our sessions</Eyebrow>
        <h2 className="h2">
          <SplitWords text="Not a video course." />
          <br />
          <SplitWords text="A room full of people." className="serif-accent" delay={0.12} />
        </h2>
      </div>

      <div className="zoom" ref={ref}>
        <div className="zoom-sticky">
          {GALLERY.map((src, i) => (
            <ZoomImage key={src} src={src} i={i} progress={scrollYProgress} />
          ))}
          <motion.div className="zoom-veil" style={{ opacity: veil }} />
          <motion.div className="zoom-caption" style={{ opacity: captionOpacity, y: captionY }}>
            <span>Real classrooms</span>
            <b className="serif-accent">Real practice.</b>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function ZoomImage({ src, i, progress }) {
  const { s, style } = LAYOUT[i]
  const scale = useTransform(progress, [0, 0.85], [1, s])
  return (
    <motion.div className="zoom-el" style={{ scale }}>
      <div className="zoom-frame" style={style}>
        <img src={src} alt={`Phonetic training session photo ${i + 1}`} loading={i < 3 ? 'eager' : 'lazy'} />
      </div>
    </motion.div>
  )
}
