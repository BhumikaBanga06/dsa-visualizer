import C from './cards.json'
import { useStore, update } from './store.js'

export default function Start() {
  const { done } = useStore()
  return <main className="learn solo" id="main"><div className="content">
    <h1>Start here</h1>
    <p>One card a day. Read the idea, guess the output, then open it and check. New to all this? That’s the point of this page.</p>
    {C.map((c, i) => <div key={c.t}>{i === 8 && <><h2>Algorithms to know</h2><p>Come back to these when you reach graphs and dynamic programming.</p></>}<details className="panel card" open={i === 0}>
      <summary>{done['card' + i] ? '✓ ' : ''}{i + 1}. {c.t}</summary>
      <p>{c.idea}</p>
      <pre translate="no"><code>{c.code}</code></pre>
      <details><summary>Show output</summary><pre className="out"><code>{c.out}</code></pre></details>
      <p><b>Common mistake:</b> {c.bad}</p>
      <p><b>Your turn:</b> {c.task}</p>
      <label><input type="checkbox" checked={!!done['card' + i]} onChange={() => update('done', 'card' + i, !done['card' + i])} />I typed it and ran it</label>
    </details></div>)}
    <p>Next: <a href="#p-array">Arrays</a>.</p>
  </div></main>
}
