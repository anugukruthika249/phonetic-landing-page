import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const ScoreCtx = createContext(null)

export const ROUND_KEYS = ['aptitude', 'reasoning', 'verbal']

/** Holds the visitor's answers to the three rounds. Only the first answer to a round counts. */
export function ScoreProvider({ children }) {
  const [answers, setAnswers] = useState({})
  const record = useCallback((key, ok) => setAnswers((a) => (key in a ? a : { ...a, [key]: ok })), [])
  const value = useMemo(() => {
    const done = ROUND_KEYS.filter((k) => k in answers).length
    const right = ROUND_KEYS.filter((k) => answers[k]).length
    return { answers, record, done, right }
  }, [answers, record])
  return <ScoreCtx.Provider value={value}>{children}</ScoreCtx.Provider>
}

export function useScore() {
  return useContext(ScoreCtx)
}
