import { useEffect, useState } from 'react'

const SPEEDS = { Slow: 2200, Normal: 1100, Fast: 400 }

export function usePlayer(length) {
  const [at, setAt] = useState(0)
  const [on, setOn] = useState(false)
  const [speed, setSpeed] = useState('Normal')
  const last = length - 1
  useEffect(() => {
    if (!on) return
    if (at >= last) return setOn(false)
    const t = setTimeout(() => setAt(at + 1), SPEEDS[speed])
    return () => clearTimeout(t)
  }, [on, at, last, speed])
  const go = i => { setOn(false); setAt(i) }
  const controls = <div className="buttons">
    <button disabled={!at} onClick={() => go(at - 1)}>Step back</button>
    <button className="main" onClick={() => { if (at >= last) setAt(0); setOn(!on) }}>{on ? 'Pause' : 'Play'}</button>
    <button disabled={at >= last} onClick={() => go(at + 1)}>Step forward</button>
    <label>Speed <select value={speed} onChange={e => setSpeed(e.target.value)}>{Object.keys(SPEEDS).map(k => <option key={k}>{k}</option>)}</select></label>
  </div>
  return { at: Math.min(at, Math.max(last, 0)), go, controls }
}
