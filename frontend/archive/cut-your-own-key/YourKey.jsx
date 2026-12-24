import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

/** Canvas holding the visitor's key. Decorative: the same result is always given in words beside it. */
export default function YourKey({ cuts }) {
  const canvas = useRef(null)
  const scene = useRef(null)
  const latest = useRef(cuts)
  const still = useReducedMotion()

  useEffect(() => {
    let cancelled = false
    let cleanup = () => {}
    import('../hero/blank')
      .then(({ createBlank }) => {
        if (cancelled) return
        const s = createBlank(canvas.current, { still })
        scene.current = s
        s.setCuts(latest.current)
        const seen = new IntersectionObserver(([e]) => s.setRunning(e.isIntersecting))
        seen.observe(canvas.current)
        const move = (e) => {
          if (e.pointerType === 'mouse') s.setMouse((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
        }
        window.addEventListener('pointermove', move, { passive: true })
        cleanup = () => {
          seen.disconnect()
          window.removeEventListener('pointermove', move)
          scene.current = null
          s.dispose()
        }
      })
      .catch((err) => console.warn('Key unavailable; the test works without it.', err))
    return () => {
      cancelled = true
      cleanup()
    }
  }, [still])

  useEffect(() => {
    latest.current = cuts
    scene.current?.setCuts(cuts)
  }, [cuts])

  return <canvas className="your-key" ref={canvas} aria-hidden />
}
