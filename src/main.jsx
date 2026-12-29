import { StrictMode, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { SORTS, getSort } from './steps.js'
import './style.css'
import Start from './Start.jsx'
import Login from './Login.jsx'
import { useStore } from './store.js'
import Notes from './Notes.jsx'
import Learn from './Learn.jsx'

const SPEEDS = { Slow: 1100, Normal: 600, Fast: 250, 'Very fast': 90 }
const random = n => Array.from({ length: n }, () => 8 + Math.floor(Math.random() * 92))

function App() {
  const [size, setSize] = useState(10)
  const [values, setValues] = useState(() => random(10))
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState('Normal')
  const [algo, setAlgo] = useState(() => SORTS.hasOwnProperty(location.hash.slice(1)) ? location.hash.slice(1) : 'bubble')
  const sort = useMemo(() => getSort(algo), [algo])
  const steps = useMemo(() => sort.steps(values), [sort, values])
  useEffect(() => {
    const onHash = () => { const k = location.hash.slice(1); if (SORTS.hasOwnProperty(k)) { setPlaying(false); setAt(0); setAlgo(k) } }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  const s = steps[at]
  const end = steps.length - 1
  const max = Math.max(...values)

  useEffect(() => {
    if (!playing) return
    if (at >= end) return setPlaying(false)
    const timer = setTimeout(() => setAt(at + 1), SPEEDS[speed])
    return () => clearTimeout(timer)
  }, [playing, at, end, speed])

  const go = i => { setPlaying(false); setAt(Math.max(0, Math.min(end, i))) }
  const reset = n => { setSize(n); setValues(random(n)); go(0) }
  const toggle = () => { if (at === end) setAt(0); setPlaying(!playing) }

  const role = i => s.fixed.has(i) ? 'sorted' : s.tags[i] ? s.kind : 'idle'
  const pick = k => { go(0); setAlgo(k); history.replaceState(null, '', '#' + k) }

  return (
    <>
      <a className="skip" href="#main">Skip to visualizer</a>
      <header>
        <h1>Sorting</h1>
        <p>Pick a sort. Watch the bars and the C++ move together.</p>
        <nav aria-label="Sorting algorithms">
          {Object.entries(SORTS).map(([k, v]) => <a key={k} href={'#' + k} aria-current={k === algo ? 'page' : undefined} onClick={e => { e.preventDefault(); pick(k) }}>{v.name}</a>)}
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        <section aria-label="Animation" className="stage">
          <ol className="bars" style={{ '--n': size }} aria-label={`Array: ${s.items.map(x => x.v).join(', ')}`}>
            {s.items.map((item, i) => ({ item, i })).sort((a, b) => a.item.id - b.item.id).map(({ item, i }) => (
              <li key={item.id} className={role(i)} style={{ transform: `translateX(${i * 100}%)` }} aria-hidden="true">
                <span className="value">{item.v}</span>
                <span className="bar" style={{ height: `${(item.v / max) * 80}%` }} />
                <span className="mark">{s.tags[i] ?? (s.fixed.has(i) ? '✓' : '')}</span>
              </li>
            ))}
          </ol>
          <ul className="legend">
            <li className="compare">Comparing</li>
            <li className="swap">Swapping</li>
            <li className="sorted">Sorted ✓</li>
          </ul>
          <p className="now" aria-live={playing ? 'off' : 'polite'}>{s.text}</p>
          <div className="controls">
            <label className="scrub">Step {at} of {end}
              <input type="range" name="step" min="0" max={end} value={at} onChange={e => go(+e.target.value)} />
            </label>
            <div className="buttons">
              <button onClick={() => go(at - 1)} disabled={at === 0}>Step back</button>
              <button className="main" onClick={toggle}>{playing ? 'Pause' : at === end ? 'Replay' : 'Play'}</button>
              <button onClick={() => go(at + 1)} disabled={at === end}>Step forward</button>
              <button onClick={() => reset(size)}>New array</button>
            </div>
            <div className="options">
              <label>Speed
                <select name="speed" value={speed} onChange={e => setSpeed(e.target.value)}>
                  {Object.keys(SPEEDS).map(k => <option key={k}>{k}</option>)}
                </select>
              </label>
              <label>Bars: {size}
                <input type="range" name="size" min="5" max="14" value={size} onChange={e => reset(+e.target.value)} />
              </label>
            </div>
          </div>
        </section>
        <section aria-labelledby="code-title" className="code">
          <h2 id="code-title">{sort.name} sort in C++</h2>
          <pre translate="no">
            {sort.code.map((text, i) => (
              <code key={i} className={i === s.line ? `on ${s.kind}` : undefined} aria-current={i === s.line ? 'step' : undefined}>{text}</code>
            ))}
          </pre>
          <p>Comparisons: {s.comparisons}. Moves: {s.moves}.</p>
          <p>{sort.cost}</p>
          {['merge', 'counting', 'radix'].includes(algo) && <p>Bars slide into place so you can follow them. The code copies through extra memory.</p>}
        </section>
      </main>
    </>
  )
}

function Root() {
  const [hash, setHash] = useState(location.hash.slice(1))
  useEffect(() => {
    const on = () => setHash(location.hash.slice(1))
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  const view = hash === 'sorting' || SORTS.hasOwnProperty(hash) ? 'sorting' : hash === 'plan' || hash === 'notes' ? hash : hash.startsWith('p-') || hash === 'patterns' ? 'patterns' : 'start'
  const { user, ready } = useStore()
  if (!ready) return <p className="gate">Loading…</p>
  if (!user) return <Login />
  return <>
    <nav className="top" aria-label="Sections">
      <b translate="no">DSA Adda</b>
      {[['start', 'Start here'], ['patterns', 'Patterns'], ['plan', 'Plan'], ['sorting', 'Sorting'], ['notes', 'Account']].map(([k, n]) => <a key={k} href={'#' + k} aria-current={view === k ? 'page' : undefined}>{n}</a>)}
    </nav>
    {view === 'start' ? <Start /> : view === 'notes' ? <Notes /> : view === 'sorting' ? <App /> : <Learn view={view === 'plan' ? 'plan' : hash} />}
  </>
}

createRoot(document.getElementById('root')).render(<StrictMode><Root /></StrictMode>)
