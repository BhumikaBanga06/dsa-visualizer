import { useEffect, useState } from 'react'
import Q from './data.json'
import VIZ from './viz.js'
import { useStore, update } from './store.js'
import { usePlayer } from './Player.jsx'
import Help from './Help.jsx'
import Deep from './Deep.jsx'
import Diagram from './Diagram.jsx'

const f = (cells, marks, line, msg) => ({ cells, marks, line, msg })
const P = {
  hash: ['Hashing', 'You keep asking “have I seen this before?”', 'seen = {}\nfor i, x in a:\n  if target - x in seen: return\n  seen[x] = i', () => {
    const a = [2, 11, 7, 15], s = []
    for (let i = 0; i < a.length; i++) {
      const need = 9 - a[i], j = a.indexOf(need)
      const hit = j >= 0 && j < i
      s.push(f(a, hit ? { [i]: 'x', [j]: 'pair' } : { [i]: 'x' }, hit ? 2 : 3, `Target 9. Need ${need}. ${hit ? 'Seen it, done.' : `Not seen, so remember ${a[i]}.`}`))
      if (hit) return s
    }
    return s
  }],
  two: ['Two pointers', 'The array is sorted, or you compare both ends.', 'l, r = 0, n - 1\nwhile l < r:\n  s = a[l] + a[r]\n  if s == target: return\n  if s < target: l += 1\n  else: r -= 1', () => {
    const a = [1, 3, 4, 6, 8, 11], s = []
    for (let l = 0, r = 5; l < r;) {
      const v = a[l] + a[r]
      s.push(f(a, { [l]: 'l', [r]: 'r' }, v === 10 ? 3 : v < 10 ? 4 : 5, `${a[l]} + ${a[r]} = ${v}. ${v === 10 ? 'Found target 10.' : v < 10 ? 'Too small, move l right.' : 'Too big, move r left.'}`))
      if (v === 10) break
      v < 10 ? l++ : r--
    }
    return s
  }],
  window: ['Sliding window', 'The question asks about a continuous subarray or substring.', 'for r in range(n):\n  total += a[r]\n  if r >= k: total -= a[r - k]\n  best = max(best, total)', () => {
    const a = [2, 1, 5, 1, 3, 2]; let t = 0, best = 0
    return a.map((x, r) => {
      t += x - (r >= 3 ? a[r - 3] : 0); if (r >= 2) best = Math.max(best, t)
      const m = {}; for (let i = Math.max(0, r - 2); i <= r; i++) m[i] = i === r ? 'r' : '·'
      return f(a, m, r >= 3 ? 2 : 1, `Window size 3. Sum ${t}. Best full window so far: ${best}.`)
    })
  }],
  prefix: ['Prefix sum', 'You need the sum of many ranges, or count subarrays with a sum.', 'pre = [0]\nfor x in a:\n  pre.append(pre[-1] + x)\n# sum(l..r) = pre[r+1] - pre[l]', () => {
    const a = [3, 1, 4, 1, 5], p = [0]
    const s = a.map((x, i) => { p.push(p[i] + x); return f([...p], { [i + 1]: 'new' }, 2, `These are prefix sums. ${p[i]} + ${x} = ${p[i + 1]}.`) })
    return [...s, f(p, { 1: 'pre[1]', 4: 'pre[4]' }, 3, `Sum of a[1..3] = ${p[4]} − ${p[1]} = ${p[4] - p[1]}.`)]
  }],
  stack: ['Stack', 'You need the next greater or smaller item, or matching brackets.', 'for i, t in temps:\n  while st and temps[st[-1]] < t:\n    j = st.pop(); ans[j] = i - j\n  st.append(i)', () => {
    const a = [73, 74, 71, 69, 76], st = [], s = []
    const m = i => Object.fromEntries([...st.map(j => [j, 'wait']), [i, 'now']])
    a.forEach((t, i) => {
      while (st.length && a[st.at(-1)] < t) { const j = st.pop(); s.push(f(a, { ...m(i), [j]: 'popped' }, 2, `${t} is warmer than ${a[j]}. It waited ${i - j} day(s).`)) }
      st.push(i); s.push(f(a, m(i), 3, `Push ${t}. It waits for a warmer day.`))
    })
    return s
  }],
  search: ['Binary search', 'The data is sorted, or you want the smallest answer that works.', 'while lo <= hi:\n  m = (lo + hi) // 2\n  if a[m] == t: return m\n  if a[m] < t: lo = m + 1\n  else: hi = m - 1', () => {
    const a = [2, 5, 8, 12, 16, 23, 38], s = []
    for (let l = 0, h = 6; l <= h;) {
      const m = (l + h) >> 1
      s.push(f(a, { [l]: 'lo', [h]: 'hi', [m]: 'mid' }, a[m] === 23 ? 2 : a[m] < 23 ? 3 : 4, `Looking for 23. Middle is ${a[m]}.`))
      if (a[m] === 23) break
      a[m] < 23 ? l = m + 1 : h = m - 1
    }
    return s
  }],
}
const NAMES = { array: 'Arrays', ...Object.fromEntries(Object.entries(P).map(([k, v]) => [k, v[0]])), list: 'Linked list', tree: 'Trees', trie: 'Tries', heap: 'Heap', back: 'Backtracking', graph: 'Graphs', adv: 'Advanced graphs', dp: '1D dynamic programming', dp2: '2D dynamic programming', greedy: 'Greedy', interval: 'Intervals', math: 'Math and bits' }
const COMPANIES = [...new Set(Q.flatMap(q => q.c))].sort()

function Demo({ id }) {
  const [when, code, make] = VIZ[id] ?? P[id].slice(1)
  const [frames] = useState(make)
  const { at, controls } = usePlayer(frames.length)
  const s = frames[at]
  return <section className="demo" aria-label="Animation">
    <p className="when">Use it when: {when}</p>
    <div className="stage">
      {s.cells ? <ol className="cells">{s.cells.map((c, i) => <li key={i} className={s.marks[i] ? 'a' : ''}><b>{c}</b><span>{s.marks[i] ?? ''}</span></li>)}</ol> : <Diagram s={s} />}
      <p className="now" aria-live="polite">{s.msg}</p>
      {controls}
    </div>
    <pre translate="no" className="panel">{code.split('\n').map((l, i) => <code key={i} className={i === s.line ? 'on' : undefined}>{l}</code>)}</pre>
  </section>
}

export default function Learn({ view }) {
  const { done, notes, user, status } = useStore()
  const [company, setCompany] = useState('')
  const [day, setDay] = useState(1)
  const [days, setDays] = useState(30)
  const plan = view === 'plan'
  const key = NAMES[view.slice(2)] ? view.slice(2) : 'array'
  let list = plan ? Q.slice(Math.round((day - 1) * Q.length / days), Math.round(day * Q.length / days)) : Q.filter(q => q.p === key)
  if (company) list = (plan ? Q : list).filter(q => q.c.includes(company))
  const [now] = useState(Date.now)
  const due = Q.filter(q => done[q.s] > 1 && now - done[q.s] > 14 * 864e5).sort((a, b) => done[a.s] - done[b.s])
  const toggle = s => update('done', s, done[s] ? false : Date.now())
  return <main className={plan ? 'learn solo' : 'learn'} id="main">
    {!plan && <nav className="side" aria-label="Topics">{Object.entries(NAMES).map(([k, n]) => <a key={k} href={'#p-' + k} aria-current={k === key ? 'page' : undefined} className={Q.every(q => q.p !== k || done[q.s]) ? 'full' : undefined}><span>{n}</span><small>{Q.filter(q => q.p === k && done[q.s]).length}/{Q.filter(q => q.p === k).length}</small></a>)}</nav>}
    <div className="content">
    <h1>{plan ? `${days}-day plan` : NAMES[key]}</h1>
    <p>{Q.filter(q => done[q.s]).length} of {Q.length} solved. {user ? 'Saved. ' + status : 'Saved in this browser.'}</p>
    <progress max={Q.length} value={Q.filter(q => done[q.s]).length} aria-label="Questions solved" />
    {!plan && (key === 'array' || key === 'hash') && <Deep key={'deep-' + key} id={key} />}
    {!plan && key === 'hash' && <h2>Try it on a real question: two sum</h2>}
    {!plan && key !== 'array' && <Demo key={key} id={key} />}
    <div className="options">
      {plan && <label>Pace <select value={days} onChange={e => { setDays(+e.target.value); setDay(1) }}><option value={30}>1 month</option><option value={60}>2 months</option><option value={150}>5 months</option></select></label>}
      {plan && !company && <label>Day <select value={day} onChange={e => setDay(+e.target.value)}>{Array.from({ length: days }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></label>}
      <label>Company <select value={company} onChange={e => setCompany(e.target.value)}><option value="">All</option>{COMPANIES.map(c => <option key={c}>{c}</option>)}</select></label>
    </div>
    {plan && due.length > 0 && <p><b>Revise today</b> (solved over 14 days ago): {due.slice(0, 3).map(q => <a key={q.s} href={'#p-' + q.p}>{q.t}. </a>)}</p>}
    <ul className="qs">{list.map(q => <li key={q.s}>
      <label><input type="checkbox" checked={!!done[q.s]} onChange={() => toggle(q.s)} /><span className="sr">Solved {q.t}</span></label>
      <div className="q"><a href={`https://leetcode.com/problems/${q.s}/`} target="_blank" rel="noreferrer">{q.t}</a><small><em className={q.d}>{q.d}</em> {q.a} acceptance. {plan && NAMES[q.p] + '. '}{q.c.join(', ')}</small><Help slug={q.s} pattern={() => q.p === 'array' ? <Deep id="array" /> : <Demo id={q.p} />} /><details><summary>{notes[q.s] ? 'My note ✓' : 'Add a note'}</summary><textarea aria-label={'Note for ' + q.t} name="note" rows={4} value={notes[q.s] || ''} onChange={e => update('notes', q.s, e.target.value)} /></details></div>
    </li>)}</ul>
    <p>Company names show where a question was reported in the last 6 months, from a community LeetCode list dated 12 July 2026, and so do the acceptance rates. No name means none of these companies had it listed.</p>
    </div>
  </main>
}
