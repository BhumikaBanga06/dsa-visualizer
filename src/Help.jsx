import { useState } from 'react'
import raw from './hints.txt?raw'
import st from './starters.txt?raw'
import { usePlayer } from './Player.jsx'
import TRACE from './trace.js'

// Hints may contain "|" for absolute values, so split off the first two fields and the last one.
const HINTS = Object.fromEntries(raw.trim().split('\n').map(l => {
  const [s, hint, brute, ...rest] = l.split('|')
  return [s, { hint, brute, better: rest.join('|') }]
}))

const START = Object.fromEntries(st.trim().split('\n').map(l => [l.slice(0, l.indexOf('|')), l.slice(l.indexOf('|') + 1)]))

function Trace({ make }) {
  const [frames] = useState(make)
  const { at, controls } = usePlayer(frames.length)
  const f = frames[at]
  return <div>
    {f.a.every(v => v >= 0) ? <ol className="hist">{f.a.map((v, i) => { const top = Math.max(...f.a, 1), w = f.water?.[i] || 0
      return <li key={i} className={f.marks[i] ? 'a' : ''}><div><i className="water" style={{ height: `${w / top * 100}%` }} /><i className="block" style={{ height: `${v / top * 100}%` }} /></div><b>{v}</b><span>{f.marks[i]}</span></li> })}</ol>
      : <ol className="cells">{f.a.map((v, i) => <li key={i} className={f.marks[i] ? 'a' : ''}><b>{v}</b><span>{f.marks[i]}</span></li>)}</ol>}
    <p className="now" aria-live="polite">{f.msg}</p>
    {controls}
  </div>
}

export default function Help({ slug, pattern }) {
  const [shown, setShown] = useState(false)
  const h = HINTS[slug]
  return <div className="help">
    {h && <><details><summary>Hint</summary><p>{h.hint}</p></details>
    {START[slug] && <details><summary>Start the code</summary><pre translate="no"><code>{START[slug]}</code></pre></details>}
    <details><summary>Still stuck?</summary><p><b>Brute force:</b> {h.brute}</p><p><b>Better:</b> {h.better}</p></details></>}
    <details onToggle={e => setShown(e.currentTarget.open)}><summary>{TRACE[slug] ? 'Animation' : 'Pattern animation'}</summary>
      {shown && (TRACE[slug] ? <Trace make={TRACE[slug]} /> : <><p>This shows the topic’s technique on an example, not this exact question.</p>{pattern()}</>)}</details>
  </div>
}
